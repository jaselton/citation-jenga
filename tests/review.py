from playwright.sync_api import sync_playwright
from pathlib import Path
import json
r=json.load(open('cases/review-ids.json'))['rows']
assert len(r)==146
printed=[x for x in r if x['origin']=='publisher']
assert len(printed)==21 and all(x['crossref']==x['xml'] for x in printed)
assert sum(bool(x['med'])and x['med']!=x['xml'] for x in printed)==19
assert sum(1 for x in printed if x['med']==x['xml'])==1
assert sum(1 for x in r if x['origin']=='crossref')==62
assert sum(1 for x in r if x['pmid'])==138
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':840})
 t.set_default_timeout(5000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('review.html').resolve().as_uri())
 assert 'landfill' in t.inner_text('#focus')
 assert '95 entries · 54' in t.inner_text('#status')
 t.get_by_role('button',name='96 / Three').click()
 t.locator('#focus').filter(has_text='zebrafish').wait_for()
 t.locator('#focus a[href="#52"]').click()
 t.locator('#focus').filter(has_text='31938022').wait_for()
 t.select_option('#choose','120')
 t.locator('#focus').filter(has_text='miR-92').wait_for()
 t.fill('#query','42245728')
 assert '19 entries' in t.inner_text('#status')
 t.locator('#cases summary').first.click()
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.fill('#query','')
 t.select_option('#filter','linked correction')
 assert '6 entries' in t.inner_text('#status')
 with t.expect_download()as d:t.click('#subset')
 assert len(json.loads(d.value.path().read_text()))==6
 assert not errors,errors
 print('146 source references, 95 comparisons, scoped export, mobile and linked cases passed')
 b.close()
