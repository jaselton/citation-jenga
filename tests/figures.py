"""Optionally give the path to a directory with the original images from cases/images.json."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
repo=Path(__file__).resolve().parents[1]
cases=json.load((repo/'cases/images.json').open())
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    t=b.new_page(viewport={'width':390,'height':850})
    t.set_default_timeout(15000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto((repo/'figures.html').as_uri())
    assert t.is_visible('#viewer')
    assert not t.is_visible('#controlToggle')
    assert t.evaluate('document.documentElement.scrollWidth')<=390
    t.select_option('#view','difference')
    assert t.is_hidden('#mix')
    def report():
        with t.expect_download() as d:t.click('#save')
        return json.loads(Path(d.value.path()).read_text())
    assert report()['statistics']['r']>.8
    t.uncheck('#flip')
    assert report()['statistics']['r']<.5
    t.click('#reset')
    assert t.is_hidden('#viewer') and t.is_disabled('#save')
    if len(sys.argv)>1:
        root=Path(sys.argv[1])
        for i,spec in enumerate(cases['results']):
            t.select_option('#mode',str(i))
            first,*_,second=spec['inputs']
            path=Path(sys.argv[2]) if first=='figure6f' and len(sys.argv)>2 else root/(first+'.jpg')
            t.set_input_files('#a',str(path))
            if first!=second:t.set_input_files('#b',str(root/(second+'.jpg')))
            t.click('#start')
            t.locator('#viewer:not([hidden]), #error:not(:empty)').first.wait_for()
            assert t.is_visible('#viewer'),t.inner_text('#error')
            res=report()
            assert res['sha256'][0]==cases['files'][first]['sha256']
            assert res['comparison']=='pair'
            t.check('#control')
            control=report()
            assert control['comparison']=='neighbor'
            a,c=res['statistics'],control['statistics']
            print(spec['label'],round(a['r'],4),round(c['r'],4),round(a['fraction'],4),flush=True)
            assert abs(a['r']-spec['pixel_r'])<.02
            assert abs(c['r']-spec['control_r'])<.02
            assert abs(a['fraction']-spec['fraction'])<.01
            assert t.evaluate('document.documentElement.scrollWidth')<=390
        t.set_input_files('#a',str(root/'1-4.jpg'))
        t.click('#start')
        t.get_by_text('differs from the recorded version',exact=False).wait_for()
        assert t.is_hidden('#viewer') and t.is_disabled('#save')
    assert not errors,errors
    b.close()
