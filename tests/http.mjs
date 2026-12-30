import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
const port=18243
const server=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],
  {env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']})
const origin='http://127.0.0.1:'+port
const call=async data=>{
  const r=await fetch(origin+'/api/duel',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)})
  assert.equal(r.status,200)
  return r.json()
}
try {
  await once(server.stdout,'data')
  const html=await (await fetch(origin)).text()
  assert(html.includes('data-rooms'))
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
  const loaded=new Set()
  async function visit(path){
    if (loaded.has(path)) return
    loaded.add(path)
    const r=await fetch(path)
    assert.equal(r.status,200,path)
    const source=await r.text()
    for(const [,mod] of source.matchAll(/from ['"](\.\/[^'"]+\.js)['"]/g)){
      await visit(new URL(mod,path).href)
    }
  }
  for(const [,mod] of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g))await visit(new URL(mod,origin).href)
  assert.equal(loaded.size,9)
  assert.equal((await fetch(origin+'/server.mjs')).status,404)
  const a=crypto.randomUUID(),b=crypto.randomUUID()
  const {code}=await call({key:a,act:'create',s:0,id:0,mode:'mix'})
  assert((await call({act:'join',code,key:b})).paired)
  const room=await call({key:a,act:'start',code})
  assert.equal(room.deck.length,5)
  assert.deepEqual((await call({key:b,act:'sync',code})).deck,room.deck)
  console.log('HTTP assets and two-player room sync passed')
} finally {server.kill()}
