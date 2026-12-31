"""Supply the three unzipped CSVs named by uploader, card.json and edu.xml as described in README."""
import sys,json,hashlib
from pathlib import Path
from xml.etree import ElementTree as ET
from scipy import stats
import pandas as pd
root=Path(sys.argv[1])
def file(key):
    return root/(key+'.csv')
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
a,b,c=['lainguyn123','mitgandhi10','nikhil7280']
data=pd.read_csv(file(a))
other=pd.read_csv(file(b))
card=json.loads((root/'card.json').read_text())
assert 'dataset is synthetic' in card['description'] and file(b).read_bytes()==file(c).read_bytes()
doc=ET.parse(root/'edu.xml')
assert any(x.text=='10.1038/s41598-025-12353-4' for x in doc.findall('.//article-id'))
def examples(index,frame):
    rows=doc.findall('.//table-wrap')[index-1].findall('.//tbody/tr')
    assert len(rows)==5
    count=0
    for i,tr in enumerate(rows):
        row=[''.join(cell.itertext()).strip() for cell in tr]
        assert int(row[0])==i and list(map(str,frame.iloc[i]))==row[1:]
        count+=len(row)-1
    return count
def analyze(d):
    t=stats.ttest_ind(*(d.Exam_Score[d.Internet_Access==x] for x in ['Yes','No']),equal_var=True)
    f=stats.f_oneway(*(d.Exam_Score[d.School_Type==x] for x in ['Public','Private']))
    return dict(n=len(d),t=float(t.statistic),p_t=float(t.pvalue),F=float(f.statistic),p_F=float(f.pvalue))
complete=analyze(data.dropna())
assert abs(complete['t']-4.08756319841647)<1e-12 and abs(complete['F']-.7531963873423186)<1e-12
assert not data[['Internet_Access','School_Type','Exam_Score']].isna().any().any()
print(json.dumps(dict(
    csv_sha256={key:digest(file(key)) for key in (a,b,c)},
    source_card_updated=card['lastUpdated'],
    study_1=dict(doi='10.62486/mo202551',locator='p. 3',selected=analyze(data),complete=complete,
        blanks={k:int(n) for k,n in data.isna().sum().items() if n}),
    study_2=dict(doi='10.1038/s41598-025-12353-4',xml_sha256=digest(root/'edu.xml'),
        table3_equal_cells=examples(3,other),
        table6_equal_cells=examples(6,data.iloc[:,[0,1,2,3,4,18,19]]),
        first_dataset=dict(n=len(other),distinct=len(other.drop_duplicates()),rows_in_repeated_profiles=int(other.duplicated(keep=False).sum()),extra_copies=int(other.duplicated().sum()),mean_hours=float(other.iloc[:,0].mean())))
),indent=2))
