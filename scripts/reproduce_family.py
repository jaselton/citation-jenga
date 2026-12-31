"""Export printed p-values and missing entries from the published ART-AD table."""
import json,sys
from pathlib import Path
from hashlib import sha256
from lxml import etree as E
source=Path(sys.argv[1])
data=source.read_bytes()
doc=E.fromstring(data,parser=E.XMLParser(resolve_entities=False,no_network=True))
assert '40104524'in doc.xpath('//article-meta/article-id/text()')
table,=doc.xpath('//table-wrap[@id="Tab4"]')
rows=[[''.join(c.itertext()).strip()for c in r]for r in table.xpath('.//tr')]
assert rows[0]==['CSF','PLASMA']and len(rows)==40 and rows[1][2]==rows[1][5]=='P VALUE'
out=[]
for index,row in enumerate(rows[2:],1):
    assert len(row)==6
    for name,k in [('CSF',0),('Plasma',3)]:
        out.append(dict(group=name,row=index,label=row[k],printed=row[k+2].lstrip('*')))
print(json.dumps(dict(pmid='40104524',table='Tab4',file='https://pmc-oa-opendata.s3.amazonaws.com/PMC11917871.1/PMC11917871.1.xml',sha256=sha256(data).hexdigest(),entries=out),indent=2))
