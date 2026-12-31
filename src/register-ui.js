import {mentions,register,compareRegisters} from './register.js'
export function setupRegister(){
 const $=id=>document.getElementById('register-'+id)
 const inputs=[$('first'),$('last')]
 let revision=0,rows=[],limit=0
 const add=(host,tag,text)=>{const node=document.createElement(tag);node.textContent=text;host.append(node);return node}
 let snapshots=[]
 function trend(){
  const host=$('stats');host.replaceChildren()
  let displayed=0
  snapshots.forEach((snap,i)=>{
   if(!snap)return
   const result=mentions(snap,$('filter').value)
   if(!result)return
   displayed++
   add(host,'h3',(i?'Later':'Earlier')+' · '+result.excluded+' omitted')
   for(const r of result.bins){
    const box=add(host,'div','')
    const pct=r.python/r.total*100
    add(box,'strong',r.year+' · '+r.python+' of '+r.total+' ('+pct.toFixed(1)+'%) Python or NumPy')
    const bar=add(box,'div','')
    bar.style.cssText='height:5px;background:var(--gold);margin:6px 0;width:'+pct+'%'
    add(box,'p','MATLAB '+r.matlab+' · Both '+r.both+' · MATLAB without Python or NumPy '+(r.matlab-r.both)+' · default_rng '+r.rng+' · Seed 42 '+r.seed42+' · Blank '+r.missing)
   }
   for(const [label,ids] of [['Both tools',result.mixed],['Seed 42 in summary',result.explicit]]){
    if(!ids.length)continue
    const detail=add(host,'details','')
    add(detail,'summary',label+' · '+ids.length)
    for(const doi of ids.slice(0,50))add(detail,'p',doi).style.overflowWrap='anywhere'
    if(ids.length>50)add(detail,'p','First 50 shown.')
   }
  })
  if(!displayed)host.textContent='Load a list with year and summary columns to count mentions.'
 }
 $('filter').onchange=trend
 function empty(){
   snapshots=[];trend()
   revision++;rows=[];limit=0
   $('results').replaceChildren();$('count').textContent='';$('more').hidden=true;$('search').hidden=true;$('search').value=''
 }
 function draw(){
   const q=$('search').value.toLowerCase().trim()
   const visible=rows.filter(r=>r.doi.includes(q))
   const list=$('results');list.replaceChildren()
   for(const r of visible.slice(0,limit)){
     const d=add(list,'details','')
     add(d,'summary',r.flags.join(' · ')+' — '+r.doi)
     for(const [tag,v] of [['Earlier',r.a],['Later',r.b]]){
       if(!v)continue
       add(d,'strong',tag+' note')
       add(d,'p',v.note||'No note recorded')
       if(r.flags.includes('Summary revised'))add(d,'p',tag+' summary — '+v.summary)
     }
   }
   if(!visible.length&&rows.length)add(list,'p','No matching DOI in this list.')
   $('more').hidden=visible.length<=limit
 }
 async function load(){
   empty()
   const version=revision
   try{
     const data=await Promise.all(inputs.map(async input=>{
       const f=input.files[0]
       if(!f)return null
       if(f.size>5000000)throw Error('Use a CSV or TSV under 5 MB per version.')
       return register(await f.text())
     }))
     if(version!==revision)return
     snapshots=data;trend()
     const [a,b]=data
     if(!a&&!b)return
     const counts=data.map((x,i)=>x?[(i?'Later':'Earlier')+' · '+x.records.size+' unique DOIs',Array.from(x.records.values()).filter(r=>r.note).length+' with notes',
        x.annotations.length?x.annotations.length+' journal ID suffixes removed':''].filter(Boolean).join(' · '):'').filter(Boolean)
     if(a&&b){
       const diff=compareRegisters(a,b);rows=diff.changes
       counts.push(rows.length+' records changed.'+(diff.summaries?' Compared notes and summaries.':' Compared notes only.'))
     }else{
       rows=Array.from((a||b).records).filter(([,v])=>v.note).map(([doi,v])=>({doi,flags:['Note present'],a:a?v:null,b:b?v:null}))
     }
     $('count').textContent=counts.join(' / ')
     $('search').hidden=!rows.length
     limit=12;draw()
   }catch(e){if(version===revision)$('count').textContent=e.message}
 }
 for(const input of inputs)input.onchange=load
 $('clear').onclick=()=>{for(const input of inputs)input.value='';empty()}
 $('search').oninput=()=>{limit=12;draw()}
 $('more').onclick=()=>{limit+=12;draw()}
}
