const norm=v=>String(v??'').trim().toLowerCase()
const valid=v=>/^10\.\d{4,9}\/[^\s"<>\x00-\x1f]{1,450}$/i.test(v)
export function digestUpdates(doi,m,checked){
 const root=norm(doi)
 if(!valid(root)||norm(m?.DOI)!==root)throw Error('DOI mismatch')
 const groups=new Map()
 for(const dir of ['updated-by','update-to']){
   const rows=m[dir]??[]
   if(!Array.isArray(rows))throw Error('Invalid update list')
   for(const row of rows){
     const target=norm(row?.DOI),type=norm(row?.type)
     if(!valid(target)||!type||type.length>90)throw Error('Incomplete update')
     const key=JSON.stringify([dir,type,target])
     if(!groups.has(key))groups.set(key,{direction:dir,type,doi:target,records:[]})
     const group=groups.get(key)
     if(target===root)group.self=true
     const source=norm(row.source)||'unspecified'
     const date=row.updated?.['date-time']?.slice(0,10)||'undated'
     if(!group.records.some(r=>r.source===source&&r.date===date))group.records.push({source,date})
   }
 }
 return {doi:root,index:'Crossref',checked,updates:[...groups.values()]}
}
export async function fetchWork(doi,signal){
 if(!valid(doi))throw Error('No DOI')
 const response=await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi),{credentials:'omit',referrerPolicy:'no-referrer',signal})
 if(!response.ok)throw Error('Unavailable')
 const body=await response.json()
 if(body.status!=='ok'||body['message-type']!=='work')throw Error('Wrong response type')
 if(norm(body.message?.DOI)!==norm(doi))throw Error('DOI mismatch')
 return body.message
}
export async function fetchUpdates(doi,signal){
 return digestUpdates(doi,await fetchWork(doi,signal),new Date().toISOString().slice(0,10))
}
export function renderUpdates(root,record){
 root.replaceChildren()
 if(!record)return
 const p=document.createElement('p')
 p.textContent='Crossref · '+record.checked+(record.updates.length?'':' · No update links returned. Coverage varies.')
 root.append(p)
 for(const u of record.updates){
   const div=document.createElement('p'),a=document.createElement('a')
   a.href='https://doi.org/'+u.doi.split('/').map(encodeURIComponent).join('/')
   a.rel='noreferrer';a.target='_blank';a.textContent=u.doi+' ↗'
   div.style.overflowWrap='anywhere'
   div.append(u.type+' · '+(u.direction==='updated-by'?'Updated by ':'This record updates '),a)
   if(u.self)div.append(document.createElement('br'),'This link points back to the same DOI. Check the journal for a separate notice and date.')
   for(const r of u.records)div.append(document.createElement('br'),r.source+' · '+r.date)
   root.append(div)
 }
}
