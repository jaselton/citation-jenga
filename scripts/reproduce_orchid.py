"""Verify the source, rebuild all three cases in memory, and check every field."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SHA = 'da0a343db3f0c80cbd72291a5e9781b15ef43c83ca4f244a2d5bde1522d6a7bf'


def compare(a, b, path='$'):
    if type(a) is not type(b):
        raise ValueError(f'{path} changed type')
    if isinstance(a, dict):
        if a.keys() != b.keys():
            raise ValueError(f'{path} changed keys')
        return sum(compare(a[k], b[k], f'{path}.{k}') for k in a)
    if isinstance(a, list):
        if len(a) != len(b):
            raise ValueError(f'{path} changed length')
        return sum(compare(x, y, f'{path}[{i}]') for i, (x, y) in enumerate(zip(a, b)))
    if isinstance(a, float):
        if math.isfinite(a) and math.isfinite(b) and math.isclose(a,b,rel_tol=1e-10,abs_tol=1e-12):
            return 1
    elif a == b:
        return 1
    raise ValueError(f'{path} expected {a!r}, got {b!r}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('workbook', type=Path)
    source = parser.parse_args().workbook.resolve()
    if hashlib.sha256(source.read_bytes()).hexdigest() != SHA:
        parser.error('Workbook differs from Data S2. Check the source version before continuing.')
    print('Verified Data S2', SHA, flush=True)
    subprocess.run([sys.executable, '-I', 'tests/orchid_source.py', source], cwd=ROOT, check=True)
    for name in ['orchid_outcomes', 'orchid_reference', 'orchid']:
        case = ROOT / 'cases' / (name.replace('_', '-') + '.json')
        print('Rebuilding', case.name, flush=True)
        result = subprocess.check_output([sys.executable, '-E', 'scripts/'+name+'.py', source], cwd=ROOT)
        print(compare(json.loads(case.read_bytes()), json.loads(result)), 'values agree', flush=True)


if __name__ == '__main__':
    main()
