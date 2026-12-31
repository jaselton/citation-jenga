import cases from '../cases/identity.json'
import {comparePair,normalizePair,resolvePair,fromArticle} from './identity.js'
import {describe} from './notices.js'
const $=id=>document.getElementById(id)
const el=(p,tag,text)=>{const node=document.createElement(tag);node.textContent=text;p.append(node);return node}
function link(p,label,url){
 const a=el(p,'a',label+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer'
}
let controller,generation=0,files=0,rows=[]
function reset(){
 generation++;controller?.abort();$('check').disabled=false
 for(const id of ['story','records','summary','status'])$(id).replaceChildren()
 for(const b of $('examples').children)b.setAttribute('aria-pressed','false')
}
function show(pair,left,right,source){
 const value=comparePair(pair,left,right)
 const result={match:'Both IDs lead to one record',related:'Two records linked by a notice',different:'The IDs lead to different records',unresolved:'One or both records need checking'}
 $('status').textContent=result[value]
 for(const [index,r] of [left,right].entries()){
  const card=el($('records'),'article','')
  el(card,'small',(index?'Via DOI':'Via PubMed ID')+' / '+source)
  if(!r){el(card,'p','No unique verified MED result. Check the identifier and network, then try again.');continue}
  el(card,'h3',r.title)
  const info=describe(r)
  if(info.labels.length)el(card,'strong',info.labels.join(' · '))
  link(el(card,'p',''),'PMID '+r.id,'https://pubmed.ncbi.nlm.nih.gov/'+r.id+'/')
  if(r.doi&&/^10\.\d{4,9}\//i.test(r.doi))link(el(card,'p',''),r.doi,'https://doi.org/'+r.doi)
  for(const [id,type]of info.links)link(el(card,'p',''),type+' · '+id,'https://pubmed.ncbi.nlm.nih.gov/'+id+'/')
 }
 $('summary').textContent={related:'Both records point to one another. Check which version or notice the sentence refers to.',match:'Now compare the title and claim with the article itself.',different:'Read the citation in context before deciding which source was intended. Keep the two publication histories separate.',unresolved:'No conclusion can be drawn from an incomplete check.'}[value]
}
function pick(row){
 reset();$('pmid').value=row.id;$('doi').value=row.doi
 if(row.title)el($('story'),'p','Cited title · '+row.title)
}
cases.forEach((x,i)=>{
 const b=el($('examples'),'button',x.label)
 b.onclick=()=>{
  const pair=normalizePair(x.left.id,x.right.doi)
  pick({...pair,title:x.title})
  b.setAttribute('aria-pressed','true')
  link($('story'),'Inspect the citing paper','https://pmc.ncbi.nlm.nih.gov/articles/'+x.pmc+'/#'+x.key)
  show(pair,x.left,x.right,'Saved')
  $('summary').textContent=x.note
 }
 if(!i)b.click()
})
$('pmid').oninput=$('doi').oninput=reset
$('clear').onclick=()=>{
 files++;rows=[];pick({id:'',doi:''});$('upload').value='';$('refs').hidden=true;$('refs').replaceChildren();$('report').textContent=''
}
$('check').onclick=async()=>{
 const title=$('story').querySelector('p')?.textContent
 reset()
 if(title)el($('story'),'p',title)
 const token=generation
 try{
  const pair=normalizePair($('pmid').value,$('doi').value)
  $('check').disabled=true;$('status').textContent='Checking both records…'
  controller=new AbortController()
  const timer=setTimeout(()=>{if(token===generation)controller.abort()},18000)
  const [a,b]=await resolvePair(pair,controller.signal)
  clearTimeout(timer)
  if(token===generation)show(pair,a,b,'Live · '+new Date().toISOString().slice(0,10))
 }catch(e){if(token===generation)$('status').textContent=e.message}
 finally{if(token===generation)$('check').disabled=false}
}
$('upload').onchange=async()=>{
 const file=$('upload').files[0],token=++files
 rows=[];$('refs').hidden=true;$('refs').replaceChildren();$('report').textContent=''
 pick({id:'',doi:''})
 if(!file)return
 try{
  if(file.size>16*1024*1024)throw Error('Choose an XML file under 16 MB.')
  const xml=await file.text()
  if(token!==files)return
  const data=fromArticle(xml)
  rows=data.rows
  $('report').textContent=rows.length+' paired references · '+data.skipped+' skipped without a single valid pair of pub-id fields.'
  rows.forEach((r,i)=>el($('refs'),'option',r.label+'  '+(r.title||r.doi).slice(0,110)).value=i)
  if(rows.length){$('refs').hidden=false;pick(rows[0])}
 }catch(e){if(token===files)$('report').textContent=e.message}
}
$('refs').onchange=()=>pick(rows[+$('refs').value])
