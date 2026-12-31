from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1220,'height':950})
 t.set_default_timeout(7000)
 t.goto(Path('figures.html').resolve().as_uri())
 t.click('#marks summary')
 t.click('#right')
 assert 'A first' in t.inner_text('#markMessage')
 for point in [(42,32),(277,32),(220,45),(99,45),(150,170),(172,174)]:
  for name,v in zip('XY',point):t.fill('#mark'+name,str(v))
  t.click('#addMark')
 assert '5.00 px' in t.inner_text('#markMessage')
 assert t.is_disabled('#angle') and t.is_hidden('#sliders')
 t.click('#alternate')
 assert t.input_value('#mix')=='0'
 t.click('#alternate')
 assert t.input_value('#mix')=='100'
 t.click('#restoreBlend')
 assert t.input_value('#mix')=='50'
 if len(sys.argv)>1:t.locator('#viewer').screenshot(path=sys.argv[1]+'/landmarks.jpg',quality=90)
 def save():
  with t.expect_download() as d:t.click('#save')
  return json.load(open(d.value.path()))
 a=save()
 assert a['landmarks']['checks'][0]['error']==5
 t.click('#undoMark')
 t.fill('#markX','169')
 t.fill('#markY','170')
 t.click('#addMark')
 other=save()
 assert a['matrix']==other['matrix'] and other['landmarks']['checks'][0]['error']==0
 t.click('#clearMarks')
 assert t.is_enabled('#angle') and 'landmarks' not in save()
 for w in [320,375,820]:
  t.set_viewport_size({'width':w,'height':820})
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.click('#left')
 assert 'B point 1' in t.inner_text('#markMessage')
 t.click('#reset')
 assert not t.is_visible('#viewer')
 b.close()
