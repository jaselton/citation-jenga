from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,gzip,sys
def file(name,body):
 return dict(name=name,mimeType='text/csv',buffer=body.encode())
def decode(link):
 return json.loads(gzip.decompress(base64.urlsafe_b64decode(link.split('.')[-1]+'===')))
def rail(t,v):
 t.locator('#rail').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))}",v)
def report(t):
 t.wait_for_function("document.querySelector('#status').classList.contains('error') || (!document.querySelector('#report').hidden && !document.querySelector('#submit').disabled)")
 assert t.is_visible('#report'),t.inner_text('#status')
def link(t):
 t.wait_for_function("document.querySelector('#shareURL').value.length>0||/invalid|error|unavailable/i.test(document.querySelector('#copyMessage').textContent)")
 v=t.input_value('#shareURL')
 assert v.startswith('https://jaselton.github.io/citation-jenga/replay-v1.1.html#v1.'),t.inner_text('#copyMessage')
 return v
def share(t):
 t.click('#share')
 return link(t)
def replay(v):
 page=new()
 page.goto(Path('replay-v1.1.html').resolve().as_uri()+'#'+v.split('#')[1])
 return page
def evidence(t):
 return [t.inner_text(x)for x in ['#stats','#effect','#legend','#count','#title','#entries']]
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 errs=[];requests=[]
 def new():
  t=b.new_page(viewport={'width':1150,'height':905})
  t.set_default_timeout(18000)
  t.on('pageerror',lambda e:errs.append(str(e)))
  t.on('request',lambda r:requests.append(r.url)if r.url.startswith('http')else None)
  return t
 t=new()
 t.goto(Path('investigate.html').resolve().as_uri())
 report(t)
 t.locator('#filters button',has_text='Source loss').click()
 rail(t,520)
 before=evidence(t)
 v=share(t);print('Jiang',len(v),flush=True)
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/share.jpg',quality=85)
 u=replay(v);report(u)
 assert before==evidence(u)
 u.click('#reset');rail(u,1000);assert '18 claims lost' in u.inner_text('#effect')
 u.close();t.click('#closeShare')
 t.click('[data-demo="example:trials"]');report(t)
 t.select_option('[aria-label="Omit study"]','3')
 rail(t,1000);before=evidence(t)
 u=replay(share(t));report(u)
 assert evidence(u)==before and u.input_value('[aria-label="Omit study"]')=='3'
 u.close();t.click('#closeShare')
 secret='CONFIDENTIAL_X9'
 f=file(secret+'.csv','id,value\n'+secret+',12\nb,12\nc,1')
 t.set_input_files('#file',f);report(t)
 rail(t,1000);before=evidence(t)
 t.set_viewport_size({'width':375,'height':820})
 v=share(t);private=decode(v)
 assert set(private)=={'v','mode','created','fingerprint','view'} and secret not in str(private)
 assert private['mode']=='file' and not t.is_checked('#include')
 assert t.evaluate("document.getElementById('shareDialog').scrollWidth<=document.getElementById('shareDialog').clientWidth")
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/share-private.jpg',quality=88)
 u=replay(v)
 u.wait_for_selector('#empty button')
 assert not u.is_visible('#report')
 u.set_input_files('#file',file('test.csv','x,y\n3,4'))
 u.wait_for_selector('#status.error');assert 'does not match'in u.inner_text('#status')
 u.set_input_files('#file',f);report(u)
 assert before==evidence(u)
 u.click('#clear');assert '#'not in u.url and not u.is_visible('#report')
 u.close()
 t.check('#include')
 assert t.input_value('#shareURL')==''and t.is_disabled('#copy')
 t.check('#shareConsent')
 v=link(t);data=decode(v)
 assert data['mode']=='report' and 'rows'not in data['data']['sheets'][0]
 u=replay(v);report(u);assert before==evidence(u)
 u.click('#reset');assert '1'in u.inner_text('#stats')
 u.close();t.click('#closeShare')
 v2=share(t);assert decode(v2)['mode']=='file';t.click('#closeShare')
 u=replay(v[:-10]);u.wait_for_selector('#status.error');assert not u.is_visible('#report');u.close()
 t.set_input_files('#file',file('study.csv','study,a,n,c,m\nA,15,100,11,95\nB,3,40,7,57\nC,12,150,10,130'))
 report(t);t.select_option('[aria-label="Omit study"]','2');rail(t,1000);before=evidence(t)
 t.click('#share');t.check('#include');t.check('#shareConsent')
 u=replay(link(t));report(u);assert before==evidence(u)
 u.close();t.click('#closeShare')
 assert not errs and not requests,(errs,requests)
 t.route('https://**/*',lambda route:route.abort())
 t.fill('#query','10.1038/leu.2015.240');t.click('#submit');report(t);rail(t,1000)
 before=evidence(t);v=share(t);print('Stored DOI snapshot',len(v),flush=True)
 requests.clear();u=replay(v);report(u)
 assert before==evidence(u),[(i,x[:95],y[:95]) for i,(x,y) in enumerate(zip(before,evidence(u))) if x!=y]
 assert not errs and not requests,(errs,requests)
 u.close()
 u=replay('#case/jiang');report(u);assert '175'in u.inner_text('#stats')
 u.goto(Path('replay-v1.html').resolve().as_uri()+'#case/trials')
 u.wait_for_selector('[aria-label="Omit study"]')
 assert not requests and not errs,(errs,requests)
 b.close()
 print('Pinned case, filter, trial, private file gate, wrong file, explicit sharing, tamper detection and snapshot replay passed.')
