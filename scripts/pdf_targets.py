"""Find occurrences of a literal label and any internal PDF page links overlapping its number.
python3 scripts/pdf_targets.py article.pdf "Fig. 2b" "Fig. 3a"
Requires PyMuPDF. Local text and link inspection only. No OCR, network calls or PDF actions.
"""
import argparse,hashlib,json
from pathlib import Path
import fitz

def inspect(path,labels):
    found=[]
    with fitz.open(path) as pdf:
        if not pdf.is_pdf or pdf.needs_pass:
            raise ValueError("Use an unlocked PDF")
        for page in pdf:
            chars=[(fitz.Rect(c['bbox']),c['c']) for block in page.get_text('rawdict',flags=fitz.TEXTFLAGS_RAWDICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks'] for line in block.get('lines',[]) for span in line['spans'] for c in span['chars']]
            links=page.get_links()
            for label in labels:
                for box in page.search_for(label):
                    internal=set(); names=set()
                    for link in links:
                        dest=link.get('page',-1)
                        if link.get('kind') not in (fitz.LINK_GOTO,fitz.LINK_NAMED) or not 0<=dest<len(pdf):
                            continue
                        overlap=box & link['from']
                        if not overlap.is_empty and overlap.width>1 and overlap.height>1:
                            internal.add(dest+1)
                            if link.get('nameddest'):names.add(link['nameddest'])
                    found.append(dict(search=label,printed=''.join(c for r,c in chars if (r.tl+r.br)*.5 in box).strip(),named=sorted(names),
                         page=page.number+1,rect=[round(n,2) for n in box],destinations=sorted(internal)))
    return dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(),hits=found,
                caution='Check every rectangle against the PDF. Substrings, split lines and alternate encodings may give extra or missing hits. Destinations are overlapping local page links. A shared page is insufficient to verify the linked panel.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf',type=Path)
    parser.add_argument('labels',nargs='+')
    args=parser.parse_args()
    print(json.dumps(inspect(args.pdf,args.labels),ensure_ascii=False,indent=2))
