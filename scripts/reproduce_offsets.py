"""Run the application JATS checker and verify source table labels against the printed PDF."""
import sys
from pathlib import Path
sys.path=[s for s in sys.path if not s.endswith('/tests')]
from playwright.sync_api import sync_playwright
import hashlib,json,re,fitz
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    t=browser.new_page()
    for file in ['reconcile','offsets']:
        t.add_script_tag(content='{'+(root/('src/'+file+'.js')).read_text().replace('export function','function')+';Object.assign(window,{'+('readArticle' if file=='reconcile' else 'checkOffsets')+'})}')
    result=t.evaluate('''xml=>{const a=readArticle(xml);return checkOffsets(a.tables[0],a.refs,0)}''',Path(sys.argv[1]).read_text())
    browser.close()
pdf=fitz.open(sys.argv[2])
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
for row in result['rows']:
    if row.get('skip'):continue
    p=pdf[5 if row['row']<43 else 6]
    ok=False
    for word in p.get_text('words'):
        if word[4]!='['+str(row['printed'])+']':continue
        # Wrapped names continue onto the next line in the first column.
        line=''.join(x[4]for x in p.get_text('words')if word[1]-2.3<=x[1]<=word[1]+11 and x[0]<166)
        if norm(row['label'])in norm(line):ok=True
    if not ok:raise ValueError(row['label']+' needs visual verification')
    row['page']=p.number+1
    row.pop('title')
    for hit in row['hits']:hit.pop('title')
result['hashes']=[hashlib.sha256(Path(x).read_bytes()).hexdigest() for x in sys.argv[1:3]]
print(json.dumps(result,ensure_ascii=False,indent=1))
