const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function number(s){
 const m=/^\s*[\[(]?(\d{1,6})[.)\]]?\s*$/.exec(s||'')
 return m?+m[1]:null
}
export function checkOffsets(table,refs,column){
 const byID=new Map(),byNumber=new Map()
 for(const r of refs){
  const n=number(r.printed)
  if(r.id)byID.set(r.id,byID.has(r.id)?null:r)
  if(n!==null)byNumber.set(n,byNumber.has(n)?null:r)
 }
 const rows=[]
 for(const [k,line] of table.rows.entries()){
   const row=k+1,label=line.values[column],key=norm(label)
   const ref=line.ids.length===1?byID.get(line.ids[0]):null
   const printed=number(ref?.printed)
   if(!ref||printed===null||byNumber.get(printed)!==ref||line.labels?.length!==1||number(line.labels[0])!==printed||key.length<5){
    rows.push({row,label,skip:true,reason:!line.ids.length?'No structured marker':key.length<5?'Short label':'Check reference labels or grouped markers'})
    continue
   }
   const hits=[]
   for(let i=printed-3;i<=printed+3;i++){
    const r=byNumber.get(i)
    if(r&&norm(r.title).includes(key))hits.push({n:i,doi:r.doi||'',title:r.title})
   }
   rows.push({row,label,printed,doi:ref.doi||'',title:ref.title||'',hits,offset:hits.length===1?hits[0].n-printed:null})
 }
 const runs=[]
 let run
 for(const r of rows){
  if(!r.offset){run=null;continue}
  if(run&&run.last+1===r.row&&run.offset===r.offset&&run.end+1===r.printed){
   run.last=r.row;run.end=r.printed
  }else{
   run={first:r.row,last:r.row,start:r.printed,end:r.printed,offset:r.offset}
   runs.push(run)
  }
 }
 const eligible=rows.filter(r=>!r.skip)
 return {rows,runs:runs.filter(r=>r.last-r.first>=2),tested:eligible.length,
   aligned:eligible.filter(r=>r.offset===0).length,
   earlier:eligible.filter(r=>r.offset===-1).length,
   other:eligible.filter(r=>r.offset!==null&&r.offset!==0&&r.offset!==-1).length,
   ambiguous:eligible.filter(r=>r.offset===null).length}
}
