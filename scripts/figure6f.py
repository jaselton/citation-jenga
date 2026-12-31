"""Descriptive translation comparison on a single public figure, no identity inference."""
from PIL import Image
import numpy as np
import sys,hashlib,json,itertools
from pathlib import Path
path=Path(sys.argv[1])
pixels=np.asarray(Image.open(path).convert('RGB'),dtype=float)
assert pixels.shape==(1021,800,3)
gray=pixels@np.array([.299,.587,.114])
columns=[71,147,224,300]
def corr(a,b):
    return round(float(np.corrcoef(a.ravel(),b.ravel())[0,1]),6)
def bounds(col,y0=815,y1=937,dx=0,dy=0):
    x=columns[col]+6+dx
    return np.s_[y0+dy:y1+dy,x:x+60]
rows=[]
for i,k in itertools.combinations(range(4),2):
    first=gray[bounds(i)]
    # Same translation budget and support area for every comparison.
    r,dx,dy=max((corr(first,gray[bounds(k,dx=x,dy=y)]),x,y) for x in range(-5,6) for y in range(-7,8))
    a=pixels[bounds(i,778,806)]
    b=pixels[bounds(k,778,806,dx,dy)]
    color=lambda x:np.ptp(x,axis=2)>80
    mask=color(a)|color(b)
    rows.append(dict(pair=[i+1,k+1],dx=dx,dy=dy,body_r=r,
        upper_r=corr(gray[bounds(i,815,888)],gray[bounds(k,815,888,dx,dy)]),
        lower_r=corr(gray[bounds(i,888,937)],gray[bounds(k,888,937,dx,dy)]),
        overlay_union_pixels=int(mask.sum()),overlay_intersection_pixels=int((color(a)&color(b)).sum()),
        overlay_mean_absolute_RGB_gap=round(float(np.abs(a[mask]-b[mask]).mean()),4)))
print(json.dumps(dict(source='https://pmc-oa-opendata.s3.amazonaws.com/PMC6318057.1/nihms-980790-f0006.jpg',
    sha256=hashlib.sha256(path.read_bytes()).hexdigest(),panels=['Vector','PKCβ2','TAZ4SA','TAZ4SA + PKCβ2'],results=rows),indent=2))
