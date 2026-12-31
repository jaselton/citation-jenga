from pathlib import Path
from playwright.sync_api import sync_playwright
from scipy.stats import chi2_contingency,hypergeom,norm
import json,math
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':760})
 t.set_default_timeout(4500)
 t.goto(Path('zhao.html').resolve().as_uri())
 assert '0.7913'in t.inner_text('#numbers')
 assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.click('summary')
 t.fill('#edit','1 9\n11 3')
 t.click('#run');assert '0.0028' in t.inner_text('#numbers')
 with t.expect_download()as result:t.click('#save')
 data=json.loads(result.value.path().read_text())
 b.close()
def check(m):
 sizes=[sum(pair)for pair in m]
 n=sum(sizes);k=sum(a for a,b in m)
 target=math.prod(math.comb(sz,pair[0])for sz,pair in zip(sizes,m))
 def recurse(totals,remaining):
  if len(totals)==1:
   if remaining<=totals[0]:yield math.comb(totals[0],remaining)
   return
  for i in range(min(totals[0],remaining)+1):
   for value in recurse(totals[1:],remaining-i):yield math.comb(totals[0],i)*value
 return sum(x for x in recurse(sizes,k) if x<=target)/math.comb(n,k)
swaps=0
for row in data['comparisons']+[data['current']]:
 m=row['counts'];r=row['result']
 p=chi2_contingency(m,correction=False)[1]
 assert abs(p-r['p'])<1e-7
 assert abs(check(m)-r['exact']['p'])<1e-12
 if 'reported'in row:
  printed=float(row['reported'])
  assert abs(p-printed)>.0005
  assert (p<.05)==(r['exact']['p']<.05)
  swaps+=int((p<.05)!=(printed<.05))
assert swaps==7
for row in data['regressions']:
 r=row['result']
 assert abs(2*norm.sf(abs(float(row['beta'])/float(row['se'])))-r['p'])<1e-8
 assert abs(math.exp(float(row['beta']))-r['ratio'])<1e-10
 assert abs(r['ratio']-float(row['ratio']))>.01
print('8 Pearson, 9 exact, 4 Cox checks and mobile export passed')
