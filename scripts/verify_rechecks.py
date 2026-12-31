"""Check stored later-article fingerprints and citation anchors. Supply a local folder of PMID.xml files."""
from pathlib import Path
import json,sys,hashlib
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
for note in json.loads((root/'cases/rechecks.json').read_text()):
    body=(Path(sys.argv[1])/(note['later']+'.xml')).read_bytes()
    assert hashlib.sha256(body).hexdigest()==note['sha256']
    d=ET.fromstring(body)
    assert d.findtext('.//article-id[@pub-id-type="pmid"]')==note['later']
    assert d.findtext('.//article-id[@pub-id-type="pmcid"]')==note['pmc']
    rid=note['anchor']
    refs=d.findall(f'.//ref[@id="{rid}"]')
    assert len(refs)==1 and note['direct'] in [x.text for x in refs[0].iter('pub-id')]
    markers=d.findall(f'.//body//xref[@rid="{rid}"]')
    assert len(markers)==note['markers']>0
    print(note['later'],rid,note['direct'],len(markers))
