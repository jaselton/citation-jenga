from pathlib import Path
import json,sys,hashlib
from playwright.sync_api import sync_playwright
snapshot=json.load(open('cases/flow.json'))
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':320,'height':860})
 t.set_default_timeout(9000)
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  requests.append(r.request.url)
  if len(sys.argv)<2:return r.abort()
  key=r.request.url.split('/')[-1]
  path=Path(sys.argv[1])/(key+'.json')
  assert hashlib.sha256(path.read_bytes()).hexdigest()==next(s['sha256']for s in snapshot if s['id']==key)
  r.fulfill(json=json.loads(path.read_text()),headers={'Access-Control-Allow-Origin':'*'})
 t.route('https://**/*',serve)
 t.goto(Path('trials.html').resolve().as_uri()+'#enrollment')
 assert '224' in t.inner_text('#stages') and t.is_hidden('#mentions')
 for i,word in enumerate(['second randomization','still in follow-up']):
  t.get_by_text('Participant flow · check counts',exact=True).nth(i).click()
  assert word in t.inner_text('#records')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert t.inner_text('#records').count('Started matches')==5
 assert not requests
 with t.expect_download()as dl:t.click('#export')
 assert json.loads(dl.value.path().read_text())['studies']==snapshot
 if len(sys.argv)>1:
  t.click('#fetch')
  t.wait_for_selector('#records article:visible')
  assert t.is_hidden('#enrollment')
  assert 'randomized twice' in t.text_content('#records')
  assert 'NOT_POSTED' not in t.text_content('#records')
  assert 'not posted' in t.text_content('#records')
  assert len(requests)==2
 t.click('#demo')
 assert t.is_visible('#mentions') and t.is_hidden('#enrollment')
 assert '4.46 to 15.10' in t.inner_text('#rawReport')
 t.get_by_label('A Responses').fill('31')
 assert t.is_hidden('#rawSave')
 t.click('#rawRun')
 assert 'direction can reverse' in t.inner_text('#rawReport')
 with t.expect_download()as dl:t.click('#rawSave')
 assert json.loads(dl.value.path().read_text())['source'] is None
 t.get_by_label('A Responses').fill('')
 t.click('#rawRun')
 assert t.is_hidden('#rawSave')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 b.close()
 print('Two trial snapshots, result posting, participant flow, export and mobile checks passed')
