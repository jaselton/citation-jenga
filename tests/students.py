from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,re
repo=Path(__file__).resolve().parents[1]
case=json.load((repo/'cases/students.json').open())['study_1']
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    t=b.new_page(viewport={'width':390,'height':850})
    t.set_default_timeout(6000)
    t.goto((repo/'lab.html').as_uri())
    t.set_input_files('#file',Path(sys.argv[1])/'lainguyn123.csv')
    t.click('#selection summary')
    t.select_option('#measure',label='Exam_Score')
    for field,stat in [('Internet_Access','t'),('School_Type','F')]:
        t.select_option('#binary',label=field)
        assert not t.inner_text('#samples')
        t.click('#check-sample')
        text=t.inner_text('#samples')
        assert '229 more excluded' in text,text
        nums=re.findall(stat+r' = ([-.\d]+)',text)
        assert len(nums)==2
        for n,k in zip(nums,['selected','complete']):
            assert abs(abs(float(n))-case[k][stat])<1e-12
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.click('#clear')
    assert not t.inner_text('#samples')
    print('Both statistics on both samples agree with SciPy within 1e-12. Mobile width and clearing passed.')
    b.close()
