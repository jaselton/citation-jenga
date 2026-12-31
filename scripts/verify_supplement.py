"""Check saved secondary IDs against current Europe PMC records. Public identifiers only."""
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
import json,time
data=json.loads((Path(__file__).resolve().parents[1]/'cases/supplement.json').read_text())
groups=json.loads((Path(__file__).resolve().parents[1]/'cases/grouped.json').read_text())
for g in groups:
 for p in g['papers']:
  if not p['inSample']:data.append(['MED/'+p['id'],'Retraction',g['date'],p['id'],p['doi'],g['notice'],g['doi']])
ids=sorted(set(v for r in data for v in (r[3],r[5]) if v))
def relations(item,kind):
 return {c.get('id') for c in item.get('commentCorrectionList',{}).get('commentCorrection',[]) if c.get('source')=='MED' and c.get('type')==kind}
def fetch():
 records={}
 for offset in range(0,len(ids),40):
  query='SRC:MED AND ('+' OR '.join('EXT_ID:'+v for v in ids[offset:offset+40])+')'
  params=urlencode(dict(query=query,resultType='core',format='json',pageSize=50))
  with urlopen('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,timeout=40)as f:
   for r in json.load(f)['resultList']['result']:
    if r['source']=='MED':records[r['id']]=r
  time.sleep(.8)
 return records
def verify(records):
 for key,kind,date,i,doi,n,other in data:
  assert records[i].get('doi','').lower()==doi and 'Retracted Publication'in records[i]['pubTypeList']['pubType'],key
  if not n:
   assert key=='Publisher/34238170'
   continue
  assert records[n]['doi'].lower()==other and n in relations(records[i],'Retraction in') and i in relations(records[n],'Retraction of'),key
 for g in groups:
  assert relations(records[g['notice']],'Retraction of')=={p['id'] for p in g['papers']}
 print('Verified 117 reciprocal links. Check the standalone status at https://www.benthamscience.com/article/116512 separately.')
if __name__=='__main__':verify(fetch())
