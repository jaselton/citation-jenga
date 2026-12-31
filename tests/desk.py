import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width in (320,390,1320):
  t=b.new_page(viewport={'width':width,'height':850})
  t.set_default_timeout(6000)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
  t.goto(Path('desk.html').resolve().as_uri())
  t.click('#demo')
  assert '6 notes · 3 pairs' in t.inner_text('#counts')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  t.select_option('#filter','decision')
  t.select_option('#list select','Check source')
  t.fill('#list textarea','<img src="https://invalid.example">')
  with t.expect_download() as dl:t.click('#save')
  path=dl.value.path()
  t.click('#clear')
  assert not t.is_visible('#desk')
  t.set_input_files('#files',str(path))
  t.wait_for_selector('#desk')
  assert '2 undecided' in t.inner_text('#counts')
  t.select_option('#filter','decision')
  assert t.input_value('#list select')=='Check source'
  assert t.input_value('#list textarea').startswith('<img')
  books=json.loads(path.read_text())['books']
  books[1]['entries'][0]['claim']='<img src="https://invalid.example">'
  books[1]['entries'][1]['target']={'id':'1234'}
  t.set_input_files('#files',[dict(name=str(i)+'.json',mimeType='application/json',buffer=json.dumps(doc).encode()) for i,doc in enumerate(books)])
  t.wait_for_function("document.getElementById('counts').textContent.includes('2 unpaired')")
  assert t.locator('#list img').count()==0
  t.select_option('#filter','single')
  assert t.locator('#list article').count()==2
  assert not errors and not requests,(errors,requests)
  t.close()
  print(width,'local comparison, imported notes, log, isolation and layout passed')
 b.close()
