"""Extract Tables 1 and 2 from Zhao (PMID 30936716) and verify cells against pdftotext -layout."""
from pathlib import Path
import sys,json,hashlib,re,subprocess
from lxml import etree as E
xml,pdf=map(Path,sys.argv[1:])
d=E.parse(str(xml),E.XMLParser(resolve_entities=False,no_network=True))
assert '30936716' in d.xpath('//article-meta/article-id/text()')
page=subprocess.check_output(['pdftotext','-layout','-f','5','-l','5',str(pdf),'-']).decode()
t=' '.join(page.split())
tables=d.xpath('//table-wrap')
out={'sha256':{k:hashlib.sha256(p.read_bytes()).hexdigest()for k,p in [('pdf',pdf),('xml',xml)]},'comparisons':[],'regressions':[]}
def rows(i):
 for r in tables[i].xpath('.//tbody/tr'):
  c=[''.join(e.itertext()).strip()for e in r]
  if len(c)==[5,7][i]:yield c
for k,label,a,b,p in rows(0):
 if k:
  item=dict(name=k,reported=p,labels=[],counts=[])
  out['comparisons'].append(item)
 assert ' '.join([a,b,p]).strip()in t,(k,a,b)
 item['labels'].append(label)
 item['counts'].append([int(a.split()[0]),int(b.split()[0])])
for row in rows(1):
 if not row[1]:name=row[0]
 elif row[3]:
  assert ' '.join(row[1:])in t,row
  b,se=row[3].rstrip(')').split(' (')
  out['regressions'].append(dict(name=name,beta=b,se=se,reported=row[4],ratio=row[5],ci=row[6]))
assert len(out['comparisons'])==8 and len(out['regressions'])==4
print(json.dumps(out,indent=1,ensure_ascii=False))
