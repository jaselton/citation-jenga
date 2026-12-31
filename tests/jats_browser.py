"""Check the production reference matcher against synthetic JATS in Chrome."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    t=b.new_page()
    t.add_script_tag(content=(root/'src/references.js').read_text().replace('export function','function'))
    def match(xml,source=None,citing=None):
        return t.evaluate('''([xml,s,c])=>{try{return findContexts(new DOMParser().parseFromString(xml,'application/xml'),s,c)}
            catch(e){return e.message}}''',[xml,source or {'id':'123'},citing or {'id':'456','pmc':'PMC789'}])
    def doc(body):
        return f'''<article xmlns:xlink="http://www.w3.org/1999/xlink"><front><article-meta><article-id pub-id-type="pmid">456</article-id></article-meta></front>
        <body><sec><title>Discussion</title><p>Statement {body}</p></sec></body><back><ref-list>
        <ref id="a"><label>1.</label></ref><ref id="b"><label>2.</label><ext-link ext-link-type="pmid" xlink:href="123"/></ref>
        <ref id="c"><label>3.</label></ref></ref-list></back></article>'''
    a='<xref ref-type="bibr" rid="a">1</xref>'
    c='<xref ref-type="bibr" rid="c">3</xref>'
    r=match(doc(a+'–'+c))
    assert len(r)==1 and 'inferred range' in r[0],r
    for body in [a+','+c,a+'–'+c.replace('bibr','fig'),a+'–'+c.replace('>3<','>6<')]:
        assert 'unresolved' in match(doc(body))
    target='<xref ref-type="bibr" rid="b">2</xref>'
    assert 'adjacent citation markers' in match(doc(a+', '+target))[0]
    assert 'adjacent citation markers' in match(doc(target+'–'+c))[0]
    assert 'other citation markers in passage' in match(doc(a+'. Separate result '+target))[0]
    assert 'direct marker' in match(doc(target+' panel '+c.replace('bibr','fig')))[0]
    floating=doc('No citation here.').replace('</article>','<floats-group><table-wrap><label>Table 4</label><table><tr><td>Claim '+target+'</td></tr></table></table-wrap></floats-group></article>')
    assert 'Table 4' in match(floating)[0]
    assert 'unresolved' in match(floating.replace('<floats-group>','<sub-article><floats-group>').replace('</floats-group>','</floats-group></sub-article>'))
    appendix=doc('').replace('<back>','<back><app-group><app><p>Note '+target+'</p></app></app-group>')
    assert 'Appendix' in match(appendix)[0]
    assert 'listed' in match(doc(''))
    disputed=doc(target).replace('href="123"/>','href="123"/><pub-id pub-id-type="doi">10.1111/other</pub-id>')
    assert 'Conflicting identifiers in reference 2.' in match(disputed,{'id':'123','doi':'10.1111/original'})
    multi=doc('<xref ref-type="bibr" rid="a b c">1–3</xref>')
    assert 'multiple references' in match(multi)[0]
    for attr in ['ref-type="ref"', '']:
        assert 'identifier' in match(doc('<xref rid="b" '+attr+'>2018</xref>'))[0]
    single=doc('<xref rid="a" ref-type="bibr">1–3</xref>')
    assert 'inferred range' in match(single)[0]
    assert 'unresolved' in match(single.replace('3.</label>','5.</label>'))
    assert 'unresolved' in match(single.replace('1–3','1–300'))
    assert 'unresolved' in match(doc('<xref ref-type="table" rid="b">2</xref>'))
    assert 'identity' in match(multi.replace('456','666'))
    assert 'Invalid' in match('<article>')
    if len(sys.argv)>1:
        xml=Path(sys.argv[1]).read_text()
        results=match(xml,json.loads((root/'src/data.json').read_text())['jiang'][3],{'id':'37735554','pmc':'PMC11101754'})
        assert len(results)==3 and any('Adapted from Morandi' in x for x in results) and all(r.startswith('Ref. 33 · identifier') for r in results),str(results)[:100]
        print('Real article · two paragraphs and a separately stored figure credit')
    print('JATS checks passed')
    b.close()
