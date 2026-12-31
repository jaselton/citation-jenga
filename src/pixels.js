export function manualMatrix(a,b,{degrees=0,scale=1,dx=0,dy=0,flip=false}={}){
 if(![degrees,scale,dx,dy].every(Number.isFinite)||scale<=0)throw Error('Use valid finite transforms.')
 const t=degrees*Math.PI/180,k=scale,s=Math.sin(t)*k,c=Math.cos(t)*k,sign=flip?-1:1
 const x=(a.w-1)/2,y=(a.h-1)/2
 return [[sign*c,-s,(b.w-1)/2+dx-sign*c*x+s*y],[sign*s,c,(b.h-1)/2+dy-sign*s*x-c*y]]
}

export function comparePixels(a,b,m){
 if(![a,b].every(p=>p.w>=10&&p.h>=10&&p.w*p.h===p.pixels.length))throw Error('Use panels at least 10 pixels on each side.')
 const n=a.w*a.h
 if(n>4000000)throw Error('Choose a smaller region.')
 const aligned=new Float32Array(n).fill(NaN)
 const [[a11,a12,a13],[a21,a22,a23]]=m
 let samples=0,sx=0,sy=0,sxx=0,syy=0,sxy=0,absolute=0
 for(let y=3;y<a.h-3;y++)for(let x=3;x<a.w-3;x++){
   const u=x*a11+y*a12+a13,v=x*a21+y*a22+a23
   if(!(u>3&&v>3&&u<b.w-4&&v<b.h-4))continue
   const i=y*a.w+x,j=Math.floor(v)*b.w+Math.floor(u)
   const fx=u-Math.floor(u),fy=v-Math.floor(v),p=b.pixels
   const l=a.pixels[i]
   const r=(p[j]*(1-fx)+p[j+1]*fx)*(1-fy)+(p[j+b.w]*(1-fx)+p[j+b.w+1]*fx)*fy
   if(!Number.isFinite(l)||!Number.isFinite(r))continue
   aligned[i]=r
   samples++;sx+=l;sy+=r;sxx+=l*l;syy+=r*r;sxy+=l*r
   absolute+=Math.abs(l-r)
 }
 const fraction=samples/n
 const varianceA=samples?sxx/samples-(sx/samples)**2:0
 const varianceB=samples?syy/samples-(sy/samples)**2:0
 const warning=samples<100||fraction<.2?'Little overlap. Compare larger regions.':
  Math.min(varianceA,varianceB)<1?'Very little contrast. A correlation would be unreliable.':''
 const r=warning?null:Math.min(1,Math.max(-1,(sxy/samples-sx*sy/(samples*samples))/Math.sqrt(varianceA*varianceB)))
 return {aligned,statistics:{r,samples,fraction,meanAbsoluteDifference:samples?absolute/samples:null,warning}}
}

// Fit only two point pairs. Keep every additional pair out of the transform.
export function landmarkFit(pairs,flip=false){
 if(pairs.length<2||pairs.some(p=>p.length!==4||!p.every(Number.isFinite)))throw Error('Mark two matching point pairs.')
 const [x,y,u,v]=pairs[0],[a,b,c,d]=pairs[1]
 const sign=flip?-1:1,X=(a-x)*sign,Y=b-y,U=c-u,V=d-v
 const q=X*X+Y*Y
 if(q<25||U*U+V*V<25)throw Error('Space the first two landmarks at least five pixels apart in each image.')
 const m=(X*U+Y*V)/q,n=(X*V-Y*U)/q
 const matrix=[[m*sign,-n,u-m*sign*x+n*y],[n*sign,m,v-n*sign*x-m*y]]
 const checks=pairs.slice(2).map(([x,y,u,v])=>{
  const predicted=matrix.map(([a,b,c])=>a*x+b*y+c)
  return {predicted,error:Math.hypot(predicted[0]-u,predicted[1]-v)}
 })
 return {pairs,flip,matrix,scale:Math.hypot(m,n),degrees:Math.atan2(n,m)*180/Math.PI,checks}
}
export function imagePoint(clientX,clientY,rect,w,h){
 const scale=Math.min(rect.width/w,rect.height/h)
 const x=(clientX-rect.left-rect.width/2)/scale+w/2
 const y=(clientY-rect.top-rect.height/2)/scale+h/2
 return x>=0&&x<w&&y>=0&&y<h?[x-.5,y-.5]:null
}
