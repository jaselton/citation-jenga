import {test} from 'node:test'
import assert from 'node:assert/strict'
import {trialNames} from '../src/named-trials.js'
test('Names preserve trial numbers and omit substrings',()=>{
 assert.deepEqual(trialNames('DREAMM–2 and DREAMM-7, CARTITUDE-4 and DREAMM-20'),['DREAMM-2','DREAMM-7','CARTITUDE-4'])
 assert.deepEqual(trialNames('ICARIA‐MM / ICARIAMM and IKEMA'),['ICARIA','IKEMA'])
 assert.deepEqual(trialNames('trials—GRIFFIN [8]'),['GRIFFIN'])
 assert.deepEqual(trialNames('Bellini trial vs. OPTIMISMM'),['BELLINI','OPTIMISMM'])
 assert.deepEqual(trialNames('trials—GRIFFIN [8]'),['GRIFFIN'])
 assert.deepEqual(trialNames('Bellini et al. MAIAX or ASPIRE-9'),[])
})
