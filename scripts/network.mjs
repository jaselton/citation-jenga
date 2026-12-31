import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const requireThat=(ok,msg)=>{if(!ok)throw Error(msg)}
export function network(refresh=true){
 const html=read('jiang.html')
 // Only parse frozen JSON literals. Never execute archival scripts.
 const section=(start,end)=>{
   const i=html.lastIndexOf(start),j=html.indexOf(end,i+start.length)
   requireThat(i>=0&&j>i,'Archived data unavailable')
   return JSON.parse(html.slice(i+start.length,j))
 }
 const papers=section('"B": ', ', "L": ')
 const links=section('"L": ', '};const R=')
 const claims=section('const M=',',T=')
 const paths=section(',T=',';const el=')
 const direct=JSON.parse(read('src/data.json')).jiang
 const added=JSON.parse(read('src/richardson.json'))
 const ordered=direct.filter(r=>r.lost)
 requireThat(claims.every((id,i)=>ordered[i].id===id)&&ordered[17].id==='29268619','Claim order mismatch')
 const edges=new Map()
 function record(pmid,index,row){
   const key=index+'/'+pmid
   requireThat(!edges.has(key)&&links[ordered[index-1].id].includes(pmid),'Unknown or repeated path '+key)
   edges.set(key,row)
 }
 for(const [pmid,[items,detail]] of Object.entries(paths)){
   for(const [i,status,ref,url,tag] of items){
     record(pmid,i,{status,ref,url,tag,note:detail?.[0]===i?detail[2]:'',checked:status==='Context screened'})
   }
 }
 for(const r of added)record(r.pmid,18,{status:r.status,ref:r.reference,url:r.link,note:r.assessment,checked:!!r.passages})
 for(const entry of JSON.parse(read('cases/rechecks.json'))){
   const row=edges.get(entry.claim+'/'+entry.later)
   requireThat(row?.url.endsWith('#'+entry.anchor)&&row.checked&&ordered[entry.claim-1].id===entry.direct&&!row.recheck,'Check re-review linkage')
   row.recheck=entry
 }
 if(refresh){
   const readings=JSON.parse(read('cases/attal-readings.json'))
   let matched=0,fixed=0,reviewed=0,conflicts=0
   for(const [pid,{references,...file}] of Object.entries(JSON.parse(read('cases/jiang-later.json')))){
     for(const [source,record] of Object.entries(references)){
       const i=ordered.findIndex(r=>r.id===source)+1,row=edges.get(i+'/'+pid)
       requireThat(i&&row&&!row.audit&&/^PMC\d+(\.\d+)?$/.test(file.version)&&/^[a-f0-9]{64}$/.test(file.sha256),'Bad marker evidence '+pid)
       matched++
       row.audit={...file,...record}
       if(record.superseded){
         requireThat(row.url.endsWith('#'+record.superseded)&&source==='31735560'&&readings[pid]&&record.labels[0],'Wrong report '+pid)
         row.previous={ref:row.ref,url:row.url,pmid:'35151415'}
         row.ref=String(record.labels[0])
         row.url=row.url.split('#')[0]+'#'+record.anchors[0]
         fixed++
       }
       if(source==='31735560'&&readings[pid]){
         row.audit.reading=readings[pid]
         reviewed++
         if(record.otherDOI)conflicts++
         if(pid==='35960904'){
           requireThat(!row.checked&&row.ref==='43'&&file.pdfHash,'Check image evidence')
           row.checked=true
           row.status='Table 1 · PDF page 4'
           row.tag='Image checked'
         }
       }
     }
   }
   requireThat([matched,fixed,reviewed,conflicts].join()==='856,28,38,7','Check refreshed links')
 }
 const nodes=Object.fromEntries(Object.entries(papers).map(([p,meta])=>[p,{meta,via:[],paths:[]}]))
 let total=0
 for(const [id,children] of Object.entries(links)){
   const i=ordered.findIndex(r=>r.id===id)+1
   requireThat(direct.some(x=>x.id===id)&&new Set(children).size===children.length,'Unknown source or duplicate link')
   for(const p of children){
     total++;nodes[p].via.push(id)
     if(i){
       const edge=edges.get(i+'/'+p)
       requireThat(edge,'Missing assessment '+i+'/'+p)
       nodes[p].paths.push({i,...edge})
     }
   }
 }
 const records=Object.values(nodes)
 const counts=[direct.length,ordered.length,records.length,total,edges.size,records.filter(r=>r.paths.length).length,
    [...edges.values()].filter(x=>x.checked).length,records.filter(r=>r.paths.some(x=>!x.checked)).length]
 requireThat(counts.join()===('175,18,4740,7475,1270,1080,'+(refresh?'934,291':'933,292')),'Reconcile changed denominators '+counts)
 return {nodes,direct:direct.map(({id,title,name,year,reason,lost})=>({id,title,name,year,reason:lost?reason:undefined})),claims:ordered.map(r=>r.id)}
}
