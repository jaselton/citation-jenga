import {scaleMatches,contrasts,parseGroups} from './scaling.js'
import evidence from '../cases/scaling.json'
const $=id=>document.getElementById(id)
function add(root,tag,text){
 const el=document.createElement(tag);el.textContent=text;root.append(el);return el
}
function dots(root,positions,n,offset=0){
 const match=new Set(positions)
 const grid=add(root,'div','');grid.className='dotgrid'
 grid.style.gridTemplateColumns='repeat('+Math.min(n,24)+',minmax(0,1fr))'
 grid.style.maxWidth=Math.min(560,n*20)+'px'
 grid.setAttribute('aria-hidden','true')
 for(let i=1;i<=Math.min(n,240);i++){
   const dot=add(grid,'i','')
   dot.title='Position '+(i+offset)
   if(!match.has(i+offset))dot.style.background='#52545c'
 }
}
const value=p=>p===null||!Number.isFinite(p)?'unavailable':p<1e-8?'< 0.00000001':String(+p.toPrecision(6))
export function showFactor(a,b){
 const root=$('factor')
 root.replaceChildren()
 const v=scaleMatches(a,b)
 if(v.usable<3)return
 const box=add(root,'details','')
 add(box,'summary','Check scaling · '+v.count+' of '+v.usable+' numeric pairs in the largest ratio group')
 add(box,'p',v.zero+' pairs containing zero and '+v.missing+' other unusable positions excluded from ratio checks. Each ratio is compared to the observed ratios with a relative tolerance of 10⁻¹².')
 if(v.factor===null){add(box,'p','No ratio occurs twice within that tolerance.');return}
 add(box,'p','Multiply the first range by '+v.factor.toPrecision(13)+'. The matching set contains '+v.distinct+' distinct starting values. The factor is selected from these data. Shared scaling can arise by design.')
 add(box,'p','Positions in reading order · '+v.positions.slice(0,80).join(', ')+(v.count>80?' …':''))
 if(v.total>240)add(box,'p','Showing the first 240 positions.')
 dots(box,v.positions,v.total)
}
function select(){
 const label=$('marker').value
 const r=evidence.scaled.find(s=>s.label===label)
 const root=$('alignment');root.replaceChildren()
 add(root,'p',r.count+' / 38').className='big'
 add(root,'p',r.factor?'Column '+r.column+' · multiply by '+r.factor.toPrecision(12)+' · '+r.distinct+' distinct starting values.':'No repeated ratio in column '+r.column+'.')
 add(root,'p','Yellow marks positions sharing the factor. Shifting each group by one leaves '+r.shifted+' in the largest set.')
 let start=0
 for(const [name,n] of [['5 months · control',8],['5 months · treated',6],['26 months · control',12],['26 months · treated',12]]){
   const indices=r.positions.filter(i=>i>start&&i<=start+n)
   add(root,'small',name+' · '+indices.length+'/'+n)
   dots(root,r.positions,n,start);start+=n
 }
 add(root,'p','Positions · '+r.positions.join(', '))
 const out=$('panelInfo');out.replaceChildren()
 for(const p of evidence.panels.filter(p=>p.label===label&&p.sheet.endsWith('adipose'))){
   add(out,'h3',p.sheet+' · '+p.panel+' '+p.cell)
   add(out,'p','26 months, control vs treated. Published p = '+value(p.reported[1])+'.')
   add(out,'p','Three displayed groups · '+value(p.shown[1])+'\nAll '+p.sizes.length+' groups · '+value(p.full[1])+'\nTwo-group table · '+value(p.table)).style.whiteSpace='pre-line'
 }
}
function ledger(){
 const mode=$('auditMode').value,root=$('pLedger')
 root.replaceChildren()
 for(const p of evidence.panels)for(const i of [0,1]){
   const open=Math.abs(p.reported[i]-p.full[i])>.0005
   const flip=(p.reported[i]<.05)!==(p.full[i]<.05)
   if(mode==='open'&&!open||mode==='flip'&&!flip)continue
   const el=add(root,'article','')
   add(el,'small',p.panel+' · '+p.cell.replace(/\d+$/,n=>String(+n-1+i))+' · '+(open?'Check settings':'Within tolerance'))
   add(el,'h3',p.sheet+' · '+p.label)
   add(el,'p',i?'26 months · control vs treated':'Controls · 5 vs 26 months')
   add(el,'p','Reported '+value(p.reported[i])+' · Three groups '+value(p.shown[i])+' · All '+p.sizes.length+' groups '+value(p.full[i]))
   if(flip)add(el,'strong','The reported and full-group values are on opposite sides of 0.05.')
 }
}
export function setupScale(){
 for(const r of evidence.scaled)add($('marker'),'option',r.label)
 $('marker').value='IL6';$('marker').onchange=select
 $('auditMode').onchange=ledger;select();ledger()
 evidence.files.forEach((file,i)=>{
  const a=add($('filesScale'),'a',['Figure 2h','Supplementary Table 7','Figure 4','Extended Data Figure 9'][i]+' ↗')
  a.href=file.url;a.rel='noreferrer';a.target='_blank'
  add($('filesScale'),'p',file.name+' · SHA-256 '+file.sha256)
 })
 $('scaleSave').onclick=()=>{
  const payload={doi:'10.1038/s41586-018-0784-9',scope:'Scaled matches use relative tolerance 1e-12 and within-group alignment. Panel arrays give age then treatment comparisons. Shown uses three groups, full uses all worksheet groups. Reconstruction settings unconfirmed. Review threshold 0.0005.',...evidence}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
  a.download='scaled-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 let data
 const reset=()=>{data=null;$('groupPick').hidden=true;$('contrastOut').textContent=''}
 const draw=()=>{
  try{
   const r=contrasts(data.groups,+$('groupA').value,+$('groupB').value)
   $('contrastOut').textContent='Group sizes · '+r.sizes.join(', ')+'. Mean difference · '+Number(r.difference.toPrecision(6))+'. Pooled p = '+value(r.pooled)+' · Welch p = '+value(r.welch)+' · Tukey–Kramer p = '+value(r.full)+'.'
  }catch(e){$('contrastOut').textContent=e.message}
 }
 $('groupData').oninput=reset
 $('clearGroups').onclick=()=>{$('groupData').value='';reset()}
 $('readGroups').onclick=()=>{
  reset()
  try{
   data=parseGroups($('groupData').value)
   for(const [i,id]of ['groupA','groupB'].entries()){
    $(id).replaceChildren()
    data.labels.forEach((s,k)=>add($(id),'option',s).value=k)
    $(id).value=String(i);$(id).onchange=draw
   }
   $('groupPick').hidden=false;draw()
  }catch(e){$('contrastOut').textContent=e.message}
 }
 $('tryGroups').onclick=()=>{
  $('groupData').value='A\tB\tC\n1\t3\t5\n2\t4\t2\n3\t4\t4\n2\t5\t7\n\t6\t1'
  $('readGroups').click()
 }
}
