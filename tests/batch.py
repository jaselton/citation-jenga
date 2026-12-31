from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':350,'height':780})
 t.set_default_timeout(5000)
 calls=[];errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:calls.append(r.url))
 t.goto(Path('batch.html').resolve().as_uri())
 t.click('#example')
 t.wait_for_selector('#results article')
 print(t.inner_text('#message'))
 assert t.locator('#results article').count()==6
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 with t.expect_download()as result:t.click('#download')
 saved=json.loads(result.value.path().read_text())['records']
 assert [r['status']for r in saved]==['original','notice','conflict','original','mixed','original']
 assert len(saved[3]['hits'])==2 and saved[3]['hits'][0]['warning']
 t.fill('#ids','no identifiers')
 t.click('#go')
 assert 'No usable' in t.inner_text('#message')and t.is_hidden('#output')
 if len(sys.argv)>1:
  t.set_input_files('#xml',sys.argv[1])
  t.wait_for_selector('#results article')
  t.select_option('#group','conflict')
  assert '30683853' in t.inner_text('#results')
  print(t.inner_text('#message'))
 t.locator('summary').filter(has_text='second source').click()
 t.click('#gap')
 t.locator('#message').filter(has_text='5 of 5').wait_for()
 assert '2024-11-27' in t.inner_text('#results')
 t.uncheck('#supplement')
 t.locator('#message').filter(has_text='0 of 5').wait_for()
 t.check('#supplement')
 t.locator('#message').filter(has_text='5 of 5').wait_for()
 t.locator('summary').filter(has_text='identifier pairs').click()
 t.click('#pairDemo')
 t.locator('#pairSummary').filter(has_text='1 agree · 2 differ').wait_for()
 t.select_option('#group','pair')
 assert t.locator('#results article').count()==2
 assert 'same title' in t.inner_text('#results') and 'different MED title' in t.inner_text('#results')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.locator('summary').filter(has_text='one notice').click()
 t.click('#groupDemo')
 t.locator('#message').filter(has_text='4 of 4').wait_for()
 assert 'One notice covers 20 papers' in t.inner_text('#results')
 assert 'Read entry 13' in t.inner_text('#results')
 assert 'One notice covers 10 papers' in t.inner_text('#results')
 assert t.locator('#results article').count()==4
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert not errors and not any(x.startswith('http')for x in calls)
 t.click('#clear');assert t.is_hidden('#output')
 b.close()
