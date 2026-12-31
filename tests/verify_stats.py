"""Independent numerical check for the fixed seven-row example. Requires NumPy and SciPy."""
import numpy as np
from scipy.stats import norm
import json,subprocess
data=np.array([[151,2649,178,2643],[154,12927,187,12944],[242,10661,210,10649],
               [30,2558,30,2550],[63,1345,72,1341],[24,1665,11,830],[344,18176,382,18106]],dtype=float)
js=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {influence,D} from './src/stats.js';console.log(JSON.stringify(influence(D)))"]))
for i,out in enumerate([js['baseline']]+js['scenarios']):
    a,n,c,m=(data if not i else np.delete(data,i-1,axis=0)).T
    logrr=np.log(a/n)-np.log(c/m)
    variance=(1-a/n)/a+(1-c/m)/c
    weight=1/variance
    center=np.log(np.average(np.exp(logrr),weights=c*n/(n+m)))
    q=weight @ (logrr-center)**2
    tau2=max(0,(q-len(a)+1)/(weight.sum()-np.average(weight,weights=weight)))
    w=1/(variance+tau2)
    mean=np.average(logrr,weights=w)
    se=w.sum()**-.5
    target=np.exp(mean+np.array([-1.96,0,1.96])*se)
    np.testing.assert_allclose([out[k] for k in ('lo','rr','hi')],target,rtol=1e-11)
    np.testing.assert_allclose([out['q'],out['tau']],[q,tau2],atol=1e-11)
    assert abs(out['p']-2*norm.sf(abs(mean/se)))<2e-7
print('Independent numerical comparison passed for baseline and seven omissions.')
