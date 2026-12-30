import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {handle} from './game/rooms.js'

const port=Number(process.env.PORT || 8080)
const read = name => readFileSync(new URL(name,import.meta.url),'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('rooms.sql'))
// Adapt SQLite statements to the room handler. Keep all sessions in memory.
const db={prepare(query){
  const statement=sql.prepare(query)
  return {bind(...args){
    return {run:()=>({meta:statement.run(...args)}),first:()=>statement.get(...args)}
  }}
}}
const pages=new Map([
  ['/index.html',['text/html',read('index.html').replace('<body>','<body data-rooms>')]],
  ['/style.css',['text/css',read('style.css')]]
])
for(const file of ['play','battle','choices','formula','heroes','quests','rush','sound']){
  const path='game/'+file+'.js'
  pages.set('/'+path,['text/javascript',read(path)])
}
const server=createServer(async (req,res)=>{
  function reply(code,type,body){
    res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(body)
  }
  const error=(code,message)=>reply(code,'application/json',JSON.stringify({error:message}))
  const path=req.url.split('?')[0]
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return error(403,'限本機使用。')
  if(req.method==='GET'){
    const page=pages.get(path==='/'?'/index.html':path)
    return page?reply(200,...page):error(404,'找不到頁面。')
  }
  if(req.method!=='POST'||path!=='/api/duel')return error(405,'不支援的操作。')
  if(req.headers.origin!=='http://'+req.headers.host ||
     req.headers['content-type']?.split(';')[0]!=='application/json')return error(403,'請從遊戲內操作。')
  try {
    let text=''
    req.setEncoding('utf8')
    for await (const part of req){
      text+=part
      if(text.length>1500)return error(413,'輸入過長。')
    }
    const result=await handle(db,JSON.parse(text))
    reply(result.error?result.code:200,'application/json',JSON.stringify(result))
  }catch { error(400,'請確認輸入。') }
})
server.listen(port,'127.0.0.1',()=>console.log('EE Quest → http://127.0.0.1:'+port+'/'))
