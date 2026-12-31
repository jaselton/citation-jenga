import {readFileSync}from 'node:fs'
import {createHash}from 'node:crypto'
import {study}from '../src/trials.js'
const studies=['NCT02874742','NCT03710603'].map((id,i)=>{
 const raw=readFileSync(process.argv[2]+'/'+id+'.json')
 const r=study(id,JSON.parse(raw),process.argv[3])
 r.sha256=createHash('sha256').update(raw).digest('hex')
 r.flow.recruitment=i?'':'223 across the three groups. A second randomization for one person accounts for the registry enrollment of 224.'
 r.flow.assignment=i?'':'The participant was counted in D-RVd for intention-to-treat analyses and RVd for safety. The safety analysis therefore has 99 and 102 participants respectively.'
 for(const period of r.flow.periods)for(const g of period.counts)for(const c of g.cells)if(c.comment)c.comment='Includes participants still in follow-up.'
 for(const outcome of r.results)outcome.population=''
 r.notes='Selected fields. Flow notes paraphrased. See the registry for complete outcome definitions.'
 return r
})
console.log(JSON.stringify(studies,null,1))
