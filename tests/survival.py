from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,numpy as np,hashlib
root=Path.cwd()
url=(root/'survival.html').as_uri()
# Independent fit using the residual projection matrix for the Q and tau terms.
def check(rows,s):
 y,se=np.array(rows).T
 V=np.diag(se**2);D=np.linalg.inv(V)
 x=np.ones(len(y));w=D@x
 P=D-np.outer(w,w)/(x@w)
 q=y@P@y
 tau=max(0,(q-len(y)+1)/np.trace(P))
 W=np.linalg.inv(V+tau*np.eye(len(y)))
 var=1/(x@W@x)
 np.testing.assert_allclose([s[k]for k in ('hr','lo','hi')],np.exp(var*x@W@y+np.array([0,-1.96,1.96])*np.sqrt(var)),rtol=1e-11)
 np.testing.assert_allclose([s['Q'],s['tau2']],[q,tau],atol=1e-10)
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1360,'height':985},reduced_motion='reduce')
 t.set_default_timeout(16000)
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http')else None)
 t.goto(url)
 t.wait_for_selector('#pull:enabled')
 assert t.is_visible('#view'),errors
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/survival.jpg',quality=90)
 for key in ['joseph','griffin','perseus','cassiopeia']:
  t.select_option('#choice',key)
  assert 'below 1' in t.inner_text('#headline')
  t.click('#pull')
  assert t.input_value('#rail')=='1000'
  assert t.locator('.changed').count()==int(key in ['joseph','perseus'])
  assert t.evaluate("Array.from(document.querySelectorAll('.track i')).every(b=>b.getBoundingClientRect().left>=b.parentElement.getBoundingClientRect().left-1 && b.getBoundingClientRect().right<=b.parentElement.getBoundingClientRect().right+1)")
  with t.expect_download()as dl:t.click('#save')
  d=json.loads(dl.value.path().read_text())
  assert d['pulled'] and d['selected']==key
  if len(sys.argv)>2:assert hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()==d['study']['pdfHash']
  for c in d['comparisons']:
   for stage in ('before','after'):
    vals=[r[c['endpoint']] for r in d['study']['rows']if(not c['subset']or r['key']!='cassiopeia')and(stage=='before'or r['key']!=key)]
    check(vals,c[stage])
  t.click('#share');assert t.input_value('#address').endswith('?remove='+key+'&after=1')
  t.click('#reset');assert not t.locator('.changed').count()
 t.goto(url+'#endpoints')
 t.wait_for_selector('#verdict h3')
 assert 'Only the other' in t.inner_text('#verdict')
 assert '1.9 points' in t.inner_text('#verdict')
 for w in [320,390,768,1360]:
  t.set_viewport_size({'width':w,'height':985})
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 if len(sys.argv)>1:t.locator('#endpoints').screenshot(path=sys.argv[1]+'/endpoints.jpg',quality=88)
 with t.expect_download()as dl:t.click('#exportGap')
 d=json.loads(dl.value.path().read_text())
 assert d['source']['table']==18
 if len(sys.argv)>3:
  import fitz
  pdf=Path(sys.argv[3])
  assert hashlib.sha256(pdf.read_bytes()).hexdigest()==d['source']['sha256']
  doc=fitz.open(pdf)
  for n,keys in [(76,['pfsA','pfsB']),(77,['osA','osB']),(114,['claim'])]:
   for key in keys:assert d['inputs'][key] in doc[n-1].get_text()
 t.select_option('#label','pfs')
 assert 'stated outcome' in t.inner_text('#verdict')
 with t.expect_download()as dl:t.click('#exportGap')
 assert json.loads(dl.value.path().read_text())['source'] is None
 t.fill('#claim','')
 assert t.is_disabled('#exportGap')
 t.click('#backToTrial')
 assert 'Only the other' in t.inner_text('#verdict')
 t.goto(url+'#intervals')
 t.wait_for_selector('#assumption')
 for level,lost in [('95',0),('91',1)]:
  t.select_option('#assumption',level)
  t.click('#tryCase')
  assert t.locator('.changed').count()==lost
  assert ('0.997' if not lost else '1.088') in t.inner_text('#chart')
  t.click('#share')
  u=t.input_value('#address')
  assert u.endswith('?remove=perseus&level='+level+'&after=1')
  t.goto(u)
  t.wait_for_selector('#pull:enabled')
  assert t.locator('.changed').count()==lost
  with t.expect_download()as dl:t.click('#save')
  d=json.loads(dl.value.path().read_text())
  assert d['level']==level and d['activeRows']!=d['study']['rows']
  t.click('#setting')
  assert t.is_visible('#assumption')
 t.goto(url+'?remove=joseph&after=1')
 t.wait_for_selector('.changed')
 assert '1.138' in t.inner_text('.changed')
 for w in [320,390,768]:
  t.set_viewport_size({'width':w,'height':844})
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 t.set_viewport_size({'width':1360,'height':985})
 t.emulate_media(reduced_motion='no-preference')
 t.click('#reset')
 t.click('#pull')
 t.wait_for_selector('.changed')
 t.click('#pause')
 t.locator('#rail').evaluate("e=>{e.value=675;e.dispatchEvent(new Event('input'))}")
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/survival-after.jpg',quality=90)
 t.goto((root/'index.html').as_uri()+'?pmid=40082415')
 t.wait_for_url('**/survival.html')
 assert not errors and not requests,(errors,requests)
 b.close()
 print('All 32 pooled estimates, animated and reduced motion, export, share, route and layout passed')
