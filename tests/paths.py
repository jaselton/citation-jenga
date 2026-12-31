from pathlib import Path
from playwright.sync_api import sync_playwright
import json,collections
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'cases/paths.json').read_text())
notes=json.loads((root/'cases/path-notes.json').read_text())
assert len(data)==len({r['id'] for r in data})==499
assert {r['notice']for r in data if r.get('notice')}==set(notes['notices'])
assert set(notes['overlap'])=={r['id']for r in data if len(r['edges'])>1}
edges=[e for r in data for e in r['edges']]
assert collections.Counter(e['status'] for e in edges)==dict(linked=321,range=21,conflict=1,listed=1,unavailable=161)
assert sum(len(e.get('markers',[])) for e in edges)==429
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':780})
 errors=[];t.on('pageerror',lambda err:errors.append(str(err)))
 t.set_default_timeout(3000)
 uri=(root/'paths.html').as_uri()
 t.goto(uri)
 def check(n,m):
  print(t.inner_text('#count'))
  assert t.inner_text('#count').startswith(str(n)+' paper') and '· '+str(m)+' path' in t.inner_text('#count')
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.locator('summary').filter(has_text='sample could').click()
 assert '340 of 499' in t.inner_text('#coverage')
 assert '16 of 505' in t.inner_text('#coverage')
 check(10,16)
 t.click('#reset');check(499,505)
 t.click('#more');assert t.locator('#hits article').count()==36
 t.select_option('#scope','notice');check(15,16)
 t.click('#more');assert t.locator('aside').count()==15 and 'unverified' in t.inner_text('#hits')
 t.select_option('#scope','multi');check(6,12)
 t.select_option('#source','30134915');check(6,6)
 with t.expect_download() as download:t.click('#download')
 records=json.loads(download.value.path().read_text())['records']
 assert len(records)==6 and all(len(row['edges'])==1 for row in records)
 t.goto(uri+'#30683847')
 t.wait_for_function("document.querySelector('#query').value==='30683847'")
 check(1,1)
 assert 'Deposited DOI' in t.inner_text('#hits')
 t.click('#reset');check(499,505)
 assert not errors,errors
 b.close()
