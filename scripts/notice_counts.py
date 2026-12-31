"""Make an annual Retraction Watch count matrix from the public Crossref CSV."""
import csv,datetime,sys,json,hashlib
from collections import Counter
from pathlib import Path
def parse_date(text):
 try:
  return datetime.datetime.strptime(text.split()[0],'%m/%d/%Y').date()
 except (ValueError,IndexError):
  return None
def count(path):
 source=Path(path)
 types=Counter()
 pairs=Counter()
 seen=set()
 reverse=0
 with source.open(encoding='utf-8-sig',newline='') as f:
  reader=csv.DictReader(f,strict=True)
  for r in reader:
   if not r['Record ID'] or r['Record ID'] in seen or None in r or None in r.values():raise ValueError('Missing, malformed or repeated record at '+str(reader.line_num))
   seen.add(r['Record ID'])
   types[r['RetractionNature']]+=1
   if r['RetractionNature']!='Retraction':continue
   a,b=map(parse_date,[r['OriginalPaperDate'],r['RetractionDate']])
   if a and b and b<a:reverse+=1
   pairs[a.year if a else 0,b.year if b else 0]+=1
 return {'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'records':len(seen),'types':dict(sorted(types.items())),'reverseDates':reverse,'years':[[a,b,n]for (a,b),n in sorted(pairs.items())]}
if __name__=='__main__':print(json.dumps(count(sys.argv[1]),separators=(',',':')))
