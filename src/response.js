// Arithmetic extremes across people outside a prespecified evaluable set.
// No extrapolation of the stratified test from the arm totals.
export function response(a,b){
 for(const arm of [a,b]){
  if(!arm||![arm.hit,arm.evaluable,arm.assigned].every(Number.isSafeInteger)||arm.hit<0||arm.evaluable<1||arm.assigned<arm.evaluable||arm.hit>arm.evaluable||arm.assigned>1e7)throw Error('Check responses, evaluable participants and randomized totals, in that order.')
 }
 const gap=(la,lb)=>(a.hit+la)/a.assigned-(b.hit+lb)/b.assigned
 const outsideA=a.assigned-a.evaluable,outsideB=b.assigned-b.evaluable
 return {a,b,outsideA,outsideB,observed:a.hit/a.evaluable-b.hit/b.evaluable,low:gap(0,outsideB),high:gap(outsideA,0),none:gap(0,0)}
}
