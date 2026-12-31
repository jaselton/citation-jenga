// Candidate screen only. A shared zero pattern and a small population SD
// of log ratios do not establish a common source or a direction of copying.
export function compareProfiles({headers,rows},{group=-1,omit=[],limit=.08}={}){
 if(!Number.isFinite(limit)||limit<=0||limit>1)throw Error('Set a spread limit above 0 and no greater than 1.')
 const fields=headers.map((_,i)=>i).filter(i=>i!==group&&!omit.includes(i))
 if(fields.length<10)throw Error('Keep at least 10 measurement columns. Exclude IDs and labels.')
 const buckets=new Map(),skip={missing:0,invalid:0,sparse:0,group:0}
 let eligible=0
 for(const [index,row]of rows.entries()){
  const tag=group<0?'':row[group].trim()
  if(group>=0&&!tag){skip.group++;continue}
  const values=fields.map(i=>row[i].trim())
  if(values.some(v=>!v)){skip.missing++;continue}
  if(values.some(v=>!/^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v)||!Number.isFinite(+v)||(+v===0&&/[1-9]/.test(v.split(/e/i)[0])))){skip.invalid++;continue}
  const numbers=values.map(Number),positive=numbers.filter(v=>v>0)
  if(positive.length<10){skip.sparse++;continue}
  const key=JSON.stringify([tag,numbers.map(x=>+!!x).join('')])
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push({row:index+2,values:positive,logs:positive.map(Math.log)})
  eligible++
 }
 const possible=Array.from(buckets.values()).reduce((n,a)=>n+a.length*(a.length-1)/2,0)
 if(possible>200000||possible*fields.length>8000000)throw Error('Too many pairs with identical zero positions. Split the file by study or choose a group column.')
 const pairs=[],touched=new Set(),later=new Set()
 let equal=0,scaled=0
 for(const bucket of buckets.values())for(let i=1;i<bucket.length;i++){
  const b=bucket[i]
  for(let j=0;j<i;j++){
   const a=bucket[j]
   let mean=0,s=0
   for(let k=0;k<a.logs.length;k++){
    const value=b.logs[k]-a.logs[k],delta=value-mean
    mean+=delta/(k+1)
    s+=delta*(value-mean)
   }
   const spread=Math.sqrt(Math.max(0,s/a.logs.length))
   if(spread>limit)continue
   const same=b.values.every((v,k)=>v===a.values[k])
   if(same)equal++
   else if(spread<1e-12)scaled++
   pairs.push({a:a.row,b:b.row,positive:a.logs.length,spread,kind:same?'Same numbers':spread<1e-12?'Proportional':'Similar'})
   touched.add(a.row);touched.add(b.row);later.add(b.row)
  }
 }
 pairs.sort((x,y)=>x.spread-y.spread||x.b-y.b||x.a-y.a)
 return {records:rows.length,fields:fields.length,columns:fields.map(i=>i+1),groupColumn:group<0?null:group+1,limit,skip,eligible,possible,equal,scaled,recordsInPairs:touched.size,laterRecords:later.size,pairs}
}
