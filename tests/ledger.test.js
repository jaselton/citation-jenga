import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import Papa from 'papaparse'
const read=name=>readFileSync(name,'utf8')
const rows=file=>Papa.parse(read(file),{header:true,skipEmptyLines:true}).data
test('3D map, path ledger and CSV follow-up agree',()=>{
 const s=read('jiang.html')
 const T=JSON.parse(s.slice(s.lastIndexOf(',T={')+3,s.lastIndexOf(';const el=s=>')))
 const pairs=Object.entries(T).flatMap(([id,[paths]])=>paths.map(([claim,status])=>[id,claim,status==='Context screened']))
 const ledger=rows('evidence.csv'),review=rows('follow-up.csv')
 assert.equal(pairs.length,1233)
 assert.equal(ledger.length,17)
 assert.equal(review.length,388)
 for(const row of ledger){
   const linked=pairs.filter(p=>p[1]===Number(row.Claim))
   assert.equal(linked.length,Number(row['Later citation paths']))
   assert.equal(linked.filter(p=>p[2]).length,Number(row['Contexts screened']))
   assert.equal(linked.filter(p=>!p[2]).length,Number(row['Passage unavailable']))
 }
 for(const row of review){
   const v=pairs.filter(([id,n])=>id===row['Later PMID']&&n===Number(row.Claim))
   assert.equal(v.length,1)
   assert.equal(v[0][2],row['Path assessment']!=='Unresolved')
 }
 const checked=pairs.filter(p=>p[2])
 assert.ok(s.includes(checked.length+' of 1,233 citation paths screened'))
 assert.ok(s.includes(new Set(checked.map(p=>p[0])).size+' with context'))
})
