import sys,subprocess,json
from pathlib import Path
from lxml import etree as E
v=[];total=0;seen=set()
if not sys.argv[1:]:sys.exit('Supply one or more directories of JATS articles from the repo root')
for folder in sys.argv[1:]:
 for f in Path(folder).glob('*.xml'):
  a=E.parse(str(f),E.XMLParser(no_network=True,resolve_entities=False))
  i=a.findtext('.//article-id[@pub-id-type="pmid"]') or f.stem
  if i in seen:continue
  seen.add(i)
  for r in a.xpath('//ref-list/ref[not(ancestor::sub-article)]'):
   total+=1
   ids=r.xpath('.//pub-id[@pub-id-type="pmid"]/text()');dois=r.xpath('.//pub-id[@pub-id-type="doi"]/text()');loc=r.xpath('.//elocation-id/text()')
   if len(ids)>1 or len(dois)>1 or not (ids or dois)or len(loc)!=1:continue
   v.append([i,r.get('id'),dict(id=ids[0].strip()if ids else '',doi=dois[0].strip().lower() if dois else '',articleNumber=loc[0].strip())])
print(len(seen),total,len(v))
proc=subprocess.run(['node','--input-type=module','-e',"""
import {resolveLocation}from './src/locators.js'
import fs from 'node:fs'
for(const [id,k,r]of JSON.parse(fs.readFileSync(0)))if(resolveLocation(r))console.log(id,k,resolveLocation(r).distinct)
"""],input=json.dumps(v),text=True,check=True)
