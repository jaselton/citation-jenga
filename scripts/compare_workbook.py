"""Compare the chart readings with the cited Zenodo version. Run with the XLSX file path."""
from pathlib import Path
import openpyxl,numpy as np,json,hashlib,sys
from scipy.stats import friedmanchisquare
def run(f):
    b=f.read_bytes()
    if hashlib.md5(b).hexdigest()!='c90a2d00b91f130101d9f652541a5368':raise ValueError('Check the file against Zenodo version 17702665.')
    sheet=openpyxl.load_workbook(f,data_only=True,read_only=True)['Sheet1']
    rows=list(sheet.values)
    assert [r[0] for r in rows[1:16]]==list(range(1,16))
    panels=json.loads((Path(__file__).resolve().parents[1]/'cases/plots.json').read_text())['rows']
    checks=[]
    for i,r in zip([1,2,3,4,14,15,16,17],panels):
        values=np.array([v[i]for v in rows[1:16]])
        mean=values.mean()
        sd=values.std(ddof=1)
        error=np.abs(values-r['values'])/r['perPixel']
        assert round(mean+sd,5)==r['line'] and max(error)<1.33
        checks.append(dict(column=chr(65+i),mean=float(mean),sd=float(sd),largestPixelError=float(max(error))))
    z=np.array([r[18:22] for r in rows[1:16]]).T
    delta=z[3]-z[1]
    test=friedmanchisquare(*z)
    return dict(source='https://doi.org/10.5281/zenodo.17702665',sha256=hashlib.sha256(b).hexdigest(),plots=checks,
        sample=dict(labels=rows[0][18:22],means=z.mean(axis=1).tolist(),changes=delta.round(6).tolist(),
        absolute=int((abs(delta)<=1).sum()),signed=int((delta<=1).sum()),mean=float(delta.mean()),
        friedman=float(test.statistic),p=float(test.pvalue)))
if __name__=='__main__':print(json.dumps(run(Path(sys.argv[1])),indent=1))
