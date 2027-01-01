import {gzipSync} from 'fflate'
import {parseTrials,influence} from './stats.js'
import {inspectTable} from './table.js'

export const base='https://jaselton.github.io/citation-jenga/replay-v1.1.html'
const maxBytes=12000000,maxURL=800000
const utf=new TextEncoder()
const fail=()=>{throw Error('This replay is incomplete or invalid. Request the full original link.')}
const must=b=>{if(!b)fail()}
const num=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n
const str=(x,n=100000)=>typeof x==='string'&&x.length<=n
const modes=['sample','file','report']
export const samples=['26338273','40019790','40192608','example:trials']
const filters=['All','Review','Source loss','Gap','Coverage','Data','Figures','Statistics','Citations','Sources','Passages']
export async function digest(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
function check(p){
 must(p&&p.v===1&&modes.includes(p.mode)&&str(p.created,32)&&new Date(p.created).toISOString()===p.created)
 const s=p.view
 must(s&&num(s.sheet,50000)&&num(s.record,50000)&&typeof s.time==='number'&&s.time>=0&&s.time<=60&&filters.includes(s.filter))
 if(p.mode==='sample')must(samples.includes(p.sample))
 if(p.mode==='file')must(str(p.fingerprint,64)&&/^[a-f0-9]{64}$/.test(p.fingerprint))
 if(p.mode==='report')must(p.data&&typeof p.data==='object')
 return p
}
function b64(b){
 let text=''
 for(let i=0;i<b.length;i+=16384)text+=String.fromCharCode(...b.subarray(i,i+16384))
 return btoa(text).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export async function encode(p){
 const bytes=utf.encode(JSON.stringify(check(p)))
 if(bytes.length>maxBytes)throw Error('Report too large for a replay link. Use a smaller input or require the original file.')
 const body=gzipSync(bytes,{level:6,mtime:0})
 const hash=await digest(body)
 const tag='v1.'+hash+'.'+b64(body)
 return {tag,hash,link:tag.length>maxURL?base+'#bundle.'+hash:base+'#'+tag}
}
export async function decode(tag,bundle=false){
 if(tag.length>(bundle?17000000:maxURL))fail()
 const m=/^v1\.([a-f0-9]{64})\.([A-Za-z0-9_-]+)$/.exec(tag)
 if(!m)fail()
 const bytes=Uint8Array.from(atob(m[2].replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 must(await digest(bytes)===m[1]&&b64(bytes)===m[2])
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 const parts=[]
 let count=0
 for(;;){
 const {value,done}=await reader.read()
 if(done)break
 if((count+=value.length)>maxBytes){await reader.cancel();fail()}
 parts.push(value)
 }
 return check(JSON.parse(await new Blob(parts).text()))
}
function packSheet(s){
 if(s.model)return {name:s.name,example:s.example,studies:s.model.studies.map(x=>[x.name,x.a,x.n,x.c,x.m])}
 const [a]=inspectTable(s,{omit:s.omit.length===s.headers.length?[]:s.omit})
 // Group labels are replaced by encounter-order numbers. No raw measurement values.
 return {name:s.name,example:s.example,width:s.headers.length,sequence:a.sequence}
}
export function snapshot(r){
 if(r.snapshot)return r.snapshot
 const {name='',id='',doi='',year=''}=r.paper
 return {title:r.title,paper:{name,id,doi,year},curated:r.curated,workbook:r.workbook,checked:r.checked,
 citations:r.list.length,references:r.refs.length,findings:r.findings,
 claims:r.lost.map(x=>[x.name||'',String(x.year||''),x.reason||'']),
 sheets:r.workbook?r.sheets.map(packSheet):[]}
}
function restoreSheet(s){
 must(str(s.name)&&num(s.example,50000))
 if(s.studies){
 must(Array.isArray(s.studies)&&s.studies.length<=100&&s.example<s.studies.length)
 for(const row of s.studies)must(Array.isArray(row)&&row.length===5&&str(row[0])&&!/[,\t\n\r]/.test(row[0])&&row.slice(1).every(x=>num(x,1e10)))
 const studies=parseTrials(s.studies.map(x=>x.join('\t')).join('\n'),'Replay')
 const {baseline,scenarios}=influence(studies)
 return {name:s.name,example:s.example,model:{studies,baseline,scenarios}}
 }
 must(Array.isArray(s.sequence)&&s.sequence.length<=50000&&s.example<s.sequence.length&&num(s.width,250)&&s.width>0)
 const rows=s.sequence.map(n=>{must(n===null||num(n,s.sequence.length));return [n===null?'':String(n)]})
 const [profile]=inspectTable({headers:['Group'],rows})
 return {name:s.name,example:s.example,omit:[],headers:['Group'],width:s.width,rows,excess:profile.repeatSummary.extra}
}
function safeHref(v){
 must(str(v,4096))
 if(!v)return ''
 if(/^[a-z-]+\.html([?#][^\s\\]*)?$/.test(v))return v
 const u=new URL(v)
 must(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)
 return u.href
}
export function restore(p){
 check(p)
 const x=p.data
 must(x&&str(x.title)&&x.paper&&str(x.paper.name)&&str(x.paper.doi,1024)&&str(x.paper.id,32)&&str(String(x.paper.year),30))
 must(!x.paper.id||/^\d{1,9}$/.test(x.paper.id))
 must(!x.paper.doi||/^10\.\d{4,9}\/\S+$/i.test(x.paper.doi))
 must(typeof x.curated==='boolean'&&typeof x.workbook==='boolean'&&num(x.references,5000000)&&num(x.citations,10000)&&num(x.checked,x.citations))
 must(Array.isArray(x.findings)&&x.findings.length<=120000&&Array.isArray(x.sheets)&&x.sheets.length<=2000)
 const findings=x.findings.map(a=>{
 must(str(a.group,60)&&str(a.title,1500000)&&str(a.detail,1500000)&&['Review','Gap','Source loss','Checked'].includes(a.state))
 return {group:a.group,title:a.title,detail:a.detail,state:a.state,href:safeHref(a.href)}
 })
 must(Array.isArray(x.claims)&&x.claims.length<=20&&x.claims.length<=x.citations)
 const links=findings.filter(f=>f.state==='Source loss')
 must(links.length===x.claims.length)
 const lost=x.claims.map((row,i)=>{
 must(Array.isArray(row)&&row.length===3&&row.every(s=>str(s)))
 const [name,year,reason]=row
 must(links[i].detail.includes(reason))
 return {name,year,reason,lost:true}
 })
 let size=0
 for(const s of x.sheets)must((size+=s.studies?.length||s.sequence?.length||0)<=500000)
 const sheets=x.sheets.map(restoreSheet)
 return {created:p.created,title:x.title,paper:x.paper,checked:x.checked,curated:x.curated,workbook:x.workbook,refs:{length:x.references},list:{length:x.citations},sheets,findings,lost,snapshot:x}
}
