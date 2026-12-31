export function matchSource(input,record){
 if(/^\d+$/.test(input))return input===String(record.id||'')
 return input.toLowerCase()===String(record.doi||'').toLowerCase()
}
export function epKey(source){
 if(/^[1-9]\d{0,8}$/.test(source.id))return 'MED/'+source.id
 return /^(?:PMC|PPR|AGR|PAT|CBA|CTX|NBK)\/[a-z\d_.-]+$/i.test(source.key)?source.key:null
}
export function validatePage(list,total,page,size){
 if(!Number.isSafeInteger(total)||total<0||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(size)||size<1)throw Error('Invalid page information.')
 const offset=(page-1)*size
 if((page>1&&offset>=total)||list.length!==Math.min(size,total-offset))throw Error('The index returned an incomplete page. Reload the source.')
 if(list.some(x=>!x.key)||new Set(list.map(x=>x.key)).size!==list.length)throw Error('The index returned missing or repeated records.')
 return {page,size,pages:Math.max(1,Math.ceil(total/size)),total,start:total?offset+1:0,end:offset+list.length}
}
export function checkTransition(cache,next){
 for(const previous of cache.values()){
   if(next.total!==previous.total||next.index!==previous.index||next.pageInfo.size!==previous.pageInfo.size)throw Error('Citation count or index changed. Reopen the source to refresh it.')
   const keys=new Set(previous.list.map(x=>x.key))
   if(next.list.some(x=>keys.has(x.key)))throw Error('A record appears on both pages. Reopen the source to refresh it.')
 }
}
