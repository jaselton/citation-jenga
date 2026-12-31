"""Recheck Supplementary Table 7 against Figure 4c and Extended Data Figure 9.
Run with Python, openpyxl, NumPy and SciPy. No source values exported.
Pass a directory with the original four workbooks named as in FILES below.
"""
from pathlib import Path
from hashlib import sha256
import math,sys,json
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter as col
import numpy as np
from scipy.stats import studentized_range,ttest_ind
FILES={
 'source8.xlsx':(8,'9f1418b91742b3da38f1b48db7b5c1bd871e36896149c583bd01a9dd9c5ecf86'),
 'table.xlsx':(6,'aecb5052baa4ec2c956873318e94454673d2c87be198dad8fe7ea312c8e6d023'),
 'source10.xlsx':(10,'697e605ff41931eaac5c28831f580b2dc736ec71fb39162b48087a52b8dca4f3'),
 'source16.xlsx':(16,'09227f26c6dfd74b2c7cc57e338668d0f8aa129aad6516517902996b40e85f4b')}
def read(folder):
    books=[]
    sources=[]
    for name,(i,key) in FILES.items():
        file=folder/name
        if sha256(file.read_bytes()).hexdigest()!=key:raise ValueError('Check workbook version for '+name)
        books.append(load_workbook(file,read_only=True))
        sources.append(dict(name=name,sha256=key,url=f'https://media.springernature.com/full/springer-static/esm/art%3A10.1038%2Fs41586-018-0784-9/MediaObjects/41586_2018_784_MOESM{i}_ESM.xlsx'))
    return books,sources
def grid(sheet):
    return {(i,j):v for i,row in enumerate(sheet.iter_rows(max_col=17,max_row=75,values_only=True),1)for j,v in enumerate(row,1)}
def group(s,c):
    out=[];active=False
    for i in range(1,76):
        if (i,1) not in s:break
        label=s[i,1]
        if label=='Individual values':active=True;continue
        if not active or label=='p-values':continue
        if label:out.append([])
        if s[i,c] is not None:out[-1].append(s[i,c])
    return [np.array(a,dtype=float)for a in out]
def tukey(g):
    # Tukey-Kramer for unequal group sizes, control vs old, old vs treated old.
    df=sum(len(x)-1 for x in g)
    mse=sum(np.sum((x-x.mean())**2)for x in g)/df
    def calc(a,b):
        q=abs(a.mean()-b.mean())/math.sqrt(mse*.5*(1/len(a)+1/len(b)))
        return round(float(studentized_range.sf(q,len(g),df)),11)
    return [calc(g[0],g[-2] if len(g)==3 else g[2]),calc(g[1],g[2]) if len(g)==3 else calc(g[2],g[3])]
def scale(x,y):
    ratios=y/x
    best=max((abs(ratios-r)<=abs(r)*1e-12 for r in ratios),key=sum)
    med=float(np.median(ratios[best]))
    return dict(count=int(sum(best)),positions=[int(i+1)for i in np.flatnonzero(best)],distinct=len(set(x[best])),factor=med if sum(best)>1 else None,identical=int(sum(x==y)))
def run(folder):
    (control,table,main,extra),files=read(folder)
    from collections import Counter
    triples=Counter(control['Fig.2h'].iter_rows(min_row=4,max_row=87,min_col=2,max_col=4,values_only=True))
    repeat_values={v for triple,n in triples.items()if n>1 for v in triple}
    assert sum(triples.values())==84 and len(triples)==75 and repeat_values=={0,1e-6}
    results=[];matched=0;total=0
    fg=grid(main['4c']);main_count=0
    for name,ed,start,rows,pvalue,ns in [
      ('male adipose','ED9a',5,[5,14,27],41,[8,6,12,12,6,6]),
      ('female adipose','ED9b',4,[4,13,26],40,[8,6,12,12]),
      ('male liver','ED9c',4,[4,13,24],36,[8,6,10,10,6,6])]:
        s=grid(table[name]);panel=grid(extra[ed])
        for c in range(2,17,2):
            g=group(s,c)
            assert list(map(len,g))==ns and s[1,c]==panel[start-1,c+1]
            shown=[g[j] for j in [0,2,3]]
            n=sum(len(a)for a in shown)
            same=sum(int(v==panel[k+i,c+1])for k,a in zip(rows,shown)for i,v in enumerate(a))
            matched+=same;total+=n
            reported=[panel[pvalue-1,c+1],panel[pvalue,c+1]]
            main_row={('ED9a',4):3,('ED9a',6):20,('ED9b',12):37}.get((ed,c))
            if main_row:
                main_count+=sum(int(v==fg[main_row+i+1,j])for j,a in enumerate(shown,2)for i,v in enumerate(a))
                assert reported==[fg[main_row+14,3],fg[main_row+15,3]]
            stored=s[{'ED9a':54,'ED9b':52,'ED9c':50}[ed],c]
            results.append(dict(sheet=name,label=s[1,c],panel=ed,cell=col(c+1)+str(pvalue),sizes=ns,shown=tukey(shown),full=tukey(g),reported=reported,table=stored,
              pooled=round(float(ttest_ind(g[2],g[3],equal_var=True).pvalue),11),
              welch=round(float(ttest_ind(g[2],g[3],equal_var=False).pvalue),11),same=same,total=n))
    scaled=[]
    m=grid(table['male adipose']);f=grid(table['female adipose'])
    for c in range(2,17,2):
        a=group(m,c)[:4];b=group(f,c)
        x=np.concatenate(a);y=np.concatenate(b)
        check=scale(x,y)
        shifted=scale(x,np.concatenate([np.roll(z,1)for z in b]))
        scaled.append(dict(label=m[1,c],column=col(c),shifted=shifted['count'],**check))
    return dict(control=dict(rows=84,distinct=75,repeatValues=sorted(repeat_values)),files=files,scaled=scaled,panels=results,matched=matched,total=total,mainMatched=main_count)
if __name__=='__main__':print(json.dumps(run(Path(sys.argv[1])),indent=2,ensure_ascii=False))
