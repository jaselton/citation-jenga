"""Run with same files as scripts/channels.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
repo=Path(__file__).resolve().parents[1]
root=Path(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    t=b.new_page(viewport={'width':375,'height':812})
    t.set_default_timeout(7000)
    t.goto((repo/'figures.html').as_uri())
    for spec in json.load(open('cases/channels.json'))['results']:
        t.select_option('#mode',label=spec['label'])
        for field,key in zip(['a','b'],spec['inputs'][::6]):
            t.set_input_files('#'+field,str(root/(key+'.jpg')))
        t.click('#start')
        t.wait_for_selector('#channel')
        for control in [False,True]:
            t.set_checked('#control',control)
            for k in ['Blue','Green','Red','Grayscale']:
                t.select_option('#channel',label=k)
                t.wait_for_selector('#viewer')
                with t.expect_download() as d:t.click('#save')
                data=json.loads(d.value.path().read_text())
                assert data['channel']==k and (data['comparison']=='neighbor')==control
                expected=spec['channels'][int(not control)][k.lower()[:4] if k!='Green' else 'green']
                assert abs(data['statistics']['r']-expected)<.025,(k,data['statistics']['r'],expected)
                assert t.evaluate('document.documentElement.scrollWidth')<=375
        print(spec['label'],'passed')
    b.close()
