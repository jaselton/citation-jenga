from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':830})
 t.set_default_timeout(6000)
 calls=[];errors=[]
 t.on('request',lambda r:calls.append(r.url))
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('plots.html').resolve().as_uri())
 t.locator('#hint').filter(has_text='15 points').wait_for()
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 def report():
  with t.expect_download()as d:t.click('#save')
  return json.loads(d.value.path().read_text())
 for i in range(8):
  t.select_option('#panel',str(i))
  r=report()
  w=r['workbook']
  assert round(w['mean']+w['sd'],5)==r['line'] and w['largestPixelError']<1.33
  assert r['n']==15 and abs(r['mean']+r['sd']-r['line'])<2*r['pixel'],r
  assert abs(r['mean']-r['line'])>90*r['pixel']
  if i==0 and len(sys.argv)>1:
   t.set_viewport_size({'width':1200,'height':860})
   t.evaluate('window.scrollTo(0,0)')
   t.screenshot(path=sys.argv[1]+'/plot.jpg',quality=82)
   t.set_viewport_size({'width':360,'height':830})
 assert '9 of 15' in t.inner_text('#total')
 t.click('#signed');assert '15 of 15' in t.inner_text('#total')
 t.click('#absolute');assert t.inner_text('#bars').count('outside')==6
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.set_input_files('#file','cases/plots/g1.png')
 t.locator('#hint').filter(has_text='Click tick').wait_for()
 for y in [30,150,60,120]:t.locator('#chart').click(position={'x':70,'y':y})
 r=report()
 assert r['n']==2 and abs(r['mean']-.5)<.01
 t.click('#undo');assert t.is_disabled('#save')
 t.click('#forget');assert t.locator('#panel option').count()==8
 assert not errors and not any(x.startswith('http')for x in calls),errors
 print('Eight plots, calibration, export, undo, forget and local checks passed')
 b.close()
