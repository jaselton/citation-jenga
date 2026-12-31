import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import parse_qs,urlparse
root=Path(__file__).resolve().parents[1]
cases=json.loads((root/'cases/identity.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome');t=b.new_page(viewport={'width':355,'height':730})
 t.set_default_timeout(3500)
 calls=[];errors=[]
 t.on('pageerror',lambda err:errors.append(str(err)))
 def lookup(route):
  q=parse_qs(urlparse(route.request.url).query)['query'][0]
  assert route.request.headers.get('referer') is None
  calls.append(q)
  r=cases[0]['left' if q.startswith('EXT_ID:') else 'right']
  route.fulfill(json={'hitCount':1,'resultList':{'result':[r]}})
 t.route('https://www.ebi.ac.uk/**',lookup)
 t.goto((root/'identity.html').as_uri())
 for i in range(4):
  t.locator('#examples button').nth(i).click()
  assert ('linked by' if i==2 else 'different') in t.inner_text('#status')
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.click('summary')
 xml=b'<article><back><ref-list><ref><article-title>LOCAL ONLY</article-title><pub-id pub-id-type="pmid">30683853</pub-id><pub-id pub-id-type="doi">10.1038/s41419-019-1300-3</pub-id></ref><ref/></ref-list></back></article>'
 def upload(raw):
  t.set_input_files('#upload',{'name':'example.xml','mimeType':'application/xml','buffer':raw})
 upload(xml);t.locator("#report").filter(has_text="1 paired").wait_for()
 assert not calls
 t.click('#check');t.locator("#status").filter(has_text="different").wait_for()
 assert len(calls)==2 and all('LOCAL' not in q for q in calls)
 assert '27685632' in t.inner_text('#records') and 'Retraction notice' in t.inner_text('#records')
 t.fill('#pmid','1');assert not t.inner_text('#records')
 t.click('#clear');upload(b'<!DOCTYPE article [<!ENTITY x "test">]><article/>')
 t.locator("#report").filter(has_text="custom entities").wait_for()
 if len(sys.argv)>1:
  upload(Path(sys.argv[1]).read_bytes())
  t.wait_for_selector('#refs')
  t.select_option('#refs',index=next(i for i,v in enumerate(t.locator('#refs option').all_text_contents()) if v.startswith('63. ')))
  assert t.input_value('#pmid')=='30683853' and t.input_value('#doi')=='10.1038/s41419-019-1300-3'
 assert not errors and len(calls)==2,errors
 print('Offline examples, local import, online request isolation with mocked responses, mobile and clearing passed')
 b.close()
