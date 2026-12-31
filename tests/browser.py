"""Local Chrome smoke tests. No external requests required."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1366,820)]:
        t=browser.new_page(viewport={'width':w,'height':h})
        t.set_default_timeout(12000)
        errors=[]; requests=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        def block(route):
            requests.append(route.request.url)
            route.abort()
        t.route('https://**/*',block)
        t.goto((root/'index.html').as_uri())
        t.wait_for_selector('#notices summary')
        assert 'Retracted paper' in t.inner_text('#notices')
        t.click('#notices summary')
        assert 'retraction-watch' in t.inner_text('#notices')
        assert t.locator('#notices a[href="https://doi.org/10.1038/s41375-024-02443-z"]').count()==1
        with t.expect_download() as download:t.click('#export')
        audit=json.loads(download.value.path().read_text())
        assert audit['chronology']['notice']=='2024-10-22'
        assert len(audit['chronology']['records'])==175
        assert audit['chronology']['records']['39501292']['accepted']=='2024-10-15'
        assert len(audit['jiangMarkers'])==107
        t.fill('#filter','26864107')
        t.locator('#papers button').first.click()
        assert '2014 abstract' in t.inner_text('#detail')
        t.locator('#detail summary').filter(has_text='Check citation markers').click()
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
        t.fill('#filter','')
        notices=audit['publicationRecord']['crossref']['updates']
        assert len(notices)==1 and len(notices[0]['records'])==2
        t.click('#notices summary')
        t.click('#chronology summary')
        assert t.locator('.datecard').count()==6
        t.click('#chronology details summary')
        assert t.locator('.yearline').count()==11
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
        t.locator('.datecard button').last.click()
        assert '40755766' in t.inner_text('#detail')
        t.click('#chronology > summary')
        t.click('#projects > summary')
        assert audit['projectLinks']['awardHistory']['projects'][1]['abstracts']['distinct']==27
        t.click('#award-history > summary')
        assert '74 of 74' in t.inner_text('#award-history')
        t.locator('#award-history details summary').last.click()
        assert '2023-07-06' in t.inner_text('#award-history')
        assert t.evaluate('document.documentElement.scrollWidth')<=w
        t.click('#award-history > summary')
        assert t.locator('#projects button').count()==12
        t.locator('#projects button').first.click()
        assert '28249894' in t.inner_text('#detail')
        t.fill('#filter','P50CA100707')
        assert t.locator('#papers button').count()==12
        t.click('[data-id="35026158"]')
        t.get_by_text('Publication record · Correction linked',exact=True).wait_for()
        t.click('.influence summary')
        assert t.locator('.comparison').count()==8
        assert 'Without Neale' in t.inner_text('.influence')
        assert t.evaluate('document.documentElement.scrollWidth')<=w
        t.click('#pull')
        t.wait_for_function("document.querySelector('#status').textContent==='Source out'")
        assert '0.875' in t.inner_text('#numbers')
        t.click('#reset')
        assert '0.928' in t.inner_text('#numbers')
        with t.expect_download() as stats:t.click('#export')
        model=json.loads(Path(stats.value.path()).read_text())
        assert model['publicationRecord']['scopedNotes'][0]['notice']=='35325597'
        assert len(model['sensitivity']['scenarios'])==7
        t.click('#lab')
        t.wait_for_selector('#demo')
        assert '35026158' in t.get_attribute('#home','href')
        t.click('#demo')
        assert '36 / 180' in t.inner_text('#results')
        assert '175 / 175' in t.inner_text('#results')
        assert t.evaluate('document.documentElement.scrollWidth')<=w
        t.locator('#fields input[value="1"]').uncheck()
        assert t.is_hidden('#save')
        t.click('#run')
        assert '180 / 180' in t.inner_text('#results')
        t.set_input_files('#file',{'name':'test.csv','mimeType':'text/csv','buffer':b'patient,arm,reading\nprivate-name,secret-arm,5\nprivate-name2,secret-arm,5\n'})
        t.locator('#group').select_option('1')
        t.locator('#fields input[value="0"]').check()
        t.click('#run')
        with t.expect_download() as dl:t.click('#save')
        report=Path(dl.value.path()).read_text()
        assert 'private-name' not in report and 'secret-arm' not in report
        assert json.loads(report)['counts'][0]['distinct']==1
        t.click('#clear')
        assert t.is_hidden('#settings') and not t.inner_text('#results')
        t.fill('#first','a\tb\nc\td');t.fill('#second','a\tb\nc\tf');t.click('#compare')
        assert '3 of 4' in t.inner_text('#pairout') and 'R2C2' in t.inner_text('#pairout')
        t.goto((root/'jiang.html').as_uri())
        t.locator('#group').select_option('screen')
        t.fill('#query','37735554')
        t.locator('#results button').last.click()
        assert 'plasma-cell CD38' in t.inner_text('#path')
        assert not errors,errors
        assert not requests,requests
        print(w,'offline OK')
        t.close()
    browser.close()
