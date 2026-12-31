import {test} from 'node:test'
import assert from 'node:assert/strict'
import {referenceMatch} from '../src/references.js'
const source={id:'123',doi:'10.1234/test',title:'A long title for a clinical trial: Results'}
test('conflicting identifiers override title and other positives',()=>{
 assert.equal(referenceMatch(source,[['pmid','999']],source.title),'')
 assert.equal(referenceMatch(source,[['doi',source.doi],['pmid','999']],source.title),'')
 assert.equal(referenceMatch(source,[['pii',source.doi]],''),'')
 assert.equal(referenceMatch(source,[['DOI','https://doi.org/10.1234/TEST']],''),'identifier')
})
test('fallback remains explicitly weaker than an identifier',()=>{
 assert.equal(referenceMatch(source,[],source.title.toUpperCase()),'title only')
 assert.equal(referenceMatch({title:'Review'},[],'review'),'')
 assert.equal(referenceMatch({id:'123',title:source.title},[['doi','10.1234/test']],source.title),'')
})
