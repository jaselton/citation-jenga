import test from 'node:test'
import assert from 'node:assert/strict'
import {listed} from '../src/markers.js'
test('Separate visible numerical groups and skip inferred ranges',()=>{
 for(const text of ['62 63','[62, 63]','62;63','(62 63)','62 62 63'])assert.deepEqual(listed(text),[62,63])
 for(const text of ['62–63','62-65','Smith 2021','1.2','0',''])assert.deepEqual(listed(text),[])
})
