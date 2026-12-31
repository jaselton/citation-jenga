import json
from pathlib import Path
from playwright.sync_api import sync_playwright
rows=json.load(open('cases/branches.json'))
journal=[x for x in rows if x['state']!='preprint']
assert len(journal)==411 and len({r['id'] for r in journal})==399
assert len({r['id'] for r in journal if r.get('ref')})==284
assert sum(bool(r.get('span')) for r in rows)==17
assert sum(bool(r.get('note')) for r in rows)==43
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1200,'height':930})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(Path('branches.html').resolve().as_uri())
 assert 'Huang' in t.inner_text('#stage')
 assert '411 paths' in t.inner_text('#total')
 t.screenshot(path='../branches.jpg')
 for k,n in [('notes',43),('direct',7),('many',9),('preprint',15),('missing',115)]:
  t.select_option('#kind',k)
  assert str(n)+' records' in t.inner_text('#total') if k!='notes' else t.locator('#matches button').count()==n,(k,t.inner_text('#total'))
 t.click('#reset')
 t.fill('#query','40863724')
 t.select_option('#kind','many')
 t.fill('#query','The Good, the Bad, or Both')
 assert t.locator('#matches button').count()==4,t.inner_text('#total')
 with t.expect_download() as d:t.click('#save')
 assert len(json.load(open(d.value.path())))==4
 t.click('#matches button:first-child')
 assert t.locator('#stage button').count()==3
 t.click('#lane button:nth-child(2)')
 assert '14 paired samples' in t.inner_text('#stage')
 t.click('#lane button:nth-child(3)')
 t.reload()
 assert 'liver and lungs' in t.inner_text('#stage')
 for width in [320,360,410,810,1200]:
  t.set_viewport_size(dict(width=width,height=890))
  t.click('#reset')
  assert t.evaluate('document.body.scrollWidth<=innerWidth'),width
  for i in range(5):
   t.locator('#lane button').nth(i).click()
   assert t.evaluate('document.body.scrollWidth<=innerWidth'),(width,i)
 assert not errors,errors
 print('Weng path counts, filters, cross-links, export, fragments and five widths passed')
