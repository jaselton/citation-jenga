"""Recheck the public supplement locally. Only aggregate counts are emitted."""
import collections
import hashlib
import json
import pathlib
import sys
from openpyxl import load_workbook

URL = 'https://pmc-oa-opendata.s3.amazonaws.com/PMC11758384.1/41598_2025_87594_MOESM1_ESM.xlsx'
EXPECTED = '5995e306b40d1823cb385cc675fbba8685f18ed2d3b45b2ec30261ca78d70d78'

def check(path):
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != EXPECTED:
        raise ValueError('Different file version. Compare versions before drawing conclusions.')
    book = load_workbook(path, read_only=True, data_only=False)
    sheet = book.active
    rows = sheet.iter_rows()
    header = [cell.value.strip() for cell in next(rows)]
    assert header[0] == 'Group' and header[-1] == 'ID' and len(header) == 27
    groups = collections.defaultdict(list)
    for row in rows:
        if any(c.data_type == 'f' for c in row):
            raise ValueError('Formula encountered. Check cached values separately.')
        values = tuple(c.value for c in row)
        groups[values[0]].append(values[1:])
    book.close()
    summary = []
    for key, data in sorted(groups.items()):
        profiles = [r[:-1] for r in data]
        counts = collections.Counter(profiles)
        # Smallest exact repeating unit covering the entire within-group sequence.
        periods = [k for k in range(1, len(data)//2+1)
                   if len(data)%k == 0 and profiles[:k]*(len(data)//k) == profiles]
        summary.append(dict(group=key, rows=len(data), distinctIDs=len(set(r[-1] for r in data)),
                            withID=len(set(data)), distinct=len(counts),
                            blankCells=sum(v is None for r in profiles for v in r),
                            frequency=dict(collections.Counter(counts.values())),
                            period=min(periods, default=None)))
    return dict(source=URL, sha256=digest, doi='10.1038/s41598-025-87594-4',
                compared=header[1:-1], groups=summary)

if __name__ == '__main__':
    print(json.dumps(check(pathlib.Path(sys.argv[1])), indent=2))
