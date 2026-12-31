import {fit,intervalState} from './stats.js'
export function excludeRows(rows,positions){
 const set=new Set(positions)
 if([...set].some(i=>!Number.isInteger(i)||i<0||i>=rows.length))throw Error('Unknown row.')
 const kept=rows.filter((_,i)=>!set.has(i))
 if(kept.length<2)throw Error('Keep at least two reports to calculate a pooled estimate.')
 const baseline=fit(rows),scenario=fit(kept)
 return {baseline,scenario,excluded:[...set].sort((a,b)=>a-b).map(i=>({row:i+1,name:rows[i].name})),
   retained:kept.map(r=>r.name),changed:intervalState(baseline)!==intervalState(scenario)}
}
const tag=(name,text)=>{const el=document.createElement(name);el.textContent=text;return el}
export function mountOverlap(root,pool){
 const d=tag('details','')
 d.className='influence';d.id='overlap'
 d.append(tag('summary','Test overlapping reports together'),tag('p','Select reports to leave out. Keep one complete report per group if it covers the same people, outcome and time point. Check partial overlap separately. This comparison leaves the tower unchanged.'))
 const inputs=pool.rows.map((r,i)=>{
   const l=tag('label',''),b=document.createElement('input')
   b.type='checkbox';b.style.cssText='width:18px;height:18px;flex-shrink:0;accent-color:#ffdf37'
   l.style.cssText='display:flex;align-items:center;gap:9px;min-height:42px'
   l.append(b,(i+1)+' · '+r.name+' · '+(r.n+r.m).toLocaleString('en-US')+' enrolled')
   d.append(l);return b
 })
 const why=document.createElement('textarea')
 why.placeholder='Which reports overlap? Record the source and any uncertainty.'
 why.setAttribute('aria-label','Reason for exclusion')
 why.maxLength=2000;why.style.cssText='width:100%;min-height:85px'
 const out=tag('div',''),reset=tag('button','Restore all'),save=tag('button','Save comparison')
 out.setAttribute('role','status')
 const anchor=tag('a','See a published example with six extra reports →')
 anchor.href='./lab.html#overlapping'
 d.append(why,out,reset,save,tag('p',''),anchor)
 const print=x=>x.k+' reports · RR '+x.rr.toPrecision(4)+' · 95% CI '+x.lo.toPrecision(4)+'–'+x.hi.toPrecision(4)+' · I² '+x.h.toFixed(1)+'%'
 let report
 function refresh(){
  out.replaceChildren();save.disabled=true;report=null
  try{
    report=excludeRows(pool.rows,inputs.flatMap((b,i)=>b.checked?[i]:[]))
    const {baseline,scenario,changed}=report
    out.append(tag('p','All · '+print(baseline)),tag('p','Kept · '+print(scenario)),tag('p',changed?'The interval changed category. It now '+intervalState(scenario).replace(/^(above|below)/,'lies $1')+'.':'The interval stayed in the same category relative to 1.'))
    out.append(tag('p','Summed enrollment changes from '+baseline.N+' to '+scenario.N+'. Unique participants are unknown.'))
    save.disabled=!report.excluded.length
  }catch(e){out.textContent=e.message}
 }
 inputs.forEach(b=>b.onchange=refresh)
 reset.onclick=()=>{inputs.forEach(b=>b.checked=false);why.value='';refresh()}
 save.onclick=()=>{
   if(!report)return
   const data={...report,reason:why.value,rows:pool.rows,outcome:pool.example?'Cancer mortality':pool.title.split(' · Removing ')[0],scope:'Manual whole-report sensitivity analysis. The original pool may double-count participants. No overlap inferred. No changes made to the tower.'}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='overlap.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 refresh();root.append(d)
}
