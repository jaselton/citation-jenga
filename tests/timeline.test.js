import test from 'node:test'
import assert from 'node:assert/strict'
import {period,countClaim} from '../src/timeline.js'
import matrix from '../cases/notice-counts.json' with {type:'json'}
import rows from '../cases/timeline.json' with {type:'json'}
test('Raw annual records reconstruct the file and distinguish publication and notice years',()=>{
 assert.equal(matrix.years.reduce((s,r)=>s+r[2],0),matrix.types.Retraction)
 assert.equal(Object.values(matrix.types).reduce((s,v)=>s+v,0),matrix.records)
 assert.deepEqual(countClaim(matrix.years,2021,2022,60000,75),{required:45000,cohort:7479,all:5594,both:1955})
 assert.equal(countClaim(matrix.years,2021,2021,3,50).required,2)
 for(const [n,p] of [[0,10],[3.5,10],[20,120],[5,NaN]])assert.throws(()=>countClaim(matrix.years,2020,2021,n,p))
 assert.throws(()=>countClaim(matrix.years,2021,2020,20,10))
})
test('Earlier correction dates are excluded from later citations',()=>{
 const groups=Object.groupBy(rows,period)
 assert.deepEqual(Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])),{received:33,accepted:4,unknown:21,correction:12})
 assert.equal(new Set(rows.map(r=>r.id+'/'+r.citing)).size,70)
 assert.ok(groups.correction.every(r=>r.listed==='32787877'&&r.actual==='42571009'&&r.published<r.med))
 const valid=rows.filter(r=>r.listed===r.actual)
 assert.equal(new Set(valid.map(r=>r.citing)).size,50)
 assert.equal(new Set(valid.map(r=>r.id)).size,56)
 assert.equal(period({...valid[0],med:valid[0].published}),'uncertain')
})
