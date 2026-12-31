export function period(r){
 if(r.listed!==r.actual)return 'correction'
 if(!r.med||!r.notice||!r.published||r.published<=r.med||r.published<=r.notice)return 'uncertain'
 if(r.received&&r.received>r.med&&r.received>r.notice)return 'received'
 if(r.accepted&&r.accepted<r.med&&r.accepted<r.notice)return 'accepted'
 return 'unknown'
}
export function countClaim(matrix,year,when,n,percent){
 if(!Number.isSafeInteger(n)||n<1||n>1e10||!Number.isFinite(percent)||percent<=0||percent>100)throw Error('Use a positive whole number of papers up to ten billion and a percentage above 0 through 100.')
 if(!Number.isInteger(year)||!Number.isInteger(when)||year>when||!matrix.some(([a])=>a===year)||!matrix.some(([,b])=>b===when))throw Error('Choose years covered by the file, with the publication year first.')
 const count=f=>matrix.filter(f).reduce((s,[,,v])=>s+v,0)
 const required=Math.ceil(Number((n*percent/100).toFixed(6)))
 return {required,cohort:count(([a])=>a===year),all:count(([,b])=>b===when),both:count(([a,b])=>a===year&&b===when)}
}
