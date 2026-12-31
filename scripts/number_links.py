"""Inspect PDF text and internal destinations for the ten individual mismatches. Requires PyMuPDF."""
import fitz,sys,json,re,hashlib
from pathlib import Path
sources=[
 ('PMC8323647',2,'11,12',12,11),('PMC8323647',2,'12,14',14,12),('PMC8323647',2,'16,17',17,16),
 ('PMC8323647',2,'22,23',23,22),('PMC8323647',2,'13,32',32,13),
 ('PMC9192587',4,'20201',1,49),('PMC10956730',4,'38,39',38,39),
 ('PMC12311307',10,'204',204,205),('PMC12311307',13,'212',212,211),('PMC13893034',9,'219',219,1)]
out=[]
for pmc,n,label,visible,target in sources:
    path=Path(sys.argv[1])/(pmc+'.pdf')
    with fitz.open(path) as doc:
        p=doc[n-1]
        hits=[]
        for box in p.search_for(label):
            names=[l['nameddest'] for l in p.get_links() if box.intersects(l['from']) and l.get('nameddest')]
            hits.append(dict(box=[round(t,2)for t in box],names=names))
        assert hits,(pmc,label)
        if pmc in ('PMC9192587','PMC12311307'):
            assert any(':'+str(target)+':' in re.sub(':(?:CR|B)',':',x) for h in hits for x in h['names']),(pmc,hits)
        out.append(dict(pmc=pmc,page=n,search=label,printed=visible,xml=target,hits=hits,sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
print(json.dumps(out,indent=1))
