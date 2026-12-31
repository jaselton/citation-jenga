from pathlib import Path
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':350,'height':730})
 t.set_default_timeout(3000)
 urls=[];errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:urls.append(r.url))
 t.goto((Path('timeline.html').resolve()).as_uri())
 assert '43,045' in t.inner_text('#outcome')
 assert '6 paths' in t.inner_text('#stats')
 t.click('#twelve')
 assert t.locator('#cards article').count()==12
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.select_option('#category','later')
 assert '58 paths · 50 citing papers · 56 originals' in t.inner_text('#stats')
 t.fill('#search','42245728')
 assert t.locator('#cards article').count()==2
 with t.expect_download()as result:t.click('#export')
 assert len(json.loads(result.value.path().read_text())['records'])==2
 t.fill('#total','100')
 assert 'fits within' in t.inner_text('#outcome')
 t.select_option('#pub','2025')
 assert 'publication year first' in t.inner_text('#outcome')
 assert not errors and not [v for v in urls if v.startswith('http')]
 print('Timeline checked at 350px, grouped dates, subset export, annual estimates and local-only access')
 b.close()
