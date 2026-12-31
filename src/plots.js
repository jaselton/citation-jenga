import book from '../cases/sport.json'
import data from '../cases/plots.json'
const $=id=>document.getElementById(id)
const canvas=$('chart'),ctx=canvas.getContext('2d')
const source=[new Image(),new Image()]
const format=v=>Number(v.toPrecision(4)).toString()
let active,custom,hash,marks=[],state,rev=0
function metric(label,num,color){
 const el=document.createElement('div'),b=document.createElement('b')
 b.textContent=format(num);b.style.color=color||'#fff5eb'
 el.append(label,b);$('metrics').append(el)
}
function draw(){
 const r=data.rows[active],im=r?source[r.figure===1?0:1]:custom
 state=null;$('save').disabled=true
 $('metrics').replaceChildren();$('note').textContent='';$('hint').textContent=''
 if(!im||!im.width)return
 const x=r?active%2*(r.figure===1?835:850):0,y=r?Math.floor(active%4/2)*(r.figure===1?576:600):0
 canvas.width=r?(active%2?im.width-x:(r.figure===1?835:850)):im.width-x
 canvas.height=r?(r.figure===1?546:580):im.height-y
 ctx.drawImage(im,-x,-y)
 const size=Math.max(canvas.width/950,.8)
 function point(u,v,color){
  ctx.beginPath();ctx.arc(u-x,v-y,10*size,0,Math.PI*2)
  ctx.lineWidth=4*size;ctx.strokeStyle=color;ctx.stroke()
 }
 if(!r){
  marks.slice(0,2).forEach(([u,v])=>point(u,v,'#e84812'))
  $('hint').textContent=marks.length<2?'Click tick '+(marks.length+1)+' on the vertical axis.':'Click each data point once. Use Undo to correct a click.'
  if(marks.length<2)return
 }
 const axis=r?r.axis:[marks[0][1],$('tick1').valueAsNumber,marks[1][1],$('tick2').valueAsNumber]
 const [a,first,b,second]=axis
 if(!axis.every(Number.isFinite)||a===b||first===second){$('hint').textContent='Choose two different heights and two distinct tick values.';return}
 const dots=r?r.centerX.map((u,i)=>[u,r.centerY[i]]):marks.slice(2)
 if($('points').checked)dots.forEach(([u,v])=>point(u,v,'#00857e'))
 const values=dots.map(([,v])=>first+(second-first)*(v-a)/(b-a)),n=values.length
 if(n<2){$('note').textContent='Select at least two observations.';return}
 const mean=values.reduce((sum,v)=>sum+v,0)/n,sd=Math.sqrt(values.reduce((sum,v)=>sum+(v-mean)**2,0)/(n-1))
 if(!Number.isFinite(mean+sd)){$('hint').textContent='Check the scale.';return}
 function line(v,color){
  const h=(v-first)*(b-a)/(second-first)+a-y
  ctx.beginPath();ctx.moveTo(r?110:0,h);ctx.lineTo(canvas.width,h);ctx.lineWidth=4*size;ctx.strokeStyle=color;ctx.stroke()
 }
 if($('average').checked)line(mean,'#0960dc')
 if($('plus').checked)line(mean+sd,'#bb2c67')
 metric('Mean · blue',mean,'#9ec5ff')
 metric('Sample SD',sd)
 metric('Mean + SD · pink',mean+sd,'#ffabc9')
 const pixel=Math.abs((first-second)/(b-a))
 if(r){
  metric('Printed line label',r.line)
  const w=book.plots[active]
  metric('Workbook mean · '+w.column,w.mean)
  metric('Workbook mean + SD',w.mean+w.sd)
  $('note').textContent='The text reports '+r.reported.join(' ± ')+'. The line label is '+(Math.abs(r.line-mean-sd)/pixel).toFixed(2)+' pixels from the estimated mean + SD. Workbook mean + SD rounds to '+r.line.toFixed(5)+', exactly the printed label.'
 }
 $('hint').textContent=n+' points · '+format(pixel)+' units per vertical pixel.'+(r?'':' Click to add another point.')
 state={workbook:r?{doi:book.source,sha256:book.sha256,...book.plots[active]}:undefined,source:r?'10.1371/journal.pone.0344573 · Fig. '+r.figure+' · '+r.measure:'Local image',sha256:r?data.hashes[r.figure===1?0:1]:hash,axis,dots,values,n,mean,sd,pixel,reported:r?.reported,line:r?.line,method:'Approximate linear calibration in full image pixels from top left. Sample SD.'}
 $('save').disabled=false
}
for(const [i,r] of data.rows.entries())$('panel').add(new Option('Fig. '+r.figure+' · '+r.measure,i))
function select(i){
 active=i;$('panel').value=String(i)
 $('next').disabled=i<0
 draw()
}
$('panel').onchange=()=>select(+$('panel').value)
$('next').onclick=()=>select((active+1)%8)
for(const id of ['points','average','plus','tick1','tick2'])$(id).oninput=draw
function forget(){
 rev++;custom?.close();custom=null;marks=[];hash=null
 $('panel').querySelector('[value="-1"]')?.remove()
 select(0)
}
$('forget').onclick=()=>{forget();$('file').value=''}
$('file').onchange=async()=>{
 const f=$('file').files[0];forget()
 if(!f)return
 const token=rev
 try{
  if(f.size>20000000||!['image/png','image/jpeg'].includes(f.type))throw Error('Use a PNG or JPEG under 20 MB.')
  const buf=await f.arrayBuffer(),u=new Uint8Array(buf)
  if(!(u[0]===255&&u[1]===216||u.slice(0,8).join()==='137,80,78,71,13,10,26,10'))throw Error('Check the image type.')
  const digest=await crypto.subtle.digest('SHA-256',buf)
  const im=await createImageBitmap(f)
  if(token!==rev){im.close();return}
  if(im.width*im.height>16000000||im.width>8192||im.height>8192){im.close();throw Error('Use a crop under 16 megapixels and 8192 pixels per side.')}
  custom=im;hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
  $('panel').add(new Option('Local plot',-1));select(-1);$('panel').scrollIntoView()
 }catch(e){if(token===rev){$('hint').textContent=e.message;$('hint').scrollIntoView()}}
}
canvas.onclick=e=>{
 if(active!==-1)return
 const rect=canvas.getBoundingClientRect()
 marks.push([(e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height]);draw()
}
$('undo').onclick=()=>{marks.pop();draw()}
$('clearPoints').onclick=()=>{marks=[];draw()}
$('save').onclick=()=>{
 if(!state)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
 a.download='plot.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
source.forEach((im,i)=>{im.onload=draw;im.src='data:image/png;base64,'+PLOTS[i]})
select(0)
function criterion(absolute){
 const d=book.sample
 $('absolute').setAttribute('aria-pressed',String(absolute))
 $('signed').setAttribute('aria-pressed',String(!absolute))
 $('absolute').className=absolute?'go':''
 $('signed').className=absolute?'':'go'
 $('bars').replaceChildren()
 const passes=x=>absolute?Math.abs(x)<=1:x<=1
 const total=d.changes.filter(passes).length
 $('total').textContent=total+' of 15 pass · '+(absolute?'Absolute change':'Increase only')
 $('delta').textContent=absolute?'Six drops were larger than 1. The group average hides this variation.':'No increase exceeded 1. The same six large drops now pass.'
 d.changes.forEach((x,i)=>{
  const row=document.createElement('div'),track=document.createElement('span'),bar=document.createElement('span')
  row.style.cssText='display:grid;grid-template-columns:25px 1fr 110px;gap:10px;align-items:center;height:23px;font:13px monospace'
  track.style.cssText='height:12px;position:relative;background:#333338'
  const color=passes(x)?'#9cc5ca':'#ffdf37'
  bar.style.cssText='position:absolute;height:100%;background:'+color+';left:'+(64+Math.min(x,0)*27)+'%;width:'+Math.abs(x)*27+'%'
  track.append(bar)
  for(const v of absolute?[-1,0,1]:[0,1]){
    const tick=document.createElement('i')
    tick.style.cssText='position:absolute;top:-2px;bottom:-2px;border-left:1px solid '+(v?'#ef9d92':'white')+';left:'+(64+v*27)+'%'
    track.append(tick)
  }
  row.append(String(i+1),track,(x>0?'+':'')+x.toFixed(3)+' '+(passes(x)?'pass':'outside'))
  $('bars').append(row)
 })
}
$('absolute').onclick=()=>criterion(true)
$('signed').onclick=()=>criterion(false)
criterion(true)
