import {setupMeeting} from './meeting-ui.js'
import {digest,encode,decode,snapshot,restore} from './replay.js'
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
 stats(['Records',s.rows.length-Number(out)],['Extra matches',extra],['Columns',s.width||s.headers.length])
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
function choose(saved){
 const box=$('choose'),s=current()
 box.replaceChildren()
 if(s){
 const select=el(box,'select');select.setAttribute('aria-label','Worksheet')
 result.sheets.forEach((x,i)=>el(select,'option',x.name).value=i)
 select.value=selected
 select.onchange=()=>{selected=+select.value;choose()}
 record=saved??s.example
 if(record>=(s.model?s.model.studies.length:s.rows.length))throw Error("Selected record is missing from the replay.")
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
 const a=el(d,'a',x.href.startsWith('https:')?'Open '+new URL(x.href).hostname+' ↗':'Open evidence ↗')
 a.href=x.href;a.target='_blank';a.rel='noreferrer'
 }
 })
 if(!rows.length)el(box,'p','No entries match this filter.')
 $('more').hidden=limit>=rows.length
}
function render(r,view){
 result=r;selected=view?.sheet??0;record=0;filter=view?.filter||'All';limit=15
 if(view&&((selected&&(!r.workbook||!r.sheets[selected]))||(!current()&&view.record)))throw Error('Replay selection unavailable.')
 const rank={'Source loss':0,Review:1,Checked:2,Gap:3}
 items=r.findings.slice().sort((a,b)=>rank[a.state]-rank[b.state])
 $('search').value=''
 $('report').hidden=false;$('empty').hidden=true
 text('origin',preview?'Example report':r.file?'Local file':'Investigation report')
 text('title',r.paper.name?r.paper.name+(r.curated?' et al.':'')+(r.paper.year?' · '+r.paper.year:''):r.title)
 text('subtitle',r.paper.name?r.title:r.workbook?r.sheets.length+' data tables checked. Select a sheet and a record to test.':'Screening findings require source review.')
 $('paper').hidden=!url(r.paper);$('paper').href=url(r.paper)
 choose(view?.record);if(view)draw(view.time);show()
}
function clear(){
 resetShare();cleanAddress();pending=null;fingerprint='';sourceMode=''
 text('empty','Choose a case, enter an identifier or drop a file above.')
 epoch++;stop();result=null;items=[];selected=record=0
 $('file').value='';$('query').value='';$('search').value=''
 for(const k of ['entries','title','subtitle','stats','legend','effect','choose','filters','overlay','modelnote'])$(k).replaceChildren()
 $('paper').removeAttribute('href')
 if(scene)scene.build('Source',[],37,'sensitivity')
 $('report').hidden=true;$('empty').hidden=false;$('submit').disabled=false
 $('status').className='';status('Files stay on this device. ID searches use public indexes.')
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
let sourceMode='',sampleID='',fingerprint='',pending=null,attachment='',shareSerial=0
const resetMeeting=setupMeeting(()=>{
 stop();draw(time)
 return {result,sheet:current(),record,selected,remaining,mode:sourceMode,link:url(result.paper)}
})
function cleanAddress(){
 if(location.hash||location.search)try{history.replaceState(null,'',location.pathname)}catch{}
}
function resetShare(){
 resetMeeting()
 shareSerial++
 $('shareDialog').close()
 $('shareURL').value=''
 $('sharePreview').textContent=''
 $('shareConsent').checked=false
 $('shareConsentBox').hidden=true
 $('include').checked=false
 $('shareExtras').hidden=true
 $('bundleSave').hidden=true
 attachment=''
}
function waitForFile(p){
 pending=p
 $('empty').hidden=false
 text('empty',p.mode==='bundle'?'This large replay needs its companion .cjr file. Choose the file below.':'The original file stayed private. Select your own matching copy to rerun the checks on this device.')
 const b=el($('empty'),'button',p.mode==='bundle'?'Choose replay file':'Choose original file','action')
 b.onclick=()=>$('file').click()
 status('No document or findings have been loaded. Clear to start another investigation.')
}
async function start(value,sample=false,replay=null){
 const ticket=++epoch
 const progress=s=>{if(ticket===epoch)status(s)}
 const file=value instanceof File
 if(!replay&&(!file||!pending)){cleanAddress();pending=null}
 stop();resetShare();result=null;items=[];fingerprint='';sourceMode=''
 $('report').hidden=true;$('empty').hidden=true;$('submit').disabled=true;$('status').className=''
 progress('Reading evidence…')
 try{
 let fp=''
 if(file&&pending?.mode==='bundle'){
 const expectedHash=pending.hash
 if(value.size>17000000)throw Error('Choose the companion .cjr file.')
 const tag=await value.text()
 if(ticket!==epoch)return
 if(!tag.startsWith('v1.'+expectedHash+'.'))throw Error('This replay file does not match the link.')
 replay=await decode(tag,true)
 if(replay.mode!=='report')throw Error('Expected a shared report.')
 }else if(file){
 if(value.size>30000000)throw Error('Choose a file up to 30 MB.')
 fp=await digest(await value.arrayBuffer())
 if(ticket!==epoch)return
 if(pending?.mode==='file'){
 if(pending.fingerprint!==fp)throw Error('This file does not match the shared investigation. Choose the original file or clear to start over.')
 replay=pending
 }
 }
 if(ticket!==epoch)return
 if(replay?.mode==='sample'){sample=true;value=replay.sample}
 const r=replay?.mode==='report'?restore(replay):await investigate(value,progress,sample)
 await ready.catch(()=>{})
 if(ticket!==epoch)return
 if(replay)r.created=replay.created
 preview=sample;fingerprint=fp;sampleID=sample?value:''
 sourceMode=sample?'sample':replay?.mode==='report'?'report':file?'file':'live'
 render(r,replay?.view)
 pending=null
 if(replay){
 const note=sample?'Pinned example · v1':sourceMode==='file'?'Matching file · checks rerun locally':'Shared snapshot · v1'
 text('origin',note)
 progress(sourceMode==='report'?'Saved '+r.created.slice(0,10)+'. Sender-provided findings. Verify the linked sources. No live index requests.':'Replayed '+r.created.slice(0,10)+' · Use Restore to pull again from the beginning.')
 }else progress(sample?'Example loaded locally. Uploads stay on this device. ID searches use public indexes.':r.file?'File processed on this device. No file contents were uploaded.':'Search complete. See Gaps for missing coverage.')
 }catch(e){
 if(ticket===epoch){
 if(pending)waitForFile(pending)
 else text('empty','Choose another file, identifier or example.')
 $('status').className='error';progress(e.message||'Unable to read this input.');$('empty').hidden=false;$('report').hidden=true
 }
 }finally{if(ticket===epoch)$('submit').disabled=false}
}
async function generate(){
 const serial=++shareSerial
 const file=sourceMode==='file'
 const include=file&&$('include').checked
 const mode=file&&!include?'file':preview?'sample':'report'
 $('shareURL').value='';$('copy').disabled=true;$('bundleSave').hidden=true;attachment=''
 $('shareConsentBox').hidden=!include
 $('shareExtras').hidden=!include
 text('sharePreview','')
 text('copyMessage','Preparing replay…')
 text('shareInfo',mode==='file'?'The link contains a file fingerprint, date and playback settings. Anyone with the same file can verify a match and rerun the checks. The link contains no filename, rows or findings.':mode==='sample'?'Anyone can replay this built-in case using the saved selection and tower position.':'Anyone with the link can read all report findings, including hidden and filtered entries. Links can be forwarded or saved in browser history.')
 try{
 const p={v:1,mode,created:result.created,view:{time,sheet:selected,record,filter:mode==='file'?'All':filter}}
 if(mode==='sample')p.sample=sampleID
 if(mode==='file')p.fingerprint=fingerprint
 if(mode==='report'){
 p.data=snapshot(result)
 restore(p)
 if(include){
 text('sharePreview',JSON.stringify(p,null,2))
 if(!$('shareConsent').checked){text('copyMessage','Review the contents and confirm before creating this link.');return}
 }
 }
 const {tag,link}=await encode(p)
 if(serial!==shareSerial)return
 $('shareURL').value=link
 $('copy').disabled=false
 if(link.includes('#bundle.')){
 attachment=tag
 $('bundleSave').hidden=false
 text('copyMessage','Large report. Send the downloaded .cjr file with this link. The recipient needs both.')
 }else text('copyMessage',link.length>2000?'Long link. Some messaging apps truncate links. Copy the complete URL.':'Ready to copy. No server upload required.')
 }catch(e){if(serial===shareSerial)text('copyMessage',e.message||'Replay unavailable.')}
}
$('share').onclick=()=>{
 stop();draw(time);resetShare()
 $('privacy').hidden=sourceMode!=='file'
 text('shareHeading',sourceMode==='file'?'Share privately':'Share this investigation')
 $('shareDialog').showModal()
 generate()
}
$('include').onchange=()=>{$('shareConsent').checked=false;generate()}
$('shareConsent').onchange=generate
$('closeShare').onclick=resetShare
$('shareDialog').oncancel=resetShare
$('copy').onclick=async()=>{
 const link=$('shareURL').value
 if(!link)return
 try{await navigator.clipboard.writeText(link);text('copyMessage',attachment?'Link copied. Remember the companion file.':'Link copied.')}
 catch{$('shareURL').focus();$('shareURL').select();text('copyMessage','Select Copy from the menu, or use ⌘C or Ctrl+C.')}
}
$('bundleSave').onclick=()=>{
 if(!attachment)return
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([attachment],{type:'application/octet-stream'}));a.download='investigation.cjr';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function openReplay(tag){
 const ticket=++epoch
 resetShare();stop();pending=null;result=null
 $('report').hidden=true;$('empty').hidden=true
 $('status').className=''
 status('Checking the replay…')
 try{
 if(/^bundle\.[a-f0-9]{64}$/.test(tag)){waitForFile({mode:'bundle',hash:tag.slice(7)});return}
 const p=await decode(tag)
 if(ticket!==epoch)return
 if(p.mode==='file'){waitForFile(p);return}
 await start(null,false,p)
 }catch{
 if(ticket!==epoch)return
 $('status').className='error'
 status('Invalid or incomplete replay. Ask for the original unbroken link.')
 $('submit').disabled=false;$('empty').hidden=false;text('empty','No report was opened.')
 }
}
function route(){
 const tag=location.hash.slice(1)
 const pinned={'case/jiang':'26338273','case/yu':'40019790','case/keto':'40192608','case/trials':'example:trials'}
 if(Object.hasOwn(pinned,tag)){start(null,false,{mode:'sample',v:1,sample:pinned[tag],created:'2026-12-31T00:00:00.000Z',view:{time:0,sheet:0,record:0,filter:'All'}});return}
 if(tag&&tag!=='method'){openReplay(tag);return}
 const query=new URLSearchParams(location.search)
 if(query.has('doi')||query.has('pmid')){$('query').value=query.get('doi')||query.get('pmid');start($('query').value)}
 else start('26338273',true)
}
$('methodsLink').onclick=e=>{e.preventDefault();$('method').open=true;$('method').scrollIntoView()}
window.addEventListener('hashchange',()=>{if(location.hash!=='#method')route()})
route()
