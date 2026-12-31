from pathlib import Path
import json,sys,hashlib
from playwright.sync_api import sync_playwright
if len(sys.argv)>1:
 for name,sha in [('PMC11568217','ab4015d59ecb94bdbdaae5061daeb32c58c4e12f68dd7c0df3efef6aa975e268'),('PMC11251823','927724b6b79ece40098ec37fbd576fae6631e47f3f7babf7279cb93103809380')]:
  assert hashlib.sha256((Path(sys.argv[1])/(name+'.pdf')).read_bytes()).hexdigest()==sha
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':320,'height':830})
 t.set_default_timeout(6500)
 err=[];req=[]
 t.on('pageerror',lambda e:err.append(str(e)))
 t.on('request',lambda r:req.append(r.url)if r.url.startswith('http')else None)
 t.goto(Path('lab.html').resolve().as_uri()+'#prose')
 t.click('#numericDemo')
 assert '5 recognized · 4 to inspect' in t.inner_text('#numericStatus')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.locator('#numericRows article').filter(has_text='0.19, p = 0.97').locator('button').click()
 assert t.input_value('#stat-kind')=='F' and t.input_value('#stat-value')=='0.19'
 assert 'disagree' in t.inner_text('#stat-result')
 t.fill('#numericText','sensitive <img src=x> t(4;14)')
 assert t.is_hidden('#numericSave')
 t.click('#numericRun')
 assert 'No supported' in t.inner_text('#numericStatus')
 t.fill('#numericText','sensitive <img src=x> z=2,p=.046')
 t.click('#numericRun')
 with t.expect_download()as dl:t.click('#numericSave')
 s=dl.value.path().read_text()
 assert 'sensitive' not in s and len(json.loads(s)['checks'])==1
 t.click('#numericClear')
 assert t.input_value('#numericText')==''
 assert not req and not err,(req,err)
 b.close()
 print('Prose checks, exclusions, calculator, export privacy and mobile passed')
