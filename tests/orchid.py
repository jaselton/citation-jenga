from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1220,'height':1030})
 t.set_default_timeout(5000)
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url)if not r.url.startswith('file:')else None)
 t.goto(Path('orchid.html').resolve().as_uri())
 assert '0.00918' in t.inner_text('#stats'),errors
 assert t.locator('#tower button').count()==20
 assert t.locator('#tower i').count()==38
 t.click('#reduced')
 assert '0.02458' in t.inner_text('#stats') and t.locator('.out').count()==20
 t.get_by_role('button',name='Compare worksheet row 56').click()
 assert 'row 52' in t.inner_text('#detail') and t.locator('#columns div').count()==106
 if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/orchid.jpg',quality=90)
 assert '0 of 5' in t.inner_text('#claimTitle')
 assert t.locator('#five .lost').count()==5
 t.select_option('#testMethod',index=1)
 assert '3 of 5' in t.inner_text('#claimTitle')
 assert t.locator('#five .lost').count()==2
 if len(sys.argv)>1:t.locator('#chem').screenshot(path=sys.argv[1]+'/compounds.jpg',quality=90)
 t.click('#control summary')
 assert '43.04%' in t.inner_text('#frequencies')
 assert '3,736' in t.inner_text('#balanced')
 t.click('#use58')
 assert '5 of 5' in t.inner_text('#claimTitle')
 t.click('#use38')
 t.select_option('#model',index=1)
 assert '0.02274' in t.inner_text('#stats')
 t.click('#sixteen')
 for rank,prob in [(1,'0.00370'),(1200,'0.06270')]:
  t.locator('#rank').evaluate("(e,n)=>{e.value=n;e.dispatchEvent(new Event('input'))}",rank)
  assert prob in t.inner_text('#stats') and t.locator('.out').count()==16
  with t.expect_download()as dl:t.click('#save')
  result=json.loads(dl.value.path().read_text())
  assert len(result['compounds']['tests'])==105
  assert result['compounds']['selectedSubset']['kept']==result['run']['kept']
  assert t.locator('#five .lost').count()==sum(v>=.05 for v in result['compounds']['selectedSubset']['focus'])
  assert result['run']['p']==float(prob) and result['inspected']['row']==56
  assert set(result['removed']).isdisjoint(result['run']['kept'])
 for w in (320,375,768,1140):
  t.set_viewport_size({'width':w,'height':915})
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 t.select_option('#model',index=1)
 assert t.is_hidden('#range') and '0.00915' in t.inner_text('#stats')
 t.click('#full')
 assert not t.locator('.out').count()
 for query in ['?doi=10.1002/ece3.74546','?pmid=42974505']:
  t.goto(Path('index.html').resolve().as_uri()+query)
  t.wait_for_url('**/orchid.html',timeout=14000)
 assert not errors and not requests,(errors,requests)
 b.close()
 print('Orchid row replay, 2 models, 16 and 20 omissions, export and mobile checks passed')
