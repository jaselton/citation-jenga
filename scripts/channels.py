"""Pass a directory containing publisher files 5.jpg and 10.jpg plus PMC files m05.jpg and m10.jpg. See cases/channels.json for URLs. Only blue is used for fitting."""
import cv2 as cv, numpy as np,sys,json,hashlib
from pathlib import Path
root=Path(sys.argv[1])
cv.setRNGSeed(0)
pub='https://media.springernature.com/full/springer-static/image/art%3A10.1038%2Fnature25744/MediaObjects/41586_2018_Article_BFnature25744_Fig'
pmc='https://pmc-oa-opendata.s3.amazonaws.com/PMC6101000.1/nihms-934734-f00'
files={}
for name in ['5','10','m05','m10']:
    path=root/(name+'.jpg')
    files[name]=dict(url=pmc+name[1:]+'.jpg' if name.startswith('m') else pub+name+'_ESM.jpg',sha256=hashlib.sha256(path.read_bytes()).hexdigest())
def crop(key,box):
    x,y,w,h=box
    return cv.imread(str(root/(key+'.jpg')))[y:y+h,x:x+w]
A=[1105,355,358,195]
B=[373,867,283,388]
a=crop('5',A)
b=crop('10',B)
s=cv.SIFT_create(contrastThreshold=.013)
ka,da=s.detectAndCompute(a[:,:,0],None)
kb,db=s.detectAndCompute(b[:,:,0].T.copy(),None)
pairs=[m for m,n in cv.BFMatcher().knnMatch(da,db,k=2) if m.distance<.75*n.distance]
m,ok=cv.estimateAffine2D(np.array([ka[p.queryIdx].pt for p in pairs]),np.array([kb[p.trainIdx].pt for p in pairs]),ransacReprojThreshold=3)
m=m[::-1].copy()
def measure(a,b,m):
    y,x=np.indices(a.shape[:2])
    u,v=m@np.stack([x.ravel(),y.ravel(),np.ones(x.size)])
    mask=((u>3)&(v>3)&(u<b.shape[1]-4)&(v<b.shape[0]-4)).reshape(x.shape)
    mask &= (x>=3)&(y>=3)&(x<a.shape[1]-3)&(y<a.shape[0]-3)
    c=cv.warpAffine(b,m,a.shape[1::-1],flags=cv.WARP_INVERSE_MAP+cv.INTER_LINEAR)
    def values(im):
        return [im[:,:,i] for i in range(3)]+[cv.cvtColor(im,cv.COLOR_BGR2GRAY)]
    return {k:round(float(np.corrcoef(i[mask],j[mask])[0,1]),5) for k,i,j in zip(['blue','green','red','gray'],values(a),values(c))}
def record(f,g,r,t,xs,w,z,M):
    controls=[measure(crop(f,r),crop(g,[x]+t[1:]),M) for x in xs]
    return dict(label='He et al. · ED 1h and 6e · '+('journal' if f=='5' else 'manuscript'),inputs=[f,r,t,[xs[0]]+t[1:],w,z,g],matrix=M.tolist(),angle='reflected affine',channels=controls,columns=xs,pixel_r=controls[1]['gray'],control_r=controls[0]['gray'])
journal=record('5','10',A,B,[65,373,683,993],1575,2100,m)
# Transfer registration in full-figure coordinates, then fit translation only on blue.
r=[421,135,136,74]
t=[106,246,81,110]
p=np.array([[1575/600,0,(r[0]+.5)*1575/600-.5-A[0]],[0,2469/940,(r[1]+.5)*2469/940-.5-A[1]],[0,0,1]])
n=np.diag([600/2100,700/2467])@m@p
n[:,2]+=(np.array(B[:2])+.5)*[600/2100,700/2467]-.5-t[:2]
before=measure(crop('m05',r),crop('m10',t),n)
a,b=crop('m05',r),crop('m10',t)
def shift(i,j):
    M=n.copy()
    M[:,2]+=[i,j]
    c=cv.warpAffine(b,M,a.shape[1::-1],flags=cv.WARP_INVERSE_MAP+cv.INTER_LINEAR)
    return float(np.corrcoef(a[10:-10,23:-10,0].flatten(),c[10:-10,23:-10,0].flatten())[0,1])
_,i,j=max((shift(i,j),float(i),float(j)) for i in np.arange(-6,6.1,.25) for j in np.arange(-6,6.1,.25))
n[:,2]+=[i,j]
manuscript=record('m05','m10',r,t,[19,106,195,284],600,600,n)
print(json.dumps(dict(before=before,translation=[i,j],files=files,inliers=int(ok.sum()),pairs=len(pairs),results=[journal,manuscript]),indent=2))
