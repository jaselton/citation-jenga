import assert from 'node:assert/strict'
import {test} from 'node:test'
import {register,compareRegisters} from '../src/register.js'
test('Recognize a revised statement, new paper and missing row without relying on order',()=>{
 const a=register('doi,note,summary\n10.1000/a,,claim\n10.1000/b,note,x')
 const b=register('paper_link,note,summary\n10.1000/c,new,y\nhttps://doi.org/10.1000/A,correction,changed')
 const {changes}=compareRegisters(a,b)
 assert.deepEqual(changes.map(x=>x.flags),[['Note added','Summary revised'],['Absent from later file'],['New entry']])
})
test('Retain multiline notes and report journal ID suffix normalization',()=>{
 const a=register('doi,note\n10.1000/a (journal article id ij-32),"first\nsecond"')
 assert.deepEqual(a.annotations,[2])
 assert.equal(a.records.get('10.1000/a').note,'first\nsecond')
})
test('Reject conflicting IDs and duplicate aliases',()=>{
 for(const text of ['doi,note\n10.1000/a,first\nhttps://doi.org/10.1000/A,second','doi,paper_link,note\n10.1000/a,10.1000/b,n','doi,note\nhttps://example.org/10.1000/a,n'])assert.throws(()=>register(text))
})
import {mentions} from '../src/register.js'
test('Trend keeps overlapping terms separate, avoids bare 42 and preserves missing data',()=>{
 const x=register('doi,note,year,summary\n10.1000/a,,2026,MATLAB NumPy default_rng seed(42)\n10.1000/b,Blacklight regrets the error.,2026,python 5.42\n10.1000/c,context,2020,seed 42.2\n10.1000/d,,,')
 const t=mentions(x)
 assert.deepEqual(t.explicit,['10.1000/a'])
 assert.deepEqual(t.mixed,['10.1000/a'])
 assert.deepEqual(t.bins.map(r=>r.year),['Through 2022','2026','Unknown'])
 assert.equal(t.bins[2].missing,1)
 assert.equal(t.bins[1].rng,1)
 assert.equal(mentions(x,'regrets').excluded,1)
 assert.equal(mentions(x,'unnoted').excluded,2)
 assert.equal(mentions(register('doi,note\n10.1000/a,')),null)
})
