import {customProfiles,summarize} from './score.js'
import {inspectTable} from './table.js'
import {compareProfiles} from './profiles.js'
import {correlation} from './pearson.js'
import {screen} from './granularity.js'
import {recompute} from './recompute.js'
import {parseTrials,influence} from './stats.js'
import {cox,contingency} from './contingency.js'
export const rr=x=>[x.rr,x.lo,x.hi].map(v=>v.toFixed(3)).join(' · ')
export function sheet(t,add){
 const {headers,rows,name}=t
 const fields=headers.map(h=>h.toLowerCase().trim().replace(/[^a-z0-9]/g,''))
 const k=names=>{const hits=fields.flatMap((h,i)=>names.split(' ').includes(h)?[i]:[]);return hits.length===1?hits[0]:-1}
 const get=(r,key)=>r[k(key)]?.trim()||''
 const report=(title,detail,state='Checked')=>add('Data',title,name+' · '+detail,state)
 const [full]=inspectTable(t)
 const id=fields.flatMap((v,i)=>/^(id|subjectid|sampleid|participantid|patientid|recordid|rowid|name|study|trial)$/.test(v)?[i]:[])
 const [a]=id.length&&id.length<fields.length?inspectTable(t,{omit:id}):[full]
 const excess=a.repeatSummary.extra
 report(excess?excess+' extra matching rows':'Row comparison',rows.length+' records, '+headers.length+' columns. '+full.repeatSummary.extra+' exact repeats across all columns. '+(id.length?'Compared again without '+id.map(i=>headers[i]).join(', ')+'. ':'')+(excess?'Matching record numbers after the header include '+a.examples.map(v=>v.join(' & ')).join(', ')+'. Rounding and repeated visits can explain matches.':'No repeated nonempty rows.'),excess?'Review':'Checked')
 if(a.period)report('Repeating sequence','The whole row sequence repeats every '+a.period+' records. Check sorting and expected cycles.','Review')
 report('Completeness',full.blanks+' empty cells, '+full.empty+' empty records.'+(t.formulas?' '+t.formulas+' formula cells use saved results only. Formulas were never executed.':''),full.empty||t.formulas?'Review':'Checked')
 if(new Set(fields).size!==fields.length||fields.some(x=>!x))report('Heading ambiguity','One or more headings are blank or coincide after normalization. Confirm the columns before interpreting a named test.','Review')
 const numeric=fields.flatMap((v,i)=>!id.includes(i)&&rows.some(r=>r[i].trim())&&rows.every(r=>!r[i].trim()||Number.isFinite(Number(r[i])))?[i]:[])
 const cols=new Map()
 for(const i of numeric){
 const key=JSON.stringify(rows.map(r=>r[i].trim()))
 if(cols.has(key))report('Identical columns',headers[cols.get(key)]+' and '+headers[i]+' match in every record. Check whether this is expected.','Review')
 else cols.set(key,i)
 }
 if(numeric.length>=10)try{
 const p=compareProfiles(t,{omit:fields.flatMap((_,i)=>numeric.includes(i)?[]:[i])})
 report('Measurement profiles',p.eligible+' of '+rows.length+' rows eligible. '+p.pairs.length+' pairs share zero positions and have log-ratio spread ≤ 0.08. '+p.equal+' equal and '+p.scaled+' proportional. '+p.pairs.slice(0,8).map(v=>v.a+' / '+v.b+' '+v.kind).join(', '),p.pairs.length?'Review':p.eligible?'Checked':'Gap')
 }catch(e){report('Measurement profiles',e.message,'Gap')}
 const trials=['study trial','a events1 eventsa treatmentevents eventstreatment','n n1 na treatmenttotal totaltreatment','c events2 eventsb controlevents eventscontrol','m n2 nb controltotal totalcontrol'].map(k)
 let model
 if(trials.every(i=>i>=0))try{
 const studies=parseTrials(rows.map(r=>trials.map(i=>r[i]).join('\t')).join('\n'),name)
 const {baseline,scenarios,identicalCounts}=influence(studies)
 report('Leave one study out','Assumes comparable independent two-arm studies and one outcome. Random-effects risk ratio · lower and upper 95% limits '+rr(baseline)+'. '+scenarios.filter(x=>x.changed).length+' omissions change whether the interval includes 1. '+identicalCounts.length+' groups have identical arm counts.',identicalCounts.length||scenarios.some(x=>x.changed)?'Review':'Checked')
 model={studies,baseline,scenarios}
 }catch(e){report('Trial estimates',e.message,'Gap')}
 if(k('yes cases')>=0&&k('no noncases')>=0)try{
 const h=contingency(rows.map(r=>[get(r,'yes cases'),get(r,'no noncases')].map(s=>/^\d{1,7}$/.test(s)?Number(s):NaN)))
 report('Count table','Pearson χ² '+h.chi.toFixed(3)+' with '+h.df+' df. p = '+h.p.toPrecision(4)+'. '+h.small+' expected counts below five.'+(h.exact?' Exact p = '+h.exact.p.toPrecision(4):''),h.small?'Review':'Checked')
 }catch(e){report('Count table',e.message,'Gap')}
 const has=names=>names.every(n=>k(n)>=0)
 if(has(['paper','listed','precise','approximate','miss']))try{
 const profiles=customProfiles({headers:fields,rows})
 const exact=summarize(profiles),approx=summarize(profiles,'',true)
 report('Reproduction criteria',exact.tested+' papers assessed. '+exact.ok+' of '+exact.claims+' claims reproduced exactly. Allowing approximate matches raises the count to '+approx.ok+'.')
 }catch(e){report('Reproduction criteria',e.message,'Gap')}
 const rules=[]
 if(has(['r pearsonr','n','p pvalue']))rules.push(['Pearson correlation',r=>correlation(get(r,'r pearsonr'),+get(r,'n'),get(r,'op')||'=',get(r,'p pvalue'))])
 if(has(['test kind','value statistic','p pvalue']))rules.push(['Reported p-value',r=>recompute({kind:get(r,'test kind'),value:get(r,'value statistic'),d1:get(r,'df df1'),d2:get(r,'df2'),reported:get(r,'p pvalue'),op:get(r,'op')||'=',tail:get(r,'tail')||'two'})])
 if(has(['mean','n','items integer binary']))rules.push(['Integer score limits',r=>{
 if(!get(r,'items')&&!/^(true|yes|1)$/i.test(get(r,'integer')||get(r,'binary')))throw Error()
 const x=screen({n:get(r,'n'),mean:get(r,'mean'),sd:get(r,'sd'),items:get(r,'items')||'1',binary:/^(true|yes|1)$/i.test(get(r,'binary'))})
 return {verdict:x.status==='compatible'?'Values can agree':'Check '+x.status}
 }])
 if(has(['beta coefficient','se','hr']))rules.push(['Cox estimate',r=>{
 const b=+get(r,'beta coefficient'),s=+get(r,'se'),v=get(r,'hr')
 if(!get(r,'beta coefficient')||!Number.isFinite(b)||!(s>0)||!Number.isFinite(s)||!/^\d+(\.\d+)?$/.test(v))throw Error()
 const predicted=cox({beta:b,se:s}).ratio
 return {verdict:Math.abs(predicted-Number(v))<=0.5*10**-(v.split('.')[1]?.length||0)?'Values can agree':'Check coefficient rounding',center:predicted}
 }])
 for(const [label,calc]of rules){
 let skipped=0,issues=[]
 rows.slice(0,2000).forEach((r,i)=>{try{
 const x=calc(r)
 if(x.verdict!=='Values can agree')issues.push('#'+(i+1)+' '+x.verdict+(x.central!=null||x.center!=null?' ('+(x.central??x.center).toPrecision(4)+')':''))
 }catch{skipped++}})
 const missing=skipped+Math.max(0,rows.length-2000)
 report(label,(rows.length-missing)+' tested. '+issues.length+' to review. '+missing+' skipped. '+issues.slice(0,12).join(', '),issues.length?'Review':missing?'Gap':'Checked')
 }
 return {name,model,excess,omit:id,rows,headers,example:(a.examples[0]?.[1]||2)-2}
}
