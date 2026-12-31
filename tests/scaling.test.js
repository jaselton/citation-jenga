import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scaleMatches,contrasts,parseGroups} from '../src/scaling.js'
test('Scaling keeps zeros, invalid cells and repeated starting values separate',()=>{
 const r=scaleMatches(['1','2','2',0,'',4,6,'2 mg'],[2,4,4,0,5,9,12,4])
 assert.deepEqual(r,{total:8,usable:5,missing:2,zero:1,exact:1,count:4,distinct:3,factor:2,positions:[1,2,3,7]})
 assert.equal(scaleMatches([0],[0]).count,0)
 assert.equal(scaleMatches([1,2,3],[-2,-4,-6]).factor,-2)
 assert.equal(scaleMatches([1,2,3],[1,2+1e-13,3+1e-8]).count,2)
 assert.throws(()=>scaleMatches([1],[]))
})
test('Group columns preserve missing positions, reject duplicate labels and reproduce SciPy',()=>{
 const {groups}=parseGroups('A\tB\tC\n1\t3\t5\n2\t4\t2\n3\t4\t4\n2\t5\t7\n\t6\t1')
 const r=contrasts(groups,0,1)
 assert.deepEqual(r.sizes,[4,5,5])
 for(const [value,want] of [[r.pooled,.009627924725],[r.welch,.0080019228586],[r.full,.12155612522]])assert.ok(Math.abs(value-want)<1e-7,value)
 const pair=contrasts(groups.slice(0,2),0,1)
 assert.ok(Math.abs(pair.full-pair.pooled)<1e-9)
 assert.throws(()=>contrasts(groups,0,0))
 for(const text of ['A\tA','\tB\tC','A\tB\n1\t3\n2\tx'])assert.throws(()=>parseGroups(text))
 assert.equal(contrasts([[1,1],[1,1],[2,2]],0,1).full,null)
})
test('Compare original sheets with figure deposits and distinguish statistical methods',()=>{
 const r=JSON.parse(readFileSync('cases/scaling.json'))
 assert.deepEqual([r.mainMatched,r.matched,r.total],[96,736,736])
 assert.deepEqual(r.scaled.map(v=>v.count),[4,2,1,1,1,27,29,2])
 assert.ok(r.scaled.every(v=>v.shifted===1&&v.identical===0))
 const gaps=r.panels.flatMap(p=>p.reported.map((v,i)=>[v,p.full[i]]))
 assert.equal(gaps.length,48)
 assert.equal(gaps.filter(([a,b])=>Math.abs(a-b)>.0005).length,7)
 assert.equal(gaps.filter(([a,b])=>(a<.05)!==(b<.05)).length,5)
 assert.ok(r.panels.every(p=>Math.abs(p.table-p.pooled)<1e-9))
})
