import {showTargets} from './targets.js'
import {offsetsDemo,offsetsLive} from './offsets-ui.js'
import {readArticle,compareTable} from './reconcile.js'
const $=id=>document.getElementById(id)
const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;return el}
function choices(id,options,pref){
 const select=$(id)
 select.replaceChildren()
 options.forEach((v,i)=>select.add(new Option((i+1)+' · '+v,i)))
 select.selectedIndex=Math.max(0,options.findIndex(v=>pref.test(v)))
}
export function setupTables(){
 let version=0,article
 offsetsDemo()
 $('offset').onclick=()=>offsetsLive(article.tables[$('sheet').selectedIndex],article.refs)
 function clear(){
   $('targets').replaceChildren();article=null;version++;$('article-file').value=''
   $('table-config').hidden=true;$('report').replaceChildren()
   for(const id of ['sheet','author','year','category','topic'])$(id).replaceChildren()
 }
 function select(){
   const headers=article.tables[$('sheet').selectedIndex].headers
   choices('topic',headers,/^(?:topic|label|type of)/i)
   choices('author',headers,/^(?:study|authors?|surname|first author)/i)
   choices('year',headers,/^(?:year|publication year)$/i)
   choices('category',headers,/^(?:microsphere type|design|study design|country)$/i)
   $('report').replaceChildren()
 }
 $('article-clear').onclick=clear
 $('article-file').onchange=async()=>{
   const f=$('article-file').files[0]
   if(!f)return
   clear();const current=version
   try{
     if(f.size>10000000)throw Error('Use a JATS XML file under 10 MB.')
     const xml=await f.text()
     if(current!==version)return
     article=readArticle(xml,x=>showTargets(x,$('targets')))
     choices('sheet',article.tables.map(t=>t.name+' · '+t.rows.length+' rows'),/^Table 1$/i)
     select();$('table-config').hidden=false
   }catch(e){if(current===version)$('report').textContent=e.message}
 }
 $('sheet').onchange=select
 for(const id of ['author','year','category','topic'])$(id).onchange=()=>$('report').replaceChildren()
 $('reconcile').onclick=()=>{
  const root=$('report');root.replaceChildren()
  try{
   const table=article.tables[$('sheet').selectedIndex]
   const category=$('category').selectedIndex
   const {results,usable,refCount,totals}=compareTable(table,article.refs,{
     author:$('author').selectedIndex,when:$('year').selectedIndex,category})
   const candidates=results.filter(r=>r.candidates.length).length
   root.append(text('h3',candidates+' of '+results.length+' rows have an author-year candidate'),
      text('p',usable+' of '+refCount+' references have a structured name and year. Check spelling, group authors, online versus print dates, and supplemental references. No match does not establish that a study is missing or fabricated.'),
      text('h3','Counts by '+table.headers[category]))
   const list=text('ul','')
   for(const [name,n] of totals)list.append(text('li',(name||'(blank)')+' · '+n))
   root.append(list,text('p','Compare these counts with the reported totals. Each row counts once.'))
   const d=text('details','');d.append(text('summary','Inspect all '+results.length+' rows'))
   for(const r of results)d.append(text('p','Row '+r.row+' · '+r.author+' '+r.year+' · '+r.decision+
      (r.markers.length?' · linked IDs '+r.markers.join(', '):'')+(r.candidates.length?' · possible references '+r.candidates.join(', '):'')))
   root.append(d)
  }catch(e){root.textContent=e.message}
 }
}
