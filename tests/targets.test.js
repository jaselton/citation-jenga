import test from 'node:test'
import assert from 'node:assert/strict'
import {targetKey} from '../src/targets.js'
test('Panel lists can identify a single figure',()=>{
 for(const s of ['Extended Data Fig. 6i,j','Extended Data Figure 6.','Extended Fig. 6 h-k'])assert.deepEqual(targetKey(s),['extended','figure',6])
 assert.deepEqual(targetKey('6G,H','fig'),['main','figure',6])
 assert.deepEqual(targetKey('Table S2'),['supplement','table',2])
 assert.deepEqual(targetKey('2','table'),['main','table',2])
})
test('Ambiguous labels do not generate a single figure number',()=>{
 for(const s of ['Figures 2–4','Fig. 2a, 3b','2.3','Table 4,5','Fig. 4 and 5','6G,H'])assert.equal(targetKey(s),null)
})
