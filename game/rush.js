export function freshRush(mode='single'){
 return {mode,bag:[],id:null,streak:0,points:0,down:0,life:3,hp:3,shield:false,seen:0,right:0,answer:'',picked:[],pause:false}
}
export function draw(r,bank,book){
 if(!r.bag.length){
  const entries=bank.map((_,i)=>i).filter(i=>r.mode==='mix'||bank[i].type===r.mode)
  // A weighted shuffle brings known weak points forward without repeating the same cards.
  r.bag=entries.map(id=>({id,key:Math.random()**(1/(1+Math.min(5,book[id]||0)))})).sort((a,b)=>b.key-a.key).map(v=>v.id)
  if(r.bag.length>1&&r.bag[0]===r.id)r.bag.push(r.bag.shift())
 }
 r.id=r.bag.shift();r.answer='';r.picked=[];r.pause=false
 if(r.hp===0){r.down++;r.hp=3}
 if(r.life===0)r.life=3
}
export function strike(r,q,answer,book){
 if(r.answer||!answer)return
 r.answer=answer;r.seen++
 if(answer===q.correct){
  r.streak++;r.right++
  const crit=r.streak%3===0,points=(crit?200:100)+Math.min(10,r.streak-1)*10
  r.points+=points;r.hp=Math.max(0,r.hp-(crit?2:1))
  if(crit)r.shield=true
  delete book[r.id]
  return {ok:true,points,crit,kill:!r.hp}
 }
 const blocked=r.shield
 book[r.id]=(book[r.id]||0)+1
 if(!blocked)r.life--
 r.shield=false;r.streak=0
 return {ok:false,blocked}
}
