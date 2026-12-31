import paths from './richardson.json'
const el=(tag,value)=>{
 const node=document.createElement(tag)
 if(value!==undefined)node.textContent=value
 return node
}
export function extension(root,openClaim){
 const screened=paths.filter(p=>p.passages).length
 const shared=paths.filter(p=>p.originalMapLink==='Yes').length
 const ranges=paths.filter(p=>p.status==='Range inferred').length
 const d=el('details');d.id='extension'
 d.append(el('summary','New · Claim 18 and its '+paths.length+' later citations'))
 const b=el('button','See Richardson’s claim ↓')
 b.onclick=openClaim
 d.append(el('p','The ICARIA design paper cites Jiang alone for a laboratory finding about combining two drugs. The design paper did not measure the eventual patient outcomes.'),b)
 d.append(el('p',screened+' paths screened, including '+ranges+' inferred only from a reference range. '+(paths.length-screened)+' still need a passage. None of the passages reviewed established reliance on this specific laboratory finding.'))
 d.append(el('p',shared+' of these papers also cite an original claim paper. All '+paths.length+' are already in the 4,740-paper network. The original map covers claims 1–17. This extension tracks claim 18 separately.'))
 const csv=el('a','Save this branch ↓');csv.href='./richardson.csv';csv.download='richardson.csv'
 const select=el('select');select.setAttribute('aria-label','Filter Richardson citations')
 for(const name of ['All paths','Marker located','Range inferred','Passage unavailable'])select.add(new Option(name))
 const records=el('div');records.className='branchRecords';records.tabIndex=0
 function show(){
   records.replaceChildren()
   for(const p of paths.filter(p=>!select.selectedIndex||select.value===p.status)){
    const a=el('a',p.title+' ↗');a.href=p.link;a.target='_blank';a.rel='noreferrer'
    const entry=el('article')
    entry.append(el('small',p.pmid+' · '+p.year+' · '+p.status+(p.reference?' · Ref. '+p.reference:'')),el('br'),a,el('p',p.assessment))
    records.append(entry)
   }
 }
 select.onchange=show;show();d.append(csv,el('hr'),select,records)
 root.replaceChildren(d)
}
