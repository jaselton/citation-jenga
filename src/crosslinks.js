import archive from '../cases/crosslinks.json'
export function crosslinks({$,add,jump,label,papers,claims,pub,claimURL}){
 const {links,preprints}=archive
 const number=id=>claims.indexOf(id)+1
 const names=id=>number(id)?number(id)+' · '+label(id):label(id)
 const describe=id=>[id,names(id),papers.get(id).title].join(' ')
 const isRange=row=>row.markers?.every(x=>x.endsWith('inferred range'))
 const doiLink=id=>'https://doi.org/'+id.split('/').map(encodeURIComponent).join('/')
 for(const id of claims){
  const opt=add($('crossSource'),'option',names(id))
  opt.value=id
 }
 let page=0,rows=[]
 function render(){
  const list=$('crossList')
  list.replaceChildren()
  const types=$('crossMode').value==='pre'
  const start=page*10
  $('crossCount').textContent=rows.length+(types?' preprints':' citation links')+(rows.length?' · Showing '+(start+1)+'–'+Math.min(start+10,rows.length):'')
  $('crossBack').disabled=page===0
  $('crossNext').disabled=start+10>=rows.length
  $('crossSave').disabled=!rows.length
  for(const row of rows.slice(start,start+10)){
   const {target,source,review,manual,markers}=row
   const box=add(list,'details','')
   const summary=add(box,'summary',(target?names(target):row.id)+' cites '+names(source))
   const status=types?(row.journal?(row.same?'Journal version also cites this paper':'Check version difference'):'No paired journal record here'):review?'Reviewed · different use':markers?(isRange(row)?'Range only · check manually':'Marker located · needs review'):'Needs passage'
   add(summary,'span',status)
   add(box,'h3',target?papers.get(target).title:row.title)
   if(!types){
    jump(box,'PubMed '+target,pub(target))
    if(row.pmc){box.append(' · ');jump(box,'Read article','https://pmc.ncbi.nlm.nih.gov/articles/'+row.pmc+'/')}
    if(manual){box.append(' · ');jump(box,'Printed ref '+manual,doiLink(row.doi))}
    if(markers){
     for(const note of new Set(markers))add(box,'p','Ref '+note)
    }
   }else{
    jump(box,'Preprint',doiLink(row.doi))
    if(row.journal){
     box.append(' · ');jump(box,'Journal version',pub(row.journal))
     box.append(' · ');jump(box,'Compare deposits',row.id==='PPR256486'?'./versions.html':'./versions.html?'+new URLSearchParams({a:row.doi,b:row.version}))
    }
   }
   const card=add(box,'article','')
   add(card,'small','What the cited paper says about Jiang')
   add(card,'h3',papers.get(source).title)
   add(card,'p',papers.get(source).reason)
   jump(card,'View claim '+number(source),claimURL(number(source)))
   if(review){
    add(box,'h3','How the citing authors used it')
    add(box,'p',review)
    jump(box,'View citing paper’s own claim',claimURL(number(target)))
   }
  }
 }
 function filter(){
  const mode=$('crossMode').value,source=$('crossSource').value,q=$('crossQuery').value.toLowerCase().trim()
  rows=(mode==='pre'?preprints:links).filter(r=>{
    if(source&&r.source!==source)return false
    if(mode==='between'&&!r.review||mode==='open'&&(r.markers||r.manual)||mode==='range'&&!isRange(r)||mode==='located'&&(!r.markers||isRange(r)||r.review))return false
    return !q||[describe(r.source),r.target?describe(r.target):r.title,r.id,r.doi,r.version,r.journal,r.review].join(' ').toLowerCase().includes(q)
  })
  page=0;render()
 }
 $('crossMode').onchange=$('crossSource').onchange=$('crossQuery').oninput=filter
 for(const [id,n] of [['crossBack',-1],['crossNext',1]])$(id).onclick=()=>{page+=n;render();$('crossCount').scrollIntoView()}
 $('crossSave').onclick=()=>{
  const payload={checked:archive.checked,source:'Europe PMC',scope:$('crossMode').value,limit:'Marker location alone does not establish reliance. Separate from 4,740 later records.',papers:[...new Set(rows.flatMap(r=>[r.source,r.target].filter(Boolean)))].map(id=>papers.get(id)),rows}
  const el=document.createElement('a')
  el.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
  el.download='jiang-crosslinks.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),5000)
 }
 filter()
}
