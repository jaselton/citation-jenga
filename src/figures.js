import manifest from '../cases/images.json'
import {manualMatrix,comparePixels,landmarkFit,imagePoint} from './pixels.js'
import channels from '../cases/channels.json'
Object.assign(manifest.files,channels.files)
manifest.results.push(...channels.results)
const $=id=>document.getElementById(id)
const sliderNames=['angle','scale','dx','dy']
let version=0,panels,result,frame
const preset=()=>manifest.results[Number($('mode').value)]
const hashes=async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')
function crop(bitmap,box,base){
 const [x,y,w,h]=box?box.map(v=>Math.round(v*bitmap.width/base)):[0,0,bitmap.width,bitmap.height]
 if(w*h>4000000||w<10||h<10||x<0||y<0||x+w>bitmap.width||y+h>bitmap.height)
  throw Error('Use panel crops between 10 × 10 pixels and 4 megapixels.')
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(bitmap,x,y,w,h,0,0,w,h)
 const data=ctx.getImageData(0,0,w,h).data
 const k=Number($('channel').value)
 const pixels=new Float32Array(w*h)
 for(let i=0;i<w*h;i++){
   pixels[i]=data[4*i+3]===255?(k>=0?data[4*i+k]:.299*data[4*i]+.587*data[4*i+1]+.114*data[4*i+2]):NaN
 }
 return {pixels,w,h,box:[x,y,w,h]}
}
function synthetic(){
 const w=320,h=210
 const array=new Float32Array(w*h),b=new Float32Array(w*h)
 for(let i=0;i<w*h;i++){
  const x=i%w,y=Math.floor(i/w)
  const v=104+31*Math.sin(.062*x+.036*y)+27*Math.cos(.11*x-.13*y)+45*Math.sin((x*x+y*y)*.0008)+17*Math.sin(x*y*.633)
  array[i]=v
  b[y*w+(w-1-x)]=Math.hypot(x-86,y-94)<22?231:v
 }
 return {a:{pixels:array,w,h},b:{pixels:b,w,h},source:'Synthetic reflection with one changed circular region'}
}
async function loadFiles(spec){
 const same=spec&&spec.inputs[0]===spec.inputs[6]
 const first=$('a').files[0],second=same?first:$('b').files[0]
 if(!first||!second)throw Error('Select the required source files.')
 if([first,second].some(f=>f.size>25000000))throw Error('Each file must be under 25 MB.')
 const assets=[],digests=[]
 try{
  for(const [i,f] of (same?[first]:[first,second]).entries()){
    const bytes=new Uint8Array(await f.slice(0,8).arrayBuffer())
    if(!(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)&&bytes.join()!=='137,80,78,71,13,10,26,10')
       throw Error('Use a PNG or JPEG.')
    const hash=await hashes(f)
    if(spec&&hash!==manifest.files[spec.inputs[i?6:0]].sha256)
      throw Error('File '+(i?'B':'A')+' differs from the recorded version. Compare the source version or use local crop mode.')
    digests.push(hash)
    const image=await createImageBitmap(f)
    assets.push(image)
    if(image.width*image.height>30000000)throw Error('Choose an image under 30 megapixels.')
  }
  const [a,b=a]=assets
  if(!spec)return {a:crop(a),b:crop(b),digests,source:'Local crops'}
  const [,r,s,t,w,z]=spec.inputs
  return {a:crop(a,r,w),b:crop(b,s,z),c:crop(b,t,z),digests,source:spec.label,spec}
 }finally{assets.forEach(x=>x.close())}
}
function paint(canvas,panel,pixel){
 const {w,h}=panel
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h)
 for(let i=0;i<w*h;i++){
   const v=pixel(i),j=4*i
   if(Number.isFinite(v))im.data[j]=im.data[j+1]=im.data[j+2]=v
   else {im.data[j]=30;im.data[j+1]=49;im.data[j+2]=75}
   im.data[j+3]=255
 }
 ctx.putImageData(im,0,0)
}
function display(){
 if(!result)return
 const {a}=panels,mix=+$('mix').value/100,mode=$('view').value
 $('mixlabel').textContent=mode==='split'?'Wipe position · '+Math.round(mix*100)+'%':mode==='difference'?'Brighter means a larger absolute difference':'B contribution · '+Math.round(mix*100)+'%'
 $('mix').hidden=mode==='difference'
 $('alternate').textContent=mode==='blend'&&mix===0?'Show aligned B':'Show aligned A'
 paint($('display'),a,i=>{
   const l=a.pixels[i],r=result.aligned[i]
   if(!Number.isFinite(r))return NaN
   return mode==='split'?(i%a.w<mix*a.w?l:r):mode==='difference'?Math.abs(l-r):l*(1-mix)+r*mix
 })
}
let points=[],fit=null
function markStatus(){
 fit=null
 let message=''
 try{
  if(points.length>=4){
   const pairs=[]
   for(let i=0;i+1<points.length;i+=2)pairs.push([...points[i],...points[i+1]])
   fit=landmarkFit(pairs,$('flip').checked)
   message='Fit A to B · '+fit.degrees.toFixed(2)+'° clockwise · '+fit.scale.toFixed(4)+'×. '+
   (fit.checks.length?'Check distances · '+fit.checks.map(c=>c.error.toFixed(2)+' px').join(', ')+'. ':'No check point yet. ')
  }
  message+=points.length>=20?'Ten pairs marked.':'Next · '+(points.length%2?'B':'A')+' point '+(Math.floor(points.length/2)+1)
 }catch(e){message=e.message+' Undo and retry. Sliders remain active.'}
 $('markMessage').textContent=message
 $('undoMark').disabled=!points.length
 $('sliders').hidden=!!fit
 $('fitLabel').hidden=!fit
 $('fitLabel').textContent=fit?'Using two landmark pairs. '+message.split('Next ·')[0]:''
 for(const id of sliderNames)$(id).disabled=!!fit
 $('marks').querySelector('summary').textContent=fit?'Landmark alignment active · '+fit.pairs.length+' pairs':'Align by matching landmarks'
}
function annotate(){
 if(!points.length||!$('marks').open)return
 for(const [i,[x,y]] of points.entries()){
  const canvas=$(i%2?'right':'left'),ctx=canvas.getContext('2d')
  const size=Math.max(7,canvas.width/25)
  ctx.lineWidth=Math.max(1,size/7)
  ctx.beginPath();ctx.arc(x+.5,y+.5,size*.5,0,Math.PI*2)
  ctx.strokeStyle='#111';ctx.stroke()
  ctx.lineWidth*=.55;ctx.strokeStyle=ctx.fillStyle=i<4?'#ffdf37':'#61ebff'
  ctx.stroke();ctx.font='bold '+size+'px sans-serif'
  ctx.fillText(Math.floor(i/2)+1,x+size*.6,y)
 }
}
function addPoint(x,y){
 if(!panels||panels.spec||points.length>=20)return
 const image=points.length%2?panels.b:panels.a
 if(!(x>=-.5&&y>=-.5&&x<image.w-.5&&y<image.h-.5)){
  $('markMessage').textContent='Choose a point inside the next image.';return
 }
 points.push([x,y]);measure()
}
for(const [i,id]of ['left','right'].entries())$(id).onclick=e=>{
 if(!$('marks').open||!panels||panels.spec)return
 if(points.length%2!==i){$('markMessage').textContent='Choose a point in '+(i?'A':'B')+' first.';return}
 const canvas=$(id)
 const xy=imagePoint(e.clientX,e.clientY,canvas.getBoundingClientRect(),canvas.width,canvas.height)
 if(xy)addPoint(...xy)
}
$('marks').ontoggle=()=>{$('smallViews').classList.toggle('picking',$('marks').open);measure()}
$('addMark').onclick=()=>addPoint($('markX').valueAsNumber,$('markY').valueAsNumber)
$('undoMark').onclick=()=>{points.pop();measure()}
$('clearMarks').onclick=()=>{points=[];measure()}
function measure(){
 if(!panels)return
 const {a,b,c,spec}=panels
 const target=c&&$('control').checked?c:b
 markStatus()
 const matrix=spec?.matrix||fit?.matrix||manualMatrix(a,target,{degrees:+$('angle').value,scale:+$('scale').value,dx:+$('dx').value,dy:+$('dy').value,flip:$('flip').checked})
 result={...comparePixels(a,target,matrix),matrix,target}
 $('pair').textContent=target===c?'A and neighboring control':'A and B'
 $('b-label').firstChild.textContent=target===c?'Control':'Original B'
 paint($('left'),a,i=>a.pixels[i])
 paint($('right'),target,i=>target.pixels[i]);annotate()
 const {r,fraction,samples,meanAbsoluteDifference,warning}=result.statistics
 const root=$('numbers');root.replaceChildren()
 for(const [name,value] of [['Correlation',r?.toFixed(4)??'—'],['Overlap',(100*fraction).toFixed(1)+'%'],['Pixels',samples.toLocaleString('en-US')],['Mean absolute gap',meanAbsoluteDifference?.toFixed(2)??'—']]){
   const box=document.createElement('div'),n=document.createElement('b')
   n.textContent=value;box.append(n,name);root.append(box)
 }
 $('warning').textContent=warning||(panels.digests?.length===2&&panels.digests[0]===panels.digests[1]?'Both files are identical. ':'')+'Compare the spatial pattern as well as the score.'
 display()
}
function resetAlignment(){
 points=[];fit=null
 for(const id of sliderNames){
   const input=$(id)
   if(id==='dx'||id==='dy'){
     input.max=id==='dx'?panels.b.w:panels.b.h
     input.min=-Number(input.max)
   }
   input.value=id==='scale'?1:0;$(id+'-v').textContent=input.value
 }
 $('flip').checked=$('mode').value==='demo'
 $('control').checked=false;$('mix').value=50;$('view').value='blend';measure()
}
function forget(){
 points=[];fit=null;$('marks').open=false;$('markX').value=$('markY').value=''
 $('markMessage').textContent=''
 version++;cancelAnimationFrame(frame);panels=result=null
 $('error').textContent='';$('viewer').hidden=true;$('save').disabled=true
 $('numbers').replaceChildren();$('warning').textContent=''
 for(const id of ['display','left','right'])$(id).width=1
}
function switchMode(){
 forget()
 $('a').value=$('b').value=''
 const spec=preset()
 $('preset').replaceChildren()
 $('channel').value='-1'
 $('channelRow').hidden=$('mode').value==='demo'
 $('files').hidden=$('mode').value==='demo'
 $('second-file').hidden=!!spec&&spec.inputs[0]===spec.inputs[6]
 if(spec){
   const note=document.createElement('p')
   note.textContent='Select the original full figures to replay the saved alignment. File fingerprints must match. Prior grayscale correlation '+spec.pixel_r+' versus '+spec.control_r+' for the neighboring region.'
   $('preset').append(note)
   if(spec.channels){
     const explain=document.createElement('p')
     explain.textContent='Compare Extended Data 1h to column 2 of 6e. Blue was used for alignment. The other colors share this transform. JPEG colors can bleed across channels. The values below use all four columns from left to right.'
     $('preset').append(explain)
     for(const k of ['blue','green','red']){
       const line=document.createElement('p')
       line.textContent=k.toUpperCase()+' · '+spec.channels.map(c=>c[k].toFixed(3)).join(' / ')
       $('preset').append(line)
     }
   }
   for(const [i,key] of [...new Set([spec.inputs[0],spec.inputs[6]])].entries()){
     const file=manifest.files[key],a=document.createElement('a'),d=document.createElement('details'),summary=document.createElement('summary')
     a.target='_blank';a.rel='noreferrer';a.href=file.url;a.textContent='View source '+(i?'B':'A')+' ↗'
     summary.textContent='Original file '+(i?'B':'A')+' · SHA-256'
     d.append(summary,file.sha256);$('preset').append(a,d)
   }
 }else $('preset').textContent=$('mode').value==='demo'?'A synthetic example with a reflection and one changed area. Try Absolute difference.':'Choose two pre-cropped panels, then adjust the alignment by hand. No automatic match search is performed.'
}
async function start(){
 forget();const rev=version
 try{
  const input=$('mode').value==='demo'?synthetic():await loadFiles(preset())
  if(rev!==version)return
  panels=input
  $('guide').textContent=panels.spec?'Fixed transform · '+panels.spec.angle+(panels.spec.channels?'':'°')+'. Browser color conversion and interpolation may differ slightly from the original measurements. The neighboring region is a comparison, not a statistical test.':'Controls sample B relative to A. Use Blend or Wipe to check landmarks. Blue margins are excluded.'
  $('controlToggle').hidden=!panels.c
  $('marks').hidden=$('adjust').hidden=!!panels.spec
  paint($('left'),panels.a,i=>panels.a.pixels[i])
  resetAlignment()
  $('viewer').hidden=false;$('save').disabled=false
 }catch(e){if(rev===version){forget();$('error').textContent=e.message}}
}
for(const [i,spec] of manifest.results.entries())$('mode').add(new Option(spec.label,String(i)))
for(const id of sliderNames)$(id).oninput=()=>{
 $(id+'-v').textContent=$(id).value;cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)
}
$('channel').onchange=async()=>{
 const previous=points,opened=$('marks').open
 const active=!!panels,neighbor=$('control').checked
 const sliders=sliderNames.map(id=>$(id).value),flip=$('flip').checked
 if(!active){forget();return}
 await start()
 if(!panels)return
 sliderNames.forEach((id,i)=>{$(id).value=$(id+'-v').textContent=sliders[i]})
 points=previous;$('marks').open=opened
 $('flip').checked=flip;$('control').checked=neighbor;measure()
}
$('a').onchange=$('b').onchange=forget
$('mix').oninput=$('view').onchange=display
$('alternate').onclick=()=>{
 $('mix').value=$('view').value==='blend'&&$('mix').value==='0'?100:0
 $('view').value='blend';display()
}
$('restoreBlend').onclick=()=>{$('mix').value=50;$('view').value='blend';display()}
$('flip').onchange=$('control').onchange=measure
$('center').onclick=resetAlignment
$('mode').onchange=switchMode
$('reset').onclick=switchMode
$('start').onclick=async()=>{await start();if(result)$('viewer').scrollIntoView({block:'start'})}
$('save').onclick=()=>{
 if(!result)return
 cancelAnimationFrame(frame);measure()
 const {a,source,spec,digests,c}=panels
 const {target,matrix,statistics}=result
 const payload={version:2,channel:$('channel').selectedOptions[0].text,source,sha256:digests,comparison:target===c?'neighbor':'pair',a:a.box||[0,0,a.w,a.h],b:target.box||[0,0,target.w,target.h],
   files:spec?[...new Set([spec.inputs[0],spec.inputs[6]])].map(k=>manifest.files[k].url):[],
   landmarks:fit||undefined,matrix,statistics,method:'Selected intensity, A to B affine sampling with bilinear interpolation. Correlation is descriptive. Check source files and disclosure.'}
 const aTag=document.createElement('a')
 aTag.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
 aTag.download='panel-measurement.json';aTag.click();setTimeout(()=>URL.revokeObjectURL(aTag.href),1000)
}
switchMode();start()

import pairs from '../cases/figure6f.json'
for(const r of pairs.results){
 const row=document.createElement('div')
 row.style.cssText='display:grid;grid-template-columns:65px 1fr 65px;gap:10px;align-items:center;padding:6px 0'
 const line=document.createElement('div'),fill=document.createElement('div')
 line.style.background='#34343c'
 fill.style.cssText='height:10px;width:'+r.body_r*100+'%;background:'+(r.body_r>.99?'#ffdf37':'#9fcbdc')
 line.append(fill);row.append(r.pair.join(' vs '),line,r.body_r.toFixed(4));$('sixpairs').append(row)
}
$('replayLiu').onclick=()=>{
 $('mode').value=String(manifest.results.findIndex(r=>r.inputs[0]==='figure6f'))
 switchMode();$('mode').focus();$('mode').scrollIntoView({block:'center'})
}
