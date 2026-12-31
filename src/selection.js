// Two-group sensitivity only. Keep the same label order in both samples.
export function selection({headers,rows},group,outcome){
 if(group===outcome||![group,outcome].every(i=>Number.isInteger(i)&&i>=0&&i<headers.length))throw Error('Select two different columns.')
 const labels=new Set(),eligible=[],full=[],missing=headers.map(()=>0)
 for(const row of rows){
   let blanks=0
   row.forEach((v,i)=>{if(!v.trim()){missing[i]++;blanks++}})
   const key=row[group],s=row[outcome].trim()
   if(!key.trim()||!s)continue
   if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)||!Number.isFinite(+s))throw Error('Use a numeric outcome. Only empty cells count as missing.')
   labels.add(key)
   if(labels.size>2)throw Error('Choose a group with exactly two distinct labels. Spaces and case matter.')
   eligible.push([key,+s])
   if(!blanks)full.push([key,+s])
 }
 if(labels.size!==2)throw Error('Two groups with observed outcomes are required.')
 function summarize(pairs){
   const groups=Array.from(labels,label=>{
     const values=pairs.filter(([k])=>k===label).map(x=>x[1]),n=values.length
     const mean=values.reduce((a,v)=>a+v,0)/n
     const ss=values.reduce((a,v)=>a+(v-mean)**2,0)
     if(n&&(!Number.isFinite(mean)||!Number.isFinite(ss)))throw Error('Rescale extreme values before comparing.')
     return {label,n,mean:n?mean:null,ss}
   })
   const [a,b]=groups,n=a.n+b.n
   const result={n,groups,t:null,F:null}
   if(Math.min(a.n,b.n)<2)return result
   const se=Math.sqrt(((a.ss+b.ss)/(n-2))*(1/a.n+1/b.n))
   const t=(a.mean-b.mean)/se
   if(!Number.isFinite(t*t)||!Number.isFinite(se)||!se)return result
   return {...result,t,F:t*t}
 }
 return {eligible:summarize(eligible),full:summarize(full),missing}
}
