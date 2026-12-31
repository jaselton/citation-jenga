import {prose} from './prose.js'
export function setupProse(){
 const $=k=>document.getElementById('numeric'+k)
 const input=$('Text'),status=$('Status'),box=$('Rows')
 function clear(){
  status.textContent='';box.replaceChildren();$('Save').hidden=true;$('Save').onclick=null
 }
 function run(){
  clear()
  try{
   const rows=prose(input.value)
   const flag=r=>!!(r.error||r.result.verdict!=='Values can agree'||r.eta&&!r.eta.agrees)
   if(!rows.length){status.textContent='No supported test found. No arithmetic was checked.';return}
   const issues=rows.filter(flag).length
   status.textContent=rows.length+' recognized · '+issues+' to inspect · '+rows.filter(r=>r.eta).length+' effect sizes checked. First 100 matches shown, concerns first.'
   for(const r of rows.slice().sort((a,b)=>+flag(b)-+flag(a)).slice(0,100)){
    const card=document.createElement('article')
    box.append(card)
    const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;card.append(e);return e}
    add('strong','Line '+r.line+' · '+r.raw)
    if(r.error){add('p',r.error);continue}
    const fmt=x=>x===0?'below numerical precision':x.toPrecision(5)
    add('p',r.result.verdict+' · p '+fmt(r.result.center)+' · range '+fmt(r.result.lo)+' to '+fmt(r.result.hi))
    if(r.oneSided?.length)add('p','Check one-sided testing · '+r.oneSided.join(' or ')+' may fit.')
    if(r.roundedDf)add('p','This p check holds fractional degrees of freedom at the printed values.')
    if(r.eta)add('p','Partial η² · printed '+r.eta.printed+' · expected '+r.eta.center.toPrecision(4)+(r.eta.agrees?' · can agree':' · check the effect size'))
    add('button','Inspect in calculator ↓').onclick=()=>{
     for(const [key,val]of Object.entries(r.input)){
      const el=document.getElementById('stat-'+key);el.value=val;el.dispatchEvent(new Event('input'))
     }
     document.getElementById('stat-go').click()
     document.getElementById('recompute').scrollIntoView()
    }
   }
   $('Save').hidden=false
   $('Save').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({checks:rows,assumptions:'Two-sided t and z, upper F and chi-square. Printed df fixed for p. Partial eta squared assumes standard ANOVA. Only adjacent supported pairs.'},null,2)],{type:'application/json'}))
    a.download='reported-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
  }catch(e){status.textContent=e.message}
 }
 input.oninput=clear
 $('Clear').onclick=()=>{clear();input.value=''}
 $('Run').onclick=run
 $('Demo').onclick=()=>{
  input.value=['Plasma volume · prose · F(1.79,10.75) = 1.10, p = 0.38, ηp² = 0.16','Plasma volume · table · F(1.79,10.75) = 1.1, p = 0.36, ηp² = 0.16','C1q · F(1,7) = 0.19, p = 0.97, ηp² = 0.01','Age · Z=2.10, p=0.03','Condition · F(1,7) = 7.72, p = 0.027, ηp² = 0.53'].join('\n')
  run()
 }
}
