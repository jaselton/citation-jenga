from pathlib import Path
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':390,'height':870})
    t.set_default_timeout(12000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri()+'?pmid=26338273&claim=29268619')
    t.click('.reviewNote summary')
    t.fill('#entry-claim','My private question')
    t.click('#notebook summary')
    with t.expect_download() as d:t.click('#notebook button:text("Save notes")')
    doc=json.loads(d.value.path().read_text())
    assert doc['entries'][0]['target']['id']=='29268619'
    with t.expect_download() as d:t.click('#export')
    assert 'My private question' not in d.value.path().read_text()
    doc['entries'][0]['claim']='<img src=x onerror=alert(1)>'
    doc['entries'][0]['lost']=False
    t.set_input_files('#notebook input',{'name':'notes.json','mimeType':'application/json','buffer':json.dumps(doc).encode()})
    t.wait_for_selector('#notebook button:text("Compare")')
    assert t.input_value('#entry-claim')=='My private question'
    assert not t.locator('.reviewNote img').count()
    t.click('.reviewNote button:text("Replace my note")')
    assert t.input_value('#entry-claim')==doc['entries'][0]['claim']
    t.locator('#rail').evaluate("e=>{e.value=1000;e.dispatchEvent(new Event('input'))}")
    assert int(t.inner_text('#numbers .blue'))==18
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    print('Private export, conflict comparison, inert imported text, explicit replacement and unchanged 18 claims passed.')
    b.close()
