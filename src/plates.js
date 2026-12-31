import data from '../cases/plates.json'
const $=id=>document.getElementById(id)
function add(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
const images=data.files.map(f=>{const img=new Image();img.src=PLATES[f.name];img.alt=f.credit;return img})
let seq=0,index=0,neighbor=false,mode='wipe',timer,top=true
const aligned=document.createElement('canvas')
function draw(){
 const out=$('mix'),ctx=out.getContext('2d'),w=out.width,h=out.height
 const ratio=+$('split').value/100
 ctx.clearRect(0,0,w,h)
 ctx.drawImage($('right'),0,0)
 ctx.save()
 if(mode==='wipe'){
  ctx.beginPath();ctx.rect(0,0,w*ratio,h);ctx.clip()
 }else if(mode==='blend')ctx.globalAlpha=ratio
 else if(mode==='diff')ctx.globalCompositeOperation='difference'
 else if(mode==='blink')ctx.globalAlpha=top?1:0
 ctx.drawImage(aligned,0,0);ctx.restore()
 $('divider').hidden=mode!=='wipe'
 $('divider').style.left=(ratio*100)+'%'
 $('position').textContent=mode==='diff'?'absolute difference':mode==='blink'?(top?'A':'B'):Math.round(ratio*100)+'% A'
}
function choose(name){
 clearInterval(timer)
 mode=name
 for(const m of ['wipe','blend','diff','blink'])$(m).setAttribute('aria-pressed',String(m===mode))
 $('split').disabled=mode==='diff'||mode==='blink'
 if(mode==='blink'){
   top=true
   timer=setInterval(()=>{top=!top;draw()},850)
 }
 draw()
}
function crop(el,img,box){
 el.width=box[2];el.height=box[3]
 el.getContext('2d').drawImage(img,...box,0,0,el.width,el.height)
}
function source(i,box){
 const file=data.files[i],img=images[i],section=add($('sources'),'div','')
 const a=add(section,'a',file.credit+' ↗')
 a.href='https://doi.org/'+file.doi;a.rel='noreferrer';a.target='_blank'
 add(section,'p','© The authors · CC BY 4.0')
 const paper=add(section,'div','');paper.className='paper'
 paper.append(img)
 const mark=add(paper,'i','')
 const [x,y,w,h]=box
 Object.assign(mark.style,{left:100*x/img.naturalWidth+'%',top:100*y/img.naturalHeight+'%',width:100*w/img.naturalWidth+'%',height:100*h/img.naturalHeight+'%'})
 const raw=add(section,'a','Original image ↗')
 raw.href=file.url;raw.rel='noreferrer';raw.target='_blank'
 add(section,'p','SHA-256 · '+file.sha256)
}
async function show(){
 const ticket=++seq
 clearInterval(timer)
 const p=data.pairs[index],a=images[p.first],b=images[p.second]
 const box=neighbor?p.neighbor:p.a
 $('workspace').hidden=true
 $('status').textContent='Opening original figures…'
 try{await Promise.all([a.decode(),b.decode()])}catch{
  if(ticket===seq)$('status').textContent='The source images could not be decoded.'
  return
 }
 if(ticket!==seq)return
 $('status').textContent=''
 $('workspace').hidden=false
 Array.from($('choices').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
 const dish=p.kind==='dish'
 $('title').textContent=dish?'Aytes (2018) and Yuan (2021)':'Chen (2019) and Yang (2018)'
 $('capA').textContent='A · '+(neighbor?p.comparison:p.left)
 $('capB').textContent='B · '+p.right
 crop($('left'),a,box);crop($('right'),b,p.b)
 aligned.width=$('mix').width=p.b[2];aligned.height=$('mix').height=p.b[3]
 const ctx=aligned.getContext('2d'),[[xx,xy,dx],[yx,yy,dy]]=p.matrix
 ctx.setTransform(xx,yx,xy,yy,dx+.5-.5*(xx+xy),dy+.5-.5*(yx+yy))
 ctx.drawImage($('left'),0,0)
 $('control').textContent=neighbor?'Return to selected pair':'Use neighboring panel'
 $('control').setAttribute('aria-pressed',String(neighbor))
 $('transform').textContent=dish?'A is resized to B. No rotation or reflection.':index===5?'A is reflected, rotated and resized to align with B.':'A is rotated slightly and resized to align with B.'
 const r=neighbor?p.other:p.score
 $('numbers').replaceChildren()
 add($('numbers'),'strong','Detail r = '+r.detail.toFixed(3))
 add($('numbers'),'p','Grayscale r = '+r.gray.toFixed(3)+' · '+r.n.toLocaleString()+' sampled pixels')
 $('note').textContent=neighbor?'This comparison keeps the alignment fixed and swaps only A. Compare small marks as well as the outline.':dish?
 'The first paper labels these dishes NPK. The later paper labels its two rows AGS and MKN45. Ask for the source photographs, sample labels and an explanation of how the images were selected. The accompanying numerical plots require separate checks.':
 index===4?'Both panels are described as controls. Shared control material could explain an overlap. Check the original files, dates and any shared-control disclosure.':
 'These lower panels have different labels. The reflected view suggests a possible overlap beyond the controls. Look for corresponding landmarks in several regions and ask for the uncropped source images. This alignment does not establish common provenance.'
 $('bars').replaceChildren()
 for(const [i,x] of p.all.entries()){
  const bar=add($('bars'),'i','')
  bar.style.height=Math.max(2,Math.abs(x.detail)*100)+'%'
  bar.className=i===p.index?'selected':i===p.controlIndex?'control':''
  bar.title='Panel '+(i+1)+' · '+x.detail
 }
 $('key').textContent='Absolute detail correlation. Yellow shows the selected pair. Lavender shows '+(dish?'the strongest positive alternative among 17 other dishes. Order runs across each row of 5d, then 5e.':'the other panel in Figure 2e using the same transform.')
 $('parts').textContent='Detail r by quadrant, top left to bottom right · '+r.quadrants.map(x=>x.toFixed(3)).join(' / ')
 $('sources').replaceChildren();source(p.first,box);source(p.second,p.b)
 $('permalink').href='#pair-'+(index+1)+(neighbor?'-neighbor':'')
 choose('wipe')
}
function navigate(){
 const match=/^#pair-([1-6])(-neighbor)?$/.exec(location.hash)
 index=match?Number(match[1])-1:0
 neighbor=!!match?.[2]
 show()
}
for(const [i,p] of data.pairs.entries()){
 const button=add($('choices'),'button','')
 add(button,'span',i<4?'Dish 0'+(i+1):'Tissue 0'+(i-3))
 button.append(p.right.split(' · ').slice(1).join(' · '))
 button.onclick=()=>{location.hash='pair-'+(i+1)}
}
$('control').onclick=()=>{location.hash='pair-'+(index+1)+(neighbor?'':'-neighbor')}
window.addEventListener('hashchange',navigate)
$('split').oninput=draw
for(const m of ['wipe','blend','diff','blink'])$(m).onclick=()=>choose(m==='blink'&&mode===m?'wipe':m)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='blink')choose('wipe')})
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({selected:index+1,neighbor,license:'CC BY 4.0',method:'OpenCV grayscale, fitted transforms. Local residual after Gaussian sigma 3. Descriptive only.',...data},null,2)],{type:'application/json'}))
 a.download='figure-comparisons.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
navigate()
function moveDivider(event){
 if(!$('layer').hasPointerCapture(event.pointerId))return
 const box=$('layer').getBoundingClientRect()
 $('split').value=Math.round(100*(event.clientX-box.left)/box.width)
 draw()
}
$('layer').onpointerdown=event=>{
 if(event.button!==0||!event.isPrimary)return
 if(mode!=='wipe'&&mode!=='blend')choose('wipe')
 $('layer').setPointerCapture(event.pointerId)
 moveDivider(event)
}
$('layer').onpointermove=moveDivider
