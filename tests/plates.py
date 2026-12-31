from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w in [375,1370]:
  t=b.new_page(viewport={'width':w,'height':920});t.set_default_timeout(6000)
  errors=[];requests=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
  t.goto(Path('plates.html').resolve().as_uri())
  t.wait_for_selector('#workspace')
  for i in range(6):
   t.locator('#choices button').nth(i).click()
   t.wait_for_selector('#choices button:nth-child(%d)[aria-pressed=true]'%(i+1))
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert t.evaluate("document.querySelector('#mix').getContext('2d').getImageData(20,20,1,1).data[3]===255")
   t.click('#control');t.wait_for_selector('#control[aria-pressed=true]')
   t.click('#control');t.wait_for_selector('#control[aria-pressed=false]')
  for k in ['diff','blend','blink','wipe']:t.click('#'+k)
  t.click('#origin summary')
  assert t.locator('#sources img').count()==2
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  with t.expect_download() as dl:t.click('#save')
  report=json.load(open(dl.value.path()))
  assert report['selected']==6 and len(report['pairs'])==6
  assert not errors and not requests,(errors,requests)
  t.goto(Path('plates.html').resolve().as_uri()+'#pair-2-neighbor')
  t.wait_for_selector('#choices button:nth-child(2)[aria-pressed=true]')
  assert 'Return' in t.inner_text('#control')
  t.close()
  print(w,'six cases, neighbor swaps, image modes, original files, deep link and export passed',flush=True)
 b.close()
