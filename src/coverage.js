export function compareCoverage(a,b,na,nb){
 if(![a,b].every(x=>Number.isSafeInteger(x)&&x>0))throw Error('Use positive whole counts.')
 if(![na,nb].every(x=>Number.isSafeInteger(x)&&x>0)||na<a||nb<b)throw Error('Each screened total must be a whole number at least as large as its count.')
 const delta=BigInt(a)*BigInt(nb)-BigInt(b)*BigInt(na)
 return {a:a/na,b:b/nb,order:delta===0n?'Equal shares':delta>0n?'Higher share in A':'Higher share in B',threshold:a/b}
}
export function coverage(rows){
 const ids=new Set(),open=new Set(),notices=new Set()
 let paths=0,links=0
 for(const row of rows){
  ids.add(row.id);paths+=row.edges.length
  if(row.edges.some(e=>e.status!=='unavailable'))open.add(row.id)
  if(row.notice){notices.add(row.id);links+=row.edges.length}
 }
 return {ids:ids.size,open:open.size,notices:notices.size,links,paths}
}
