"""Rebuild marker ledgers from docs/PMID.xml and two PDF files. Requires lxml and Node."""
from lxml import etree as e
from pathlib import Path
import re,json,collections
import hashlib,subprocess,sys
folder=Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]
network=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {network} from './scripts/network.mjs';process.stdout.write(JSON.stringify(network(false)))"],cwd=root))
direct={r['id']:r for r in json.load(open(root/'src/data.json'))['jiang']}
dois={k:r['doi'].lower()for k,r in direct.items()};dois['26338273']='10.1038/leu.2015.240'
def txt(node):return ' '.join(''.join(node.itertext()).split())
def number(v):
 s=re.sub(r'[][(). ]','',v)
 if s.isdigit():return int(s)
def extract(f):
 pid=f.stem
 d=e.parse(str(f),e.XMLParser(no_network=True,resolve_entities=False))
 assert d.findtext('.//article-id[@pub-id-type="pmid"]')==pid
 wanted={'26338273':dict(tag='first',ref=direct[pid]['ref'],checked=direct[pid]['hasContext'])}if pid in direct else {network['claims'][p['i']-1]:p for p in network['nodes'][pid]['paths']}
 refs={};lookup=collections.defaultdict(list)
 for v in d.xpath('//ref-list//ref[not(ancestor::sub-article)]'):
  pm={txt(u)for u in v.xpath('.//pub-id[@pub-id-type="pmid"]')}
  doi={txt(u).lower()for u in v.xpath('.//pub-id[@pub-id-type="doi"]')}
  for ext in v.xpath('.//ext-link'):
   link=(ext.get('{http://www.w3.org/1999/xlink}href')or'').strip()
   if ext.get('ext-link-type')=='pmid' and link.isdigit():pm.add(link)
   if ext.get('ext-link-type')=='doi':doi.add(re.sub('^https?://(dx[.])?doi[.]org/','',link.lower()))
  label=number(v.findtext('label')or'')
  if not label and re.fullmatch(r'cit[1-9][0-9]*',v.get('id')or'') and all(el.get('id')=='cit'+str(i)for i,el in enumerate(v.getparent().findall('ref'),1)):
   label=int(v.get('id')[3:])
  if not label and pid in ('40271095','37396228'):
   label=list(v.getparent().findall('ref')).index(v)+1
  if label:lookup[label].append(v.get('id'))
  refs[v.get('id')]=[pm,doi,label]
 links=collections.defaultdict(list)
 for x in d.xpath('//body//xref[(@ref-type="bibr" or @ref-type="ref" or not(@ref-type)) and not(ancestor::ref-list)]|//app//xref[@ref-type="bibr"]|//floats-group//xref[@ref-type="bibr"]'):
  ids=(x.get('rid')or'').split()
  s=txt(x)
  nums=[]
  if re.fullmatch(r'[\d,; \[\]()–—−-]+',s):nums=[int(n)for n in re.findall(r'\d+',s)]
  for k in ids:
   if k in refs:links[k].append((x,'mismatch' if nums and refs[k][2] and refs[k][2] not in nums else 'linked',s))
  for n in nums:
   if len(lookup[n])==1 and lookup[n][0] not in ids:links[lookup[n][0]].append((x,'visible',s))
  a=number(s);z=x.getnext();b=number(txt(z))if z is not None and z.tag=='xref' and re.fullmatch(r'\s*[–—−-]\s*',x.tail or'')else None
  wrap=x.getparent();nxt=wrap.getnext()
  if a and not b and wrap.tag=='sup' and len(wrap)==1 and txt(wrap)==s and re.fullmatch(r'\s*[–—−-]\s*',wrap.tail or'') and nxt is not None and nxt.tag=='sup' and len(nxt)==1 and nxt[0].get('ref-type')=='bibr':
   b=number(txt(nxt))
  m=re.fullmatch(r'\[?(\d+)\s*[–—−-]\s*(\d+)\]?',s)
  if m:
   a,b=map(int,m.groups())
   for n in [a,b]:
    if len(lookup[n])==1 and lookup[n][0] not in ids:links[lookup[n][0]].append((x,'visible',s))
  if a and b and 1<b-a<150:
   for n in range(a+1,b):
    if len(lookup[n])==1 and lookup[n][0] not in ids:links[lookup[n][0]].append((x,'range',str(a)+'–'+str(b)))
 out=[]
 for id,p in wanted.items():
  r=dict(id=pid,source=id,tag=p.get('tag',''),checked=p['checked'],previous=p['ref'],refs=[],markers=[])
  for k,(pm,doi,label) in refs.items():
   if id not in pm and dois[id] not in doi:continue
   r['refs'].append([k,label,list(pm),list(doi)])
   for x,mode,s in links[k]:
    r['markers'].append([k,mode,s])
  out.append(r)
 return out
def run():
 notes=json.loads((root/'cases/attal-readings.json').read_text())
 groups=[{},{}]
 for f in sorted((folder/'docs').glob('*.xml')):
  rows=extract(f)
  if not rows:continue
  d=e.parse(str(f),e.XMLParser(no_network=True,resolve_entities=False))
  version=d.findtext('.//article-id[@pub-id-type="pmcid-ver"]')
  version=version or d.findtext('.//article-id[@pub-id-type="pmcid"]')
  assert re.fullmatch(r'PMC[0-9]+([.][0-9]+)?',version),f
  pid=f.stem
  item=dict(version=version,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),references={})
  groups[int(pid not in direct)][pid]=item
  for r in rows:
   source=r['source']
   assert r['refs'] and all(not pm or source in pm for k,n,pm,doi in r['refs'])
   conflicts=[v for k,n,pm,doi in r['refs'] for v in doi if v!=dois[source]]
   m=dict(anchors=[k for k,n,pm,doi in r['refs']],labels=[n for k,n,pm,doi in r['refs']],counts=dict(collections.Counter(x[1]for x in r['markers'])))
   if pid=='26864107' and source=='26338273':
    assert conflicts==['10.1038/leu.2015.1240'] and txt(d.xpath('//ref[@id="imr12389-bib-0096"]')[0]).endswith('2124.25049279')
    m['printedDOI']=conflicts[0]
   elif pid=='38477561' and source=='30294326':
    assert conflicts==['10.1182/blood-2017-06-740944'] and len(d.xpath('//ref[@id="advs7692-bib-0004"]/mixed-citation'))==2
    m['groupedPMID']='29118010'
   elif conflicts:
    assert source=='31735560' and pid in notes and len(conflicts)==1
    abstract=pid=='32661116'
    assert conflicts[0]==('10.1200/jco.2019.37.15_suppl.8004' if abstract else '10.1097/01.hs9.0000561576.58696.ae')
    m.update(otherDOI=conflicts[0],abstractOnly=abstract)
   assert 'mismatch' not in m['counts']
   item['references'][source]=m
   if pid in direct:continue
   path=next(p for p in network['nodes'][pid]['paths'] if network['claims'][p['i']-1]==source)
   if '#' in path['url'] and path['url'].split('#')[-1] not in m['anchors']:
    old=path['url'].split('#')[-1]
    ref=d.xpath('//ref[@id=$old]',old=old)
    assert len(ref)==1 and ref[0].findtext('.//pub-id[@pub-id-type="pmid"]')=='35151415' and source=='31735560' and pid in notes,(pid,source)
    m['superseded']=old
   if pid in notes and source=='31735560':
    if pid in ['35960904','40227746']:
     item['pdfHash']=hashlib.sha256((folder/(pid+'.pdf')).read_bytes()).hexdigest()
    del notes[pid]
 assert not notes
 for data,name in zip(groups,['direct','later']):
  print(name,len(data),sum(len(r['references'])for r in data.values()))
  (root/('cases/jiang-'+name+'.json')).write_text(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n')
if __name__=='__main__':run()
