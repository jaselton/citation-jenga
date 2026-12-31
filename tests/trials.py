"""Verify local trial and funding pages. Pass original ClinicalTrials.gov JSON directory to exercise the online button against local responses."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width in [360,1200]:
  t=b.new_page(viewport={'width':width,'height':880})
  t.set_default_timeout(5500)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  def serve(route):
   requests.append(route.request.url)
   if len(sys.argv)<2:return route.abort()
   key=route.request.url.rsplit('/',1)[-1]
   path=Path(sys.argv[1])/(key+'.json')
   route.fulfill(json=json.loads(path.read_text()),headers={'Access-Control-Allow-Origin':'*'})
  t.route('https://**/*',serve)
  t.goto((root/'trials.html').as_uri())
  assert 'Shared citation' in t.text_content('#refs')
  t.click('#mentions > summary')
  for choice,n in [('notes',7),('both',21),('all',42),('NCT04552795',31),('NCT04500847',32)]:
   t.select_option('#mentionMode',choice)
   assert t.locator('#mentionResults details').count()==n
  t.fill('#mentionQuery','38735597')
  t.click('#mentionResults summary')
  assert 'Check the drug name' in t.inner_text('#mentionResults')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  with t.expect_download() as dl:t.click('#mentionSave')
  assert len(json.load(open(dl.value.path()))['records'][0]['matches'])==2
  t.click('#mentions > summary')
  assert '7 Participants' in t.text_content('#records')
  assert '$16,122,899' in t.inner_text('#awards')
  t.locator('#awards summary').first.click()
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  with t.expect_download() as dl:t.click('#saveGrant')
  assert json.load(open(dl.value.path()))['total']==16122899
  t.set_input_files('#awardFile',{'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
  t.get_by_text('complete RePORTER response',exact=False).wait_for()
  assert t.is_hidden('#saveGrant') and t.is_hidden('#grantNote')
  t.set_input_files('#awardFile',root/'cases/awards.json')
  t.wait_for_selector('#saveGrant')
  assert t.is_hidden('#grantNote')
  t.fill('#two','NCT04500847');t.click('#fetch')
  assert 'distinct' in t.inner_text('#status') and t.is_hidden('#content')
  t.click('#demo')
  assert not requests and not errors,(requests,errors)
  if len(sys.argv)>1:
   t.click('#fetch');t.wait_for_selector('#records article')
   assert len(requests)==2 and t.is_hidden('#mentions') and t.is_hidden('#example') and t.is_hidden('#report')
   with t.expect_download() as dl:t.click('#export')
   saved=json.load(open(dl.value.path()))
   for record,expected in zip(saved['studies'],json.load(open(root/'cases/trials.json'))):
    record['checked']=expected['checked']
    assert record==expected
   assert 'review' not in saved
  assert not errors,errors
  t.close()
 b.close()
 print('Trial IDs, publication links, parent totals, imports, exports and mobile layout passed.')
