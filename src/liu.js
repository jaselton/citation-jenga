export function liuSummary(list){
 const topics=['Survival · two references','Follow the second reference','Measurement method','Growth · grouped sources','Other panels','A separate correction','Possible version pair']
 const links=topics.map((title,i)=>'<button class="auditrow" data-jump="'+i+'">'+title+' ↘</button>').join('')
 return '<hr><a href="./figures.html#liu">Compare all six panel pairs ↗</a><h3>Columns 1 and 4</h3>'+
 '<p>Different labels, closely matching images. Grayscale correlation was 0.9975. The strongest other pairing was 0.8009. The figure alone cannot explain the match.</p>'+
 '<h3>Follow the survival claim</h3><p>One review cites two sources for a survival statement. The second review refers back to Liu for a mechanism and discusses another intervention for survival. The original survival curves appear in 6G. The matched images are in 6F.</p>'+
 '<p>The claim deserves review if the whole paper is removed. It stays standing under the strict single-citation rule because the sentence cites two works. Those two citations do not establish independent replication.</p>'+links+
 '<details><summary>Coverage and limitations</summary><p>60 PubMed records and two preprints appear in this snapshot. Europe PMC links one pair by title and first author. The 62 records cannot be assumed to represent 62 independent studies. Scope is limited to this result. Neither the image comparison nor a hypothetical removal is a retraction.</p></details>'
}
