from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,csv,io
def upload(data,name='local.csv'):
 t.set_input_files('#file',{'name':name,'mimeType':'text/csv','buffer':data})
 t.wait_for_selector('#settings')
 if not t.locator('#profiles').evaluate('e=>e.open'):t.click('#profiles summary')
 t.click('#similar')
 return t.inner_text('#similarOut')
with sync_playwright()as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':360,'height':820})
 t.set_default_timeout(8000)
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url)if not r.url.startswith('file:')else None)
 t.goto(Path('orchid.html').resolve().as_uri())
 with t.expect_download()as dl:t.click('#csv')
 blob=dl.value.path().read_bytes()
 t.goto(Path('lab.html').resolve().as_uri()+'#table')
 assert '24 pairs · 36 distinct rows' in upload(blob)
 with t.expect_download()as dl:t.click('#saveProfiles')
 s=dl.value.path().read_text()
 r=json.loads(s)
 assert len(r['pairs'])==24 and r['laterRecords']==20
 assert 'Measurement' not in s and 'local.csv' not in s and '0.045938' not in s
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.fill('#spread','0.001')
 assert t.is_hidden('#saveProfiles')and t.inner_text('#similarOut')==''
 t.click('#similar')
 assert '0 pairs · 0 distinct' in t.inner_text('#similarOut')
 t.fill('#spread','0.08')
 t.click('#similar')
 t.select_option('#group','0')
 assert t.is_hidden('#saveProfiles')
 t.click('#clear')
 assert t.inner_text('#similarOut')==''
 if len(sys.argv)>1:
  from openpyxl import load_workbook
  w=load_workbook(sys.argv[1],data_only=True)
  for idx,count,start in [(1,45,4),(3,95,3)]:
   rows=[r[start:]for r in list(w.worksheets[idx].values)[1:] if any(v is not None for v in r)]
   a=io.StringIO()
   csv.writer(a).writerows([list(range(len(rows[0]))),*rows])
   report=upload(a.getvalue().encode())
   assert str(count)+' of '+str(count)+' rows eligible' in report and '0 pairs · 0 distinct' in report,report
   t.click('#clear')
 assert not errors and not requests,(errors,requests)
 b.close()
 print('Local CSV transfer, row exclusions, export privacy and invalidation passed')
