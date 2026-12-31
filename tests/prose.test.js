import assert from 'node:assert/strict'
import test from 'node:test'
import {prose} from '../src/prose.js'
test('Adjacent tests retain precision, check effect sizes, and separate conflicting prose',()=>{
 const [a,b,c,d]=prose('F(1.79,10.75) = 1.10, p = 0.38, ηp2 = 0.16; F(1.79,10.75) = 1.1, p = 0.36.\nF(1,7) = 0.19, p = 0.97, ηp² = 0.01. Z=2.10, p=0.03')
 assert.equal(a.result.verdict,'Values disagree')
 assert.ok(a.roundedDf&&a.eta.agrees)
 assert.equal(b.result.verdict,'Values can agree')
 assert.equal(c.line,2)
 assert.equal(c.eta.agrees,false)
 assert.equal(c.eta.center.toFixed(4),'0.0264')
 assert.equal(d.result.center.toFixed(5),'0.03573')
})
test('Skip ambiguous formulas, chromosomal notation, exponents, percentages and split paragraphs',()=>{
 for(const x of ['t(4;14)','F(2)=4,p=.05','t(2,5)=2,p=.02','t=1.1,p=.2','z=3,\np=0.1','Z=2,p=1.2e-3','z=2,p=1.2 × 10−3','z=2,p=1.4%','z=2,p=0,023','z=2,p=0.05%'])assert.deepEqual(prose(x),[],x)
 assert.equal(prose('χ2 = 3.71, df = 2, p = 0.16.')[0].result.verdict,'Values can agree')
 assert.equal(prose('Z = −1.96, P = .025')[0].oneSided[0],'lower')
})
