import test from 'node:test'
import assert from 'node:assert/strict'
import {compareTable} from '../src/reconcile.js'
const smith={id:'r1',author:'Smith',year:'2019',label:'1'}
const li={id:'r2',author:'Li',year:'2023',label:'2'}
function run(rows,refs=[smith,li]){
 return compareTable({rows:rows.map(([name,date,category,...ids])=>({values:[name,date,category],ids}))},refs,{author:0,when:1,category:2})
}
test('separate grouped and conflicting links from confirmed metadata',()=>{
 const t=run([['Smith et al.','2019','A','r1'],['Smith','2019','B','r2'],['Li','2023','A','r2','r1'],['Ed','2011','','r3']])
 assert.deepEqual(t.totals,[['A',2],['B',1],['',1]])
 assert.deepEqual(t.results.map(x=>x.decision),['Marker and author-year agree','Check marker conflict','Multiple markers','Unresolved marker'])
})
test('unstructured references, ambiguous names and dates never count as confirmed',()=>{
 assert.equal(run([['Smith','2019','A']],[smith,{...smith,id:'r2'}]).results[0].decision,'Multiple candidates')
 assert.equal(run([['Li','2023','A']],[{id:'r',author:'',year:'2023'}]).results[0].decision,'Insufficient metadata')
 assert.equal(run([['Smith','2019-20','A']]).results[0].decision,'Insufficient metadata')
 assert.equal(run([['Smith','2018','A']]).results[0].decision,'No author-year match')
})
