import {serialize,restore,states,fields,ids} from './notebook.js'
const $=id=>document.getElementById(id)
function add(parent,tag,text,cls=''){
 const e=document.createElement(tag)
 e.textContent=text;e.className=cls;parent.append(e);return e
}
const captions=['Specific claim or question','Page, figure or source locator','Evidence for this reading','Other explanations or independent support']
const blank=()=>({state:states[0],claim:'',locator:'',basis:'',alternative:''})
const sessions=new Map()
let revision=0
export function openNotebook(source,list,scope,jump){
 const version=++revision
 const key=JSON.stringify([ids(source),scope,list.map(ids)])
 const notes=sessions.get(key)||new Map()
 sessions.set(key,notes)
 const box=$('notebook')
 box.replaceChildren()
 const summary=add(box,'summary','')
 add(box,'p','Open a paper and use Review notes. Notes stay in this tab until you save a copy. A shared link and Save audit omit these notes. Your notes never change a block.','sub')
 add(box,'a','Compare several notebooks ↗').href='./desk.html'
 const save=add(box,'button','Save notes ↓')
 const label=add(box,'label','Compare or resume a notes file')
 const file=add(label,'input','');file.type='file';file.accept='.json'
 const status=add(box,'p','','sub');status.setAttribute('role','status')
 const directory=add(box,'div','')
 let incoming=new Map(),request=0,current=-1,view
 function update(){
   summary.textContent='Review notebook · '+notes.size+' local'+(incoming.size?' · '+incoming.size+' imported':'')
   directory.replaceChildren()
   for(const i of new Set([...notes.keys(),...incoming.keys()])){
     const n=notes.get(i),other=incoming.get(i)
     const state=n&&other?(JSON.stringify(n)===JSON.stringify(other)?'Matches':'Compare'):n?'Local':'Imported'
     add(directory,'button',state+' · '+list[i].name+' '+(list[i].year||'')+' · #'+(i+1),'link').onclick=()=>jump(i)
   }
 }
 save.onclick=()=>{
   try{
     const blob=new Blob([serialize(source,list,scope,notes)],{type:'application/json'})
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='citation-notes.json';a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),5000)
     status.textContent='Prepared '+notes.size+' local notes. Keep this file private.'
   }catch(e){status.textContent=e.message}
 }
 file.onchange=async()=>{
   const f=file.files[0],rev=++request
   file.value=''
   if(!f)return
   try{
     if(f.size>5000000)throw Error('Choose a file under 5 MB.')
     const text=await f.text()
     if(version!==revision||request!==rev)return
     incoming=restore(text,source,list,scope)
     status.textContent='Loaded for comparison only. Open each entry to read it and choose whether to use it.'
     update();if(view)render(current,view,true)
   }catch(e){if(version===revision&&request===rev)status.textContent=e.message}
 }
 function render(i,host,force=false){
   current=i;view=host;host.replaceChildren()
   if(!Object.keys(ids(list[i])).length)return
   const details=add(host,'details','');details.open=force||incoming.has(i)
   const title=add(details,'summary','Review notes')
   const other=incoming.get(i)
   if(other){
     add(details,'h3','Imported · '+other.state)
     for(const [j,k] of fields.entries())add(details,'p',captions[j]+' — '+(other[k]||'—'),'sub')
     const accept=add(details,'button',notes.has(i)?'Replace my note with this copy':'Use this copy')
     accept.onclick=()=>{notes.set(i,{...other});incoming.delete(i);render(i,host,true);update()}
     add(details,'button','Dismiss copy','link').onclick=()=>{incoming.delete(i);render(i,host,true);update()}
   }
   const n=notes.get(i)||blank()
   add(details,'p','Private working note. Add all four fields for a decision or leave it open. Save notes in the notebook before closing.','sub')
   const state=add(add(details,'label','My assessment'),'select','')
   state.id='assessment'
   for(const value of states)state.add(new Option(value,value))
   state.value=n.state
   const change=()=>{
     if(fields.some(k=>n[k].trim())||n.state!==states[0])notes.set(i,n)
     else notes.delete(i)
     status.textContent='Local changes · save a new copy before closing.'
     update()
   }
   state.onchange=()=>{n.state=state.value;change()}
   for(const [j,k] of fields.entries()){
     const input=add(add(details,'label',captions[j]),'textarea','')
     input.id='entry-'+k;input.rows=2;input.maxLength=2000;input.value=n[k];input.spellcheck=false
     input.oninput=()=>{n[k]=input.value;change()}
   }
   add(details,'button','Clear my note','link').onclick=()=>{notes.delete(i);render(i,host,true);update()}
 }
 update()
 return (i,panel)=>render(i,add(panel,'div','','reviewNote'))
}
