import examples from '../cases/printed.json'
import {recompute} from './recompute.js'
const field=k=>document.getElementById('stat-'+k)
export function setupRecompute(){
 const names=['kind','value','d1','d2','op','reported','tail']
 const out=field('result'),note=field('note'),selector=field('example')
 const fmt=n=>n<1e-12?'< 10⁻¹²':n>1-1e-12?'> 0.999999999999':n>.999999?'≈ 1':String(+n.toPrecision(7))
 function visibility(){
   const k=field('kind').value
   field('d1').parentElement.hidden=k==='z'
   field('d2').parentElement.hidden=k!=='F'
   field('tail').parentElement.hidden=['F','chi'].includes(k)
 }
 function calculate(){
   out.replaceChildren()
   try{
     const input=Object.fromEntries(names.map(k=>[k,field(k).value]))
     const r=recompute(input)
     const title=document.createElement('strong')
     title.textContent=r.verdict
     const low=fmt(r.lo),high=fmt(r.hi)
     out.append(title,document.createElement('br'),'Recomputed p '+fmt(r.center))
     if(low!==high)out.append(document.createElement('br'),'Rounding range '+low+' to '+high)
     else out.append(' across the rounding range at this precision.')
   }catch(e){out.textContent=e.message}
 }
 examples.forEach((row,i)=>selector.add(new Option(row.title,i)))
 selector.onchange=()=>{
   const example=examples[selector.value]
   note.replaceChildren();out.replaceChildren()
   for(const key of names)field(key).value=example?.[key]??({kind:'t',op:'=',tail:'two'}[key]||'')
   visibility()
   if(!example)return
   const a=document.createElement('a');a.textContent='Original publication ↗';a.href=example.link;a.target='_blank';a.rel='noreferrer'
   note.append(example.note+' ',a)
   calculate()
 }
 for(const k of names)field(k).oninput=()=>{selector.value='';note.replaceChildren();out.replaceChildren();visibility()}
 field('go').onclick=calculate
 visibility()
 const requested=new URLSearchParams(location.search).get('example')
 const exampleIndex=examples.findIndex(x=>x.id&&x.id===requested)
 if(exampleIndex>=0){selector.value=String(exampleIndex);selector.onchange()}
}
