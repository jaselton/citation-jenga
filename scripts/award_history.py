"""Replay the two Jiang project histories. Reads public award summaries only."""
from project_links import query
import award_rows,json,re,hashlib,sys
from pathlib import Path
from datetime import date
from collections import Counter
TERMS=['Jiang','26338273',r'leu\.2015\.240','SAR[- ]?650984','isatuximab','pomalidomide','CD[- ]?38']
def screen(rows,expected,terms):
    if len(rows)!=len(expected) or {r['appl_id'] for r in rows}!=expected:raise ValueError('Partial abstract set')
    counts=Counter()
    hits=[]
    for row in sorted(rows,key=lambda r:r['appl_id']):
        text=row.get('abstract_text') or ''
        if text:counts[hashlib.sha256(text.encode('utf-8')).hexdigest()]+=1
        found=[t for t in terms if re.search(t,text,re.I)]
        if found:hits.append(dict(application=row['appl_id'],terms=found))
    return dict(rows=len(rows),available=sum(counts.values()),distinct=len(counts),terms=terms,hits=hits)
def replay(cache=None):
    award_rows.FIELDS.extend(['AwardNoticeDate','BudgetStart','BudgetEnd'])
    results=[]
    for core in ['P01CA078378','P50CA100707']:
        data=json.loads((cache/(core+'.json')).read_text()) if cache else award_rows.load(core,2010,2026)
        if data['meta']['total']!=len(data['results']):raise ValueError('Incomplete')
        parents=[]
        for row in data['results']:
            if row['subproject_id'] is not None:continue
            if row['core_project_num']!=core:raise ValueError('Unexpected core')
            parents.append(dict(application=row['appl_id'],number=row['project_num'],fy=row['fiscal_year'],
                notice=(row.get('award_notice_date') or '')[:10],start=(row.get('budget_start') or '')[:10],end=(row.get('budget_end') or '')[:10]))
        item=dict(core=core,checked=data['checked'],parents=parents,components=len(data['results'])-len(parents))
        if core=='P50CA100707':
            criteria=dict(data['criteria'],fiscal_years=list(range(2015,2027)))
            records=json.loads((cache/'all.json').read_text()) if cache else query('projects',criteria,fields=['ApplId','AbstractText','ProjectTitle','ProjectNum','FiscalYear','SubprojectId'])
            item['abstracts']=screen(records,{r['appl_id'] for r in data['results'] if r['fiscal_year']>=2015},TERMS)
        results.append(item)
    return dict(pmid='26338273',published='2015-09-04',retracted='2024-10-22',unresolved='R01050947',projects=results)
if __name__=='__main__':print(json.dumps(replay(Path(sys.argv[1]) if len(sys.argv)>1 else None),indent=2))
