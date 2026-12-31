// Seeded Fisher–Yates. Slot index advances across towers, lanes, then courses.
export function layout(total,n,hot,seed){
 let state=seed>>>0
 function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const rows=Math.floor(total/(3*n)),low=Math.max(0,Math.floor((rows-2)/4))
 const row=low?2*(1+Math.floor(rnd()*low)):0
 // Horizontal courses keep the pull aligned with the pointer.
 const lane=seed===37||rows===0?0:Math.floor(rnd()*3)
 const source=(3*row+lane)*n
 const free=new Set(Array.from({length:total},(_,i)=>i));free.delete(source)
 const slots=[]
 function take(i){if(slots.length<hot&&free.delete(i))slots.push(i)}
 // The opening demonstration includes a neighboring loss. Redeals can leave it intact.
 if(seed===37||rnd()<.46)take(source+(lane===2||lane===1&&rnd()<.5?-n:n))
 if(seed===37&&total===176&&hot===17){
  // Low and high inward-facing gaps on the two outer towers.
  for(const i of [31,84,34,87,50,47])take(i)
 }
 const cluster=shuffle(Array.from({length:n-1},(_,i)=>i+1))
 for(const k of slots.length===7?[]:cluster){
  if(slots.length+2>hot||rnd()>.82)continue
  const layer=Math.floor(rnd()*Math.max(1,rows-2))
  const middle=(layer*3+1)*n+k
  take(middle);take(middle+(rnd()<.5?n:-n))
 }
 const shuffled=shuffle([...free])
 for(const i of shuffled)take(i)
 return {source,slots,remaining:shuffled.filter(i=>free.has(i))}
}
