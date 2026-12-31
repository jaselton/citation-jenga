import groups from '../cases/paired.json'
const $=id=>document.getElementById(id)
const item=(parent,tag,text)=>{
 const node=document.createElement(tag)
 node.textContent=text;parent.append(node);return node
}
const summaries=['Both match','Original data only','Replication only','Neither meets the rules']
const aliases={same:'The recorded P entries match.',compatible:'The exact value falls below the reported threshold.',unavailable:'Original P comparison unavailable.'}
const explain={'push button':'precise (push button)',not:'did not reproduce','not attemptable':'could not be attempted'}
const source=$('source'),threshold=$('threshold'),filter=$('filter')
function cell([id,label,success]){
 const matches=['push button','precise'].includes(label)||(threshold.value==='approx'&&label==='approximate')
 return (matches?0:2)+(success?0:1)
}
let mode=-1,selected=''
function load(){
 const params=new URLSearchParams(location.hash.slice(1))
 threshold.value=params.get('approx')?'approx':'strict'
 source.value=['new data','secondary data'].includes(params.get('source'))?params.get('source'):''
 mode=Number(params.get('mode')??-1)
 if(![-2,-1,0,1,2,3].includes(mode))mode=-1
 selected=params.get('paper')
 filter.value='';draw()
}
function draw(){
 const counts=[0,0,0,0]
 const seen=new Set()
 const rows=[]
 for(const g of groups){
  const pool=g.exact.filter(r=>!source.value||r[3]===source.value)
  for(const r of pool){counts[cell(r)]++;seen.add(g.id)}
  const hits=mode===-2?g.related:pool.filter(r=>mode===-1||cell(r)===mode)
  if(hits.length&&[g.id,g.doi,g.title,...hits.flat()].join(' ').toLowerCase().includes(filter.value.trim().toLowerCase()))rows.push({g,hits})
 }
 $('map').replaceChildren()
 summaries.forEach((name,i)=>{
  const b=item($('map'),'button','')
  item(b,'strong',counts[i]);item(b,'span',name)
  b.setAttribute('aria-pressed',mode===i)
  b.onclick=()=>choose(i)
 })
 $('scope').textContent=counts.reduce((s,n)=>s+n,0)+' matched claims from '+seen.size+' papers. Counts use one vote per claim.'
 $('count').textContent=(mode===-2?'Possible aliases across all methods. Excluded from counts above. ':mode===-1?'Matched claims · ':summaries[mode]+' · ')+rows.reduce((a,x)=>a+x.hits.length,0)+' pairs in '+rows.length+' papers'
 $('records').replaceChildren()
 $('related').setAttribute('aria-pressed',mode===-2)
 $('all').setAttribute('aria-pressed',mode===-1)
 source.disabled=threshold.disabled=mode===-2
 if(!rows.some(r=>r.g.id===selected))selected=rows[0]?.g.id
 for(const {g,hits} of rows){
  const b=item($('records'),'button','')
  item(b,'small',g.id+' · '+hits.length+' of '+(g.a*g.b)+' possible pairs shown')
  item(b,'span',g.title)
  b.setAttribute('aria-pressed',selected===g.id)
  b.onclick=()=>{
   selected=g.id;draw()
   $('readout').focus({preventScroll:true})
   if(matchMedia('(max-width:760px)').matches)$('readout').scrollIntoView()
  }
  if(selected===g.id)show(g,hits)
 }
 if(!rows.length)$('readout').textContent='No records. Try a different search or selection.'
}
function show(g,hits){
 const out=$('readout')
 out.replaceChildren()
 item(out,'small',g.id+' · '+(mode===-2?'Check aliases':'Exact claim IDs'))
 item(out,'h3',g.title)
 const d=item(out,'a','Original paper ↗')
 d.href='https://doi.org/'+g.doi;d.target='_blank';d.rel='noopener noreferrer'
 item(out,'p',g.a+' original-data claims × '+g.b+' replication claims make '+(g.a*g.b)+' possible pairs. '+g.exact.length+' share the same claim ID across both files.')
 for(const r of hits){
  const box=item(out,'div','')
  if(mode===-2){
   item(box,'small',r[0]+' ↔ '+r[1]);const entry=v=>v?'p '+v[0]+' '+Number(v[1].toPrecision(8)):'Unavailable'
   item(box,'p','Reproduction file · '+entry(r[3]))
   item(box,'p','Replication file · '+entry(r[4]))
   if(r[3]?.[1]===0)item(box,'p','A stored zero can reflect rounding or numerical limits.')
   if(g.id==='yJwG')item(box,'a','Check t(27) = 4.71 against the published paper →').href='lab.html?example=alerting#recompute'
   item(box,'p',aliases[r[2]]+' Check the original analyses before merging.')
  }else{
   item(box,'small',r[0])
   item(box,'p','Original data · '+(explain[r[1]]||r[1]))
   item(box,'p','Replication · '+(r[2]?'met criterion':'missed criterion')+' · '+r[3])
  }
 }
 const q=new URLSearchParams({paper:g.id,mode})
 if(source.value)q.set('source',source.value)
 if(threshold.value==='approx')q.set('approx','1')
 item(out,'a','Link to this comparison').href='#'+q
}
function choose(i){
 mode=i;filter.value='';selected='';draw()
}
source.onchange=threshold.onchange=()=>choose(-1)
$('all').onclick=()=>choose(-1)
$('related').onclick=()=>choose(-2)
filter.oninput=draw
window.addEventListener('hashchange',load)
load()
