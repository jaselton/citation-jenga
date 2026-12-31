import fitz,sys,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from scripts.pdf_targets import inspect
with tempfile.TemporaryDirectory() as td:
    f=Path(td)/'test.pdf'
    with fitz.open() as d:
        d.new_page()
        d.new_page()
        p=d[0]
        p.insert_text((70,80),'See Figure 3 and Figure 4.')
        p.insert_link(dict(kind=fitz.LINK_GOTO,page=1,**{'from':p.search_for('3')[0]}))
        p.insert_link(dict(kind=fitz.LINK_URI,uri='https://example.org/',**{'from':p.search_for('4')[0]}))
        d.save(f)
    r=inspect(f,['Figure 3','Figure 4'])
    assert [h['destinations'] for h in r['hits']]==[[2],[]],r
    print('Internal link, ignored URL and printed markers passed')
