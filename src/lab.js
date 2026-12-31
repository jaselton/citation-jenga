import {setupRegister} from './register-ui.js'
setupRegister()
import {setupRecompute} from './recompute-ui.js'
setupRecompute()
import {setupSelection} from './selection-ui.js'
import {setupTables} from './reconcile-ui.js'
setupTables()
import gao from '../cases/gao.json'
import cases from '../cases/ranges.json'
import {parseTable,inspectTable,compareSeries} from './table.js'
const $=id=>document.getElementById(id)
function el(tag,text,cls){
 const node=document.createElement(tag)
 if(text!=null)node.textContent=text
 if(cls)node.className=cls
 return node
}
function link(text,href){
 const node=el('a',text+' ↗')
 node.href=href;node.target='_blank';node.rel='noreferrer'
 return node
}
const ref=new URLSearchParams(location.search)
for(const key of ['doi','pmid']){
 if(ref.get(key))$('home').search='?'+new URLSearchParams([[key,ref.get(key)]])
}
function pattern(parent,sequence){
 const known=new Set()
 for(const x of sequence.slice(0,360)){
   const dot=el('i')
   if(x===null)dot.style.background='#55565c'
   else if(known.has(x))dot.style.background='#b39a77'
   known.add(x);parent.append(dot)
 }
}
pattern($('pattern'),Array.from({length:gao.groups[0].rows},(_,i)=>i%gao.groups[0].period))
$('digest').textContent='SHA-256 '+gao.sha256
$('workbook').href=gao.source
let table,report,revision=0
function invalidate(){
 clearProfiles()
 $('results').replaceChildren();$('save').hidden=true;report=null;$('error').textContent=''
}
function clear(){
 revision++;table=null;$('samples').replaceChildren();$('binary').replaceChildren();$('measure').replaceChildren();$('check-sample').onclick=null;invalidate()
 $('settings').hidden=true;$('shape').textContent='';$('fields').replaceChildren()
 $('group').replaceChildren();$('file').value=''
}
$('clear').onclick=clear
function load(text,label){
 table=parseTable(text);setupSelection(table)
 $('shape').textContent=label+' · '+table.rows.length+' records · '+table.headers.length+' fields'
 $('group').add(new Option('One group',-1))
 for(const [i,name] of table.headers.entries()){
   $('group').add(new Option(name,i))
   const box=el('input');box.type='checkbox';box.value=i;box.onchange=invalidate
   const label=el('label');label.append(box,' '+name);$('fields').append(label)
 }
 $('settings').hidden=false
}
$('group').onchange=()=>{
 invalidate()
 for(const box of $('fields').querySelectorAll('input')){
   box.disabled=box.value===$('group').value
   if(box.disabled)box.checked=false
 }
}
$('file').onchange=async()=>{
 const f=$('file').files[0]
 if(!f)return
 clear();const rev=revision
 try{
   if(f.size>5000000)throw Error('Limit the file to 5 MB.')
   const text=await f.text()
   if(rev===revision)load(text,'Local file')
 }catch(e){if(rev===revision)$('error').textContent=e.message}
}
$('demo').onclick=()=>{
 clear()
 const data=['Group,ID,Score,Time']
 for(let i=0;i<355;i++){
   const v=i<180?i%36:i
   data.push([i<180?'A':'B',i+1,v%10,20+v].join(','))
 }
 load(data.join('\n'),'Synthetic example')
 $('group').value='0';$('group').onchange()
 $('fields').querySelector('input[value="1"]').checked=true
 run()
}
function run(){
 invalidate()
 if(!table)return
 try{
  const group=Number($('group').value),omit=[...$('fields').querySelectorAll('input:checked')].map(b=>Number(b.value))
  report=inspectTable(table,{group,omit})
  for(const g of report){
   const node=el('article')
   node.append(el('small',group===-1?'All records':'Group · '+(g.value||'(blank)')),
    el('div',g.distinct+' / '+(g.rows-g.empty),'big'),el('h3','Distinct profiles / nonempty records'))
   const dots=el('div',null,'dotgrid');dots.setAttribute('aria-hidden','true')
   pattern(dots,g.sequence);node.append(dots)
   node.append(el('p','First '+Math.min(360,g.rows)+' records in group order. Yellow shows a new profile, tan a repeat and gray an empty profile.'))
   node.append(el('p',g.withAllFields+' distinct rows with all fields included among those compared. Comparing '+g.fields+' fields. '+g.blanks+' blank cells. '+g.empty+' empty profiles excluded.'))
   const summary=g.repeatSummary
   if(summary.extra){
    node.append(el('p',summary.extra+' rows repeat an earlier profile. Repeated profiles contain '+summary.repeatedValues+' distinct nonblank entries across the selected fields, out of '+summary.values+' in the group.'))
    if(g.fields>=3&&summary.sparse)node.append(el('p',summary.sparse+' repeats have at most two different nonblank entries within a row. Check rounding, detection limits and codes for missing data.'))
   }
   if(g.period)node.append(el('h3','The same '+g.period+'-row sequence appears '+(g.rows/g.period)+' times in a row.'))
   if(g.examples.length){
    const d=el('details');d.append(el('summary','See matching record positions'))
    d.append(el('p','Header counts as record 1. Up to 8 examples, each showing up to 12 positions.'))
    for(const rows of g.examples)d.append(el('div',rows.join(' · ')))
    node.append(d)
   }
   $('results').append(node)
  }
  $('results').append(el('p','Few fields, rounding, shared controls and repeated observations can produce matches. Review the study design before excluding any row.'))
  $('save').hidden=false
 }catch(e){$('error').textContent=e.message}
}
$('run').onclick=run
$('save').onclick=()=>{
 if(!report)return
 const out=report.map(({value,sequence,examples,...stats},i)=>({groupIndex:i+1,...stats}))
 const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({method:'Exact text within groups. Empty profiles omitted. Groups numbered by first appearance.',counts:out},null,2)],{type:'application/json'}))
 a.download='profile-counts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
for(const id of ['first','second'])$(id).oninput=()=>{$('pairout').textContent='';$('factor').replaceChildren()}
$('empty').onclick=()=>{$('first').value=$('second').value=$('pairout').textContent='';$('factor').replaceChildren()}
$('compare').onclick=()=>{
 const out=$('pairout')
 $('factor').replaceChildren()
 try{
  const read=id=>{
   const raw=$(id).value
   if(!raw.trim()||raw.length>1000000)throw Error('Paste two nonempty ranges under 1 million characters each.')
   const rows=raw.replace(/\n$/,'').split('\n').map(r=>r.split('\t'))
   if(rows.some(r=>r.length!==rows[0].length))throw Error('Use the same number of cells in every row.')
   return rows
  }
  const a=read('first'),b=read('second'),w=a[0].length
  if(a.length!==b.length||w!==b[0].length)throw Error('Both ranges must have the same number of rows and columns.')
  const v=compareSeries(a.flat(),b.flat())
  showFactor(a.flat(),b.flat())
  const pos=i=>'R'+(Math.floor((i-1)/w)+1)+'C'+((i-1)%w+1)
  out.textContent=v.matches+' of '+v.count+' positions match. '+v.missing+' skipped for blanks. '+v.differences.length+' differ.'+
    (v.longest?' Longest run of matches is '+v.longest+' ('+pos(v.start)+' to '+pos(v.end)+').':'')+
    (v.differences.length?' First differences within the ranges (up to 8) · '+v.differences.slice(0,8).map(pos).join(', '):'')
 }catch(e){out.textContent=e.message}
}
for(const item of cases){
 const node=el('article')
 node.append(el('small',item.sheet+' · '+item.pmc),el('h3',item.title),el('p',item.note))
 for(const pair of item.pairs)node.append(el('p',pair.a+' ↔ '+pair.b+' · '+pair.matches+'/'+pair.count+' equal numeric values'))
 node.append(link('Article','https://pmc.ncbi.nlm.nih.gov/articles/'+item.pmc+'/'),' · ',link('Source file',item.source))
 const d=el('details');d.append(el('summary','File fingerprint'),el('code','SHA-256 '+item.sha256));node.append(d)
 $('examples').append(node)
}

import {setupScale,showFactor} from './scaling-ui.js'
setupScale()
import {setupFamily} from './family-ui.js'
setupFamily()

function showOverlap(){
 const labels=[...Array(16).fill('•'),'7a','8a','9a','7b','7c','8b','9b','9c','9d']
 let unique=false
 const tiles=labels.map((s,i)=>{
  const tile=document.createElement('span')
  tile.textContent=s
  tile.style.cssText='font:600 15px monospace;color:#101114;padding:10px 0;text-align:center;border-radius:5px;background:'+ (i<16?'#f5e4d2':i<19?'#ffdf37':'#c8baf6')
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)tile.style.transition='opacity .4s,transform .4s'
  $('tiles').append(tile)
  return tile
 })
 function draw(){
  tiles.slice(19).forEach((tile,i)=>{
   tile.style.transitionDelay=i*.055+'s'
   tile.style.opacity=unique?'.09':'1';tile.style.transform=unique?'translateY(5px)':'none'
  })
  $('estimate').replaceChildren(el('h3',unique?'19 original trials':'25 reports counted'),el('p',unique?'Number needed to treat 6.4 (95% CI 5.3–7.9) · Relative benefit 1.36 (1.26–1.47)':'Number needed to treat 4.9 (95% CI 4.4–5.6) · Relative benefit 1.44 (1.33–1.55)'))
  $('discard').textContent=unique?'Count all 25 reports again':'Remove six overlapping reports'
 }
 $('discard').onclick=()=>{unique=!unique;draw()}
 draw()
}
showOverlap()

import {correlation} from './pearson.js'
function setupPearson(){
 const fields=['pValue','pN','pOp','pPrinted'].map($)
 let report
 function run(){
  const box=$('pResult')
  box.replaceChildren();report=null;$('saveCorrelation').disabled=true
  try{
   const [r,n,op,p]=fields.map(i=>i.value)
   const t=correlation(r,Number(n),op,p)
   const fmt=v=>v<1e-12?'< 1e-12':v.toPrecision(5)
   box.append(el('h3',t.verdict+' at n = '+t.n),el('p','Calculated p ≈ '+fmt(t.central)+' · Range from rounding r '+fmt(t.min)+' to '+fmt(t.max)))
   box.append(el('p',t.first===null?'No candidate in the search range.':'Candidate sample sizes within the search range · '+(t.first===t.last?t.first:t.first+' to '+t.last)+'. The calculation cannot tell us the actual sample size.'))
   report={...t,method:'Two-sided Pearson, df = n − 2, independent pairs. Candidate range 3–10000 includes rounding boundaries. Numerical underflow may yield zero.'}
   $('saveCorrelation').disabled=false
  }catch(e){box.textContent=e.message}
 }
 fields.forEach(i=>i.oninput=run)
 function fill(values){fields.forEach((i,k)=>i.value=values[k]);run()}
 $('pFirst').onclick=()=>fill(['0.349','7','<','0.05'])
 $('pSecond').onclick=()=>fill(['0.385','7','=','0.0052'])
 $('pAlt').onclick=()=>{fields[1].value=51;run()}
 $('saveCorrelation').onclick=()=>{
  if(!report)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.download='pearson.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 run()
}
setupPearson()
import {compareCoverage} from './coverage.js'
function setupCoverage(){
 const fields=['countA','countB','baseA','baseB'].map($)
 function run(){
   const out=$('shares')
   const [a,b,na,nb]=fields.map(i=>i.valueAsNumber)
   out.replaceChildren()
   if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<=0||b<=0){out.textContent='Use positive whole entry counts.';return}
   out.append(el('p','Equal shares would require A to screen '+(a/b).toPrecision(4)+' times as many papers as B.'))
   if(!fields[2].value||!fields[3].value){out.append(el('p','Both screened totals are needed for a comparison.'));return}
   try{
    const s=compareCoverage(a,b,na,nb)
    out.append(el('h3','Scenario · '+s.order))
    for(const k of ['a','b']){
      out.append(el('strong',k.toUpperCase()+' · '+(s[k]*100).toPrecision(4)+'%'))
      const meter=document.createElement('div'),mark=document.createElement('div')
      meter.style.cssText='height:10px;background:#434044;margin:6px 0 12px'
      mark.style.cssText='height:100%;background:#ffdf37;width:'+100*s[k]+'%'
      meter.append(mark);out.append(meter)
    }
   }catch(e){out.append(el('p',e.message))}
 }
 fields.forEach(i=>i.oninput=run)
 function fill(v){fields.forEach((i,k)=>i.value=v[k]);run()}
 $('equalCoverage').onclick=()=>fill([168,47,1000,1000])
 $('moreCoverage').onclick=()=>fill([168,47,5000,1000])
 $('unknownCoverage').onclick=()=>fill([168,47,'',''])
 run()
}
setupCoverage()

import scoreRows from '../cases/score.json'
import {customProfiles,summarize,overlap} from './score.js'
function setupScore(){
 let rows=scoreRows
 const field=$('domain'),criterion=$('criterion')
 for(const f of new Set(rows.map(r=>r[0])))field.add(new Option(f[0].toUpperCase()+f.slice(1),f))
 function draw(){
  const custom=rows!==scoreRows
  const s=summarize(rows,field.value,criterion.value==='approx')
  const grid=el('div','','grid'),report=$('scoreReport'),dots=$('paperDots')
  report.replaceChildren(el('p',(custom?'Your data · ':'SCORE · ')+s.tested+' of '+s.sample+' papers assessed · '+s.claims+' claims'+(custom?'':' · '+s.shared+' papers shared data')))
  dots.replaceChildren()
  const [both,onlyListed,onlyAssessed,neither]=overlap(rows,field.value)
  $('sets').replaceChildren(el('p',(both+onlyListed)+' listed as available · '+(both+onlyAssessed)+' assessed'),
    el('p',both+' in both lists · '+onlyListed+' listed only · '+onlyAssessed+' assessed only · '+neither+' in neither'))
  $('whyScore').hidden=custom
  $('matchLegend').textContent=''
  if(!s.tested){report.append(el('p','No assessed claims in this selection.'));return}
  for(const [label,n,d] of [['Equal paper weight',s.credit,s.tested],['Equal claim weight',s.ok,s.claims],['Every claim matches',s.all,s.tested],['At least one matches',s.any,s.tested]]){
   const box=el('div')
   box.append(el('small',label),el('div',(100*n/d).toFixed(1)+'%','big'),el('p',(Number.isInteger(n)?n:n.toFixed(2))+' / '+d))
   grid.append(box)
  }
  report.append(grid)
  if(s.tested<=720){
   for(const r of s.papers){
    const dot=el('i')
    dot.style.background=r.part===1?'#ffdf37':r.part?'#e7c7a0':'#777988'
    dot.title=r.ok+' of '+r.total+' matched'
    dots.append(dot)
   }
  }
  $('matchLegend').textContent=(s.tested<=720?'One dot per assessed paper. Yellow · '+s.all+' all matched. Sand · '+s.mixed+' mixed. Gray · '+(s.tested-s.any)+' none matched.':s.all+' all matched · '+s.mixed+' mixed · '+(s.tested-s.any)+' none matched.')
 }
 field.onchange=criterion.onchange=draw
 $('useCounts').onclick=()=>{
  try{
   rows=customProfiles(parseTable($('ownCounts').value))
   field.value='';field.disabled=true
   $('countError').textContent='';draw()
   $('score').scrollIntoView()
  }catch(e){$('countError').textContent=e.message+' Results above still show the previous selection.'}
 }
 $('forgetCounts').onclick=()=>{
  rows=scoreRows;field.disabled=false;field.value='';criterion.value='exact'
  $('ownCounts').value='';$('countError').textContent=''
  draw()
 }
 draw()
}
setupScore()
import {compareProfiles} from './profiles.js'
function clearProfiles(){
 $('similarOut').replaceChildren()
 $('saveProfiles').hidden=true
 $('saveProfiles').onclick=null
}
$('spread').oninput=clearProfiles
$('similar').onclick=()=>{
 clearProfiles()
 const out=$('similarOut')
 try{
  const group=Number($('group').value),omit=Array.from($('fields').querySelectorAll('input:checked'),e=>+e.value)
  const r=compareProfiles(table,{group,omit,limit:$('spread').valueAsNumber})
  const s=r.skip
  out.append(el('p',r.eligible+' of '+r.records+' rows eligible across '+r.fields+' measurements. Skipped for blank group '+s.group+', missing values '+s.missing+', invalid values '+s.invalid+' and too few positive entries '+s.sparse+'.'))
  if(r.eligible<2){out.append(el('p','Too few rows to compare. Check the columns you kept.'));return}
  out.append(el('h3',r.pairs.length+' pairs · '+r.recordsInPairs+' distinct rows'))
  out.append(el('p',r.possible+' pairs share zero positions within groups. '+r.equal+' have identical numbers, '+r.scaled+' more are proportional within 1e−12, and '+(r.pairs.length-r.equal-r.scaled)+' others meet your limit.'))
  if(r.pairs.length){
   out.append(el('p','First '+Math.min(r.pairs.length,100)+' pairs ranked by spread. The header counts as row 1. Export includes all matches.'))
   const list=el('div')
   list.style.cssText='max-height:270px;overflow:auto;font-variant-numeric:tabular-nums'
   list.tabIndex=0
   for(const pair of r.pairs.slice(0,100))list.append(el('div','Rows '+pair.a+' and '+pair.b+' · '+pair.kind+' · '+pair.positive+' positive · spread '+pair.spread.toPrecision(4)))
   out.append(list)
  }
  $('saveProfiles').hidden=false
  $('saveProfiles').onclick=()=>{
   const a=el('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({...r,method:'Population SD of natural log ratios on at least ten positives with the same zero positions. Header is row 1. Similarity does not establish copying.'})],{type:'application/json'}))
   a.download='profile-pairs.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
 }catch(e){out.append(el('p',e.message))}
}
import {setupCounts} from './granularity-ui.js'
setupCounts()
import {setupProse} from './prose-ui.js'
setupProse()
import {setupCombine} from './combine-ui.js'
setupCombine()
