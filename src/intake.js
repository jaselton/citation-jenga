import {readArticle} from './reconcile.js'
import {unzipSync,strFromU8} from 'fflate'
import {parseTable} from './table.js'
import {bibliography} from './batch.js'
import {inspectTargets} from './targets.js'
const clean=n=>n?.textContent?.trim()||''
function xml(s){
 if(/<!ENTITY\s|<!DOCTYPE[^>]*\[/i.test(s))throw Error('Custom XML entities are unsupported.')
 const d=new DOMParser().parseFromString(s,'application/xml')
 if(d.querySelector('parsererror'))throw Error('Invalid XML.')
 return d
}
export function article(s){
 const doc=xml(s),root=doc.documentElement
 const get=q=>clean(root.querySelector('front article-meta '+q))
 const paper={title:get('article-title'),id:get('article-id[pub-id-type="pmid"]'),doi:get('article-id[pub-id-type="doi"]').toLowerCase(),name:get('surname'),year:get('pub-date year')}
 if(!/^\d{1,9}$/.test(paper.id))paper.id=''
 if(!/^10\.\d{4,9}\/\S+$/.test(paper.doi))paper.doi=''
 const text=[...root.querySelectorAll('abstract p,body p,body tr')].filter(p=>!p.closest('sub-article,response,ref-list')&&!(p.localName==='p'&&p.closest('tr'))).map(p=>clean(p).replace(/\s+/g,' ')).join('\n')
 let structured
 try{structured=readArticle(s)}catch{}
 return {paper,text,structured,...bibliography(s),targets:inspectTargets(root),tables:[...root.querySelectorAll('body table')].flatMap((t,i)=>{
 const a=[...t.querySelectorAll('tr')].map(r=>[...r.children].map(clean))
 return a.length>1&&a[0].length&&a.every(r=>r.length===a[0].length)&&!t.querySelector('[colspan],[rowspan]')?[{name:'Table '+(i+1),headers:a[0],rows:a.slice(1)}]:[]
 })}
}
function office(bytes,docx){
 let bytesOut=0
 const parts=unzipSync(bytes,{filter:f=>{
 if(!/^(word\/document.xml|xl\/(worksheets\/sheet\d+\.xml|sharedStrings.xml|workbook.xml|_rels\/workbook.xml.rels))$/.test(f.name))return false
 if((bytesOut+=f.originalSize)>42000000)throw Error('Expanded Office file exceeds 42 MB.')
 return true}})
 const read=k=>parts[k]?xml(strFromU8(parts[k])):null
 if(docx){
 const doc=read('word/document.xml')
 if(!doc)throw Error('Missing Word document.')
 const text=[...doc.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).join('\n')
 return {text}
 }
 const strings=[...read('xl/sharedStrings.xml')?.querySelectorAll('si')||[]].map(clean)
 const rel=new Map([...read('xl/_rels/workbook.xml.rels')?.querySelectorAll('Relationship')||[]].map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]))
 const names=new Map([...read('xl/workbook.xml')?.querySelectorAll('sheet')||[]].map(r=>[rel.get(r.getAttribute('r:id'))?.split('/').pop(),r.getAttribute('name')]))
 const tables=[],gaps=[]
 let cells=0
 for(const k of Object.keys(parts).filter(x=>x.startsWith('xl/worksheets/'))){
 const name=names.get(k.split('/').pop())||k.split('/').pop()
 let width=0,formulas=0
 const matrix=[]
 for(const r of read(k).querySelectorAll('sheetData row')){
 const line=[]
 for(const c of r.querySelectorAll('c')){
 const letters=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
 const i=letters?[...letters].reduce((v,l)=>v*26+l.charCodeAt(0)-64,0)-1:line.length
 const t=c.getAttribute('t'),v=clean(c.querySelector('v'))
 if(c.querySelector('f'))formulas++
 const val=t==='inlineStr'?clean(c.querySelector('is')):t==='s'?(strings[v]||''):v
 if(!val)continue
 if(i>=250)throw Error('Use sheets with up to 250 columns.')
 line[i]=val;width=Math.max(width,i+1)
 }
 if(line.length)matrix.push(line)
 }
 if(matrix.length<2){gaps.push(name+' has fewer than two nonempty rows.');continue}
 cells+=matrix.length*width
 if(cells>500000||matrix.length>50001)throw Error('Split this workbook into smaller sheets of up to 500,000 cells in total.')
 const [headers,...rows]=matrix.map(line=>Array.from({length:width},(_,i)=>line[i]||''))
 tables.push({name,headers,rows,formulas})
 }
 if(!tables.length)throw Error('No worksheets with a heading and data found.')
 return {tables,gaps,workbook:true}
}
async function pdf(bytes,progress){
 const lib=await import('pdfjs-dist/build/pdf.mjs')
 lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([PDFWORKER],{type:'text/javascript'}))
 const task=lib.getDocument({data:bytes,useSystemFonts:true,maxImageSize:12000000,disableFontFace:true,isEvalSupported:false,stopAtErrors:false})
 try{
 const doc=await task.promise,pages=[],gaps=[]
 let length=0
 const seen=new Map(),images={count:0,missed:0,matches:[]}
 for(let i=1;i<=Math.min(doc.numPages,180);i++){
 progress('Reading page '+i+' of '+doc.numPages)
 const page=await doc.getPage(i)
 const str=(await page.getTextContent()).items.map(x=>x.str).join(' ').replace(/\s+/g,' ').trim()
 if(str.length<30)gaps.push('Page '+i+' has little or no text. Check the image manually.')
 pages.push(str);length+=str.length
 try{
 const ops=await page.getOperatorList()
 for(const [j,op] of ops.fnArray.entries()){
 if(![lib.OPS.paintImageXObject,lib.OPS.paintInlineImageXObject].includes(op))continue
 const arg=ops.argsArray[j][0]
 const img=typeof arg==='string'?await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('Image unavailable')),1500)
 const pool=arg.startsWith('g_')?page.commonObjs:page.objs
 pool.get(arg,data=>{clearTimeout(timer);resolve(data)},reject)
 }):arg
 if(!img){images.missed++;break}
 if(img.width<100||img.height<100)continue
 let buf=img.data
 if(!buf&&img.bitmap&&img.width*img.height<=12000000){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 const ctx=c.getContext('2d');ctx.drawImage(img.bitmap,0,0);buf=ctx.getImageData(0,0,c.width,c.height).data
 }
 if(!buf){images.missed++;break}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).join('-')
 const key=img.width+'x'+img.height+'-'+hash
 if(!seen.has(key))seen.set(key,{width:img.width,height:img.height,pages:[]})
 seen.get(key).pages.push(i);images.count++
 }
 }catch{images.missed++}
 page.cleanup()
 if(length>1500000){gaps.push('Text extraction stopped at page '+i+'.');break}
 }
 if(pages.length<doc.numPages)gaps.push((doc.numPages-pages.length)+' pages omitted.')
 if(!length&&!images.count)throw Error('No usable text or images. Run OCR first or upload JATS XML.')
 images.matches=[...seen.values()].filter(g=>g.pages.length>1)
 return {images,text:pages.join('\n'),pages:true,gaps}
 }finally{await task.destroy();URL.revokeObjectURL(lib.GlobalWorkerOptions.workerSrc)}
}
export async function intake(file,progress){
 if(!file.size||file.size>30000000)throw Error('Choose a nonempty file up to 30 MB.')
 const ext=file.name.toLowerCase().split('.').pop()
 let result
 if(ext==='pdf')result=await pdf(new Uint8Array(await file.arrayBuffer()),progress)
 else if(['docx','xlsx'].includes(ext))result=office(new Uint8Array(await file.arrayBuffer()),ext==='docx')
 else if(['csv','tsv'].includes(ext))result={tables:[{name:file.name,...parseTable(await file.text())}],workbook:true}
 else if(['xml','jats'].includes(ext))result=article(await file.text())
 else if(ext==='txt')result={text:await file.text()}
 else throw Error('Choose PDF, DOCX, JATS XML, TXT, CSV, TSV or XLSX.')
 return {...result,file:file.name}
}
