import test from 'node:test'
import assert from 'node:assert/strict'
import {restore,serialize,states} from '../src/notebook.js'
const root={id:'100',doi:'10.1000/R'}
const list=[{id:'111',doi:'10.1000/abc',passages:['private'],fixed:true},{id:'222'}]
const note={state:states[1],claim:'Expected result',locator:'Table 1',basis:'Only source',alternative:'Unclear',lost:true}
const save=()=>serialize(root,list,'study',new Map([[0,note]]))
test('Reorder by identifiers, ignore extra keys and keep citations immutable',()=>{
 const text=save()
 assert.doesNotMatch(text,/private|lost|fixed/)
 const file=JSON.parse(text);file.entries[0].lost=true
 const result=restore(JSON.stringify(file),root,[...list].reverse(),'study')
 assert.equal(result.get(1).basis,note.basis)
 assert.equal(result.get(1).lost,undefined)
 assert.equal(list[0].lost,undefined)
})
test('Reject conflicts, duplicate targets, malformed identifiers and wrong scope',()=>{
 for(const rows of [[{id:'111',doi:'10.1000/other'}],[...list,...list],[]])assert.throws(()=>restore(save(),root,rows,'study'))
 assert.throws(()=>restore(save(),root,list,'images'))
 assert.throws(()=>restore(save(),{...root,id:'900'},list,'study'))
 const file=JSON.parse(save());file.entries.push(file.entries[0])
 assert.throws(()=>restore(JSON.stringify(file),root,list,'study'))
 file.entries.pop();file.entries[0].target.foo='no'
 assert.throws(()=>restore(JSON.stringify(file),root,list,'study'))
})
test('Allow open questions while requiring a complete rationale for a verdict',()=>{
 const write=state=>serialize(root,list,'study',new Map([[0,{...note,locator:'',state}]]))
 assert.throws(()=>write(states[1]))
 assert.ok(write(states[0]))
})
