import {mountOverlap} from "./overlap.js"
import {influence,intervalState} from './stats.js'

const f=x=>x.toFixed(3)==='0.000'||x>=100?x.toPrecision(4):x.toFixed(3)
const node=(tag,txt,cls)=>{
 const el=document.createElement(tag)
 if(txt!=null)el.textContent=txt
 if(cls)el.className=cls
 return el
}
export function mountInfluence(root,pool){
 const {baseline,scenarios,identicalCounts}=influence(pool.rows)
 const largest=scenarios.reduce((a,b)=>Math.abs(a.logShift)>=Math.abs(b.logShift)?a:b)
 const changed=scenarios.filter(x=>x.changed)
 const warning=node('p',null,'callout')
 if(identicalCounts.length){
   warning.textContent='Identical counts in rows '+identicalCounts.map(v=>v.join(' and ')).join(' / ')+'. Check for shared participants. All rows remain included.'
   root.prepend(warning)
 }
 const d=node('details',null,'influence')
 d.append(node('summary','Leave one trial out · '+scenarios.length+' comparisons'))
 d.append(node('p','The biggest shift on the log scale comes from leaving out '+largest.omitted+'. The pooled risk ratio moves from '+f(baseline.rr)+' to '+f(largest.rr)+'.'))
 d.append(node('p','The full 95% interval '+intervalState(baseline).replace(/^(above|below)/,'is $1')+'. The interval changes category in '+changed.length+' of '+scenarios.length+' comparisons.'))
 d.append(node('p','Each row starts from the complete set. A ratio of 1 means equal risks. The center line marks 1 on a shared log scale. Weight refers to the original analysis.','sub'))
 const scale=Math.max(.1,...[baseline,...scenarios].flatMap(x=>[Math.abs(Math.log(x.lo)),Math.abs(Math.log(x.hi))]))*1.06
 const position=x=>50+50*Math.log(x)/scale
 for(const item of [baseline,...scenarios]){
  const row=node('div',null,'comparison')
  const current=item.position===pool.index+1
  const title=item===baseline?'All trials':'Without '+item.omitted
  row.append(node('strong',title+(current?' · selected':'')))
  const chart=node('div',null,'chart '+(item===baseline?'':'mint'))
  chart.setAttribute('aria-hidden','true')
  const band=node('i'),point=node('b')
  band.style.left=position(item.lo)+'%';band.style.width=(position(item.hi)-position(item.lo))+'%'
  point.style.left=position(item.rr)+'%'
  chart.append(band,point)
  row.append(chart,node('div','RR '+f(item.rr)+' · 95% CI '+f(item.lo)+'–'+f(item.hi)))
  row.append(node('div',intervalState(item)+' · I² '+item.h.toFixed(1)+'%'+(item===baseline?'':' · weight '+item.originalWeight.toFixed(1)+'%'),'sub'))
  d.append(row)
 }
 d.append(node('p','This checks sensitivity to exclusions. A large shift alone says nothing about errors in a trial. Review the reasons to include each study before interpreting the result.','sub'))
 root.append(d);mountOverlap(root,pool)
}
