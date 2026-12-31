import {test} from 'node:test'
import assert from 'node:assert/strict'
import {matchSource,epKey,validatePage,checkTransition} from '../src/page-index.js'
import {citations,resolve} from '../src/live.js'
test('Reject mismatched titles as identity and allow DOI case changes',()=>{
 assert.equal(matchSource('10.1000/P',{doi:'10.1000/p'}),true)
 assert.equal(matchSource('300',{title:'300',id:'301'}),false)
 assert.equal(epKey({key:'MED/../x'}),null)
 assert.equal(epKey({key:'PPR/PPR123'}),'PPR/PPR123')
})
test('Reject gaps, repetitions, out of range and drifting totals',()=>{
 const rows=[{key:'MED/1'},{key:'MED/2'}]
 assert.equal(validatePage(rows,242,2,240).start,241)
 assert.throws(()=>validatePage(rows,243,2,240))
 assert.throws(()=>validatePage([rows[0],rows[0]],2,1,240))
 assert.throws(()=>validatePage([],240,2,240))
 const first={list:rows,total:3,index:'Europe PMC',pageInfo:{size:2}}
 const cache=new Map([[1,first]])
 assert.throws(()=>checkTransition(cache,first))
 assert.throws(()=>checkTransition(cache,{...first,list:[],total:4}))
})
test('Verify page number and index source on every fetch',async t=>{
 const body={request:{source:'MED',id:'123',offSet:1,pageSize:240},hitCount:241,citationList:{citation:[{source:'MED',id:'456'}]}}
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>body}))
 const result=await citations({id:'123'},2,'Europe PMC')
 assert.equal(result.list[0].id,'456')
 await assert.rejects(citations({id:'456'},2,'Europe PMC'))
 await assert.rejects(citations({id:'123'},3,'Europe PMC'))
})
test('Do not accept a different work returned by a fallback service',async t=>{
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({doi:'10.1000/B',id:'W1',message:{DOI:'10.1000/B'}})}))
 await assert.rejects(resolve('10.1000/a'))
})
