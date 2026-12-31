"""Cross-check Europe PMC associations against PubMed XML. Save public records only in the selected cache."""
from concerns import load,follow,links,related,ROOT
import urllib.parse,urllib.request,json,time,gzip,sys,argparse,hashlib
import xml.etree.ElementTree as ET
from pathlib import Path
# Candidates identified by DOIs in editorial notices or by the complete publication citation.
EXTRA={'43255306':'31130693','43102051':'17273768','43102066':'25891176','43023226':'25777305','42279209':'40363996'}

def fetch(folder,ids,online):
    found={}
    for i in range(0,len(ids),100):
        batch=sorted(ids)[i:i+100]
        key=','.join(batch)
        path=folder/('pm-'+hashlib.sha256(key.encode()).hexdigest()[:20]+'.xml')
        if not path.exists():
            if not online:raise ValueError('Missing cache file '+path.name)
            url='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id='+key
            for trial in range(3):
                time.sleep(.55+trial*3)
                try:
                    with urllib.request.urlopen(urllib.request.Request(url,headers={'Accept-Encoding':'gzip'}),timeout=100)as r:
                        data=r.read()
                        if r.headers.get('Content-Encoding')=='gzip':data=gzip.decompress(data)
                    if ET.fromstring(data).tag!='PubmedArticleSet':raise ValueError('Unexpected PubMed response')
                    path.write_bytes(data)
                    print('PubMed',i,len(batch),file=sys.stderr,flush=True)
                    break
                except (OSError,ValueError,ET.ParseError)as e:
                    if trial==2:raise
                    print(str(e),file=sys.stderr)
        for r in ET.parse(path).getroot():
            pid=r.findtext('MedlineCitation/PMID')
            if pid not in batch or pid in found:raise ValueError('Unexpected PMID '+str(pid))
            found[pid]=r
    return found

def refs(r,t):
    if r is None:return set()
    return {e.findtext('PMID')for e in r.findall('.//CommentsCorrections')if e.get('RefType')==t and e.findtext('PMID')}

def data(folder,online):
    n,p=load(folder,False)
    ids=set(n)|set(p)|set(EXTRA.values())|set().union(*(related(a,'Retraction in')for a in p.values()))
    pm=fetch(folder,ids,online)
    more=set().union(*(refs(a,'ExpressionOfConcernFor')|refs(a,'RetractionIn') for a in pm.values()))-ids
    pm.update(fetch(folder,more,online))
    return n,p,pm

def corrections(folder,pm,originals,online):
    more=set().union(*(refs(pm.get(i),'ErratumIn') for i in originals))-pm.keys()
    pm.update(fetch(folder,more,online))

def doi(r):
    return r.findtext('./PubmedData/ArticleIdList/ArticleId[@IdType="doi"]','').strip().lower()

def dates(r):
    d=r.find('./MedlineCitation/Article/ArticleDate[@DateType="Electronic"]')
    if d is not None:return ('-'.join(d.findtext(k,'').zfill(2)for k in ['Year','Month','Day']),'electronic')
    d=r.find('./MedlineCitation/Article/Journal/JournalIssue/PubDate')
    if d is None:return ('','unknown')
    return (' '.join(x.text for x in d if x.text),'issue')

def build(folder,online=False):
    n,p,pm=data(folder,online)
    base=json.load(gzip.open(ROOT/'cases/notice-index.gz'))
    existing={(r[1],r[3],r[5]):r[0]for r in base['rows']}
    rows=[]
    followups={}
    pairs={(k,i)for k in n for i in refs(pm.get(k),'ExpressionOfConcernFor')
           if i not in n and k in refs(pm.get(i),'ExpressionOfConcernIn')}
    originals={i for k,i in pairs}
    corrections(folder,pm,originals,online)
    corrections(folder,pm,set(n)|set(EXTRA.values()),online)
    # These specific links are supported by the printed citations and titles in the notices.
    manual={'43255306':('31130693','10.3390/ijms20102580'),
            '43102051':('17273768','10.3892/ijo.30.3.669'),
            '43102066':('25891176','10.3892/or.2015.3914'),
            '43023226':('25777305','10.3892/mmr.2015.3493')}
    def add(i,k,kind,basis,fallback=''):
        orig=doi(pm[i]) or p.get(i,{}).get('doi','').lower() or fallback
        if fallback and fallback!=orig:raise ValueError('Unexpected paper DOI')
        date,dateType=dates(pm[k])
        rows.append(['PubMed/'+k+'/'+i+'/'+kind,kind,date,i,orig,k,doi(pm[k]),
                     existing.get((kind,i,k),''),basis,dateType])
    for k,i in sorted(pairs):
        both=i in links(n[k],'for')and k in links(p.get(i,{}),'in')
        add(i,k,'Expression of concern','both' if both else 'pubmed')
    for k,(i,d) in manual.items():
        if (k,i)not in pairs:add(i,k,'Expression of concern','editorial',d)
    for i in sorted(originals|set(EXTRA.values())):
        for kind,fwd,rev in [('Retraction','RetractionIn','RetractionOf'),('Correction','ErratumIn','ErratumFor')]:
            for k in sorted(refs(pm[i],fwd)):
                if i in refs(pm.get(k),rev):add(i,k,kind,'pubmed')
    for k in sorted(n):
        chain=[]
        for fwd,rev,name in [('ErratumIn','ErratumFor','Correction linked to notice'),
                             ('ExpressionOfConcernIn','ExpressionOfConcernFor','Updated notice')]:
            for a in sorted(refs(pm[k],fwd)):
                if k in refs(pm.get(a),rev):
                    chain.append([name,a,doi(pm[a])])
                    for j in sorted(refs(pm[a],'ErratumIn')):
                        if a in refs(pm.get(j),'ErratumFor'):chain.append(['Correction linked to update',j,doi(pm[j])])
        if chain:followups[k]=chain
    locations={}
    for i in sorted({r[j]for r in rows for j in (3,5)}):
        record=pm[i]
        page=record.findtext('.//MedlinePgn','')
        journal=record.findtext('.//ISSNLinking','')
        if journal and page and len(page)>=5 and page.isalnum():
            locations[i]=[journal,page,record.findtext('.//ISOAbbreviation','')]
    return dict(locations=locations,registry=base['sha256'],notices=len(n),papers=len(originals),records=len(pm),
                query=json.loads((folder/'year').read_bytes())['request']['queryString'],
                rows=rows,followups=followups)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('cache',type=Path)
    ap.add_argument('--online',action='store_true')
    args=ap.parse_args()
    print(json.dumps(build(args.cache,args.online),separators=(',',':')))
