from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,subprocess,collections,hashlib
with sync_playwright()as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=340,height=840))
 t.set_default_timeout(8000)
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http')else None)
 t.goto(Path('batch.html').resolve().as_uri()+'#named')
 assert t.is_visible('#trialExample'),errors
 assert t.locator('#trialExample option').count()==10
 for i in range(10):
  t.select_option('#trialExample',index=i)
  assert t.locator('#trialCard strong').count()==2
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),i
 assert 'Change of subject' in t.text_content('#trialCard')
 t.click('#ikema > summary')
 for i,values in enumerate([['43 / 177 (24.3%)','8 / 177 (4.5%)','26 / 122 (21.3%)','2 / 122 (1.6%)'],['36 / 177','9 / 177','9 / 122','0 / 122'],['53 / 177','4 / 177','29 / 122','10 / 122']]):
  t.select_option('#outcome',index=i)
  assert all(s in t.inner_text('#measures')for s in values)
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.click('#ikema > summary')
 t.set_viewport_size({'width':1170,'height':820})
 t.select_option('#trialExample',index=3)
 t.locator('#named').evaluate('el=>el.scrollIntoView()')
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/named-review.jpg',quality=90)
 def para(s,ref='r2'):
  return '<p>'+s+' [<xref ref-type="bibr" rid="'+ref+'">'+ref[-1]+'</xref>]</p>'
 xml='<article><body><sec id="s">'+para('The ICARIA-MM study')+para('The IKEMA trial vs. CANDOR.')+para('The IKEMA study')+'<table-wrap>'+para('The MAIA study')+'</table-wrap></sec></body><back><ref-list><ref id="r2"><label>2</label><mixed-citation><article-title>Results of IKEMA</article-title><pub-id pub-id-type="pmid">34097854</pub-id></mixed-citation></ref></ref-list></back></article>'
 t.set_input_files('#xml',dict(name='study.xml',mimeType='text/xml',buffer=xml.encode()))
 t.wait_for_selector('#trialResults')
 assert 'ICARIA in prose' in t.inner_text('#trialResults'),t.inner_text('#trialResults')
 with t.expect_download()as event:t.click('#download')
 report=json.loads(event.value.path().read_text())['trialNames']
 assert len(report['flags'])==1 and report['same']==1 and report['multiple']==1,report
 t.click('#clear')
 assert not t.locator('#trialResults').count()and not errors and not requests
 print('Ten cases, local JATS, comparisons, clearing and export passed')
 if len(sys.argv)>2:
  t.goto('about:blank')
  if len(list(Path(sys.argv[2]).glob('*.xml')))==194:
   manifest=json.loads(Path('cases/trial-sample.json').read_text())
   assert hashlib.sha256(Path('tests/named-trials-v1.js').read_bytes()).hexdigest()==manifest['ruleSHA256']
   for k,r in manifest['records'].items():
    if r['status']=='checked':assert hashlib.sha256((Path(sys.argv[2])/(k+'.xml')).read_bytes()).hexdigest()==r['sha256']
  module=subprocess.check_output(['node_modules/.bin/esbuild',('tests/named-trials-v1.js' if '--original' in sys.argv else 'src/named-trials.js'),'--bundle','--global-name=screening'],stderr=subprocess.PIPE).decode()
  t.add_script_tag(content=module)
  data={}
  for f in sorted(Path(sys.argv[2]).glob('*.xml')):
   data[f.stem]=t.evaluate("xml=>screening.namedTrials(new DOMParser().parseFromString(xml,'application/xml'))",f.read_text())
  print(len(data),sum(bool(x['flags']or x['same'])for x in data.values()),collections.Counter({k:sum(row[k]for row in data.values())for k in ['same','group','multiple','noTitleMatch']}))
  for k,r in data.items():
   for v in r['flags']:print(k,v['trial'],v['label'],v['titleTrials'])
  if len(data)==826:
   cases=json.loads(Path('cases/named-trials.json').read_text())
   assert sorted((k,v['anchor'])for k,r in data.items()for v in r['flags'])==sorted((x['pmid'],x['anchor'])for x in cases)
   for x in cases:
    pdf=Path(sys.argv[2]).parent/(x['pmid']+'.pdf')
    assert hashlib.sha256(pdf.read_bytes()).hexdigest()==x['pdfHash']
 b.close()
if len(sys.argv)>3:
 ikema=json.loads(Path('cases/ikema.json').read_text())
 assert hashlib.sha256(Path(sys.argv[3]).read_bytes()).hexdigest()==ikema['sha256']
 import fitz
 doc=fitz.open(sys.argv[3])
 for r in ikema['rows']:
  for index,table in [(6,'lab'),(7,'events')]:
   s=' '.join(doc[index].get_text().split()).split(r['label']+' ',1)[1].split()
   for j in range(2):
    if table=='lab':
     values=[int(v)for v in s[:12]if v.isdigit()]
     assert values[3*j+1:3*j+3]==r['lab'][j]
    else:
     assert int(s[2+4*j])==r['events'][j]
 print('IKEMA supplement file hash and counts checked')
