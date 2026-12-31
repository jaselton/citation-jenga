import map from '../cases/pair-index.json' with {type:'json'}
import checked from '../cases/pair-audit.json' with {type:'json'}
const notes=new Map(checked.map(x=>[x.id+' '+x.xmlDoi,x]))
export function checkPair({id,doi}){
 if(!id||!doi)return {state:'one ID'}
 if(!Object.hasOwn(map,id))return {state:'outside sample'}
 const expected=map[id]
 if(!expected)return {state:'no indexed DOI'}
 if(expected===doi)return {state:'agree',expected}
 const n=notes.get(id+' '+doi)
 return {state:'different',expected,review:n?.status,other:n?.other||undefined}
}
export function summarizePairs(records){
 const counts={'one ID':0,'outside sample':0,'no indexed DOI':0,agree:0,different:0}
 for(const row of records)counts[row.pair.state]++
 return counts
}
