from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':360,'height':800})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(8000)
 t.goto(Path('index.html').resolve().as_uri()+'?pmid=30580676&claim=33054325')
 t.wait_for_selector('#example #next')
 assert 'Zhai' in t.inner_text('#example')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert '23 papers' in t.inner_text('#countsPanel')
 assert 'Weng' in t.inner_text('#source')
 assert 'Retracted paper' in t.inner_text('#notices')
 for pos,n in [(0,0),(1000,14),(0,0)]:
  t.locator('#rail').evaluate("(e,pos)=>{e.value=pos;e.dispatchEvent(new Event('input'))}",pos)
  assert int(t.inner_text('#numbers .blue'))==n,t.inner_text('#numbers')
  if n:assert '14 statements' in t.inner_text('#story')
 t.click('#markerProof')
 assert 'E23' in t.inner_text('#detail')
 t.click('[data-id="26338273"]')
 t.wait_for_selector('#extension summary')
 assert not errors,errors
 print('Weng three-dimensional replay, share link and retained marker passed')
 b.close()
