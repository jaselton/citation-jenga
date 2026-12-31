import dates from './dates.json' with {type:'json'}
export function chronology(list){
 const periods={before:0,after:0,sameDay:0},years=new Map(),later=[]
 for(const [i,p] of list.entries()){
   const r=dates.records[p.id]
   if(!r)throw Error('No publication record for this citation.')
   const key=r.first<dates.notice?'before':r.first>dates.notice?'after':'sameDay'
   periods[key]++
   const year=r.first.slice(0,4)
   if(!years.has(year))years.set(year,{year,before:0,after:0,sameDay:0})
   years.get(year)[key]++
   if(key==='after')later.push({i,id:p.id,name:p.name,context:p.hasContext,loss:!!p.lost,...r})
 }
 later.sort((a,b)=>a.first.localeCompare(b.first))
 return {...periods,years:[...years.values()].sort((a,b)=>a.year.localeCompare(b.year)),later,
   acceptedBefore:later.filter(r=>r.accepted<dates.notice).length,
   submittedAfter:later.filter(r=>r.received>dates.notice).length,
   missing:later.filter(r=>!r.context).length,losses:later.filter(r=>r.loss).length,
   notice:dates.notice}
}
function add(parent,tag,text){
 const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
}
export function timeline(root,list,open){
 root.replaceChildren();root.open=false;root.hidden=!list
 if(!list)return
 const stats=chronology(list)
 add(root,'summary',stats.after+' citations published after retraction')
 const intro=add(root,'p',stats.before+' before · '+stats.after+' after. The notice appeared online on ')
 const a=add(intro,'a','October 22, 2024 ↗')
 a.href='https://www.nature.com/articles/s41375-024-02443-z';a.target='_blank';a.rel='noreferrer'
 add(root,'p',stats.acceptedBefore+' already accepted before the notice. '+stats.submittedAfter+' received after it. '+stats.later.filter(x=>!x.accepted).length+' acceptance dates unknown.')
 add(root,'p',(stats.after-stats.missing)+' citing passages checked. '+stats.losses+' specific dependencies verified. '+stats.missing+' passages unresolved. Timing alone cannot establish awareness.')
 const chart=add(root,'details','')
 add(chart,'summary','Direct citations by first publication year')
 const max=Math.max(...stats.years.map(r=>r.before+r.after+r.sameDay))
 for(const row of stats.years){
   const line=add(chart,'div','');line.className='yearline'
   add(line,'span',row.year)
   const bar=add(line,'div','')
   for(const key of ['before','sameDay','after'])add(bar,'i','').style.width=100*row[key]/max+'%'
   add(line,'span',row.before+' / '+row.after)
 }
 add(chart,'p','Gray before / yellow after. Counts use first publication year, which can differ from issue year. These are the 175 direct records in the snapshot. The most recent years may be incomplete.')
 for(const r of stats.later){
   const box=add(root,'div','');box.className='datecard'
   const jump=add(box,'button',r.first+' · '+r.name+' ↘');jump.className='link'
   jump.onclick=()=>open(r.i)
   add(box,'div',r.accepted?'Received '+r.received+' · Accepted '+r.accepted:'Acceptance date unavailable')
   add(box,'div',r.context?'Passage checked':'Passage unresolved')
   if(r.id==='39887821')add(box,'p','The online bibliography currently labels reference 128 as retracted. We cannot date that label or verify the body passage.')
   if(r.xml){
     const src=add(box,'a','Check article history ↗');src.href=r.xml;src.target='_blank';src.rel='noreferrer'
   }
 }
 add(root,'p','Europe PMC first publication dates, with Crossref online date for Salah. Four article histories checked against archived XML. A search for “retract” in those four article bodies found no match. This cannot detect every acknowledgment or later edit.')
 return {notice:dates.notice,records:dates.records}
}
