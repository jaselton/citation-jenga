import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {encode,decode,snapshot,restore,digest} from '../src/replay.js'
import {sheet} from '../src/screen.js'
import {inspectTable} from '../src/table.js'
const view={time:1.35,record:1,sheet:0,filter:'All'}
const payload=(a={})=>({v:1,created:'2026-12-31T00:00:00.000Z',mode:'report',view,...a})
const report=()=>({title:'Study',workbook:true,curated:false,findings:[],refs:[],paper:{},lost:[],list:[],checked:0,sheets:[]})
test('v1 links are deterministic and reject malformed or modified bytes',async()=>{
 const p=payload({mode:'file',fingerprint:await digest(new TextEncoder().encode('file'))})
 const {tag}=await encode(p)
 assert.deepEqual(await decode(tag),p)
 assert.equal((await encode(p)).tag,tag)
 await assert.rejects(()=>decode(tag.slice(0,-4)))
 await assert.rejects(()=>decode('v2.'+tag.slice(3)))
 await assert.rejects(()=>encode({...p,view:{...view,record:-1}}))
})
test('anonymized group numbers reproduce every removal without including data cells',()=>{
 const rows=[['ID9','private'],['ID3','private'],['ID4',''],['ID5','secret']]
 const s=sheet({name:'A',headers:['id','value'],rows},()=>{})
 const data=snapshot({...report(),sheets:[s]})
 assert(!/ID[0-9]|secret|private/.test(JSON.stringify(data)))
 const [u]=restore(payload({data})).sheets
 assert.equal(u.width,2)
 for(let i=0;i<rows.length;i++){
 const count=s=>inspectTable({...s,rows:s.rows.filter((_,k)=>k!==i)},{omit:s.omit})[0].repeatSummary.extra
 assert.equal(count(u),count(s))
 }
})
test('trial replay re-fits from count inputs, including omission intervals',()=>{
 const s=sheet({name:'Trials',headers:['study','a','n','c','m'],rows:[['X','2','10','3','18'],['Y','3','12','2','10'],['Z','8','33','12','35']]},()=>{})
 const data=snapshot({...report(),sheets:[s]})
 assert(!JSON.stringify(data).includes('baseline'))
 assert.deepEqual(restore(payload({data})).sheets[0].model,s.model)
})
test('unsafe targets and invalid loss counts fail closed',()=>{
 const d=snapshot(report())
 for(const href of ['javascript:alert(1)','//evil.invalid','data:text/html,hello','https://user@evil.invalid']){
 assert.throws(()=>restore(payload({data:{...d,findings:[{state:'Review',group:'Data',title:'One',detail:'Two',href}]}})))
 }
 assert.throws(()=>restore(payload({data:{...d,claims:[['A','2020','r']]}})))
})
test('oversized reports require the matching companion file',async()=>{
 const data=snapshot({...report(),findings:[{group:'Statistics',state:'Review',title:'Evidence',detail:randomBytes(670000).toString('base64'),href:''}]})
 const {link,tag,hash}=await encode(payload({data}))
 assert(link.endsWith('#bundle.'+hash))
 await assert.rejects(()=>decode(tag))
 const loaded=await decode(tag,true)
 assert.equal(restore(loaded).findings[0].detail,data.findings[0].detail)
})
test('the pinned v1 offline reader remains available unchanged',async()=>{
 const {readFile}=await import('node:fs/promises')
 const bytes=await readFile(new URL('../replay-v1.html',import.meta.url))
 assert.equal(await digest(bytes),'91b0782b63c78dc7651153d124882f1a9e2e0666c406a42baab94ec9935e4f15')
})

test('the pinned v1.1 reader with meeting drafts remains available unchanged',async()=>{
 const {readFile}=await import('node:fs/promises')
 const bytes=await readFile(new URL('../replay-v1.1.html',import.meta.url))
 assert.equal(await digest(bytes),'ff005f1c91aade310b6e0b35e356aeb828a82a6ce09eaa2330de2093d724671c')
})
