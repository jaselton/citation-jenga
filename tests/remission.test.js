import test from 'node:test'
import assert from 'node:assert/strict'
import {reports as rows,pool,rounded} from '../src/remission.js'
test('Main estimates and all study weights match both figures',()=>{
 const weights=['2.4 5.0 3.2 2.4 4.2 4.2 2.7 8.1 2.7 18.9 2.4 2.7 2.4 21.9 2.4 14.6','3.0 3.6 3.3 3.0 5.3 3.5 3.3 3.7 3.3 7.5 3.0 3.3 3.0 30.9 3.0 17.4']
 for(const j of [2,3]){
  const r=pool(rows,j)
  assert.equal(r.n,74)
  assert.equal(r.events,j===2?43:63)
  assert.equal(rounded(r),j===2?'57 45 69':'77 66 86')
  assert.equal(r.weights.map(x=>(x*100).toFixed(1)).join(' '),weights[j-2])
  assert.equal(rounded(pool(rows.filter(r=>r[1]>1),j)),j===2?'55 41 67':'78 66 87')
 }
})
test('Supplement S4 and S5 match in 95 of 96 positions',()=>{
 const differences=[]
 for(const row of rows)for(const j of [2,3]){
  const actual=rounded(pool(rows.filter(r=>r!==row),j)).split(' ')
  row[j+4].split(' ').forEach((s,i)=>{if(s!==actual[i])differences.push([row[0],j,i,s,actual[i]])})
 }
 assert.deepEqual(differences,[['Pedapati',3,0,'78','79']])
})
test('Invalid input and extreme counts',()=>{
 for(const a of [[],[rows[0]],[rows[0],['bad',1,2]]])assert.throws(()=>pool(a,2))
 for(const r of [[rows[0],rows[8]],[rows[0],rows[10]]]){
  const {lower,estimate,upper}=pool(r,2)
  assert.ok(0<lower&&lower<estimate&&estimate<upper&&upper<1)
 }
})
