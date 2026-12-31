from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for w in (390,1366):
        t=browser.new_page(viewport={'width':w,'height':860})
        t.set_default_timeout(8000)
        errors=[];requests=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
        url=(root/'network.html').as_uri()
        t.goto(url)
        t.click('#cross > summary')
        for mode,count in [('between',26),('all',233),('open',71),('range',3),('located',133),('pre',20)]:
            t.select_option('#crossMode',mode)
            assert t.inner_text('#crossCount').startswith(str(count)+' '),t.inner_text('#crossCount')
            t.locator('#crossList summary').first.click()
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(mode,w)
        t.fill('#crossQuery','PPR256486')
        t.locator('#crossList summary').first.click()
        assert t.locator('#crossList a[href="./versions.html"]').count()==1
        with t.expect_download() as dl:t.click('#crossSave')
        assert json.loads(dl.value.path().read_text())['rows'][0]['journal']=='33971806'
        t.click('#cross > summary')
        assert t.locator('#branches button').count()==18,errors
        for k,n,m in [('paths',1080,1270),('all',4740,1270),('outside',3660,0),('many',144,334),('open',291,336),('checked',789,934),('audit',719,856),('read',38,38),('fixed',28,28),('doi',7,7),('range',3,3),('verified',6,6)]:
            t.select_option('#scope',k)
            assert t.inner_text('#count')==f'{n:,} papers · {m:,} claim paths in view',t.inner_text('#count')
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if k=='open':
                with t.expect_download() as dl:t.click('#save')
                rows=json.loads(dl.value.path().read_text())['results']
                assert len({x['id'] for x in rows})==291
                assert sum(len(x['paths']) for x in rows)==336
                assert all(not e['checked'] for x in rows for e in x['paths'])
        t.click('#branches button:last-child')
        assert '37 papers' in t.inner_text('#count')
        t.click('#next')
        assert t.locator('#list > details').count()==17
        t.select_option('#scope','open')
        assert '12 papers' in t.inner_text('#count')
        t.goto(url+'?paper=37735554')
        assert 'plasma-cell CD38' in t.inner_text('#list'),t.inner_text('#list')[:500]
        for pid,phrase in [('40227746','CANOVA'),('35960904','Table 1'),('32661116','Journal link unconfirmed'),('38765013','HemaSphere'),('38477561','two publications')]:
            t.goto(url+'?paper='+pid)
            assert t.inner_text('#count').startswith('1 paper · ')
            assert phrase in t.inner_text('#list'),pid
            t.locator('#list details details summary').first.click()
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(pid,w)
            if pid=='40227746':
                assert t.locator('#list a[href$="#B67-cancers-17-01168"]').count()>=1
                assert not t.locator('#list a[href$="#B68-cancers-17-01168"]').count()
        assert not errors and not requests,(errors,requests)
        print(w,'network filters, export, links, assessment and offline checks passed.')
        t.close()
    browser.close()
