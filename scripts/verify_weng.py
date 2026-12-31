"""Verify proximity, not meaning. Supply directory of PMID-named JATS files, Oketch ZIP, Lin Table S2."""
import json,sys,io,zipfile,hashlib
from pathlib import Path
import openpyxl
from lxml import etree as e
def audit(docs,archive,second):
    saved=json.loads((Path(__file__).resolve().parents[1]/'src/weng-case.json').read_text())
    assert len(set(r['id'] for r in saved['records']))==29
    refs=[]
    for row in saved['records']:
        if not row['hasContext']:continue
        if row['id']=='35567709':
            # Indexed prose and Springer reference list, outside the local XML subset.
            assert row['ref']=='86' and row['lost'] and 'evidenceType' in row
            continue
        path=docs/(row['id']+'.xml')
        d=e.parse(str(path),e.XMLParser(resolve_entities=False,no_network=True))
        assert d.findtext('.//article-id[@pub-id-type="pmid"]')==row['id']
        r,=d.xpath('//ref[.//pub-id[@pub-id-type="doi" and text()=$code]]',code=saved['source']['doi'])
        markers=d.xpath('//xref[@rid=$key]',key=r.get('id'))
        assert len(markers)==row['directMarkers']
        if not markers:
            assert row['id']=='38007473' and d.xpath('//xref[@rid="CR20" and following-sibling::*[1][@rid="CR22"]]')
        refs.append(dict(pmid=row['id'],ref=r.get('id'),markers=len(markers),sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    with zipfile.ZipFile(archive) as z:
        name='Supplementary Table S1.xlsx'
        assert z.getinfo(name).file_size<1000000
        t=openpyxl.load_workbook(io.BytesIO(z.read(name)),read_only=True)['S1']
    s=openpyxl.load_workbook(second,read_only=True)['Table S2']
    assert str(t['I11'].value)=='30580676' and str(t['I24'].value)=='32988401'
    assert t['D11'].value==s['E23'].value=='LINC01133'
    first={x.strip() for x in t['D24'].value.split(',')}
    other={r[0].value for r in s.iter_rows(min_row=3,max_row=52,min_col=5,max_col=5)}
    assert len(first)==50 and first==other and s['E23'].value in first
    return dict(records=refs,shared=len(first),files=[hashlib.sha256(f.read_bytes()).hexdigest() for f in [archive,second]])
if __name__=='__main__':print(json.dumps(audit(*map(Path,sys.argv[1:])),indent=1))
