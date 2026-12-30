import {heroId} from './heroes.js'
import {bank} from './choices.js'
import {quests} from './quests.js'
import {Formula} from './formula.js'
const ttl=45*60*1000, duration=10*60*1000
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
const init=()=>({at:0,end:0,winner:-1,reason:'',score:[0,0],miss:[0,0],again:[false,false],left:-1,locks:[0,0]})
export function poolFor({s,mode}){
 return bank[s].flatMap((q,i)=>mode==='mix'||q.type===mode?[i]:[])
}
function deal(r,prior=[]){
 if(r.mode==='proof')return
 let pool=poolFor(r)
 const pick=t=>{
  const remaining=pool.filter(i=>!t||bank[r.s][i].type===t)
  const fresh=remaining.filter(i=>!prior.includes(i))
  const eligible=fresh.length?fresh:remaining
  const k=eligible[random(eligible.length)];pool=pool.filter(x=>x!==k);return k
 }
 r.deck=r.mode==='mix'?[pick('single'),pick('multi'),pick('single'),pick('multi'),pick()]:Array.from({length:5},()=>pick())
 if(prior.length&&r.deck.every((k,i)=>prior[i]===k))r.deck.push(r.deck.shift())
 r.picks=[[],[]];r.done=[0,0]
}
const durationOf=r=>r.deck?300000:duration
function tally(r){
 if(r.score[0]!==r.score[1])return Number(r.score[1]>r.score[0])
 if(!r.deck||r.done[0]===r.done[1])return -1
 return (r.done[0]||Infinity)<(r.done[1]||Infinity)?0:1
}
const fail=(error,code=400)=>({error,code})
function finish(r,winner,reason,now){
 r.winner=winner;r.reason=reason;r.end=now
}
function view(code,r,who,rev,now,feedback={}){
 const {s,id,at,end,winner,reason,score,miss,again,left,round,locks}=r
 return {code,who,heroes:r.heroes??[5,5],s,id,at,end,winner,reason,score,miss,again,left,round,rev,now,mode:r.mode,deck:r.deck,picks:r.picks?.[who],answered:r.picks?.map(p=>p.length),until:at+durationOf(r),paired:!!r.keys[1],lock:locks[who],...feedback}
}
export async function handle(db,b,now=Date.now()){
 if(!b||typeof b.key!=='string'||!/^[-a-f0-9]{36}$/.test(b.key))return fail('連線識別碼無效，請重新進房。',403)
 const {key,act,code}=b
 if(act==='create'){
  if(![0,1].includes(b.s)||!Number.isInteger(b.id)||b.id< -1||b.id>=quests[b.s].length)return fail('請選擇科目和關卡。')
  const r={...init(),round:1,keys:[key,null],heroes:[heroId(b.hero),0],s:b.s,id:b.id<0?random(quests[b.s].length):b.id}
  r.mode=b.mode||'proof'
  if(!['proof','mix','single','multi'].includes(r.mode))return fail('題型不存在。')
  if(r.mode!=='proof'){
   const ids=poolFor(r)
   if(ids.length<5||(r.mode==='mix'&&['single','multi'].some(t=>ids.filter(k=>bank[r.s][k].type===t).length<2)))return fail('本科題數不足，請改選其他範圍。')
  }
  deal(r)
  await db.prepare('DELETE FROM rooms WHERE expires <= ?').bind(now).run()
  for(let n=0;n<6;n++){
   const pin=String(100000+random(900000))
   let res=await db.prepare('INSERT OR IGNORE INTO rooms(code,state,revision,expires) VALUES(?,?,1,?)').bind(pin,JSON.stringify(r),now+ttl).run()
   if(res.meta.changes)return view(pin,r,0,1,now)
  }
  return fail('暫時無法開房，請再試一次。',503)
 }
 if(typeof code!=='string'||!/^\d{6}$/.test(code))return fail('請輸入六位數房號。')
 for(let tries=0;tries<6;tries++){
  const row=await db.prepare('SELECT state, revision FROM rooms WHERE code=? AND expires>?').bind(code,now).first()
  if(!row)return fail('找不到房間，請確認房號或請房主重新開房。',404)
  const r=JSON.parse(row.state),rev=row.revision
  let i=r.keys.indexOf(key),dirty=false,feedback={}
  if(act==='join'&&i<0){
   if(r.left!==-1||r.at||r.keys[1])return fail('這個房間已滿或已關閉。',409)
   i=1;r.keys[1]=key;r.heroes??=[5,5];r.heroes[1]=heroId(b.hero);dirty=true
  }
  if(i<0)return fail('你已離開這個房間。',403)
  if(r.at&&!r.end&&now>=r.at+durationOf(r)){
   finish(r,tally(r),'timeout',r.at+durationOf(r));dirty=true
  }
  if(act==='leave'&&r.left===-1){
   dirty=true
   if(!r.at&&i===1){r.keys[1]=null;if(r.heroes)r.heroes[1]=0}
   else{
    r.left=i
    if(!r.end)finish(r,r.at?1-i:-1,'left',now)
   }
  }else if(act==='start'&&!r.at&&r.left===-1){
   if(i!==0||!r.keys[1])return fail('等朋友加入後，由房主開始。')
   r.at=now+4000;dirty=true
  }else if(act==='pick'&&r.deck&&r.round===b.round&&r.at&&!r.end&&b.step===r.picks[i].length&&b.step<r.deck.length){
   if(now<r.at)return fail('請等倒數結束。')
   const q=bank[r.s][r.deck[b.step]],a=b.answer
   if(typeof a!=='string'||!/^[A-D]{1,4}$/.test(a)||Array.from(new Set(a)).sort().join('')!==a||(q.type==='single'&&a.length!==1))return fail('請確認勾選的選項。')
   r.picks[i].push(a)
   if(a===q.correct)r.score[i]++
   else r.miss[i]++
   if(r.picks[i].length===r.deck.length)r.done[i]=now
   if(r.done.every(Boolean))finish(r,tally(r),'quiz',now)
   dirty=true
  }else if(act==='answer'&&!r.deck&&r.round===b.round&&r.at&&!r.end&&r.score[i]===b.step){
   if(now<r.at)return fail('倒數結束後就能攻擊。')
   if(now>=r.locks[i]){
    const q=quests[r.s][r.id]
    if(typeof b.answer!=='string'||b.answer.length>180)return fail('公式太長，請先化簡。')
    let good
    try{good=Formula.grade(q,r.score[i],b.answer)}catch(e){return fail(e.message)}
    if(good){
      r.score[i]++
      if(r.score[i]===q.steps.length)finish(r,i,'proof',now)
    }else{
      r.miss[i]++;r.locks[i]=now+1800
    }
    feedback.good=good;dirty=true
   }
  }else if(act==='again'&&r.round===b.round&&r.end&&r.left===-1){
    if(!r.again[i]){r.again[i]=true;dirty=true}
    if(r.again.every(Boolean)){
      Object.assign(r,init(),{at:now+4000,round:r.round+1,id:(r.id+1+random(quests[r.s].length-1))%quests[r.s].length})
      deal(r,r.deck)
    }
  }
  if(!dirty)return view(code,r,i,rev,now)
  const result=await db.prepare('UPDATE rooms SET state=?, revision=revision+1, expires=? WHERE code=? AND revision=?').bind(JSON.stringify(r),now+(r.left===-1?ttl:120000),code,rev).run()
  if(result.meta.changes)return view(code,r,i,rev+1,now,feedback)
 }
 return fail('房間正在同步，請稍後再試。',503)
}
