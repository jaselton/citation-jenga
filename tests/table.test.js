import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseTable,inspectTable,period,compareSeries} from '../src/table.js'
test('five copies with different IDs and interleaved comparator group',()=>{
 const rows=Array.from({length:180},(_,i)=>['A',String(i),String(i%36),'7'])
 rows.splice(4,0,['B','0','1','7'])
 const data={headers:['group','id','x','y'],rows}
 assert.equal(inspectTable(data,{group:0})[0].distinct,180)
 const [a,b]=inspectTable(data,{group:0,omit:[1]})
 assert.deepEqual([a.distinct,a.period,a.withAllFields,b.distinct],[36,36,180,1])
 assert.deepEqual(a.frequency,{5:36})
 assert.deepEqual(a.examples[0],[2,39,75,111,147])
})
test('incomplete sequences, reordered repeats and missing cells',()=>{
 for(const a of [[],[1],[1,2,1],[1,2,2,1]])assert.equal(period(a),null)
 assert.equal(period([1,1,1]),1)
 const [result]=inspectTable(parseTable('id,a,b\n1,,\n2,,\n3,0,\n4,0,'),{omit:[0]})
 assert.deepEqual([result.empty,result.distinct,result.period,result.blanks],[2,1,null,6])
})
test('quoted fields, embedded newline, UTF-8 BOM, no silent trimming',()=>{
 const t=parseTable('\uFEFFid,x\r\n1,"hello,\nworld"\r\n2, 1\r\n3,1\r\n')
 assert.equal(t.rows[0][1],'hello,\nworld')
 assert.equal(inspectTable(t,{omit:[0]})[0].distinct,3)
 assert.equal(parseTable('a\tb\n1\t2').rows[0][1],'2')
})
test('reject ambiguous files or no fields',()=>{
 for(const s of ['','A,A\n1,2','A,B\n1,2,3','A,B\n"unterminated,3','A,\n1,2'])assert.throws(()=>parseTable(s))
 assert.throws(()=>inspectTable(parseTable('x,y\n1,2'),{group:1,omit:[0]}))
})
test('equal blanks do not count and numbers are not rounded',()=>{
 const x=compareSeries(['1','2','','1.0','1'],['1','2','','1','1'])
 assert.deepEqual(x,{matches:3,missing:1,count:5,differences:[4],longest:2,start:1,end:2})
 assert.throws(()=>compareSeries(['1'],[]))
})
test('Separate low-variety repeats without exposing the underlying entries',()=>{
 const g=inspectTable(parseTable('A,B,C\n0,0,1\n0,0,1\nred,green,blue\nred,green,blue\n0,0,1\n,,\n'))[0]
 assert.deepEqual(g.repeatSummary,{extra:3,sparse:2,values:5,repeatedValues:5})
 assert.ok(!JSON.stringify(g).includes('green'))
})
