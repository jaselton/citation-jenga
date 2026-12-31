"""Rebuild the Sasso et al. sensitivity analysis from the public XLSX. No network."""
import json,sys,hashlib,itertools
from pathlib import Path
from openpyxl import load_workbook
import numpy as np
from scipy.spatial.distance import pdist,squareform
SHA='da0a343db3f0c80cbd72291a5e9781b15ef43c83ca4f244a2d5bde1522d6a7bf'
def read(path):
 if hashlib.sha256(Path(path).read_bytes()).hexdigest()!=SHA:raise ValueError('Different source workbook version')
 ws=load_workbook(path,data_only=True)['Basilicata']
 data=list(ws.values)
 if len(data)!=59 or any(r[109:] and any(x is not None for x in r[109:]) for r in data):raise ValueError('Unexpected worksheet')
 x=np.array([r[4:109] for r in data[1:]],float)
 assert x.shape==(58,105) and (x>=0).all() and np.allclose(x.sum(1),100,rtol=0,atol=1e-10)
 return data,x
def replay(x,data,seed):
 groups={}
 for i,r in enumerate(data[1:]):groups.setdefault((r[1],r[3]),[]).append(i)
 assert list(map(len,groups.values()))==[13,14,16,15]
 pairs=[]
 for group in groups.values():
  g=np.random.RandomState(seed)
  for i in group[-5:]:
   j=int(g.choice(group[:-5],size=1,replace=False)[0])
   raw=x[j]*g.normal(1,.05,x.shape[1])
   y=100*raw/raw.sum()
   pairs.append(dict(row=i+2,source=j+2,maxError=float(abs(y-x[i]).max()),nonzero=int(np.count_nonzero(x[i])),predicted=y.tolist()))
 return pairs
def design(x,white,site,blocked=False):
 n=len(x)
 H=np.eye(n)-np.ones((n,n))/n
 G=-.5*H@(squareform(pdist(x,'braycurtis'))**2)@H
 A=np.array([np.ones(n),site,white] if blocked else [np.ones(n),white,site,site*white]).T
 if np.linalg.matrix_rank(A)!=A.shape[1]:raise ValueError('Empty group')
 U=np.linalg.qr(A)[0][:,1:]
 ss=(U.T@G@U).diagonal()
 T=np.trace(G);df=n-U.shape[1]-1;j=int(blocked)
 return G,U,T,df,j,ss
def fit(x,w,b,blocked=False,reps=9999):
 n=len(x);G,U,T,df,j,ss=design(x,w,b,blocked)
 F=ss[j]*df/(T-ss.sum())
 # PCG64 for permutations, independent of the legacy draws used in the row check.
 rng=np.random.default_rng(42);hits=0
 for start in range(0,reps,2000):
  size=min(reps-start,2000)
  idx=np.tile(np.arange(n),(size,1))
  for ids in ([np.where(b==v)[0]for v in (0,1)] if blocked else [np.arange(n)]):
   idx[:,ids]=rng.permuted(idx[:,ids],axis=1)
  W=U[idx].transpose(0,2,1).reshape(-1,n)
  sims=((W@G)*W).sum(axis=1).reshape(size,-1)
  hits+=int(np.sum(df*sims[:,j]/(T-sims.sum(1))>=F-1e-12))
 return dict(n=n,white=int(sum(w)),df=df,r2=float(ss[j]/T),f=float(F),hits=hits,draws=reps,p=(hits+1)/(reps+1))
def main(path):
 data,x=read(path)
 pairs=replay(x,data,42);assert max(p['maxError'] for p in pairs)<1e-12
 w=np.array([r[1]=='White' for r in data[1:]])
 b=np.array([r[3]=='DIPLOIDE' for r in data[1:]])
 assert all(flag==r[0].startswith('Vietri') for flag,r in zip(b,data[1:]))
 def run(remove,blocked=False,reps=9999):
  keep=~np.isin(np.arange(2,60),remove)
  return fit(x[keep],w[keep],b[keep],blocked,reps)
 rows=[p['row'] for p in pairs]
 out=dict(sha256=SHA,columns=list(data[0][4:109]),plants=[list(r[:2])+[r[3]]for r in data[1:]],observed=x.tolist(),pairs=pairs,
  controls=[{'seed':k,'matches':sum(p['maxError']<1e-12 for p in replay(x,data,k))}for k in [0,41,42,43]],
  full=[run([],m,99999)for m in [False,True]],reduced=[run(rows,m,99999)for m in [False,True]],
  single=[run([i],False,999) for i in range(2,60)])
 # Public screening note reports 20 white and 22 pink retained. No row IDs given.
 white=[i for i in rows if w[i-2]];pink=[i for i in rows if not w[i-2]]
 out['subsets']=[]
 for a in white:
  for rest in itertools.combinations(pink,3):
   kept=[a,*rest]
   result=run([r for r in rows if r not in kept])
   out['subsets'].append(dict(kept=kept,**result))
 print(json.dumps(out,separators=(',',':'),allow_nan=False))
if __name__=='__main__':main(sys.argv[1])
