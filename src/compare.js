const norm=v=>typeof v==='string'?v.trim().toLowerCase():''
export function doi(v){
 const id=norm(v).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/,'')
 return /^10\.\d{4,9}\/[^\s"<>\x00-\x1f]{1,450}$/.test(id)?id:''
}
function record(m){
 const id=doi(m?.DOI),refs=m?.reference
 if(!id)throw Error('Missing DOI')
 if(!Array.isArray(refs)||!refs.length)throw Error('No reference list returned for '+id+'. Coverage varies by publisher.')
 const indexed=new Map(),unmatched=[]
 refs.forEach((row,i)=>{
   const key=doi(row?.DOI)
   if(!key){
     unmatched.push({position:i+1,hint:[row?.author,row?.year,row?.['journal-title']||row?.['volume-title']].filter(x=>typeof x==='string').join(' · ').slice(0,180)})
     return
   }
   if(!indexed.has(key))indexed.set(key,[])
   indexed.get(key).push(i+1)
 })
 if(!indexed.size)throw Error('No reference DOIs available for '+id)
 return {id,title:String(m.title?.[0]||id),type:m.type,entries:refs.length,declared:m['reference-count']??null,unique:indexed.size,unmatched,positions:Object.fromEntries(indexed)}
}
function related(m,key,id){
 const list=m.relation?.[key]
 return Array.isArray(list)&&list.some(x=>norm(x?.['id-type'])==='doi'&&doi(x.id)===id)
}
export function compare(a,b,checked){
 const first=record(a),second=record(b)
 if(first.id===second.id)throw Error('Choose two different DOIs.')
 const forward=related(a,'is-preprint-of',second.id)||related(b,'has-preprint',first.id)
 const backward=related(b,'is-preprint-of',first.id)||related(a,'has-preprint',second.id)
 const A=Object.keys(first.positions),B=Object.keys(second.positions)
 return {source:'Crossref',checked,first,second,relationship:forward&&backward?'Conflicting version links':forward?'A is a preprint of B':backward?'B is a preprint of A':'No preprint link found between these records',
 shared:A.filter(x=>second.positions[x]),onlyA:A.filter(x=>!second.positions[x]),onlyB:B.filter(x=>!first.positions[x]),
 limit:'Only DOI-tagged deposit entries compared. Check unmatched entries and both texts before inferring a change to any claim. Positions are deposit order.'}
}
