"""Independent extraction via OOXML. Check row predictions and F by sums of within-group distances."""
import sys,json,zipfile,hashlib,math
import numpy as np
import xml.etree.ElementTree as ET
from pathlib import Path
o=json.loads(Path('cases/orchid.json').read_text())
f=Path(sys.argv[1]);assert hashlib.sha256(f.read_bytes()).hexdigest()==o['sha256']
xml=ET.fromstring(zipfile.ZipFile(f).read('xl/worksheets/sheet1.xml'))
X=np.zeros((58,105));seen=set()
for cell in xml.findall('.//{*}c'):
 addr=cell.get('r')
 i=int(''.join(c for c in addr if c.isdigit()))-2
 j=0
 for c in addr:
  if c.isalpha():j=j*26+ord(c)-64
 if i>=0 and 5<=j<=109:
  assert cell.find('{*}f') is None
  X[i,j-5]=float(cell.findtext('{*}v'));seen.add((i,j-5))
assert len(seen)==6090 and np.array_equal(X,np.array(o['observed']))
sources=[]
for start,stop in [(2,10),(15,24),(29,40),(45,55)]:
 np.random.seed(42)
 for target in range(stop,stop+5):
  src=np.random.permutation(np.arange(start,stop))[0]
  sources.append((target,src))
  y=[v*(1+np.random.standard_normal()*.05) for v in X[src-2]]
  assert max(abs(a*100/math.fsum(y)-b) for a,b in zip(y,X[target-2]))<1e-12
assert sources==[(r['row'],r['source'])for r in o['pairs']]
d=np.array([[sum(abs(a-b))/sum(a+b) for a in X]for b in X])**2
color=np.array([r[1]=='White'for r in o['plants']]);site=np.arange(58)<27
def check(ids,v):
 sets=np.array(ids)-2
 ss=lambda t:d[np.ix_(t,t)].sum()/(2*len(t))
 total=ss(sets)
 orig=total-sum(ss(sets[color[sets]==m])for m in (0,1))
 residual=sum(ss(sets[(color[sets]==m)&(site[sets]==s)])for m in (0,1)for s in (0,1))
 assert abs(orig/total-v['r2'])<1e-12 and abs(orig*(len(ids)-4)/residual-v['f'])<1e-10
allids=list(range(2,60));earlier=sorted(set(allids)-{a for a,b in sources})
check(allids,o['full'][0]);check(earlier,o['reduced'][0])
for i,r in enumerate(o['single'],2):check([a for a in allids if a!=i],r)
for r in o['subsets']:check(earlier+r['kept'],r)
print('OOXML, 20 row matches and 1,260 independent R² and pseudo-F checks passed')
