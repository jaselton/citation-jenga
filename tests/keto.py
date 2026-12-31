from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1260,'height':940})
 t.set_default_timeout(16000)
 errors=[];req=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda x:req.append(x.url))
 t.goto(Path('index.html').resolve().as_uri()+'?pmid=40192608&claim=40385902')
 t.wait_for_selector('#example #next')
 assert 'Klement' in t.inner_text('#example')
 assert 'plaque' in t.inner_text('#source')
 assert 'Eleven records' in t.text_content('#countsPanel')
 assert 'Retraction' in t.text_content('#notices summary')
 assert '42206798' in t.text_content('#notices')
 assert 'batch.html' in t.locator('#example a').get_attribute('href')
 t.click('#prev')
 assert 'Anagnostou' in t.inner_text('#example')
 t.click('#caseLink')
 assert '41493485' in t.input_value('#permalink')
 t.keyboard.press('Escape')
 for pos,n in [(0,0),(1000,2),(0,0)]:
  t.locator('#rail').evaluate("(e,pos)=>{e.value=pos;e.dispatchEvent(new Event('input'))}",pos)
  assert int(t.inner_text('#numbers .blue'))==n,t.inner_text('#numbers')
  if n:assert 'Two statements' in t.inner_text('#story')
 t.evaluate('window.scrollTo({top:0,behavior:"instant"})')
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/keto.jpg',quality=86)
 for w in (320,390,750,980):
  t.set_viewport_size({'width':w,'height':900})
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 assert not errors and not any(r.startswith('http')for r in req),(errors,req[:3])
 t.click('[data-id="26338273"]')
 t.wait_for_selector('#extension summary')
 b.close()
 print('KETO-CTA case, both losses, registry, rewind, narrow screens, local links passed')
