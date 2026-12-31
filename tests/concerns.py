from pathlib import Path
import json,sys,subprocess
from playwright.sync_api import sync_playwright
a=json.load(open('cases/concerns.json'))
if len(sys.argv)>1:
 for script in ('concerns','check_med'):
  data=json.loads(subprocess.check_output([sys.executable,'scripts/'+script+'.py',sys.argv[1]]))
  if script=='concerns':
   european={(r[3],r[5])for r in data['rows']if r[1]=='Expression of concern'}
   assert len(european)==1102
   assert european=={(r[3],r[5]) for r in a['rows']if r[8]=='both'}
  else:assert data==a
rows=a['rows']
assert len(set(r[0] for r in rows))==len(rows)==1203
assert sum(not r[7]for r in rows)==1175
assert len({r[5]for r in rows if r[1]=='Expression of concern'}|{v[1]for l in a['followups'].values()for v in l if v[0]=='Updated notice'})==1036
assert len(set(r[3]for r in rows if r[1]=='Retraction'))==26
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':380,'height':830})
 t.set_default_timeout(10000)
 calls=[];t.on('request',lambda r:calls.append(r.url))
 t.goto(Path('batch.html').resolve().as_uri())
 t.click('#concerns > summary')
 t.click('#concernDemo')
 def save():
  t.wait_for_selector('#results article')
  with t.expect_download()as dl:t.click('#download')
  return json.loads(dl.value.path().read_text())['records']
 data=save()
 assert [r['status']for r in data]==['original','notice','original']
 assert [h['kind']for h in data[2]['hits']]==['Correction','Expression of concern','Retraction']
 assert data[0]['hits'][0]['med']['basis']=='both'
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.uncheck('#useConcerns')
 assert all(not r['hits']for r in save())
 t.click('#concernFollow')
 data=save()
 assert data[0]['hits'][0]['med']['basis']=='editorial'
 assert len(data[1]['hits'][0]['med']['followups'])==2
 assert data[2]['hits'][0]['noticeChain']
 t.fill('#ids','41535765\n42033379\n43077732\n22406547 10.1681/asn.0000000649')
 t.click('#go')
 v=save()
 assert len(v[0]['hits'])==1 and v[0]['hits'][0]['med']['alsoInSnapshot']
 assert len(v[1]['hits'])==58
 assert v[2]['hits'][0]['originalId']=='43051516'
 assert v[3]['status']=='conflict'
 t.click('#locations > summary')
 t.click('#locationDemo')
 r=save()[0]
 assert r['location']['distinct']==3 and r['status']=='conflict'
 assert '3 records in one citation' in t.inner_text('#results')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.uncheck('#useConcerns')
 assert 'location' not in save()[0]
 t.check('#useConcerns')
 assert save()[0]['location']['article']['id']=='41906601'
 if len(sys.argv)>2:
  t.set_input_files('#xml',sys.argv[2])
  data=save()
  assert any(z.get('location',{}).get('distinct')==3 for z in data)
 assert not any(x.startswith('http')for x in calls)
 b.close()
print('Concern provenance, follow-up, 58-paper notice, mixed IDs and offline export passed')
