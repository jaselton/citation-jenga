import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {family,adjust} from '../src/family.js'
const evidence=JSON.parse(readFileSync('cases/family.json'))
test('Table 4 separates excluded entries from tests and preserves rounding',()=>{
 const all=family(evidence.entries),a=family(evidence.entries.filter(x=>x.group==='CSF')),b=family(evidence.entries.filter(x=>x.group==='Plasma'))
 assert.deepEqual([all.results.length,a.results.length,b.results.length,all.missing.length],[53,22,31,23])
 assert.equal(all.results[0].printed,'0.006')
 assert.equal(all.results[0].low.holm,.2915)
 assert.ok(Math.abs(all.results[0].high.holm-.3445)<1e-10)
 assert.ok(a.results[0].low.raw<.05&&a.results[0].high.raw>.05)
 assert.ok(all.results.every(x=>x.low.holm>.05&&x.low.bh>.05))
 assert.ok(all.results.every(x=>x.low.holm<=x.high.holm&&x.low.bh<=x.high.bh))
})
test('Bounds, ties, reversed rank, rejected inputs and missing values',()=>{
 const r=family(['>0.9','NA','0.2','<0.01','ND',''].map(printed=>({printed})))
 assert.deepEqual(r.results.map(x=>x.bounds[0]),[0,.15000000000000002,.9])
 assert.equal(r.missing.length,3)
 const a=adjust([.02,.1,.02,.01])
 assert.deepEqual(a.map(x=>x.holm),[.06,.1,.06,.04])
 assert.equal(a[0].bh,a[2].bh)
 for(const printed of ['0','-0.5','2.1','<0','>1','0.03**','NA'])assert.throws(()=>family([{printed}]))
})
