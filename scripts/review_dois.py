"""Compare the 146 printed references of PMID 42245728 with PMC, Crossref and Europe PMC.
Inputs in one folder: updated.pdf, r66-cross.json, docs/42245728.xml,
and registry/*.json containing MED lite search results. Outputs metadata only.
"""
import json,sys,re,hashlib
from pathlib import Path
import fitz
from lxml import etree as E
def audit(base):
 pdf=base/'updated.pdf'
 doc=fitz.open(pdf)
 assert len(doc)==15
 sections={}
 for page in list(doc)[12:]:
  tokens=re.split(r'(?m)^([1-9]\d{0,2})\.\s+(?=[A-Z])',page.get_text())
  for num,text in zip(tokens[1::2],tokens[2::2]):
   assert num not in sections
   sections[num]=[page.number+1,''.join(text.lower().split())]
 assert list(map(int,sections))==list(range(1,147))
 xml=E.parse(str(base/'docs/42245728.xml'),E.XMLParser(resolve_entities=False,no_network=True))
 assert '42245728'in xml.xpath('//article-meta/article-id/text()')
 cross=json.load(open(base/'r66-cross.json'))['message']
 assert cross['DOI'].lower()=='10.3389/fonc.2026.1787691'
 links={r['key']:r for r in cross['reference']}
 assert len(links)==146
 reg={r['id']:r for f in (base/'registry').glob('*.json')for r in json.load(f.open())['resultList']['result']if r['source']=='MED'}
 rows=[]
 for r in xml.xpath('//ref-list/ref'):
  key=r.get('id');num=key[1:]
  assert num==str(len(rows)+1)
  page,text=sections[num]
  p=r.findtext('.//pub-id[@pub-id-type="pmid"]','')
  code=r.findtext('.//pub-id[@pub-id-type="doi"]','').lower()
  c=links[key]
  origin=c.get('doi-asserted-by','')
  published=c.get('DOI','').lower()
  printed=origin=='publisher'
  assert ('doi:' in text)==printed and (not printed or ('doi:'+published in text and published==code)),key
  v=reg[p] if p else {}
  rows.append(dict(number=int(num),page=page,origin=origin,crossref=published,pmid=p,xml=code,med=v.get('doi','').lower(),title=v.get('title','')))
 assert len(rows)==146
 return dict(sha256=hashlib.sha256(pdf.read_bytes()).hexdigest(),rows=rows)
if __name__=='__main__':print(json.dumps(audit(Path(sys.argv[1])),ensure_ascii=False,indent=1))
