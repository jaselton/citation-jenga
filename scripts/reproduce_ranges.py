"""Read original PMC v1 supplements from a local directory, emitting aggregate comparisons only."""
from pathlib import Path
from hashlib import sha256
from math import isfinite
import sys,json
from openpyxl import load_workbook
from openpyxl.utils import range_boundaries

# Each range is prespecified. No rounding, alignment shifts, or approximate matching.
specs = [
 ('12343807','41467_2025_62788_MOESM9_ESM.xlsx','Figure 2',
  'Which comparison does Figure 2a describe?',
  'B through D match H through J for eight rows. The latter columns are labeled 4 Cit. The published caption names 3 Cit, in E through G. Column L reports the 4 Cit comparison. Ask which inputs and statistical contrasts produced that column before applying the finding to the caption.',
  [('B9:D16','H9:J16'),('B9:D16','E9:G16')]),
 ('7801686','41467_2020_20351_MOESM6_ESM.xlsx','Fig 8d',
  'Two control columns share 16 measurements',
  'The mesenchyme columns are labeled Ctrl CXCR1 and Ctrl Overlap. Check whether the plotted series came from this sheet and how overlap was defined.',
  [('J6:J21','N6:N21')]),
 ('9674829','41467_2022_34775_MOESM3_ESM.xlsx','Figure 1',
  'Two rows share seven nonzero values and a zero',
  'Panel A labels these rows D5Z1 and gapdh. The leading zero is shared by other rows too. Check the normalization and original plate map.',
  [('C7:J7','C34:J34'),('D7:J7','D34:J34')]),
 ('12399758','42003_2025_8678_MOESM3_ESM.xlsx','Figure 1A',
  'The comparison depends on the group',
  'Days 1–20 match across the first two pairs of columns under the same heading. Days 1–10 also match days 11–20 within the first pair. Across the two control groups, four cells differ. Check the timing of group assignment and the unit of observation.',
  [('B4:C23','D4:E23'),('B4:C13','B14:C23'),('B4:C23','F4:G23')]),
 ('12375736','42003_2025_8735_MOESM4_ESM.xlsx','Supplementary Figure 2',
  'Day 10 and day 12 match across six groups',
  'The first 25 positions cover five groups. Including the five PBS positions extends the comparison to 30. Check the measurement dates and whether earlier observations were carried forward.',
  [('D6:AB6','D7:AB7'),('AC6:AG6','AC7:AG7')]),
 ('9668832','41467_2022_34599_MOESM3_ESM.xlsx','Figure 4a',
  'The estimates and uncertainty column match',
  'The middle series has identical S2 and dS2 entries. The neighboring pairs have none. Check the fitted uncertainties and the file used to draw the error bars.',
  [('F5:F117','G5:G117'),('B5:B107','C5:C107'),('J5:J124','K5:K124')]),
]

def read(sheet, label):
    x,y,right,bottom=range_boundaries(label)
    values=list(sheet.iter_rows(min_col=x,min_row=y,max_col=right,max_row=bottom,values_only=True))
    if len(values)!=bottom-y+1 or any(len(r)!=right-x+1 for r in values):
        raise ValueError('Missing range '+label)
    if any(type(v) not in (int,float) or not isfinite(v) for r in values for v in r):
        raise ValueError('Expected only finite numbers in '+label)
    return values

def compare(sheet,a,b):
    left,right=read(sheet,a),read(sheet,b)
    if len(left)!=len(right) or len(left[0])!=len(right[0]):
        raise ValueError('Range shapes differ')
    return dict(a=a,b=b,count=len(left)*len(left[0]),
                matches=sum(x==y for r,t in zip(left,right) for x,y in zip(r,t)))

def inspect(root,spec):
    pmcid,name,key,title,note,pairs=spec
    pmc='PMC'+pmcid
    path=root/pmc/name
    book=load_workbook(path,read_only=True,data_only=False)
    try:
        return dict(pmc=pmc,source=f'https://pmc-oa-opendata.s3.amazonaws.com/{pmc}.1/{name}',
                    sha256=sha256(path.read_bytes()).hexdigest(),sheet=key,title=title,note=note,
                    pairs=[compare(book[key],a,b) for a,b in pairs])
    finally:
        book.close()

if __name__=='__main__':
    print(json.dumps([inspect(Path(sys.argv[1]),s) for s in specs], indent=2, ensure_ascii=False))
