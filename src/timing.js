export const pullStart=(i,n)=>1.48+.64*i+(i===n-1?.65:0)
export const clears=(i,n)=>pullStart(i,n)+(i===n-1?1.65:.46)
export const drawn=(t,n)=>Array.from({length:n},(_,i)=>clears(i,n)).filter(v=>t>=v).length
export function played(seed,claims){
 let state=seed
 function random(){state=(1664525*state+1013904223)>>>0;return state/4294967296}
 const critical=6+2*Math.floor(random()*3)
 const source=critical*3
 const rows=Array.from({length:20},(_,i)=>i+1).filter(r=>r!==critical)
 for(let i=rows.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 // Preserve two bearing lanes at every course until the last extraction.
 if(!claims)return {source,slots:[],remaining:Array.from({length:66},(_,i)=>i).filter(i=>i!==source)}
 const slots=rows.slice(0,claims-1).map(r=>r*3+Math.floor(random()*3))
 slots.push(source+1)
 const remaining=Array.from({length:66},(_,i)=>i).filter(i=>i!==source&&!slots.includes(i))
 return {source,slots,remaining}
}
