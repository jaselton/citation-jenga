from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':390,'height':880})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(8000)
 t.goto(Path('index.html').resolve().as_uri()+'?pmid=30936716&claim=32764971')
 t.wait_for_selector('#example #next')
 assert 'Chen' in t.inner_text('#example')
 assert t.is_visible('#view')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert '7 with passages' in t.inner_text('#countsPanel')
 assert 'Zhao' in t.inner_text('#source')
 assert t.locator('#example a').get_attribute('href')=='./zhao.html'
 for pos,n in [(0,0),(1000,4),(0,0)]:
  t.locator('#rail').evaluate("(e,pos)=>{e.value=pos;e.dispatchEvent(new Event('input'))}",pos)
  assert int(t.inner_text('#numbers .blue'))==n,t.inner_text('#numbers')
  if n:assert 'Four papers' in t.inner_text('#story')
 t.click('#prev');assert 'Gao' in t.inner_text('#example')
 t.click('#caseLink')
 assert '33665162' in t.input_value('#permalink')
 t.keyboard.press('Escape')
 t.click('[data-id="26338273"]')
 t.wait_for_selector('#extension summary')
 assert not errors,errors
 print('Zhao 3D, restored pull, two claim deep links and return to Jiang passed')
 b.close()
