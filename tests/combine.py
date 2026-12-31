from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1200,'height':950})
 t.set_default_timeout(7000)
 t.goto(Path('lab.html').resolve().as_uri()+'#combine')
 out=t.locator('#combineOutput')
 t.wait_for_selector('#combineOutput p')
 assert '4 of 25' in out.inner_text()
 if len(sys.argv)>1:t.locator('#combine').screenshot(path=sys.argv[1]+'/combined.jpg',quality=86)
 with t.expect_download() as dl:t.click('#combineSave')
 assert json.loads(dl.value.path().read_text())['result']['fits']==[15,16,17,18]
 t.fill('#combineFields input[name=meanA]','')
 assert t.is_hidden('#combineSave')
 t.click('#combineExamples button:nth-child(2)')
 assert '27 / 26' in out.inner_text()
 t.click('#combineExamples button:last-child')
 assert 'Both can agree' in out.inner_text()
 for w in [320,375,760,980]:
  t.set_viewport_size({'width':w,'height':740})
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 b.close()
