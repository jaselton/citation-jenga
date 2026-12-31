"""Pass the Frontiers XML path to independently exercise the complete local page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,hashlib
xml=Path(sys.argv[1]).resolve()
if hashlib.sha256(xml.read_bytes()).hexdigest()!='3cef5be906facf6a20d794ad99c5022505d0da203c002bd34d097e9f7d8a56c5':
    raise ValueError('The journal file has changed. Compare versions before using the reference counts.')
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    t=browser.new_page(viewport={'width':375,'height':812})
    t.set_default_timeout(5000)
    t.goto((Path(__file__).resolve().parents[1]/'lab.html').as_uri())
    t.set_input_files('#article-file',str(xml))
    t.click('#reconcile')
    report=t.inner_text('#report')
    assert '0 of 40' in report and '20 references' in report,report[:210]
    assert 'Retrospective · 33' in report and 'Prospective · 7' in report
    t.select_option('#category',value='10')
    t.click('#reconcile')
    report=t.inner_text('#report')
    assert all(x in report for x in ['Glass · 19','Resin · 17','Not specified · 4'])
    t.click('#report summary')
    assert t.evaluate('document.documentElement.scrollWidth')<=375
    assert 'linked IDs' not in t.inner_text('#report')
    print('Journal XML · 40 study rows, zero candidate matches. Two category checks passed.')
    t.click('#article-clear')
    assert t.is_hidden('#table-config') and not t.inner_text('#report')
    browser.close()
