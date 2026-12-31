from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,hashlib
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    t=browser.new_page(viewport={'width':390,'height':850})
    t.set_default_timeout(7000)
    errors=[];requests=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
    t.goto((root/'lab.html').as_uri()+'#denominator')
    assert 'Both screened totals' in t.inner_text('#shares')
    t.click('#equalCoverage')
    assert 'Higher share in A' in t.inner_text('#shares')
    t.click('#moreCoverage')
    assert 'Higher share in B' in t.inner_text('#shares')
    t.click('#unknownCoverage')
    t.goto((root/'lab.html').as_uri()+'#register')
    if len(sys.argv)>1:
        f=Path(sys.argv[1]).resolve()
        assert hashlib.sha256(f.read_bytes()).hexdigest()=='5b4047ad63c903051d7467da4588004873b3ce424a8be634a8fa9a114dc52c7d'
        t.set_input_files('#register-first',f)
        t.wait_for_selector('#register-results summary')
        assert t.locator('#register-results summary').count()==8
        assert '500 unique DOIs' in t.inner_text('#register-count')
        assert t.text_content('#register-results').count('regrets the error')==2
        t.click('#register-clear')
    for k,v in [('first','old'),('last','<img src=x>')]:
        t.set_input_files('#register-'+k,{'name':'case.csv','mimeType':'text/csv','buffer':('doi,note\n10.1000/a,'+v).encode()})
    t.click('#register-results summary:text("Note revised")')
    assert '<img src=x>' in t.inner_text('#register-results')
    assert t.locator('#register-results img').count()==0
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.click('#register-clear')
    assert not t.text_content('#register-results')
    assert not errors and not requests
    print('Snapshot comparison, inert text, clearing, mobile and network isolation passed.')
    browser.close()
