import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'src/liu.json').read_text())
items=data['items']
assert len({x['key'] for x in items})==62
assert sum(x['hasContext'] for x in items)==46
assert sum(x['markers'] for x in items)==71
assert sum(x['key'].startswith('PPR/') for x in items)==2
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    t=browser.new_page(viewport={'width':390,'height':850})
    errors=[];requests=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('request',lambda r:requests.append(r.url) if r.url.startswith('https') else None)
    t.set_default_timeout(12000)
    t.goto((root/'index.html').as_uri()+'?pmid=30082911')
    t.wait_for_selector('#pick')
    assert '6/6' in t.locator('#pick option:checked').inner_text()
    assert '46 of 62' in t.inner_text('#countsPanel')
    t.click('#numbers [data-jump="0"]')
    assert 'reference 128' in t.inner_text('#detail')
    t.click('#numbers [data-jump="5"]')
    assert 'position 54' in t.inner_text('#detail')
    for scope in ['images','study']:
        if scope=='study':t.click('#study')
        t.locator('#rail').evaluate("e=>{e.value=1000;e.dispatchEvent(new Event('input'))}")
        assert ('No verified' if scope=='images' else 'No sole-source') in t.inner_text('#story'),t.inner_text('#story')
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors and not requests,(errors,requests)
    t.goto((root/'figures.html').as_uri()+'#liu')
    assert t.locator('#sixpairs>div').count()==6
    t.click('#replayLiu')
    assert 'Liu' in t.locator('#mode option:checked').inner_text()
    print('Liu, 62 records, separate scopes, second-source trace, correction and replay link passed.')
    browser.close()
