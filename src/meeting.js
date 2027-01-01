// Plain text only. Never pass a filename, raw row, or replay token into the letter.
const clean = s => String(s ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\s]+/gu,' ').trim()
const short = (s,n) => {
 const v=clean(s)
 return v.length<=n?v:v.slice(0,n-1).trimEnd()+'…'
}
const estimate = x => x.rr.toFixed(3)+' (95% CI '+x.lo.toFixed(3)+' to '+x.hi.toFixed(3)+')'
const source = v => /^https:\/\/[^\s]{1,135}$/.test(v||'')?v:''
export function meeting({result:r,sheet:s,record=0,selected=0,remaining,mode,link}){
 const review=r.findings.filter(x=>x.state==='Review')
 const gaps=r.findings.filter(x=>x.state==='Gap')
 const n=r.lost.length, total=r.list.length
 const privateFile=mode==='file'||(mode==='report'&&!link)
 const title=privateFile?(r.workbook?'Spreadsheet':'Document')+' provided for review':short(r.title,155)||'Research review'
 const scope=[mode==='report'?'Sender-provided snapshot. Verify against the original.':mode==='sample'?'Saved example':privateFile?'Local analysis':'Public record lookup',clean(r.created).slice(0,10)].join(' · ')
 const refs=[source(link)].filter(Boolean)
 const notes=[]
 let observation,question
 if(total)notes.push('Of '+total+' citing records in this report, '+r.checked+' have reviewed passages and '+(total-r.checked)+' are still unchecked.')
 if(n)notes.push('Removing the source would leave '+n+(n===1?' claim':' claims')+' without that citation. Other evidence may still support the conclusions.')
 notes.push('Across the full report, '+review.length+' entries need review and '+gaps.length+' describe gaps in coverage.')
 if(s?.model){
  const before=s.model.baseline,after=s.model.scenarios[record]
  observation='I compared the pooled result with and without one study.'
  question='How would you interpret the change in the estimate and its uncertainty?'
  notes.push('Sheet '+(selected+1)+' · '+before.k+' studies. Pooled risk ratio '+estimate(before)+'. Without study '+(record+1)+(privateFile?'':' ('+short(after.omitted,45)+')')+', the estimate is '+estimate(after)+'. This is a sensitivity test only.')
  if(mode==='sample')refs.push('https://doi.org/10.1016/j.heliyon.2022.e11290')
 }else if(s){
  observation='I compared the table with and without one record.'
  question=s.excess?'Could repeated measurements or rounding explain the matching rows?':'Could we check whether the table uses the right unit of analysis?'
  notes.push('Sheet '+(selected+1)+' · '+s.rows.length+' records. Excluding record '+(record+1)+' after the header would change the extra matching row count from '+s.excess+' to '+remaining+'. The original data are unchanged.')
 }else if(n){
  observation='I’d like to understand how '+n+(n===1?' later claim uses':' later claims use')+' this source.'
  question='What other evidence supports these claims, and how could we help the authors check?'
 }else{
  observation=review.length?'I found a point in the report that I’d like to check against the original material.':'I’d like to understand what the available evidence can tell us.'
  question=review.length?'Could we look at the original source together to see what might explain this?':'Which sources or records would help us check this more thoroughly?'
  if(total)notes.push('This report identified no verified loss of a cited source.')
 }
 const citation=r.paper?.name&&r.paper?.year?short(r.paper.name,50)+' ('+clean(r.paper.year)+')':short(title,155).replace(/\.$/,'')
 const topic=privateFile?'the '+(r.workbook?'spreadsheet':'document')+' I reviewed':citation
 const letter=['Subject: Could we discuss '+(s?'a data question':'a research question')+' for 15 minutes?', 'Dear Dean [Last name],',
 'I’m [name], [your connection to the school]. I care about [shared goal].',
 'I’m writing about '+topic+'. '+observation+' I may be missing some context. '+question,
 'Would you have 15 minutes for a call? I’d be glad to share a one-page summary in advance. If someone else handles this, could you point me in the right direction?',
 'Thank you for your time,\n[Name]\n[Contact details]'].join('\n\n')
 const examples=[]
 const candidates=[r.findings.find(x=>x.state==='Source loss'),review[0],gaps[0],review[1],r.findings.find(x=>x.state==='Checked')]
 for(const f of candidates){
  if(!f||examples.length===2)continue
  const label={'Source loss':'Citation to check',Review:'For review',Gap:'Coverage limit',Checked:'Check performed'}[f.state]
  examples.push(label+' · '+short(f.title,65)+'\n'+short(f.detail,320))
  const u=source(f.href)
  if(u&&!refs.includes(u))refs.push(u)
 }
 const summary=[title+'\n'+scope,'What the report shows\n'+notes.join(' '),...examples,'Question for discussion\n'+question,'Sources to check\n'+(refs.length?refs.join('\n'):'Please compare with the original '+(s?'table':'document')+'.')].join('\n\n')
 return {letter,summary}
}
