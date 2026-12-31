import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1200,'height':820})
 t.set_default_timeout(9000)
 t.goto(Path('tools.html').resolve().as_uri())
 links=t.locator('a:not(#groups a)').evaluate_all('els=>els.map(a=>a.href)')
 for url in links:
  u=urlparse(url);page=Path(u.path)
  assert page.exists(),u
  if u.fragment:assert 'id="'+u.fragment+'"'in page.read_text(),u
 assert t.locator('.row').count()==43
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/directory.jpg',quality=80)
 t.fill('#filter','grant')
 assert t.locator('.row').count()==1
 t.fill('#filter','zzzzzz')
 assert t.is_visible('#empty')
 t.click('#clear')
 t.wait_for_selector('.row')
 found=[]
 for key in ('papers','data','figures','numbers','reviews','trials'):
  t.click('#groups a[href="#'+key+'"]')
  t.wait_for_selector('#groups a[aria-current=true][href="#'+key+'"]')
  found+=t.locator('.row').evaluate_all('els=>els.map(a=>a.href)')
 assert sorted(found)==sorted(links[-43:])
 t.go_back()
 t.wait_for_selector('#groups a[aria-current=true][href="#reviews"]')
 t.fill('#filter','grant')
 assert t.is_visible('#empty')
 t.click('#clear')
 t.wait_for_selector('#groups a[aria-current=true][href="#all"]')
 assert t.locator('.row').count()==43
 for width in (320,360,390,768,980):
  t.set_viewport_size({'width':width,'height':820})
  assert t.evaluate('document.body.scrollWidth<=innerWidth'),width
 t.goto(Path('index.html').resolve().as_uri())
 t.wait_for_selector('#example #next')
 for width in (320,360,390,768,980,1340):
  t.set_viewport_size({'width':width,'height':820})
  assert t.evaluate('document.body.scrollWidth<=innerWidth'),width
  if len(sys.argv)>1 and width==360:t.screenshot(path=sys.argv[1]+'/compact.jpg',quality=80)
 t.click('a.directory');t.wait_for_selector('#filter')
 b.close()
