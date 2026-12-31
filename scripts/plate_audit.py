"""Compute descriptive correlations on the four unmodified CC BY figures.
Saved transforms were selected visually (dishes) or from SIFT landmarks (tissue).
Scores describe the fitted images, not independent confirmations or p-values.
"""
from pathlib import Path
from hashlib import sha256
import json,cv2 as cv,numpy as np
BASE=Path(__file__).resolve().parents[1]/'cases'/'plates'
PMC='https://pmc-oa-opendata.s3.amazonaws.com/'
SPRINGER='https://media.springernature.com/full/springer-static/image/art%3A'
sources=[
 ('aytes-5.jpg','Aytes et al. · Nature Communications (2018) · Fig. 5','10.1038/s41467-018-07511-4',PMC+'PMC6281610.1/41467_2018_7511_Fig5_HTML.jpg'),
 ('yuan-2.jpg','Yuan et al. · Bioengineered (2021) · Fig. 2','10.1080/21655979.2021.1960769',PMC+'PMC8806414.1/KBIE_A_1960769_F0002_OC.jpg'),
 ('chen-2.png','Chen et al. · Cell Death & Disease (2019) · Fig. 2','10.1038/s41419-019-1344-4',SPRINGER+'10.1038%2Fs41419-019-1344-4/MediaObjects/41419_2019_1344_Fig2_HTML.png'),
 ('yang-3.png','Yang et al. · Molecular Cancer (2018) · Fig. 3','10.1186/s12943-018-0874-1',SPRINGER+'10.1186%2Fs12943-018-0874-1/MediaObjects/12943_2018_874_Fig3_HTML.png')]
def crop(im,box):
    x,y,w,h=box
    return im[y:y+h,x:x+w].astype(float)
def score(a,b,mask):
    def corr(x,y,m):return round(float(np.corrcoef(x[m],y[m])[0,1]),5)
    def residual(x):return x-cv.GaussianBlur(x,(0,0),3)
    l,r=residual(a),residual(b)
    y,x=np.indices(a.shape)
    parts=[corr(l,r,mask&((x<a.shape[1]/2)==h)&((y<a.shape[0]/2)==v))for v in (True,False)for h in (True,False)]
    return dict(n=int(mask.sum()),gray=corr(a,b,mask),detail=corr(l,r,mask),quadrants=parts)
def metrics(a,b,box,target,m,dish=False):
    A=crop(a,box);B=crop(b,target)
    align=lambda src:cv.warpAffine(src,np.array(m,float),B.shape[::-1],flags=cv.INTER_LINEAR)
    y,x=np.indices(B.shape)
    mask=(x-35)**2+(y-35)**2<27**2 if dish else ((x>14)&(x<178)&(y>14)&(y<178))
    mask&=align(np.ones(A.shape))>.999
    return score(align(A),B,mask)
def compare():
    images=[];files=[];rows=[]
    for name,cite,doi,url in sources:
        path=BASE/name
        images.append(cv.imread(str(path),cv.IMREAD_GRAYSCALE))
        files.append(dict(name=name,credit=cite,doi=doi,url=url,sha256=sha256(path.read_bytes()).hexdigest()))
    a,b,c,d=images
    A=[[x-30,y-30,60,60]for y in [740,800,860,1060,1119,1176]for x in [273,333,393]]
    B=[[x-35,y-35,70,70]for y in [79,149]for x in [650,720]]
    m=[[70/60,0,0],[0,70/60,0]]
    for i,target in enumerate(B):
        scores=[metrics(a,b,box,target,m,True)for box in A]
        expected=[0,1,3,4][i]
        control=max((k for k in range(18) if k!=expected),key=lambda k:scores[k]['detail'])
        rows.append(dict(kind='dish',first=0,second=1,a=A[expected],b=target,neighbor=A[control],matrix=m,score=scores[expected],other=scores[control],all=scores,controlIndex=control,index=expected,
          left='5d · NPK · row '+str(i//2+1)+' · column '+str(i%2+1),
          right='2c · '+('AGS' if i<2 else 'MKN45')+' · column '+str(i%2+1),
          comparison='5'+('d' if control<9 else 'e')+' · row '+str(control%9//3+1)+' · column '+str(control%3+1)))
    transforms=[[[.68488,-.05023,8.429],[.063315,.687,-5.795]],[[-.67284,-.061,193.987],[-.06657,.6899,11.738]]]
    C=[[54,1833+296*i,276,277]for i in range(2)]
    D=[[57,1480+207*i,192,192]for i in range(2)]
    for i,M in enumerate(transforms):
        scores=[metrics(c,d,box,D[i],M)for box in C]
        rows.append(dict(kind='tissue',first=2,second=3,a=C[i],b=D[i],neighbor=C[1-i],matrix=M,score=scores[i],other=scores[1-i],all=scores,controlIndex=1-i,index=i,
         left='2e · '+['Control','LINC01939'][i],right='3h · '+['NC','LINC01133'][i],comparison='2e · '+['LINC01939','Control'][i]))
    return dict(files=files,pairs=rows)
if __name__=='__main__':print(json.dumps(compare(),ensure_ascii=False,indent=1,allow_nan=False))
