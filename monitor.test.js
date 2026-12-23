import test from 'node:test'
import assert from 'node:assert/strict'
import {monitor,subscribe} from './monitor.js'
const a = '1'.repeat(32), b = 'So11111111111111111111111111111111111111112'
test('one subscription per unique address',()=>{
  assert.equal(subscribe([a,b,a]).length,2)
  assert.throws(()=>subscribe(['invalid']))
})
test('route out of order acknowledgments and deduplicate per wallet',()=>{
  const events = []
  const receive = monitor(subscribe([a,b]),e=>events.push(e))
  receive({id:1,result:0})
  receive({id:0,result:4})
  for (const subscription of [0,0,4]) receive({method:'logsNotification',params:{subscription,
    result:{context:{slot:42},value:{signature:'sig',err:{}}}}})
  assert.deepEqual(events.map(e=>e.wallet),[b,a])
  assert.equal(events[0].status,'failed')
  assert.throws(()=>receive({error:{code:400}}))
})
