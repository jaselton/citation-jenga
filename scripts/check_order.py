"""Compare two reference locators for a specified citing DOI/PMID and cited DOI/PMID."""
import argparse,json,re,urllib.request as request,urllib.parse as parse
def get(url):
    with request.urlopen(url,timeout=25) as r:return json.load(r)
def doi(s):
    value=s.strip().lower()
    if not re.fullmatch(r'10\.\d{4,9}/[^\s<>"]+',value):raise ValueError('Enter a bare DOI')
    return value
def pmid(s):
    if not re.fullmatch(r'[1-9]\d{0,8}',s):raise ValueError('Enter a numeric PMID')
    return s
def compare(citing,source,article,target,fetch=get):
    citing,source=pmid(citing),pmid(source)
    article,target=doi(article),doi(target)
    api='https://www.ebi.ac.uk/europepmc/webservices/rest/'
    q='SRC:MED AND (EXT_ID:'+citing+' OR EXT_ID:'+source+')'
    metadata=fetch(api+'search?'+parse.urlencode(dict(query=q,format='json')))
    records=metadata['resultList']['result']
    if len(records)!=2 or {x['id']:doi(x['doi']) for x in records if x['source']=='MED'}!={citing:article,source:target}:raise ValueError('Check DOI and PMID pairs')
    rows=[]
    for page in range(1,101):
        result=fetch(api+'MED/'+citing+'/references?format=json&pageSize=100&page='+str(page))
        if str(result['request']['id'])!=citing or result['request']['source']!='MED':raise ValueError('Wrong citation list')
        batch=result.get('referenceList',{}).get('reference',[])
        rows.extend(batch)
        if len(rows)==int(result['hitCount']):break
        if not batch:raise ValueError('Reference list incomplete')
    else:raise ValueError('Too many references')
    order=[r.get('citedOrder') for r in rows if r.get('source')=='MED' and r.get('id')==source]
    m=fetch('https://api.crossref.org/works/'+parse.quote(article,safe='/'))['message']
    if doi(m['DOI'])!=article:raise ValueError('Wrong Crossref article')
    cross=[dict(position=i,key=x.get('key'),asserted=x.get('doi-asserted-by')) for i,x in enumerate(m.get('reference',[]),1) if x.get('DOI','').lower()==target]
    return dict(citing=article,cited=target,europe_pmc_positions=order,crossref_matches=cross,
        check='Compare with printed markers' if len(order)!=1 or len(cross)!=1 or order[0]!=cross[0]['position'] else 'Positions agree. Confirm the printed text.')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for key in ['citing_pmid','cited_pmid','citing_doi','cited_doi']:p.add_argument(key)
    a=p.parse_args()
    print(json.dumps(compare(a.citing_pmid,a.cited_pmid,a.citing_doi,a.cited_doi),indent=2))
