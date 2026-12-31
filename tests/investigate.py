"""Run with python3 tests/investigate.py [output-directory] [optional PDF XML XLSX]."""
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json,sys
def office(parts):
    out=BytesIO()
    with ZipFile(out,'w')as z:
        for k,v in parts.items():z.writestr(k,v)
    return out.getvalue()
def file(name,buffer):
    return dict(name=name,mimeType='application/octet-stream',buffer=buffer.encode()if isinstance(buffer,str)else buffer)
def rail(t,v):
    t.locator('#rail').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))}",v)
with sync_playwright()as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':1360,'height':1020})
    errors=[];net=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('request',lambda r:net.append(r.url)if r.url.startswith('http')else None)
    t.set_default_timeout(24000)
    t.goto(Path('investigate.html').resolve().as_uri())
    def loaded():
        t.wait_for_function("!document.querySelector('#submit').disabled")
        assert t.is_visible('#report'),t.inner_text('#status')
    loaded()
    assert t.is_visible('#tower')and'175'in t.inner_text('#stats')
    if len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/investigator.jpg',quality=89)
    rail(t,1000)
    assert '18 claims lost' in t.inner_text('#effect')
    t.click('#reset')
    assert '18 claims rely' in t.inner_text('#effect')
    t.fill('#search','Attal M')
    assert 'Attal M'in t.inner_text('#entries')
    t.click('[data-demo="40192608"]');loaded()
    t.click('#pull')
    t.wait_for_function("Number(document.querySelector('#rail').value)>0")
    t.click('#reset')
    rail(t,1000)
    assert '2 claims lost' in t.inner_text('#effect')
    for w in [320,375,390,768,1024]:
        t.set_viewport_size({'width':w,'height':850})
        assert t.evaluate('document.body.scrollWidth<=innerWidth'),w
        if w==390 and len(sys.argv)>1:t.screenshot(path=sys.argv[1]+'/investigator-mobile.jpg',quality=85)
    t.click('[data-demo="example:trials"]');loaded()
    orig=t.inner_text('#stats')
    t.select_option('[aria-label="Omit study"]','2')
    rail(t,1000)
    assert t.inner_text('#stats')!=orig and'Neale'in t.inner_text('#effect')
    t.click('#reset')
    assert t.inner_text('#stats')==orig
    def load(v):
        t.set_input_files('#file',v)
        loaded()
    load(file('study.csv','id,r,n,p\n1,0.90,20,0.90\n2,0.90,20,0.90\n3,0.56,18,0.02'))
    assert 'Pearson correlation'in t.text_content('#entries')
    rail(t,1000)
    assert 'from 1 to 0'in t.inner_text('#legend')
    with t.expect_download()as dl:t.click('#save')
    log=json.loads(dl.value.path().read_text())
    assert log['simulation']['remainingMatches']==0
    t.click('#clear')
    assert not t.is_visible('#report')and not t.text_content('#entries')
    load(file('test.tsv','id\tvalue\nA\t1\nB\t1'))
    assert '1 extra'in t.text_content('#entries')
    load(file('test.txt','<img src="https://example.org/evil"> t(38) = 2.50, p = .98'))
    assert 'Values disagree'in t.text_content('#entries')
    load(file('test.docx',office({'word/document.xml':'<w:document xmlns:w="urn:word"><w:p><w:t>t(38) = 2.50, p = .98</w:t></w:p></w:document>'})))
    assert 'Values disagree'in t.text_content('#entries')
    matrix='<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>Data</t></is></c></row><row><c r="A2"><v>1</v></c></row><row><c r="A3"><v>1</v></c></row></sheetData></worksheet>'
    load(file('test.xlsx',office({'xl/worksheets/sheet1.xml':matrix,'xl/worksheets/sheet2.xml':matrix})))
    assert t.locator('#choose option').count()==2
    load(file('test.xml','<article><front><article-meta><title-group><article-title>Test</article-title></title-group></article-meta></front><body><p>t(38) = 2.50, p = .98 <xref ref-type="fig" rid="f2">Fig. 1</xref></p></body></article>'))
    assert 'Missing target' in t.text_content('#entries')
    for name in sys.argv[2:]:
        load(name)
        with t.expect_download()as dl:t.click('#save')
        facts=json.loads(dl.value.path().read_text())['findings']
        check={'.pdf':'Embedded PDF images','.xml':'Article number conflict','.xlsx':'Measurement profiles'}[Path(name).suffix]
        assert any(check in x['title'] for x in facts),check
        print(name,len(facts),[x['detail'][:95]for x in facts if check in x['title']][:1])
    t.set_input_files('#file',file('bad.xml','<!DOCTYPE foo [<!ENTITY test "x">]><article/>'))
    t.wait_for_selector('#status.error')
    assert not net and not errors,(net,errors)
    t.route('https://**/*',lambda route:route.abort())
    t.fill('#query','10.1038/leu.2015.240');t.click('#submit');loaded()
    assert '175'in t.inner_text('#stats')and 'Gaps'in t.inner_text('#filters')
    t.fill('#query','bad-id');t.click('#submit');t.wait_for_selector('#status.error')
    assert not errors,errors
    print('Offline tower, timeline, search, 7 formats, sensitivity, export, mobile, lookup fallback and unsafe XML rejection passed.')
    b.close()
