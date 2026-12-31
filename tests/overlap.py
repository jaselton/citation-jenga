from pathlib import Path
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':375,'height':820})
 t.set_default_timeout(9000)
 errors=[]
 t.on('pageerror',lambda x:errors.append(str(x)))
 t.goto(Path('lab.html').resolve().as_uri()+'#overlapping')
 assert t.locator('#tiles span').count()==25,errors
 assert '4.9' in t.inner_text('#estimate')
 t.click('#discard')
 assert '6.4' in t.inner_text('#estimate')
 t.click('#discard')
 assert '4.9' in t.inner_text('#estimate')
 t.goto(Path('index.html').resolve().as_uri()+'?pmid=35026158')
 t.click('#overlap summary')
 boxes=t.locator('#overlap input')
 for i in [1,5]:boxes.nth(i).check()
 assert '5 reports' in t.inner_text('#overlap')
 t.fill('#overlap textarea','Example only')
 with t.expect_download() as d:t.get_by_text('Save comparison',exact=True).click()
 r=json.loads(d.value.path().read_text())
 assert [v['row'] for v in r['excluded']]==[2,6] and r['reason']=='Example only'
 for i in [0,2,3,4]:boxes.nth(i).check()
 assert 'Keep at least two' in t.inner_text('#overlap')
 assert t.evaluate('document.documentElement.scrollWidth')<=375
 t.locator('#overlap button').first.click()
 assert not t.locator('#overlap input:checked').count()
 assert not errors,errors
 print('25 to 19, pooled exclusions, invalid scenario, restore and export passed')
 b.close()
