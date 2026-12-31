from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import unquote
import json
a,b=json.load(open('cases/version-pair.json'))
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome')
 t=browser.new_page(viewport={'width':360,'height':810})
 errors=[]
 t.on('pageerror',lambda e:errors.append(e))
 requests=[]
 def serve(route):
  url=unquote(route.request.url)
  requests.append(url)
  data=a if url.endswith(a['DOI']) else b
  route.fulfill(json={'status':'ok','message-type':'work','message':data},headers={'Access-Control-Allow-Origin':'*'})
 t.route('https://api.crossref.org/**',serve)
 link=Path('versions.html').resolve().as_uri()
 t.goto(link)
 assert not requests
 assert '9 shared' in t.inner_text('#counts')
 assert 'Morandi' in t.inner_text('#groups')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 with t.expect_download() as download:t.click('#save')
 assert len(json.load(open(download.value.path()))['onlyB'])==10
 t.goto(link+'?a='+b['DOI']+'&b='+a['DOI'])
 assert not requests and t.is_hidden('#result')
 t.click('#go');t.wait_for_selector('#result')
 assert 'B is a preprint' in t.inner_text('#relationship')
 t.fill('#filter','02722')
 assert t.locator('#groups p').count()==1
 t.fill('#b','10.4444/incorrect')
 assert t.is_hidden('#result')
 t.click('#go');t.get_by_text('DOI mismatch',exact=False).wait_for()
 assert not errors,errors
 browser.close()
 print('Mobile, offline example, export, manual lookup, reverse link and response identity passed.')
