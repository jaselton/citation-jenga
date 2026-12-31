from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,subprocess,collections
with sync_playwright()as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=340,height=830))
 t.set_default_timeout(5000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('batch.html').resolve().as_uri()+'#tare')
 assert t.is_visible('#auditFilter'),errors
 assert t.locator('#exampleKeys article').count()==2
 for k,n in [('related topic',7),('no record',9),('different topic',4)]:
  t.select_option('#auditFilter',k)
  assert t.locator('#destinations article').count()==n
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert 'Osimertinib' in t.inner_text('#destinations')
 t.click('#duplicates summary')
 assert t.locator('#examplePair option').count()==14
 for i in range(14):
  t.select_option('#examplePair',index=i)
  assert t.locator('#pairDetail article').count()==2
  assert t.evaluate('document.body.scrollWidth<=innerWidth'),i
 assert '42813579' in t.inner_text('#pairDetail')
 t.fill('#ids','10.1000/Test\nhttps://doi.org/10.1000/test')
 t.click('#go')
 t.wait_for_selector('#keys article')
 assert 'Check repeated ID' in t.text_content('#keys')
 t.click('#clear')
 assert t.locator('#keys article').count()==0
 if len(sys.argv)>1:
  t.set_input_files('#xml',sys.argv[1])
  t.wait_for_selector('#keys article')
  assert 'Reduced Lung-Cancer' in t.inner_text('#keys')
  with t.expect_download()as d:t.click('#download')
  saved=json.load(d.value.path().open())
  assert any(g['key']=='10.1016/j.biopha.2019.109129' and g['status']=='Different identifiers' for g in saved['repeats'])
 if len(sys.argv)>2:
  t.goto('about:blank')
  module=subprocess.check_output(['node_modules/.bin/esbuild','src/batch.js','--bundle','--global-name=screening'],stderr=subprocess.PIPE).decode()
  t.add_script_tag(content=module)
  samples=[];totals=collections.Counter()
  for f in sorted(Path(sys.argv[2]).glob('*.xml')):
   groups,markers=t.evaluate("""xml=>{const {rows,markers}=screening.bibliography(xml);return [screening.repeatedKeys(rows).map(g=>[g.field,g.status,g.positions.map(i=>rows[i].label)]),markers]}""",f.read_text())
   flags=markers.pop('flags')
   totals.update(markers);totals.update({'individual':sum(bool(x['unexpected'])for x in flags),'flags':len(flags)})
   if f.stem=='33589522':
    assert sum(x['visible']==[62,63] and x['targets']==[62]for x in flags)==2
   for g in groups:samples.append([f.stem,*g])
  print(len(set(x[0]for x in samples)),collections.Counter((x[1],x[2])for x in samples),flush=True)
  assert totals==dict(checked=31828,unparsed=3874,ambiguous=129,individual=10,flags=22),totals
  print('Marker checks',totals)
  expected={(x['pmid'],tuple(z['label'] for z in x['pair'])) for x in json.load(open('cases/repeats.json'))}
  assert expected=={(pid,tuple(pos)) for pid,field,status,pos in samples if status=='Different identifiers'}
 assert not errors,errors
 print('Bibliography case, repeated keys, download and clear passed')
