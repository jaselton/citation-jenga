"""Compare 105 variables with BH correction, total garden emission and fruit counts."""
from orchid import read,replay
import numpy as np
from scipy.stats import mannwhitneyu,rankdata,false_discovery_control,ttest_ind
import sys,json,math,itertools
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
from pathlib import Path
def conditional(col,white):
 # Equal group sizes. Enumerate rank sums with individual labels, including tied ranks.
 ranks=(rankdata(col)*2).astype(int)
 n=len(col)//2
 assert sum(white)==n and len(col)==2*n and n<=29
 dp=np.zeros((n+1,sum(ranks)+1),dtype=np.int64)
 dp[0,0]=1
 for v in ranks:dp[1:,v:]+=dp[:-1,:-v].copy()
 den=math.comb(len(col),n)
 assert dp[n].sum()==den
 center=n*(len(col)+1)
 d=abs(ranks[white].sum()-center)
 return float(dp[n,abs(np.arange(dp.shape[1])-center)>=d].sum()/den)
def compare(x,w):
 a=x[w];b=x[~w]
 u,p=mannwhitneyu(a,b,method='asymptotic',alternative='two-sided',use_continuity=True,axis=0)
 q=false_discovery_control(p)
 exact=np.array([conditional(v,w) for v in x.T])
 exactq=false_discovery_control(exact)
 return [dict(u=float(u[j]),p=float(p[j]),q=float(q[j]),exact=float(exact[j]),exactQ=float(exactq[j]),white=float(a[:,j].mean()),pink=float(b[:,j].mean()))for j in range(x.shape[1])]
def test(a,b,welch=False):
 def summary(r):return dict(n=len(r),mean=float(np.mean(r)),sd=float(np.std(r,ddof=1)))
 s=ttest_ind(a,b,equal_var=False) if welch else mannwhitneyu(a,b,method='asymptotic',alternative='two-sided')
 return dict(white=summary(a),pink=summary(b),stat=float(s.statistic),p=float(s.pvalue),method='Welch' if welch else 'Mann–Whitney')
def main(path):
 data,x=read(path);w=np.array([r[1]=='White'for r in data[1:]])
 earlier=~np.isin(np.arange(2,60),[r['row']for r in replay(x,data,42)])
 full=compare(x,w);reduced=compare(x[earlier],w[earlier])
 out={'tests':[dict(column=get_column_letter(i+5),name=data[0][i+4],full=full[i],reduced=reduced[i])for i in range(105)]}
 out['subsets']=[]
 for a in np.where(w&~earlier)[0]:
  for rest in itertools.combinations(np.where(~w&~earlier)[0],3):
   keep=earlier.copy();keep[[a,*rest]]=True
   u,p=mannwhitneyu(x[keep&w],x[keep&~w],method='asymptotic',alternative='two-sided',use_continuity=True,axis=0)
   q=false_discovery_control(p)
   out['subsets'].append(dict(kept=[int(i+2) for i in [a,*rest]],below=np.where(q<.05)[0].tolist(),focus=[float(q[i]) for i,r in enumerate(full)if r['q']<.05]))
 book=load_workbook(path,data_only=True)
 garden=list(book.worksheets[3].values)[1:]
 a,b=[np.array([r[3:]for r in garden if r[2].strip()==c],float)for c in ['white','pink']]
 out['garden']=test(a.sum(1),b.sum(1))
 fruit=list(book['Fruit set'].values)[1:]
 out['fruit']=[]
 for site in [None,'Vietri di Potenza','Diga del Camastra']:
  for j in ([2]if not site else [2,3]):
   result=test(*[[r[j]for r in fruit if r[1]==color and (not site or r[0]==site)] for color in ['white','pink']],welch=j==3)
   out['fruit'].append(dict(site=site or 'Both sites',measure='Fruits' if j==2 else 'Flowers',**result))
 print(json.dumps(out,allow_nan=False,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1])
