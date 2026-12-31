export function showMarkers(card,proof){
 const line=(tag,s)=>{const x=document.createElement(tag);x.textContent=s;card.append(x);return x}
 const link=(s,url)=>{const x=line('a',s+' ↗');x.style.display='inline-block';x.style.margin='5px 7px 5px 0';x.href=url;x.target='_blank';x.rel='noreferrer';card.append(' ')}
 const {version,anchors,labels,counts,sha256,pdfHash}=proof
 const base='https://pmc.ncbi.nlm.nih.gov/articles/'+version.split('.')[0]+'/'
 if(proof.printedDOI){
   line('p','Reference 104 prints '+proof.printedDOI+'. The indexed DOI is 10.1038/leu.2015.240. Reference 96 is an earlier abstract from Jiang’s group comparing the same drugs. Whether the underlying observations overlap is unresolved.')
   link('2014 abstract','https://ashpublications.org/blood/article/124/21/2124/89821/SAR650984-SAR-Directly-Promotes-Homotypic-Adhesion')
   link('Reference 96',base+'#imr12389-bib-0096')
 }
 if(proof.reading){
   line('strong',proof.abstractOnly?'Journal link unconfirmed':proof.superseded?'Corrected in this index':'Passage checked')
   line('p',proof.reading)
 }
 if(proof.otherDOI){
   if(!proof.abstractOnly)line('p','The journal, year, pages and PMID identify the Lancet paper. The DOI points to a HemaSphere abstract for the same trial.')
   link('Meeting record','https://doi.org/'+proof.otherDOI)
   link('Journal record','https://pubmed.ncbi.nlm.nih.gov/31735560/')
 }
 if(proof.groupedPMID)line('p','Reference 4 lists two publications under a single number. This citation alone does not identify which one supports the statement.')
 if(pdfHash){
   const review=version.startsWith('PMC11987876.')
   if(review)line('p','On page 9 the ICARIA randomization sentence cites 55, a CANOVA abstract. The matching ICARIA article appears at 67. Check pages 18–20 for the bibliography.')
   for(const n of review?[7,9,18,19,20]:[4])link('PDF p. '+n,base+'pdf/#page='+n)
 }
 const details=line('details','')
 card=details
 line('summary','Check citation markers · '+version)
 line('p',Object.entries(counts).map(([k,n])=>n+' '+({linked:'linked directly',range:'inside a numbered range',visible:'visible in a group without a separate link'})[k]).join(' · ')||'No matching text marker in this XML. Check the PDF.')
 anchors.forEach((a,i)=>link(labels[i]?'Reference '+labels[i]:a,base+'#'+encodeURIComponent(a)))
 if(version.includes('.'))link('XML','https://pmc-oa-opendata.s3.amazonaws.com/'+version+'/'+version+'.xml')
 line('p','XML SHA-256 '+sha256).style.overflowWrap='anywhere'
 if(pdfHash)line('p','PDF SHA-256 '+pdfHash).style.overflowWrap='anywhere'
}
