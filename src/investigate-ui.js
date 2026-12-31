import {investigate,url} from './investigate.js'
import {setup} from './studio.js'
import {ready} from './fall.js'
import {drawn,clears} from './timing.js'
import {inspectTable} from './table.js'
const $=id=>document.getElementById(id)
const text=(id,s)=>$(id).textContent=s
function el(parent,tag,str,cls){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(str!==undefined)n.textContent=str
 parent.append(n)
 return n
}
let scene,result,run=0,time=0,duration=3,epoch=0,selected=0,record=0,filter='All',limit=15,items=[],last='',preview=false,remaining=0
const status=s=>text('status',s)
const stop=()=>{cancelAnimationFrame(run);run=0}
function stats(a,b,c){
 $('stats').replaceChildren()
 for(const [label,value]of [a,b,c]){
 const d=el($('stats'),'div')
 el(d,'b',value);el(d,'small',label)
 }
}
function focus(i){
 if(!result?.lost[i])return
 filter='Source loss';limit=Math.max(i+1,15);$('search').value='';show()
 const d=$('entries').children[i]
 if(d){d.open=true;d.scrollIntoView({block:'nearest'})}
 scene?.highlight(i)
}
const current=()=>result?.workbook?result.sheets[selected]:null
function draw(t){
 time=Math.max(0,Math.min(duration,t))
 if(!$('tower').hidden)scene?.draw(time)
 $('rail').value=Math.round(time/duration*1000)
 const {lost,refs,checked,list}=result,s=current(),out=time>=.92,gone=drawn(time,lost.length)
 text('pull',run?'Pause':time>=duration?'↻ Replay':time?'Resume':'← Pull block')
 const signature=String(out)+'_'+gone
 if(signature===last)return
 last=signature
 if(s?.model){
 const x=s.model,after=x.scenarios[record],r=out?after:x.baseline
 stats(['Studies',r.k],['Risk ratio',r.rr.toFixed(3)],['Participants',r.N.toLocaleString('en-US')])
 text('effect',(out?'Without '+after.omitted:'All studies')+' · RR '+r.rr.toFixed(3))
 text('legend','95% interval '+r.lo.toFixed(3)+' to '+r.hi.toFixed(3)+'. '+(out?(after.changed?'The interval changed sides or crossed 1.':'The interval still '+(after.interval==='includes 1'?'includes 1.':'excludes 1.'))+' Original RR '+x.baseline.rr.toFixed(3)+'.':'Pull the selected study to recompute the pooled estimate.'))
 }else if(s){
 const extra=out?remaining:s.excess
 stats(['Records',s.rows.length-Number(out)],['Extra matches',extra],['Columns',s.headers.length])
 text('effect',(out?'Removed record ':'Test record ')+(record+1))
 text('legend',out?'Extra matching rows changed from '+s.excess+' to '+extra+'. The evidence list retains the original file.':'Pull yellow to recalculate repeated rows. Each record is numbered after the headings. This is a what-if test.')
 }else{
 stats(list.length?['Citing records',list.length]:['Identifiers',refs.length],['Claims affected',gone],list.length?['Unchecked',list.length-checked]:['Review items',result.findings.filter(f=>f.state==='Review').length])
 text('effect',lost.length?(gone===lost.length?gone+' claims lost their cited source.':gone?gone+' of '+lost.length+' claims lost support.':lost.length+' claims rely on this paper.'):(out?'No verified claim was removed.':'No verified dependency in this report.'))
 text('legend',lost.length?(gone?lost[gone-1].reason:'Pull the yellow study or choose a blue claim. Clear glass supports the animation. A falling tower does not invalidate the citing papers.'):'Yellow represents the source. Clear blocks are illustrative. An unreviewed citation cannot tell us which conclusion depends on it.')
 }
}
function play(from){
 if(!result)return
 if(run&&from===undefined){stop();draw(time);return}
 stop()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw(duration);return}
 const start=performance.now()-1000*(from??(time>=duration?0:time))
 function tick(now){
 if(now>=start+duration*1000){stop();draw(duration);return}
 run=requestAnimationFrame(tick);draw((now-start)/1000)
 }
 tick(performance.now())
}
function build(){
 stop();last=''
 const s=current(),r=result
 const label=s?.model?s.model.studies[record].name:s?'Record '+(record+1):r.paper.name||'Paper'
 if(s&&!s.model)remaining=inspectTable({headers:s.headers,rows:s.rows.filter((_,i)=>i!==record)},{omit:s.omit.length===s.headers.length?[]:s.omit})[0]?.repeatSummary.extra||0
 text('overlay',s?'Sensitivity  /  '+label:'Source  /  '+label)
 text('modelnote',s?'Clear blocks are structural. Only the selected yellow block is excluded.':'')
 duration=r.lost.length?clears(r.lost.length-1,r.lost.length)+6.2:2.6
 try{
 if(!scene)scene=setup($('tower'),focus,play)
 duration=scene.build(label,r.lost,37,'sensitivity')
 $('tower').hidden=false;$('fallback').hidden=true
 }catch{$('tower').hidden=true;$('fallback').hidden=false}
 draw(0)
}
function choose(){
 const box=$('choose'),s=current()
 box.replaceChildren()
 if(s){
 const select=el(box,'select');select.setAttribute('aria-label','Worksheet')
 result.sheets.forEach((x,i)=>el(select,'option',x.name).value=i)
 select.value=selected
 select.onchange=()=>{selected=+select.value;choose()}
 record=s.example
 if(s.model){
 const pick=el(box,'select');pick.setAttribute('aria-label','Omit study')
 s.model.studies.forEach((a,i)=>el(pick,'option',a.name).value=i)
 pick.value=record;pick.onchange=()=>{record=+pick.value;build()}
 }else{
 const n=el(box,'input');n.type='number';n.min=1;n.max=s.rows.length;n.value=record+1;n.setAttribute('aria-label','Record to omit')
 n.onchange=()=>{record=Math.min(s.rows.length-1,Math.max(0,Math.floor(+n.value||1)-1));n.value=record+1;build()}
 }
 }
 build()
}
function show(all=false){
 const q=$('search').value.toLowerCase().trim()
 const groups=['All','Review','Source loss','Gap',...new Set(items.map(x=>x.group))]
 $('filters').replaceChildren()
 for(const name of groups){
 if(name!=='All'&&!items.some(x=>x.state===name||x.group===name))continue
 const b=el($('filters'),'button',name==='Gap'?'Gaps':name)
 b.setAttribute('aria-pressed',String(name===filter))
 b.onclick=()=>{filter=name;limit=15;show()}
 }
 const rows=all?items:items.filter(x=>(filter==='All'||[x.state,x.group].includes(filter))&&(!q||[x.title,x.detail,x.group,x.state].join(' ').toLowerCase().includes(q)))
 text('count',rows.length+' of '+items.length+' entries')
 const box=$('entries');box.replaceChildren()
 rows.slice(0,all?rows.length:limit).forEach((x,i)=>{
 const d=el(box,'details'),h=el(d,'summary')
 el(h,'span',x.state,x.state==='Source loss'?'tag loss':'tag '+x.state.toLowerCase())
 el(h,'span',x.title);d.open=all||!i
 el(d,'p',x.detail)
 if(x.href){
 const a=el(d,'a','Open evidence ↗')
 a.href=x.href;a.target='_blank';a.rel='noreferrer'
 }
 })
 if(!rows.length)el(box,'p','No entries match this filter.')
 $('more').hidden=limit>=rows.length
}
function render(r){
 result=r;selected=0;filter='All';limit=15
 const rank={'Source loss':0,Review:1,Checked:2,Gap:3}
 items=r.findings.slice().sort((a,b)=>rank[a.state]-rank[b.state])
 $('search').value=''
 $('report').hidden=false;$('empty').hidden=true
 text('origin',preview?'Example report':r.file?'Local file':'Investigation report')
 text('title',r.paper.name?r.paper.name+(r.curated?' et al.':'')+(r.paper.year?' · '+r.paper.year:''):r.title)
 text('subtitle',r.paper.name?r.title:r.workbook?r.sheets.length+' data tables checked. Select a sheet and a record to test.':'Screening findings require source review.')
 $('paper').hidden=!url(r.paper);$('paper').href=url(r.paper)
 choose();show()
}
function clear(){
 epoch++;stop();result=null;items=[];selected=record=0
 $('file').value='';$('query').value='';$('search').value=''
 for(const k of ['entries','title','subtitle','stats','legend','effect','choose','filters','overlay','modelnote'])$(k).replaceChildren()
 $('paper').removeAttribute('href')
 if(scene)scene.build('Source',[],37,'sensitivity')
 $('report').hidden=true;$('empty').hidden=false;$('submit').disabled=false
 $('status').className='';status('Files stay on this device. ID searches use public indexes.')
}
async function start(value,sample=false){
 const ticket=++epoch
 stop();$('report').hidden=true;$('empty').hidden=true;$('submit').disabled=true;$('status').className=''
 const progress=s=>{if(ticket===epoch)status(s)}
 progress('Reading evidence…')
 try{
 const r=await investigate(value,progress,sample)
 await ready.catch(()=>{})
 if(ticket!==epoch)return
 preview=sample
 render(r)
 progress(sample?'Example loaded locally. Uploads stay on this device. ID searches use public indexes.':r.file?'File processed on this device. No file contents were uploaded.':'Search complete. See Gaps for missing coverage.')
 }catch(e){if(ticket===epoch){$('status').className='error';progress(e.message||'Unable to read this input.');$('empty').hidden=false;$('report').hidden=true}}
 finally{if(ticket===epoch)$('submit').disabled=false}
}
$('file').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file){$('query').value='';start(file)}}
$('drop').onclick=()=>$('file').click()
document.ondragover=e=>{e.preventDefault();$('drop').classList.add('over')}
document.ondragleave=()=>$('drop').classList.remove('over')
document.ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');if(e.dataTransfer.files.length===1){$('query').value='';start(e.dataTransfer.files[0])}else status('Choose one paper or spreadsheet at a time.')}
$('lookup').onsubmit=e=>{e.preventDefault();start($('query').value)}
for(const b of document.querySelectorAll('[data-demo]'))b.onclick=()=>{$('query').value='';start(b.dataset.demo,true)}
$('pull').onclick=()=>play()
$('reset').onclick=()=>{stop();draw(0)}
$('rail').oninput=e=>{stop();draw(+e.target.value*duration/1000)}
$('search').oninput=()=>{limit=15;show()}
$('more').onclick=()=>{limit+=30;show()}
$('clear').onclick=clear
$('save').onclick=()=>{
 const s=current()
 const data={version:1,created:result.created,title:result.title,source:url(result.paper),findings:result.findings,simulation:{sheet:s?.name,record:s?record+1:undefined,pulled:time>=.92,claimsRemoved:drawn(time,result.lost.length),originalMatches:s?.excess,remainingMatches:s&&!s.model?remaining:undefined,estimates:s?.model?.scenarios,baseline:s?.model?.baseline},limits:$('method').textContent}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='citation-jenga-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('print').onclick=()=>{stop();draw(time);show(true);window.print();show()}
const query=new URLSearchParams(location.search)
if(query.has('doi')||query.has('pmid')){$('query').value=query.get('doi')||query.get('pmid');start($('query').value)}
else start('26338273',true)
