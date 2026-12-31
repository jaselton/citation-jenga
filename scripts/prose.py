"""Extract narrative paragraphs only from local JATS files for checks with src/prose.js."""
from pathlib import Path
import subprocess,sys,xml.etree.ElementTree as ET,json
def load(folder):
 seen=set()
 for path in sorted(Path(folder).glob('*.xml')):
  root=ET.parse(path).getroot()
  for el in root.iter():el.tag=el.tag.split('}')[-1]
  body=root.find('body')
  if body is None:continue
  pmid=root.findtext(".//article-id[@pub-id-type='pmid']")or path.stem
  if pmid in seen:raise ValueError('Duplicate record '+pmid)
  seen.add(pmid)
  for el in body.iter():
   for child in list(el):
    if child.tag in {'table-wrap','fig','supplementary-material','alternatives','inline-formula','disp-formula','ref-list','boxed-text'}:
     tail=child.tail
     child.clear();child.text=' | ';child.tail=tail
  text='\n'.join(' '.join(''.join(p.itertext()).split()) for p in body.iter('p'))
  yield pmid,text
def check(folder):
 proc=subprocess.run(['node','--input-type=module','-e',"""
import {prose}from './src/prose.js'
import {readFileSync}from 'node:fs'
for(const [id,s]of JSON.parse(readFileSync(0,'utf8')))console.log(JSON.stringify([id,prose(s)]))"""],input=json.dumps(list(load(folder))),capture_output=True,text=True,check=True)
 result=dict(json.loads(s) for s in proc.stdout.splitlines())
 print(folder,len(result),sum(bool(m)for m in result.values()),sum(map(len,result.values())))
 eta=[r['eta']for matches in result.values()for r in matches if 'eta' in r]
 print('Partial eta squared',len(eta),sum(not r['agrees']for r in eta))
 for pmid,matches in result.items():
  for r in matches:
   if r.get('result',{}).get('verdict')!='Values can agree':print(pmid,r['line'],r['raw'],r.get('result',{}).get('verdict'))
if __name__=='__main__':
 for folder in sys.argv[1:]:check(folder)
