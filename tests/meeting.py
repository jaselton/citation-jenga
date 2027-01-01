"""Offline end-to-end check. Optional output directory receives the sample PDF."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, tempfile, subprocess
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
 b=p.chromium.launch(channel='chrome',args=['--disable-webgl'])
 t=b.new_page()
 t.set_default_timeout(9000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 t.add_init_script("""window.print=()=>{window.proof=document.querySelector('#briefPage').cloneNode(true).outerHTML}
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.copied=v}})""")
 def check(page):
  page.click('#meeting')
  return page.input_value('#brief')
 def paper():
  t.evaluate('''()=>{const el=document.querySelector('#briefPage');const tmp=document.createElement('div');tmp.innerHTML=window.proof;el.style.fontSize=tmp.firstChild.style.fontSize;el.querySelector('#briefBody').innerHTML=tmp.querySelector('#briefBody').innerHTML;document.body.classList.add('printingBrief')}''')
  for fmt in ['A4','Letter']:
   path=Path(tmp)/'report.pdf'
   t.pdf(path=path,format=fmt,prefer_css_page_size=True)
   data=subprocess.check_output(['pdftotext',str(path),'-']).decode()
   assert data.count(chr(12))==1 and 'Screening alone' in data and 'Dear' not in data and 'PRIVATE' not in data,data[:90]
  t.evaluate("document.body.classList.remove('printingBrief')")
  return path
 t.goto(Path('investigate.html').resolve().as_uri())
 t.fill('#search','NOMATCH')
 s=check(t)
 assert '175 citing' in s and '18 claims' in s and '49 are still' in s and '31735560' in s
 t.select_option('#recipient','Provost')
 assert 'Dear Provost' in t.input_value('#letter')
 t.fill('#letter','PRIVATE')
 t.click('#copyLetter')
 assert t.evaluate('window.copied')=='PRIVATE'
 t.click('#printBrief')
 pdf=paper()
 if len(sys.argv)>1:(Path(sys.argv[1])/'Citation-Jenga-Meeting-Summary.pdf').write_bytes(pdf.read_bytes())
 t.fill('#brief','a\n'*120)
 t.click('#printBrief')
 assert 'shorten' in t.inner_text('#draftStatus')
 t.click('#doneMeeting')
 assert not t.input_value('#brief') and not t.input_value('#letter')
 t.click('#share')
 t.wait_for_function("document.querySelector('#shareURL').value.length>0")
 link=t.input_value('#shareURL')
 assert '/replay-v1.1.html#' in link
 t.goto(Path('replay-v1.1.html').resolve().as_uri()+'#'+link.split('#')[1])
 assert '18 claims' in check(t)
 t.click('#doneMeeting')
 t.set_viewport_size({'width':320,'height':740})
 for sample in ['40019790','40192608','example:trials']:
  t.click('[data-demo="'+sample+'"]')
  t.wait_for_selector('#meeting')
  if sample=='example:trials':t.select_option('[aria-label="Omit study"]','2')
  s=check(t)
  if sample=='example:trials':assert 'Neale' in s and '95% CI' in s,s
  assert t.eval_on_selector('#meetingDialog','e=>e.scrollWidth<=e.clientWidth')
  t.click('#printBrief')
  assert not t.inner_text('#draftStatus')
  paper()
  t.click('#doneMeeting')
 t.set_input_files('#file',dict(name='PRIVATE.csv',mimeType='text/csv',buffer=b'id,value\nPRIVATE,12\nb,12\nc,1'))
 t.wait_for_selector('#meeting')
 t.fill('[aria-label="Record to omit"]','2')
 t.press('[aria-label="Record to omit"]','Tab')
 s=check(t)
 assert 'record 2' in s and 'from 1 to 0' in s and 'PRIVATE' not in t.input_value('#letter'),s
 t.fill('#brief','<img src="x">')
 t.click('#copyBrief')
 assert t.evaluate('window.copied')=='<img src="x">'
 t.click('#printBrief')
 assert '&lt;img' in t.evaluate('window.proof')
 t.keyboard.press('Escape')
 assert t.input_value('#brief')==''
 assert not errors,errors
 print('Meeting, privacy, copy, replay, mobile, print and selection checks passed.')
 b.close()
