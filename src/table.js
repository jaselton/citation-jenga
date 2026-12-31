import Papa from 'papaparse'

export function parseTable(text){
 if(!text.trim() || text.length>5000000 || /[\u0000\uFFFD]/.test(text))throw Error('Choose a nonempty UTF-8 CSV or TSV under 5 MB.')
 const {data,errors}=Papa.parse(text.replace(/(?:\r\n|\r|\n)$/,''),{delimitersToGuess:[',','\t',';'],skipEmptyLines:false})
 if(errors.length)throw Error('Check delimiters and quotation marks. Use a consistent CSV or TSV.')

 const headers=data.shift().map(v=>v.trim())
 if(headers.some(x=>!x) || new Set(headers).size!==headers.length)throw Error('Give every column a unique, nonempty heading.')
 if(!data.length||data.some(r=>r.length!==headers.length))throw Error('Check for missing rows, blank lines or uneven columns.')
 if(data.length>50000||headers.length>250||data.length*headers.length>500000)throw Error('Limit the selection to 50,000 records, 250 columns and 500,000 cells.')
 return {headers,rows:data}
}

// Shortest period of the entire sequence. Partial repeats deliberately do not qualify.
export function period(a){
 const prefix=new Uint32Array(a.length)
 for(let i=1,j=0;i<a.length;i++){
   while(j && a[i]!==a[j])j=prefix[j-1]
   if(a[i]===a[j])j++
   prefix[i]=j
 }
 const k=a.length-prefix.at(-1)
 return k<a.length && a.length%k===0?k:null
}

export function inspectTable({headers,rows},{group=-1,omit=[]}={}){
 const fields=headers.map((_,i)=>i).filter(i=>i!==group&&!omit.includes(i))
 if(!fields.length)throw Error('Keep at least one comparison field.')
 const groups=new Map()
 rows.forEach((row,i)=>{
   const value=group<0?'All records':row[group]
   if(!groups.has(value))groups.set(value,{full:new Set(),profiles:new Map(),sequence:[],blanks:0,empty:0})
   if(groups.size>100)throw Error('Choose a grouping column with at most 100 values.')
   const g=groups.get(value)
   const selected=fields.map(k=>row[k])
   const blank=selected.filter(v=>!v.trim()).length
   g.blanks+=blank
   if(blank===fields.length){g.empty++;g.sequence.push(null);return}
   g.full.add(JSON.stringify(row))
   const key=JSON.stringify(selected)
   if(!g.profiles.has(key))g.profiles.set(key,{ordinal:g.profiles.size,lines:[]})
   const profile=g.profiles.get(key)
   profile.lines.push(i+2)
   g.sequence.push(profile.ordinal)
 })
 return [...groups].map(([value,g])=>{
   const counts=[...g.profiles.values()].map(v=>v.lines.length)
   const repeats=[...g.profiles.values()].filter(v=>v.lines.length>1)
   // Describe how many distinct entries account for repeated profiles.
   // Exclude blanks and avoid exporting the entries themselves.
   const vocabulary=new Set(),repeatVocabulary=new Set()
   let sparse=0,extra=0
   for(const [key,profile] of g.profiles){
     const entries=new Set(JSON.parse(key).filter(v=>v.trim()))
     for(const v of entries)vocabulary.add(v)
     if(profile.lines.length<2)continue
     for(const v of entries)repeatVocabulary.add(v)
     extra+=profile.lines.length-1
     if(entries.size<=2)sparse+=profile.lines.length-1
   }
   return {value,rows:g.sequence.length,repeatSummary:{extra,sparse,values:vocabulary.size,repeatedValues:repeatVocabulary.size},withAllFields:g.full.size,distinct:g.profiles.size,
     fields:fields.length,empty:g.empty,blanks:g.blanks,period:g.empty?null:period(g.sequence),
     frequency:counts.reduce((t,n)=>(t[n]=(t[n]||0)+1,t),{}),
     examples:repeats.slice(0,8).map(r=>r.lines.slice(0,12)),sequence:g.sequence}
 })
}

export function compareSeries(a,b){
 if(!a.length||a.length!==b.length)throw Error('Select two equally sized nonempty ranges.')
 let missing=0,matches=0,run=0,longest=0,end=0
 const differences=[]
 a.forEach((v,i)=>{
   if(!v.trim()||!b[i].trim()){missing++;run=0;return}
   if(v===b[i]){
     matches++;run++
     if(run>longest){longest=run;end=i+1}
   }else {differences.push(i+1);run=0}
 })
 return {matches,missing,count:a.length,differences,longest,start:longest?end-longest+1:null,end:longest?end:null}
}
