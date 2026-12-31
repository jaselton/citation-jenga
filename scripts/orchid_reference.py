"""Reference distribution under balanced random omission, retaining observed row dependence."""
from orchid import read,design,replay
from scipy.stats import mannwhitneyu,false_discovery_control
from scipy.spatial.distance import pdist,squareform
import numpy as np
import sys,json
def reference(path,draws=10000):
 data,x=read(path);w=np.array([r[1]=='White'for r in data[1:]])
 site=np.arange(58)<27
 groups=[np.where((w==a)&(site==b))[0] for a in (True,False) for b in (True,False)]
 targets=[v['row']-2 for v in replay(x,data,42)]
 keep=[np.setdiff1d(ids,targets) for ids in groups]
 g=np.random.default_rng(13579)
 ref=np.concatenate([ids[g.random((draws,len(ids))).argsort(1)[:,5:]]for ids in groups],axis=1)
 fixed=np.concatenate(keep)
 assert np.all(w[ref]==w[fixed]) and np.all(site[ref]==site[fixed])
 # Fixed design after stratifying. Contract permuted squared distances with projectors.
 n=len(fixed)
 H=np.eye(n)-np.ones((n,n))/n
 G,U,T,df,j,ss=design(x[fixed],w[fixed],site[fixed])
 D=squareform(pdist(x,'braycurtis'))**2
 color=-.5*np.outer(U[:,0],U[:,0])
 statistic=[];counts=[];retained=[];matches=[]
 for a in range(0,draws,100):
  ii=ref[a:a+100]
  d=D[ii[:,:,None],ii[:,None,:]]
  explained=(d*color).sum((1,2))
  total=d.sum((1,2))/(2*n)
  statistic.extend((explained/total).tolist())
  z=x[ii]
  p=mannwhitneyu(z[:,:19],z[:,19:],axis=1,method='asymptotic',alternative='two-sided',use_continuity=True).pvalue
  q=false_discovery_control(p,axis=1)
  counts.extend((q<.05).sum(1).tolist())
  retained.extend((q[:,[4,13,56,100,101]]<.05).sum(1).tolist())
  matches.extend(np.isin(ii,targets).sum(1).tolist())
 assert abs((D[fixed[:,None],fixed[None,:]]*color).sum()-ss[0])<1e-10
 return dict(draws=draws,seed=13579,source='Sasso et al. 10.1002/ece3.74546 · Basilicata',r2=float(ss[0]/T),
  typicalR2=np.quantile(statistic,[.025,.5,.975]).tolist(),atLeast=int(sum(t>=ss[0]/T for t in statistic)),
  retained=np.bincount(retained,minlength=6).tolist(),any=np.bincount(counts).tolist(),matching=np.bincount(matches,minlength=21).tolist(),
  check=[dict(rows=(ref[i]+2).tolist(),r2=statistic[i],below=counts[i],focal=retained[i])for i in (0,draws//2,draws-1)])
if __name__=='__main__':print(json.dumps(reference(sys.argv[1]),separators=(',',':')))
