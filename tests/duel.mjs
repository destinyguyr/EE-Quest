import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {handle,poolFor} from '../game/rooms.js'
import {quests} from '../game/quests.js'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync(new URL('../rooms.sql',import.meta.url),'utf8'))
const db={prepare(q){const s=sql.prepare(q);return {bind(...args){return {async run(){return {meta:s.run(...args)}},async first(){return s.get(...args)}}}}}}
let now=Date.now(),code
const [a,b,c]=[1,2,3].map(()=>crypto.randomUUID())
const call=(key,act,opts={})=>handle(db,{key,act,code,...opts},now)
for(let s of [0,1]){
 const room=await call(a,'create',{s,id:0})
 code=room.code
 assert.match(code,/^\d{6}$/)
 assert(!JSON.stringify(room).includes(a))
 assert.equal((await call(a,'start')).code,400)
 const [guest,blocked]=await Promise.all([call(b,'join'),call(c,'join')])
 assert(guest.paired);assert.equal(blocked.code,409)
 assert.equal((await call(c,'sync')).code,403)
 assert.equal((await call(b,'start')).code,400)
 const start=await call(a,'start')
 const submit=(key,step,answer,round=1)=>call(key,'answer',{step,answer,round})
 assert.equal((await submit(b,0,'0')).code,400)
 now=start.at+100
 assert.equal((await submit(a,0,'0')).miss[0],1)
 assert.equal((await submit(a,0,quests[s][0].steps[0].ans)).score[0],0)
 now+=2000
 for(const [i,step] of quests[s][0].steps.entries()){
    await Promise.all([submit(a,i,step.ans),submit(b,i,step.ans)])
    const current=await call(b,'sync')
    assert.equal(current.score[0],i+1)
    assert.equal(current.score[1],i+Number(!current.end))
    assert.deepEqual((await submit(a,i,step.ans)).score,current.score)
 }
 const end=await call(a,'sync')
 assert.equal(end.winner,0)
 await call(a,'again',{round:1})
 const next=await call(b,'again',{round:1})
 assert(next.id!==0&&next.s===s&&next.round===2)
 now=next.until+100
 assert.equal((await call(b,'sync')).winner,-1)
 await call(b,'leave')
 assert.equal((await call(a,'sync')).left,1)
 now+=130000
 assert.equal((await call(a,'sync')).code,404)
}
console.log('Both subjects passed including concurrent seats, duplicate steps, tie, rematch and expiry')
import {bank} from '../game/choices.js'
for(let s of [0,1])for(const mode of ['single','multi','mix']){
 assert.equal(bank[s].length,50)
 for(const q of bank[s]){
 assert.equal(q.opts.length,4)
 assert.equal(q.correct,[...new Set(q.correct)].sort().join(''))
 assert(q.why&&q.ask&&q.opts.every(Boolean)&&/^[ABCD]+$/.test(q.correct))
 assert.equal(q.type==='single',q.correct.length===1)
 }
 const room=await call(a,'create',{s,id:-1,mode})
 code=room.code
 const guest=await call(b,'join');assert.deepEqual(room.deck,guest.deck)
 assert.equal(new Set(room.deck).size,5)
 now=(await call(a,'start')).at+10
 for(const [step,k] of room.deck.entries()){
   const q=bank[s][k],answer=q.correct
   assert(mode==='mix'||q.type===mode)
   let r=await call(a,'pick',{step,answer,round:1})
   assert.equal(r.score[0],step+1)
   assert.deepEqual((await call(a,'pick',{step,answer,round:1})).score,r.score)
   now+=300
   r=await call(b,'pick',{step,answer:step===0&&mode!=='mix'?(answer==='A'?'B':'A'):answer,round:1})
   if(step===4){assert.equal(r.winner,0);assert.equal(r.reason,'quiz');assert.equal(r.score[1],mode==='mix'?5:4)}
 }
 await call(b,'again',{round:1})
 const next=await call(a,'again',{round:1});assert(!next.deck.some(id=>room.deck.includes(id)))
 now=next.at+100
 await call(a,'leave');assert.equal((await call(b,'sync')).winner,1)
}
console.log('6 quiz settings passed for both players')
for(const s of [0,1])for(const mode of ['single','multi','mix']){
 const ids=bank[s].map((q,i)=>i).filter(i=>mode==='mix'||bank[s][i].type===mode)
 assert.deepEqual(poolFor({s,mode,school:'中央'}),ids)
 let room=await call(a,'create',{school:'中央',s,id:-1,mode})
 code=room.code
 const guest=await call(b,'join')
 assert.deepEqual(guest.deck,room.deck)
 assert(!('school' in guest))
 let prior=[]
 now=(await call(a,'start')).at+10
 for(let round=1;round<=3;round++){
  assert.equal(room.s,s)
  assert.equal(room.mode,mode)
  assert.equal(room.round,round)
  assert.equal(new Set(room.deck).size,5)
  assert.notDeepEqual(prior,room.deck)
  assert(!prior.some(i=>room.deck.includes(i)))
  if(mode==='mix')for(const t of ['single','multi'])assert(room.deck.filter(k=>bank[s][k].type===t).length>=2)
  for(const [step,k] of room.deck.entries()){
   const q=bank[s][k],answer=q.correct
   assert(ids.includes(k))
   assert(mode==='mix'||mode===q.type)
   assert.equal((await call(a,'pick',{round,step,answer})).score[0],step+1)
   now+=200
   const result=await call(b,'pick',{round,step,answer})
   assert.equal(result.score[1],step+1)
   if(step===4)assert.equal(result.winner,0)
  }
  if(round===3)break
  prior=room.deck
  await call(a,'again',{round})
  room=await call(b,'again',{round})
  assert.deepEqual(room.deck,(await call(a,'sync')).deck)
  now=room.at+10
 }
}
console.log('Subject-only pools and 18 rounds including legacy requests passed')
const team=await call(a,'create',{s:0,id:0,hero:2})
code=team.code
assert.deepEqual(team.heroes,[2,0])
assert.deepEqual((await call(b,'join',{hero:4})).heroes,[2,4])
assert.deepEqual((await call(a,'sync')).heroes,[2,4])
await call(b,'leave')
assert.deepEqual((await call(c,'join',{hero:-77})).heroes,[2,0])
console.log('Synced player avatars and fallback passed')
