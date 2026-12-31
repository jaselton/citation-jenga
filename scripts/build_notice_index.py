"""Reduce a public Crossref Retraction Watch snapshot to IDs, dates and notice kinds.
Usage: python3 scripts/build_notice_index.py retraction_watch.csv cases/notice-index.gz
"""
from notice_counts import parse_date
import csv,sys,re,json,gzip,hashlib
from pathlib import Path
def pubmed(value):
 return value if re.fullmatch('[1-9][0-9]{0,8}',value)else ''
def doi(value):
 value=value.strip().lower()
 return value if re.fullmatch(r'10\.\d{4,9}/[^\s<>"\\]+',value) else ''
def build(src,dst):
 seen=set();rows=[]
 with src.open(encoding='utf-8-sig',newline='') as f:
  for r in csv.DictReader(f,strict=True):
   key=r['Record ID']
   if not key.isdecimal() or key in seen or None in r or None in r.values():raise ValueError('Unexpected record')
   seen.add(key)
   dt=parse_date(r['RetractionDate'])
   rows.append([key,r['RetractionNature'],dt.isoformat() if dt else '',pubmed(r['OriginalPaperPubMedID']),doi(r['OriginalPaperDOI']),pubmed(r['RetractionPubMedID']),doi(r['RetractionDOI'])])
 payload={'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'rows':rows}
 with dst.open('wb') as f,gzip.GzipFile(fileobj=f,filename='',mode='wb',mtime=0) as stream:
  stream.write(json.dumps(payload,separators=(',',':')).encode())
if __name__=='__main__':build(Path(sys.argv[1]),Path(sys.argv[2]))
