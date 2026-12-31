import rows from '../cases/corrections.json'
import links from '../cases/number-links.json'
const $=id=>document.getElementById(id)
function item(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function link(parent,s,url){
 const a=item(parent,'a',s);a.href=url;a.target='_blank';a.rel='noreferrer'
}
const pm=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const pmc=r=>'https://pmc.ncbi.nlm.nih.gov/articles/'+r.pmc+'/'
const pdf=(r,page)=>pmc(r)+'pdf/#page='+page
const examples=[
 ['33589522','Two numbers','62 63','62','The PDF and XML both show 62 and 63 in two passages. Both PDF links lead to reference 62 on page 14. It is the 2019 correction. Reference 63 is the 2017 study. These two entries provide one underlying study for the statement.',[9,12,14]],
 ['40596738','Combined entry','68','68','Page 13 explicitly lists the original paper, its erratum and the original PMID in one entry. The XML associates the notice PMID with the original DOI. A check that sees only the first DOI and first PMID misses the explanation.',[13]],
 ['33193734','Split identifiers','2016','2014','The citation names a 2016 paper on pages 181–182. The printed DOI leads to the 2014 original. Its indexed PMID belongs to the correction. Follow both before assigning the statement to a paper.',[15]],
 ['36368423','Separate links','31 32','31 32','This marker group has two separate XML targets. Both are visible at the same statement. They lead to a correction and the original article. Two working links can still represent one source.',[]]
]
function example(i){
 const [id,name,left,right,reason,pages]=examples[i],r=rows.find(r=>r.id===id),box=$('evidence')
 box.replaceChildren()
 item(box,'small',name+' · PMID '+id)
 const route=item(box,'div','');route.id='route'
 const a=item(route,'b',left);item(a,'small',i===2?'Year':'Printed')
 item(route,'span','→')
 const b=item(route,'b',right);item(b,'small',i===2?'DOI year':'Linked')
 item(box,'p',reason)
 const line=item(box,'div','');line.className='pick'
 for(const page of pages)link(line,'PDF p. '+page,pdf(r,page))
 link(line,'Bibliography',pmc(r)+'#'+encodeURIComponent(r.refs[0].ref))
 const btn=item(line,'button','Inspect entry')
 btn.onclick=()=>{
  $('source').value=$('kind').value='';$('query').value=id;filter();$('result').focus()
 }
 Array.from($('examples').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
examples.forEach((r,i)=>item($('examples'),'button',r[1]).onclick=()=>example(i))
example(0)
const filters={paired:r=>r.paired,solo:r=>!r.paired,linked:r=>r.refs.some(x=>x.pm===r.parent&&x.count),inferred:r=>r.refs.some(x=>x.label),missing:r=>!r.refs.length}
function show(r){
 const out=$('result');out.replaceChildren()
 if(!r){item(out,'p','No records in this selection.');return}
 item(out,'small',r.paired?'Indexed under both':'Indexed under correction only')
 item(out,'h3',r.title)
 link(out,'Citing paper · '+r.id,pm(r.id))
 const line=item(out,'p','')
 link(line,'Correction',pm(r.parent));item(line,'span',' · ');link(line,'Original',pm(r.parent==='27479033'?'25446900':'28494868'))
 if(!r.refs.length)item(out,'p','The index supplies this link. The citation passage remains unverified.')
 for(const v of r.refs){
  const line=item(out,'div','')
  link(line,v.ref,pmc(r)+'#'+encodeURIComponent(v.ref))
  item(line,'p',v.count?'Direct XML links · '+v.count:'Visible inside '+v.label+' · no separate marker')
  item(line,'p',[v.y,v.page&&'p. '+v.page].filter(Boolean).join(' · '))
  link(line,'PMID '+v.pm+(v.pm===r.parent?' · notice':' · original'),pm(v.pm))
  if(v.doi)link(item(line,'p',''),v.doi,'https://doi.org/'+v.doi)
 }
 const ex=examples.find(x=>x[0]===r.id)
 if(ex)item(out,'p',ex[4])
 if(['38679330','35530130'].includes(r.id))item(out,'p','The correction entry carries the original publication year. Check the volume and pages.')
 Array.from($('records').children).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===r.id))
}
function filter(){
 const s=$('source').value,f=filters[$('kind').value],q=$('query').value.trim().toLowerCase()
 const subset=rows.filter(r=>(!s||s===r.parent)&&(!f||f(r))&&(r.id+' '+r.title).toLowerCase().includes(q))
 $('records').replaceChildren()
 $('total').textContent=subset.length+' records · '+subset.filter(x=>x.refs.length).length+' with XML'
 for(const r of subset){
  const b=item($('records'),'button','');b.dataset.id=r.id
  item(b,'small',r.id+' · '+(r.refs.length?'XML':'Index only'));item(b,'span',r.title)
  b.onclick=()=>{show(r);if(innerWidth<760)$('result').focus()}
 }
 show(subset[0])
}
for(const id of ['source','kind','query'])$(id).oninput=filter
filter()
const topics=['AURKA','EZH2','FOXA2','TMPRSS2-ERG','PTEN','European position paper','Liver cancer discussion','Table · VPC-70619','Table · FOXC2','Table · CBS']
links.forEach((r,i)=>$('jump').add(new Option(r.printed+' → '+r.xml+' · '+topics[i],i)))
$('jump').onchange=()=>{
 const n=Number($('jump').value),r=links[n],box=$('pointer')
 box.replaceChildren()
 const named=r.hits.some(h=>h.names.some(name=>name.split(':')[1]?.replace(/^(CR|B)/,'')===String(r.xml)))
 item(box,'h3',topics[n])
 item(box,'p','The PDF displays '+r.printed+'. The XML links to '+r.xml+'. '+(named?'A PDF annotation also leads to '+r.xml+'.':'The PDF destination was not verified.'))
 item(box,'p',n<5?'Table 1 displays a pair. Both XML links go to the first number. The visible second number identifies an additional paper to inspect.':[
  'The text names the 2020 European position paper at 1. Reference 49 describes an expression study.',
  'The grouped text displays 38 and 39. Both XML links target 39. Reference 39 addresses the specific topic of the sentence.',
  'Page 10 contains two occurrences of 204. The earlier one links to 204. The VPC-70619 row links to 205 even though the title at 204 names the compound.',
  'The FOXC2 row displays 180 and 212. The second number links to 211. Check the underlying paper before assigning support.',
  'The PDF table repeats 1 and 219. The CBS row sends the second XML link back to 1. Check adjacent rows individually.'
 ][n-5])
 link(box,'PDF page '+r.page,pdf(r,r.page));item(box,'span',' · ');link(box,'Article',pmc(r))
}
$('jump').value='5';$('jump').onchange()
