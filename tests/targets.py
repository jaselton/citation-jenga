"""Give the PMC6101000 manuscript XML, optionally a folder of JATS articles."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,collections
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    t=b.new_page(viewport={'width':375,'height':812})
    t.goto(Path('lab.html').resolve().as_uri())
    t.set_default_timeout(6000)
    t.set_input_files('#article-file',sys.argv[1])
    with t.expect_download() as d:t.click('#targets button')
    data=json.loads(d.value.path().read_text())
    assert t.evaluate('document.documentElement.scrollWidth')<=375
    assert data['check']==2 and [r['rid'] for r in data['rows'] if r['status']=='Number or type differs']==['F9','F9']
    print(data['check'],[r for r in data['rows'] if r['status']=='Number or type differs'])
    t.click('#article-clear')
    assert not t.inner_text('#targets')
    if len(sys.argv)>2:
        t.add_script_tag(content=Path('src/targets.js').read_text().replace('export function','function'))
        counts=collections.Counter()
        for file in sorted(Path(sys.argv[2]).glob('*.xml')):
            rows=t.evaluate("""xml=>{const d=new DOMParser().parseFromString(xml,'application/xml')
            if(d.querySelector('parsererror'))throw Error('XML parse')
            return inspectTargets(d.querySelector('article'))}""",file.read_text())
            counts.update(r['status'] for r in rows)
            for r in rows:
                if r['status'] not in ('Same label','Unparsed','Multiple targets'):print(file.stem,r)
        print(counts)
    b.close()
