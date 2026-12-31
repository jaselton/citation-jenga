from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':1200,'height':920})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.set_default_timeout(12000)
    t.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri()+'?pmid=26338273&claim=29268619')
    t.wait_for_selector('#extension summary')
    assert 'Richardson' in t.inner_text('#example'),t.inner_text('#example')
    assert t.is_visible('#view')
    assert '126 citations' in t.inner_text('#countsPanel')
    t.click('#extension summary')
    t.locator('#extension select').select_option(label='Passage unavailable')
    assert t.locator('.branchRecords article').count()==12
    t.click('#extension summary')
    for pos,expected in [(610,17),(690,17),(720,18),(1000,18),(0,0)]:
        t.locator('#rail').evaluate("(e,pos)=>{e.value=pos;e.dispatchEvent(new Event('input'))}",pos)
        assert int(t.inner_text('#numbers .blue'))==expected,(pos,t.inner_text('#numbers'))
        if pos==1000:assert '18 claims' in t.inner_text('#story')
    assert not errors,errors
    print('Claim permalink, queue filter, last pull and rewind passed.')
    b.close()
