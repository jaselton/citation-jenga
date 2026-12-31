import hashlib,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1])
assert hashlib.sha256(file.read_bytes()).hexdigest()=='5b4047ad63c903051d7467da4588004873b3ce424a8be634a8fa9a114dc52c7d'
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':320,'height':780})
 t.set_default_timeout(6000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('lab.html').resolve().as_uri()+'#register')
 t.set_input_files('#register-first',file)
 t.click('#register-trend > summary')
 t.wait_for_selector('#register-stats h3')
 for mode,checks in [('all',['1 of 57','2 of 27','22 of 56','92 of 140','168 of 220','Both tools · 2','Seed 42 in summary · 2','MATLAB 31','NumPy 29']),('regrets',['2 omitted','167 of 219']),('unnoted',['8 omitted','166 of 218'])]:
  t.select_option('#register-filter',mode)
  s=t.inner_text('#register-stats')
  for part in checks:assert part in s,(part,s[:280])
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.click('#register-clear')
 assert not t.locator('#register-stats h3').count()
 assert not errors,errors
 b.close()
 print('500 unique records, five bins, overlapping terms, explicit seeds and two exclusions passed')
