import numpy as np,cv2 as cv,json
from pathlib import Path
from hashlib import sha256
import sys
path=Path(sys.argv[1])
data=[]
series=['Oxygen uptake','Carbon dioxide','Carbohydrate oxidation','Fat oxidation']
axes=[(52.5,4,506.5,3),(38,3.7,506,3),(602,270,1104,180),(602,12,1064,0),(22,3.9,530,3.2),(22,3.6,530,2.9),(674,260,1137.5,160),(627.5,6,1137.5,-6)]
lines=[3.83113,3.47216,239.74942,10.12875,3.60218,3.37511,234.29384,2.33183]
text=[(3.58,.25),(3.39,.21),(226.1,18.3),(6.9,3.7),(3.43,.11),(3.21,.14),(214.5,19.3),(-.9,2.7)]
for n in [1,6]:
 im=cv.imread(str(path/f'g{n}.png'),0)
 for i in range(4):
  start=(139 if n==1 else 146)+(835 if n==1 else 850)*(i%2)
  y0,y1=((20,490) if n==1 else (29,514))if i<2 else ((620,1085)if n==1 else (650,1120))
  y=[];xs=[]
  for x in np.linspace(start,start+(674 if n==1 else 685),15):
   x=round(x)
   if n==6 and i==1 and x>1550:y0=170
   a=im[y0:y1,x-16:x+17]
   cells=cv.connectedComponentsWithStats((a<130).astype('uint8'))
   k=np.argmax(cells[2][1:,4])+1
   cx,cy=cells[3][k]
   assert abs(cx-16)<6 and 245<cells[2][k,4]<520
   xs.append(round(float(cx+x-16),2))
   y.append(round(cy+y0,2))
  idx=len(data)
  u,top,v,bottom=axes[idx]
  vals=top+(np.array(y)-u)*(bottom-top)/(v-u)
  data.append(dict(figure=n,measure=series[i],axis=axes[idx],centerX=xs,centerY=[float(x) for x in y],line=lines[idx],reported=text[idx],values=vals.round(6).tolist(),mean=float(vals.mean()),sd=float(vals.std(ddof=1)),perPixel=(top-bottom)/(v-u)))
print(json.dumps(dict(hashes=[sha256((path/f'g{n}.png').read_bytes()).hexdigest() for n in [1,6]],rows=data),indent=1))
