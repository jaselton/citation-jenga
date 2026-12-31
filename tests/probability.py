"""Independent tail checks and narrow-screen exercise for the printed statistic tool."""
from scipy import stats
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,json
root=Path(__file__).resolve().parents[1]
cases=[]
expected=[]
for df in [1,2,3.5,10,33,90,500,2000,10000]:
    for kind,distribution in [('t',stats.t(df)),('chi',stats.chi2(df)),('F',stats.f(df,86)),('F',stats.f(df,1)),('z',stats.norm())]:
        for x in [0,.066,1.166,2.01,4.82,12.251,df]:
            for tail in (['upper','lower','two'] if kind in ('t','z') else ['upper']):
                d2=distribution.args[1] if kind=='F' else None
                cases.append(dict(kind=kind,value=str(x),d1=df,d2=d2,tail=tail,reported='.05'))
                expected.append(float(distribution.cdf(x) if tail=='lower' else distribution.sf(x)*(2 if tail=='two' else 1)))
# Probe tails and the decision boundary across different numerator and denominator dfs.
for df in [1,1.5,2,10,50,120,1000,5000,9999]:
    for kind,distribution in [('chi',stats.chi2(df)),('t',stats.t(df))]+[('F',stats.f(df,b)) for b in [1,10,120,1000,10000]]:
        for prob in [.00001,.001,.025,.049999,.05,.050001,.1,.45,.5,.95,.999]:
            x=round(float(distribution.isf(prob)),7)
            if abs(x)>10000:continue
            cases.append(dict(kind=kind,value=f'{x:.7f}',d1=df,d2=distribution.args[1] if kind=='F' else None,tail='upper',reported='.05'))
            expected.append(float(distribution.sf(x)))
js="""import {recompute} from './src/recompute.js';import {readFileSync} from 'node:fs'
console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(x=>recompute(x).center)))"""
actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root,input=json.dumps(cases).encode()))
assert len(actual)==len(expected)
delta,i=max((abs(x-y),i)for i,(x,y)in enumerate(zip(actual,expected)))
print(len(cases),'checks. Max absolute error',delta,cases[i],actual[i],expected[i],flush=True)
assert delta<1e-6
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    t=browser.new_page(viewport={'width':390,'height':850})
    t.set_default_timeout(5000)
    t.goto((root/'lab.html').as_uri())
    for i in range(4):
        t.select_option('#stat-example',str(i))
        assert ('can agree' if i==1 else 'disagree') in t.inner_text('#stat-result')
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.fill('#stat-value','0')
    assert not t.inner_text('#stat-result') and not t.inner_text('#stat-note')
    t.click('#stat-go')
    assert 'disagree' in t.inner_text('#stat-result')
    browser.close()
    print('Four mobile examples, custom entry and result clearing passed.')
