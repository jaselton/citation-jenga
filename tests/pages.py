"""Replay a three-page Europe PMC snapshot. No remote calls."""
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
import sys,json
root=Path(__file__).resolve().parents[1]
records=Path(sys.argv[1]) if len(sys.argv)>1 else None
def fixture(page):
    if not records:
        if not page:return {'resultList':{'result':[{'id':'31735560','source':'MED','title':'Synthetic source','authorString':'Example'}]}}
        return {'hitCount':504,'request':{'source':'MED','id':'31735560','offSet':page-1,'pageSize':240},'citationList':{'citation':[{'source':'MED','id':str(100000+i),'title':f'Test record {i}','authorString':'Study'} for i in range(240*(page-1),min(504,240*page))]}}
    return json.load((records/('attal'+(str(page) if page else '')+'.json')).open())
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':390,'height':845})
    t.set_default_timeout(16000)
    errors=[];calls=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    def reply(route):
        u=urlsplit(route.request.url)
        q=parse_qs(u.query)
        if u.path.endswith('/MED/31735560/citations'):
            n=int(q['page'][0]);calls.append(n);r=fixture(n)
        elif q.get('query')==['EXT_ID:31735560 AND SRC:MED']:r=fixture(0)
        else:return route.abort()
        route.fulfill(json=r,headers={'access-control-allow-origin':'*'})
    t.route('https://**/*',reply)
    t.goto((root/'index.html').as_uri()+'?pmid=31735560')
    t.wait_for_selector('#paging button')
    assert '1–240' in t.inner_text('#coverage')
    t.fill('#note','Locally marked first record')
    t.click('#no')
    t.click('#paging button:text("Next")')
    t.wait_for_selector('#coverage:text("241–480")')
    assert t.input_value('#note')==''
    t.click('#paging button:text("Next")')
    t.wait_for_selector('#coverage:text("481–504")')
    assert t.locator('#papers button').count()==24
    assert t.locator('#paging button:text("Next")').is_disabled()
    with t.expect_download() as d:t.click('#export')
    report=json.loads(d.value.path().read_text())
    assert report['pageInfo']['page']==3 and len(report['citations'])==24
    assert 'Locally marked' not in str(report)
    for i in [2,1]:t.click('#paging button:text("Previous")')
    assert t.input_value('#note')=='Locally marked first record'
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors and calls==[1,2,3],(errors,calls)
    print('Three pages, local marks, correct export scope, navigation cache and mobile width passed.')
    b.close()
