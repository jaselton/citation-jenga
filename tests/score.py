from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1150,'height':830})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(Path('lab.html').resolve().as_uri()+'#score')
 assert t.locator('#paperDots i').count()==143,errors
 assert '53.6%' in t.inner_text('#scoreReport')
 t.locator('#score').screenshot(path='../score.jpg')
 t.select_option('#criterion','approx')
 assert '73.5%' in t.inner_text('#scoreReport')
 t.select_option('#domain','education')
 assert '2 papers shared' in t.inner_text('#scoreReport')
 t.click('#score details:last-child summary')
 t.fill('#ownCounts','paper,listed,precise,approximate,miss\nA,yes,3,0,1\nB,no,0,1,0\nC,yes,0,0,0')
 t.click('#useCounts')
 assert '87.5%' in t.inner_text('#scoreReport')
 assert t.is_hidden('#whyScore')
 t.click('#forgetCounts')
 assert not t.input_value('#ownCounts')
 assert t.locator('#paperDots i').count()==143
 for width in [320,375,420,820]:
  t.set_viewport_size(dict(width=width,height=840))
  assert t.evaluate('document.querySelector("#score").scrollWidth<=document.querySelector("#score").clientWidth'),width
 assert not errors,errors
 print('SCORE filters, custom rows, reset, and four mobile widths passed')
