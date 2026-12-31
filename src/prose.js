import {recompute} from './recompute.js'
// No bare t or F, no translocation syntax, no pairing across prose.
const number=String.raw`(?:\d+(?:\.\d+)?|\.\d+)`
const prefix=String.raw`(?<![\p{L}\d_])(?:(t|f|χ(?:²|2)|chi[- ]square)\s*\(\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)|(z)|(χ(?:²|2)))`
const suffix=String.raw`\s*=\s*([+−-]?${number})\s*[,;]\s*(?:df\s*=\s*(\d+(?:\.\d+)?)\s*[,;]\s*)?p\s*([<>=])\s*(${number})(?![\p{L}\d%]|[.,]\d|\s*(?:×|\*|[xX]\s*10|%))`
const pattern=new RegExp(prefix+suffix,'giu')
export function prose(value){
 if(typeof value!=='string'||value.length>1500000)throw Error('Use no more than 1.5 million characters.')
 const results=[]
 const text=value.replace(/[\t\u00a0\u2000-\u200a\u202f]+/g,' ')
 for(const [i,line]of text.split(/\r?\n/).entries()){
  for(const match of line.matchAll(pattern)){
   const [raw,name,df1,df2,z,chi,value,explicit,op,reported]=match
   const kind=z?'z':chi?'chi':({t:'t',f:'F'}[name.toLowerCase()]||'chi')
   if(!!df2!==(kind==='F')||!!chi!==!!explicit)continue
   if(results.length>=5000)throw Error('Over 5,000 matches. Split the text into smaller sections.')
   const input={kind,d1:df1||explicit||'',d2:df2||'',value:value.replace('−','-'),op,reported,tail:'two'}
   const record={line:i+1,raw,input}
   try{
    record.result=recompute(input)
    if(record.result.verdict==='Values disagree'&&['t','z'].includes(kind)){
     record.oneSided=['lower','upper'].filter(tail=>recompute({...input,tail}).verdict!=='Values disagree')
    }
    if(kind==='F'){
     const eta=line.slice(match.index+raw.length,match.index+raw.length+60).match(/^\s*[,;]\s*η\s*p\s*[²2]\s*=\s*((?:0?\.\d{1,9}|1(?:\.0{1,9})?))(?![\dEe%])/u)
     if(eta)record.eta=etaCheck(input,eta[1])
    }
    record.roundedDf=[input.d1,input.d2].some(s=>s.includes('.'))
   }catch{record.error='Unsupported value or degrees of freedom.'}
   results.push(record)
  }
 }
 return results
}
export function etaCheck(input,printed){
 const width=x=>.5*10**-(x.split('.')[1]?.length||0)
 const limit=(x,s)=>+x+s*width(x)
 const df=(x,s)=>x.includes('.')?limit(x,s):+x
 const ratio=(f,a,b)=>f*a/(f*a+b)
 const {d1:a,d2:b,value:f}=input
 const center=ratio(+f,+a,+b)
 const lo=ratio(Math.max(0,limit(f,-1)),df(a,-1),df(b,1))
 const hi=ratio(limit(f,1),df(a,1),df(b,-1))
 return {printed,center,lo,hi,agrees:lo<=limit(printed,1)+1e-12&&hi>=limit(printed,-1)-1e-12}
}
