from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,subprocess
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=1150,height=940))
 t.set_default_timeout(6000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('citations.html').resolve().as_uri())
 assert t.locator('#records button').count()==129,errors
 t.screenshot(path='../citations.jpg')
 for kind,num in [('paired',11),('solo',118),('linked',83),('inferred',7),('missing',40)]:
  t.select_option('#kind',kind)
  assert t.locator('#records button').count()==num,(kind,t.inner_text('#total'))
 for w in [320,360,768,1150]:
  t.set_viewport_size(dict(width=w,height=840))
  for i in range(4):
   t.locator('#examples button').nth(i).click()
   t.click('#evidence button')
   assert t.locator('#records button').count()==1
   assert t.evaluate('document.body.scrollWidth<=innerWidth'),(w,i)
  for i in range(10):
   t.select_option('#jump',str(i))
   assert ('annotation' in t.inner_text('#pointer'))==(i in (5,7,8))
   assert t.evaluate('document.body.scrollWidth<=innerWidth'),(w,i)
 assert not errors,errors
 print('129 records, combined markers and 10 PDF inspections passed')
