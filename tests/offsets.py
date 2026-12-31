from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':850});t.set_default_timeout(5000)
 t.goto(Path('lab.html').resolve().as_uri()+'#bibliography')
 t.click('#shifted > summary')
 assert '32 of 55' in t.inner_text('#offsetDemo')
 t.set_input_files('#article-file',Path(sys.argv[1]).resolve())
 t.click('#offset')
 assert '32 of 55' in t.inner_text('#report')
 t.click('#report summary')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 with t.expect_download() as dl:t.click('#report button')
 saved=json.load(open(dl.value.path()))
 assert saved['earlier']==32 and saved['aligned']==2
 t.select_option('#topic','1')
 assert not t.inner_text('#report')
 t.click('#article-clear')
 assert t.is_hidden('#offset')
 print('Uploaded JATS and archived checks agree. Mobile layout, export and clear passed.')
 b.close()
