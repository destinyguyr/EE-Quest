import {sound} from './sound.js'
import {freshRush,draw,strike} from './rush.js'
import {heroes,heroId} from './heroes.js'
import {bank,sources} from './choices.js'
const types={mix:'單選＋多選',single:'單選題',multi:'多選題',proof:'公式推導'}
import {quests} from './quests.js'
import {Formula} from './formula.js'
import {battle} from './battle.js'
'use strict'
const $=id=>document.getElementById(id),F=Formula,subjs=['電子學','電磁學']
const paths={music:'M9 17V5l12-3v13M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',wave:'M2 12q5-17 10 0t10 0 M2 18h20',map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',book:'M12 6C8 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-6-1-10 2v15',help:'M22 12a10 10 0 1 1 -20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.1',bulb:'M8 16q0-1-2-4a7 7 0 1 1 12 0q-2 3-2 4zM9 19h6m-5 3h4',sword:'M4 20l6-6M4 11l9 9M8 13L17 3l4 0v4L11 16M3 18l3 3',again:'M3 11a9 9 0 1 1 2 7M3 4v7h7',history:'M4 5h16v14H4zM7 9h10M7 13h7',keyboard:'M2 5h20v14H2zM6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15h8',eye:'M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'}
for(const e of document.querySelectorAll('[data-icon]'))e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[e.dataset.icon]+'"/></svg>')
const zero=n=>('0'+n).slice(-2),blank=(id=0)=>({id,i:0,hp:3,combo:0,shield:false,help:0,miss:0,peek:0,resolved:0,showHint:false,draft:'',first:true,finished:false}),profile=()=>({run:blank(),review:null,book:{},stars:{}})
let online=null,onlineRun=null
let state={s:0,p:[profile(),profile()]},storage=true
const KEY='eeQuestPublicV1'
try{let v=JSON.parse(localStorage.getItem(KEY));if(v&&v.p&&v.p.length===2)state=v}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{storage=false}}
const profileNow=()=>state.p[state.s],run=()=>onlineRun||profileNow().review||profileNow().run,qNow=()=>quests[state.s][run().id],key=()=>run().id+'-'+run().i
const heart=i=>'<svg viewBox="0 0 11 10" role="img" aria-label="'+(i?'生命':'空心')+'"><path fill="'+(i?'#ff526b':'#586783')+'" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="'+(i?'#ffa9b6':'#72819a')+'" d="M1 2h1V1h2v1H2v2H1z"/></svg>'
const enemies=[['電阻史萊姆','閘極魔王','阻抗幽靈','電流怪','串接魔王','差模惡魔','共模惡魔','偏壓幽靈','鏡像魔王','邏輯獸','米勒魔王','高頻惡魔','低頻惡魔','回授幽靈','運放魔王','二極獸','共閘幽靈','電流魔王','邏輯幽靈','極點魔王','跟隨獸'],['導體球怪','邊界幽靈','介電獸','折射魔王','同軸怪','電容幽靈','旋度魔王','電波獸','輻射幽靈','薄膜怪','短截線怪','駐波幽靈','阻抗獸','向量魔王','波導幽靈','微波魔王','折射獸','磁場魔王','矩陣怪','極化魔王','界面魔王']]
const mcBook=()=>profileNow().mc||(profileNow().mc={})
$('loading').remove()
const soundtrack=sound()
soundtrack.bind($('effects'),'effects','戰鬥音效')
let advance,extraFX
const rushing=()=>!online&&state.mode!=='proof'
const rush=()=>profileNow().rush??=freshRush()
function rushHud(){
 const r=rush(),idx=r.down%enemies[state.s].length
 battle.level(state.s,idx)
 $('stage').textContent=r.points+' PT'
 $('combo').textContent=r.streak?r.streak+' 連擊':'擊破 × '+r.down
 $('hp').innerHTML=[0,1,2].map(i=>heart(r.life>i)).join('')+(r.shield?'<span title="護盾">🛡</span>':'')
 $('lv').textContent='Lv.'+(1+r.down)
 $('enemy').textContent=enemies[state.s][idx];$('left').textContent=r.hp+'/3'
 $('energy').innerHTML=[0,1,2].map(i=>'<i class="'+(i>=r.hp?'off':'')+'"></i>').join('')
 const count=Object.keys(mcBook()).length+Object.keys(profileNow().book).length
 $('num').hidden=!count;$('num').textContent=count
 $('status').textContent='擊破 '+r.down+' 隻　答對 '+r.right+' / '+r.seen+'　最高 '+(profileNow().best||0)+' 分'+(storage?'':'　無法存檔')
 $('reset').lastChild.textContent='重新計分'
}
function modeView(){
 clearTimeout(advance);clearTimeout(extraFX)
 $('rush').hidden=!rushing()
 $('solo').hidden=rushing()

}
function fire(value){
 const r=rush(),q=bank[state.s][r.id]
 if(!rushing()||r.answer||!value)return
 const result=strike(r,q,value,mcBook())
 profileNow().best=Math.max(profileNow().best||0,r.points)
 render()
 if(result.ok){
  fx('hit',(result.kill?'擊破！':result.crit?'暴擊！':'命中！')+' +'+result.points)
  if(result.kill||result.crit)extraFX=setTimeout(()=>soundtrack.effect(result.kill?'kill':'shield'),340)
 }else fx('miss',result.blocked?'護盾抵擋！':r.life?'−1 ♥':'原地復活！')
}
function go(){
 if(!rushing()||!rush().answer)return
 draw(rush(),bank[state.s],mcBook());render()
}
function rushView(){
 const r=rush(),pool=bank[state.s],root=$('rush')
 if(r.id===null)draw(r,pool,mcBook())
 const q=pool[r.id],multi=q.type==='multi',done=!!r.answer,ok=r.answer===q.correct
 const labels={single:'單選',multi:'多選',mix:'混合'}
 root.innerHTML='<div class="rushTop"><div class="rushMeta"><span class="tag">'+subjs[state.s]+' · 無盡戰</span><span>'+ (multi?'多選，選齊出招':'單選，點選出招')+'</span></div><div class="rushModes">'+Object.keys(labels).map(m=>'<button data-mode="'+m+'" aria-pressed="'+(r.mode===m)+'">'+labels[m]+'</button>').join('')+'</div></div>'+
 '<h1>'+q.ask+'</h1><div class="answers">'+q.opts.map((s,i)=>{
  const k='ABCD'[i],sel=done?r.answer.includes(k):r.picked.includes(k),right=done&&q.correct.includes(k)
  return '<button data-choice="'+k+'" aria-pressed="'+sel+'" class="'+(right?'right':done&&sel?'wrong':'')+'" '+(done?'disabled':'')+'><b>'+k+'</b><span>'+s+'</span>'+(right?'✓':done&&sel?'✕':'')+'</button>'
 }).join('')+'</div><div id="rushFoot" aria-live="polite"></div>'
 const foot=$('rushFoot')
 function changeMode(m){
  if(r.mode===m)return
  r.mode=m;r.bag=[];draw(r,pool,mcBook());render()
 }
 for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>changeMode(b.dataset.mode)
 for(const b of root.querySelectorAll('[data-choice]'))b.onclick=()=>{
  if(done)return
  const k=b.dataset.choice
  if(!multi)return fire(k)
  r.picked=r.picked.includes(k)?r.picked.filter(x=>x!==k):[...r.picked,k].sort()
  b.setAttribute('aria-pressed',r.picked.includes(k))
  $('attack').disabled=!r.picked.length;save()
 }
 if(done){
  const seconds=ok?3:6
  foot.innerHTML='<div class="summaryLine"><strong class="'+(ok?'good':'bad')+'">'+(ok?'答對了！'+(r.streak%3===0?' 暴擊 ＋ 護盾':''):'正解 '+q.correct+' · 已收進錯題本')+'</strong><div><button id="hold">'+(r.pause?'恢復自動':'暫停')+'</button><button class="primary" id="go">下一題 →</button></div></div><p>'+q.why+'</p><small>'+sourceHTML(q)+'</small>'
  $('go').onclick=go
  $('hold').onclick=()=>{r.pause=!r.pause;render()}
  if(!r.pause){
   const timer=document.createElement('i');timer.className='timer';timer.style.animationDuration=seconds+'s';foot.append(timer)
   advance=setTimeout(()=>{if(rushing()&&r===rush()&&!r.pause&&!document.hidden&&!$('dialog').open)go()},seconds*1000)
  }
 }else{
  foot.innerHTML='<span>'+ (r.streak%3===2?'下次命中觸發暴擊＋護盾':'再答對 '+(3-r.streak%3)+' 題觸發暴擊')+'</span>'+(multi?'<button id="attack" class="primary" '+(r.picked.length?'':'disabled')+'>發動攻擊</button>':'')
  if(multi)$('attack').onclick=()=>fire(r.picked.join(''))
 }
 rushHud();save()
}
function resumeRush(){
 if(rushing()&&rush().answer&&!$('dialog').open&&!document.hidden)render()
}
$('dialog').addEventListener('close',resumeRush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(advance);else resumeRush()})
function pickGame(){
 dialog('選擇玩法','<div class="map"><button data-act="rush"><b>∞</b><span>無盡戰<small>選答案出招，連續迎戰下一隻怪</small></span></button><button data-act="proof"><b>ƒ</b><span>公式推導<small>自己輸入公式，保留原本進度</small></span></button></div>')
}

function showHero(){
 const id=heroId(state.hero)
 battle.heroes(id)
 battle.portrait($('avatar'),id)
 $('heroName').textContent=heroes[id]
}
showHero()
$('changeHero').onclick=()=>{
 if(online||busy)return
 dialog('選擇主角','<div class="wardrobe">'+heroes.map((name,i)=>'<button type="button" aria-pressed="'+(heroId(state.hero)===i)+'" data-act="hero" data-id="'+i+'"><canvas width="64" height="56" aria-hidden="true"></canvas><span>'+name+'</span></button>').join('')+'</div>')
 $('modal').querySelectorAll('canvas').forEach((canvas,i)=>battle.portrait(canvas,i))
}
function hud(){
 if(online){duelHud();return}
 if(rushing())return rushHud()
 let p=profileNow(),r=run(),q=qNow(),st=Object.keys(p.stars).length,n=q.steps.length,done=r.i+Number(!!r.resolved),count=Object.keys(p.book).length+Object.keys(mcBook()).length
 $('hp').innerHTML=[0,1,2].map(i=>heart(r.hp>i)).join('')+(r.shield?'🛡':'')
 $('lv').textContent='Lv.'+zero(st+1)
 $('stage').textContent=p.review?'REPLAY':'STAGE '+zero(r.id+1)
 $('combo').textContent=r.hp===0?'練習模式':r.shield?'護盾就緒':r.combo>0?r.combo+' 連擊':''
 $('enemy').textContent=enemies[state.s][r.id]
 $('left').textContent=(n-done)+'/'+n
 $('energy').innerHTML=Array.from({length:n},(_,i)=>'<i class="'+(i>=n-done?'off':'')+'"></i>').join('')
 $('num').hidden=!count;$('num').textContent=count
 $('progress').textContent=p.review?'錯題重練 · 第 '+(r.id+1)+' 關':'第 '+(r.id+1)+' / '+quests[state.s].length+' 關'
 $('dots').innerHTML=q.steps.map((a,i)=>'<i class="'+(i<done?'done':i===r.i?'curr':'')+'"></i>').join('')
 $('status').textContent=subjs[state.s]+'　已通關 '+st+' / '+quests[state.s].length+'　'+(storage?'進度已存於此瀏覽器':'無法儲存，關閉後進度會消失')
 $('reset').lastChild.textContent=p.review?'回到原本進度':'本關重來'
}
function equation(q,i){let p=q.steps[i];return '<div class="eq">'+F.format(p.lhs)+' = '+F.render(F.parse(p.ans,F.symbols(q,i)))+'</div>'}
function historyHTML(q,len){return q.steps.slice(0,len).map((t,i)=>'<div><strong>步驟 '+(i+1)+'</strong>　'+t.ask+equation(q,i)+t.why+'</div>').join('')}
function diagram(id){
 if(state.s===0&&id===0)return '<svg role="img" aria-label="共源級電路，汲極接 RD，源極接 RS" viewBox="0 0 210 147"><g fill="none" stroke="#244064" stroke-width="2"><path d="M93 10h24m-12 0v8l-5 3 10 5-10 5 10 5-5 3v16H90v36h15v12l-5 3 10 5-10 5 10 5-5 3v10m-11 0h22m-18 4h14m-10 4h6M83 55v36M36 73h47M105 47h64"/><path d="M95 87l7 4 -7 4" fill="#244064"/></g><g fill="#2758d8"><circle cx="36" cy="73" r="3"/><circle cx="169" cy="47" r="3"/><circle cx="105" cy="47" r="3"/><circle cx="105" cy="91" r="3"/></g><g font-size="13" font-family="Georgia,serif" font-style="italic" fill="#1b3152"><text x="123" y="15">VDD</text><text x="120" y="34">RD</text><text x="120" y="118">RS</text><text x="15" y="77">vi</text><text x="176" y="51">vo</text><text x="115" y="94">vs</text></g></svg>'
 if(state.s===1&&[0,3].includes(id))return id===0?'<svg viewBox="0 0 210 148" role="img" aria-label="導體球及從正 z 軸量起的極角"><circle cx="95" cy="90" r="43" fill="#dce9ff" stroke="#5379c6" stroke-width="1.5"/><path d="M95 138V10l-4 6m4-6 4 6 M95 90l77-65m-7-1 7 1-1 7 M95 63a27 27 0 0 1 21 10M26 116V32l-4 6m4-6 4 6" fill="none" stroke="#264991" stroke-width="1.8"/><g font-family="Georgia" font-size="15" font-style="italic" fill="#234889"><text x="101" y="15">z</text><text x="111" y="59">θ</text><text x="143" y="41">r</text><text x="77" y="114">V = 0</text><text x="16" y="25">E₀</text></g></svg>':'<svg viewBox="0 0 210 148" role="img" aria-label="平行玻璃板中折射光線與原光線延長線"><path fill="#ddecff" stroke="#7ca6db" d="M0 35H210V112H0z"/><path stroke="#556c87" stroke-dasharray="4 3" d="M61 3V144m0-109 115 109M98 55v90"/><path stroke="#265be1" stroke-width="2.5" fill="none" d="M26 2l35 33 37 77 34 33"/><path stroke="#e45d32" stroke-width="2" d="M98 112l21-22"/><g font-family="Georgia" font-size="15" fill="#24375b" font-style="italic"><text x="45" y="27">θi</text><text x="63" y="73">θt</text><text x="85" y="80">ℓ</text><text x="112" y="111">L</text><text x="183" y="77">d</text></g></svg>'
 return ''
}
function preview(){
 let s=$('entry').value.trim(),t=$('preview');t.hidden=true
 if(s)try{t.innerHTML=F.render(F.parse(s,F.symbols(qNow(),run().i)));t.hidden=false}catch{}
 run().draft=$('entry').value;save()
}
function insert(k){
 const el=$('entry'),s=el.selectionStart,e=el.selectionEnd
 let pair=k.endsWith('()')
 if(k==='clear'){el.value='';el.setSelectionRange(0,0)}
 else if(k==='del'){el.setRangeText('',s===e?Math.max(s-1,0):s,e,'end')}
 else if(pair){let v=k.slice(0,-1)+el.value.slice(s,e)+')';el.setRangeText(v,s,e,'end');if(s===e)el.setSelectionRange(s+v.length-1,s+v.length-1)}
 else el.setRangeText(k,s,e,'end')
 if(window.matchMedia('(pointer:fine)').matches)el.focus()
 preview()
}
function keyboard(q,i){
 const steps=q.steps.slice(0,i).map(s=>s.lhs),syms=F.symbols(q,i).filter(k=>k!=='pi')
 let btn=(s,v,cl)=>'<button type="button" class="'+cl+'" data-k="'+s+'" title="'+s+'">'+v+'</button>'
 let ops=[['+','+'],['-','−'],['*','×'],['/','÷'],['(','('],[')',')'],['^','^'],['^2','x²'],['sqrt()','√']]
 if(state.s===1)ops.splice(9,0,...['pi','sin','cos','tan','ln','exp'].map(n=>[n==='pi'?n:n+'()',F.label(n)]))
 else if(q.title.includes('米勒')||q.title.includes('時間常數'))ops.splice(9,0,['pi','π'])
 if(!matchMedia('(pointer:fine)').matches)ops.push(...'0123456789'.split('').map(x=>[x,x]))
 $('keys').innerHTML=syms.map(x=>btn(x,F.format(x),steps.includes(x)?'prev':'')).join('')+'<i class="vline"></i>'+ops.map(([s,v])=>btn(s,v,'op')).join('')
  +'<span class="editKeys"><button type="button" class="op" data-k="del" aria-label="退格" title="退格">⌫</button><button type="button" class="op ac" data-k="clear" aria-label="AC 清空目前算式" title="清空目前算式">AC</button></span>'
}
function render(){
 let r=run(),q=qNow(),a=q.steps[r.i];save()
 $('e0').setAttribute('aria-pressed',String(state.s===0));$('e1').setAttribute('aria-pressed',String(state.s===1))
 modeView();if(rushing())return rushView()
 battle.level(state.s,r.id);$('subject').textContent=subjs[state.s];$('title').textContent=q.title;$('desc').textContent=q.desc;$('diag').innerHTML=diagram(r.id)
 $('step').textContent='STEP '+(r.i+1)+' / '+q.steps.length
 $('prev').hidden=r.i===0;$('trail').hidden=true;$('hint').hidden=!!r.resolved;$('hintText').hidden=!r.showHint||!!r.resolved;$('hintText').textContent=a.hint
 $('ask').textContent=a.ask;$('lhs').innerHTML=F.format(a.lhs)+' =';$('entry').value=r.draft;$('form').hidden=!!r.resolved;$('nextRow').hidden=!r.resolved
 $('msg').innerHTML='';hud()
 if(r.resolved){
  $('msg').innerHTML='<div class="answer '+(r.resolved===2?'show':'')+'"><strong>'+(r.resolved===2?'這一步的推導':r.hp===0?'答對了！':r.shield?'命中！護盾已就緒':'命中！推導正確')+'</strong>'+equation(q,r.i)+'<p>'+a.why+'</p></div>'
  $('next').textContent=profileNow().review?'回錯題本':r.i+1===q.steps.length?'查看戰績':'下一步'
 }else{keyboard(q,r.i);preview()}
}
function fx(a,s){battle.effect(a);soundtrack.effect(a);$('fx').textContent=s;$('fx').className='';void $('fx').offsetWidth;$('fx').className='go'}
function wrong(){
 let r=run(),p=profileNow(),k=key()
 let old=p.book[k]||{n:0,id:r.id,i:r.i}
 old.n++;old.time=Date.now();p.book[k]=old;r.first=false;r.combo=0
}
function solve(reveal){
 let r=run(),p=profileNow()
 if(reveal){wrong();r.peek++;r.resolved=2}
 else{r.resolved=1;if(r.first){r.combo++;if(r.combo%3===0)r.shield=true;delete p.book[key()]}fx('hit',r.combo>1?r.combo+' 連擊！':'命中！')}
 if(!p.review&&r.i+1===qNow().steps.length){
  r.finished=true;r.rank=r.hp===0||r.peek?1:r.help||r.miss?2:3
  p.stars[r.id]=Math.max(p.stars[r.id]||0,r.rank)
 }
 render()
}
function feedback(msg){$('msg').innerHTML='<div class="feedback"></div>';$('msg').firstChild.textContent=msg;$('msg').scrollIntoView({block:'nearest'})}
function check(e){
 e.preventDefault();if(online){submitDuel();return}let r=run();if(r.resolved)return
 let raw=$('entry').value.trim()
 if(!raw){feedback('先填一個公式，再按攻擊。');return}
 try{
 if(F.grade(qNow(),r.i,raw)){solve(false);$('nextRow').scrollIntoView({block:'nearest'});return}
 }catch(err){feedback(err.message+' 這次不扣生命。');return}
 let shield=r.shield;if(r.shield)r.shield=false;else r.hp=Math.max(0,r.hp-1)
 r.miss++;wrong();save();hud();fx('miss',shield?'護盾抵擋':r.hp?'−1 ♥':'練習模式')
 feedback((shield?'護盾擋下這一次。':r.hp?'這一步還不對。':'進入練習模式，可以繼續作答。')+' 已加入本科錯題本。'+(raw.includes('/')?' 檢查分母是否完整加上括號。':' 再檢查方向、係數和正負號。'))
}
function dialog(title,html){
 $('modalTitle').textContent=title;$('modal').innerHTML=html;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0
}
function closeDialog(){$('dialog').close()}
function choose(s){if(s===state.s)return;state.s=s;render()}
function change(id){let p=profileNow();p.review=null;if(p.run.id!==id||p.run.finished)p.run=blank(id);closeDialog();render()}
function stageMap(){
 let p=profileNow()
 dialog(subjs[state.s]+' · 關卡地圖','<p>任選一關開始，換關會重開該關。切換科目則會保留各自的作答進度。</p><div class="map">'+quests[state.s].map((q,i)=>'<button class="'+(i===p.run.id?'sel':'')+'" data-act="stage" data-id="'+i+'"><b>'+zero(i+1)+'</b><span>'+q.title+'</span><em>'+(p.stars[i]?'★'.repeat(p.stars[i]):i===p.run.id?'進行中':q.steps.length+' 步')+'</em></button>').join('')+'</div>')
}
function book(){
 const list=Object.values(profileNow().book).sort((a,b)=>b.n-a.n||b.time-a.time)
 const mc=Object.entries(mcBook()).sort((a,b)=>b[1]-a[1])
 dialog(subjs[state.s]+' · 錯題本',(mc.length?'<h3>考古改編</h3><div class="map">'+mc.map(([id,n])=>'<button data-act="replayMC" data-id="'+id+'"><b>'+types[bank[state.s][id].type].slice(0,2)+'</b><span>'+bank[state.s][id].ask+'</span><em>待練 × '+n+'</em></button>').join('')+'</div><h3>公式推導</h3>':'')+'<p>'+(list.length?'優先練習錯得最多的步驟。重練時第一次就答對，且沒看提示，這一步就會移出錯題本。':'目前沒有待重練的步驟。答錯或看解答的步驟會自動收在這裡。')+'</p><div class="map">'+list.map(v=>{let q=quests[state.s][v.id];return '<button data-act="review" data-id="'+v.id+'" data-step="'+v.i+'"><b>'+zero(v.id+1)+'</b><span>'+q.title+'<small>步驟 '+(v.i+1)+'　'+q.steps[v.i].ask+'</small></span><em>待練 × '+v.n+'</em></button>'}).join('')+'</div>')
}
function summary(){
 let r=run(),q=qNow(),n=(r.id+1)%quests[state.s].length
 dialog(subjs[state.s]+' · 關卡結算','<div class="win"><div class="stars">'+'★'.repeat(r.rank)+'☆'.repeat(3-r.rank)+'</div><h2>'+q.title+'</h2><p>完成 '+q.steps.length+' 步　答錯 '+r.miss+' 次　看解答 '+r.peek+' 步</p><div class="opts"><button class="pill" data-act="reset">再練一次</button><button class="primary" data-act="stage" data-id="'+n+'">'+(n===0?'回到第一關':'下一關')+'</button></div></div><h3>完整推導</h3><div class="trail" style="max-height:none">'+historyHTML(q,q.steps.length)+'</div>')
}
function next(){
 let p=profileNow(),r=run();if(!r.resolved)return
 if(p.review){p.review=null;render();book();return}
 if(r.finished){summary();return}
 r.i++;r.draft='';r.resolved=0;r.first=true;r.showHint=false;render()
 if(matchMedia('(pointer:fine)').matches)$('entry').focus({preventScroll:true})
}
function help(){
 if(rushing())return dialog('無盡戰','<h3>單選點一下，多選選好再攻擊</h3><p>每次只出一科，單選與多選各 25 題。混合模式會把本科 50 題洗牌，錯題優先出現。按「玩法」也能回到公式推導。</p><h3>連擊換護盾</h3><p>每三連擊造成雙倍傷害並獲得一面護盾，最多保留一面。受傷會中斷連擊，生命用完自動復活。擊破怪物後直接接著打。</p><p>答對 3 秒、答錯 6 秒後自動換題。按暫停可以慢慢看解析。答錯會記入錯題本，重答正確就能移除。進度分科存在這台裝置。</p>')
 if(online?.deck)return dialog('考古改編 · 對戰規則','<p>每局 5 題，限時 5 分鐘。兩人題目和順序相同，每題只能作答一次。多選題必須全部正確、沒有多選或漏選，才計 1 分。</p><p>雙方答完或時間到就結算。先比答對題數，同分時先完成所有題目者勝。兩人都沒答完且同分則平手。答錯的題目會記在自己的錯題本。</p>')
 if(online)return dialog('好友對戰 · 輸入說明','<p>每次填入等號右邊的公式，按攻擊或 Enter。用 * 表示相乘、/ 表示除法，分母記得加括號。可使用上一步的符號。開根號用 sqrt(x)，平方用 x^2。</p><p>先完成整題的人獲勝。答錯暫停 1.8 秒並記入自己的錯題本。10 分鐘到時比答對的步數，相同就平手。</p>')
 dialog('闖關與公式輸入','<h3>一局只練一科</h3><p>上方切換電子學與電磁學。每關是一題推導，每答對一步打掉一格血。連續三步首次答對可獲得一層護盾，抵擋一次答錯。三顆心耗完仍可繼續練習。</p><p>全程一次答對得三星。用過提示或答錯得兩星。看過解答或生命歸零得一星。各關保留最高星等。</p><h3>填等號右邊就好</h3><p>用下方按鍵插入符號，或直接打英文代碼。按 ⌫ 退格，按 AC 清空目前算式。藍色符號可引用前一步。乘法用 *，除法用 /，分母有多項時加括號。例如 <code>1/(a+b)</code>。可輸入 <code>sqrt(x)</code>、<code>x^2</code>、<code>sin(x)</code>、<code>ln(x)</code> 和 <code>pi</code>。三角函數使用弧度。</p><p>輸入時會預覽公式。系統以多組數值比對右式，僅檢查當步與指定變數的關係，無法驗證任意數學證明。若跨步代換或使用未列出的符號，請改用這一步提供的變數。</p><h3>本步可用符號</h3><p>'+F.symbols(qNow(),run().i).map(x=>'<span class="label">'+F.format(x)+'</span> = <code>'+x+'</code>').join('　')+'</p><p>進度只存於目前瀏覽器。題目依複習弱點編寫，並非各校考古題原文。</p>')
}
$('form').onsubmit=check;$('entry').oninput=()=>{preview();$('msg').innerHTML=''}
$('keys').onclick=e=>{let b=e.target.closest('button');if(b){insert(b.dataset.k);$('msg').innerHTML=''}}
$('e0').onclick=()=>choose(0);$('e1').onclick=()=>choose(1);$('map').onclick=pickGame;$('book').onclick=book;$('next').onclick=next
$('hint').onclick=()=>{let r=run();r.showHint=!r.showHint;if(r.showHint){r.help++;r.combo=0;r.first=false}save();hud();$('hintText').hidden=!r.showHint}
$('peek').onclick=()=>dialog('要看這一步的解答嗎？','<p>會把這一步加入本科錯題本，這次闖關最高一星。其他步驟的答案會繼續隱藏。</p><div class="opts"><button class="pill" data-act="close">再想一下</button><button class="primary" data-act="peek">顯示解答</button></div>')
$('prev').onclick=()=>{$('trail').innerHTML=historyHTML(qNow(),run().i);$('trail').hidden=!$('trail').hidden;$('trail').scrollTop=$('trail').scrollHeight}
$('reset').onclick=()=>{
 if(rushing())return dialog('重新計分？','<p>分數和連擊會歸零，保留最高分、錯題本和推導進度。</p><div class="opts"><button class="pill" data-act="close">取消</button><button class="primary" data-act="againRush">重新開始</button></div>')
 let p=profileNow();if(p.review){p.review=null;render()}else dialog('重新開始本關？','<p>會從第一步開始，保留最高星等與錯題本。</p><div class="opts"><button class="pill" data-act="close">繼續作答</button><button class="primary" data-act="reset">重新開始</button></div>')}
$('help').onclick=$('syntax').onclick=help;$('close').onclick=closeDialog
$('dialog').onclick=e=>{let b=e.target.closest('[data-act]');if(!b)return;let p=profileNow(),{act,id,step}=b.dataset;closeDialog()
 if(act==='hero'&&!online){state.hero=heroId(+id);save();showHero()}
 if(act==='replayMC')replayMC(+id)
 if(act==='stage'){state.mode='proof';change(+id)}
 if(act==='proof'){state.mode='proof';render();stageMap()}
 if(act==='rush'){state.mode='rush';render()}
 if(act==='againRush'){p.rush=freshRush(rush().mode);render()}
 if(act==='peek')solve(true)
 if(act==='review'){state.mode='proof';p.review={...blank(+id),i:+step};render()}
 if(act==='reset'){p.review=null;p.run=blank(p.run.id);render()}
}
window.addEventListener('keydown',e=>{if(!online&&!rushing()&&e.key==='Enter'&&run().resolved&&!$('dialog').open&&document.activeElement.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();next()}})
render()

// Only the current tab holds its player key. Room snapshots never contain keys or raw answers.
const ticket='ee-public-duel-1'
let session=null,offset=0,busy=false,syncing=false,unreachable=false,screen='',sent=false,leaving=false
const serverTime=()=>Date.now()+offset
function remember(x){try{if(x)sessionStorage.setItem(ticket,JSON.stringify(x));else sessionStorage.removeItem(ticket)}catch{}}
async function send(data){
 let res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(8000)})
 let result=await res.json()
 if(!res.ok)throw Object.assign(new Error(result.error),{status:res.status})
 return result
}
function lobby(){
 if(online||busy)return
 const subjects=subjs.map((name,i)=>'<label><input type="radio" name="duelSubject" value="'+i+'" '+(state.s===i?'checked':'')+'><span>'+name+'</span></label>').join('')
 dialog('好友對戰','<div class="pick"><section><h3>建立房間</h3><div class="duelSubjects" role="radiogroup" aria-label="對戰科目">'+subjects+'</div><details><summary id="modeLabel">題型 · 單選＋多選</summary><select id="pickMode" aria-label="對戰題型"><option value="mix">考古改編 · 單選＋多選</option><option value="single">考古改編 · 單選題</option><option value="multi">考古改編 · 多選題</option><option value="proof">公式推導 · 逐步填空</option></select><select hidden id="pickLevel"  aria-label="對戰關卡"></select></details><button class="primary" id="createRoom">取得房號</button></section><section><h3>加入房間</h3><input inputmode="numeric" id="pin" maxlength="6" autocomplete="off" aria-label="房號" placeholder="輸入 6 位數房號"><p>輸入朋友給你的房號，科目和題目由房主決定。</p><button class="primary" id="joinRoom">加入房間</button></section></div><p id="roomErr" role="alert"></p><p id="rules">每局 5 題，限時 5 分鐘。多選題全對才得分，同分時先答完者勝。答錯的題目會存進自己的錯題本。</p>')
 const subject=()=>+document.querySelector('input[name="duelSubject"]:checked').value
 const levels=()=>{$('pickLevel').innerHTML='<option value="-1">本科隨機一題</option>'+quests[subject()].map((q,i)=>'<option value="'+i+'">'+zero(i+1)+' '+q.title+'</option>').join('')}
 const quizRules=$('rules').textContent
 $('pickMode').onchange=()=>{const proof=$('pickMode').value==='proof';$('modeLabel').textContent='題型 · '+types[$('pickMode').value];$('pickLevel').hidden=!proof;$('rules').textContent=proof?'兩人推導同一題，先完成者勝。限時 10 分鐘，時間到比答對步數。答錯暫停 1.8 秒。':quizRules}
  document.querySelectorAll('input[name="duelSubject"]').forEach(el=>el.onchange=levels)
 levels()
 $('pin').oninput=e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'')}
 $('pin').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enter('join')}}
 $('createRoom').onclick=()=>enter('create')
 $('joinRoom').onclick=()=>enter('join')
}
async function enter(act){
 if(busy||online)return
 const code=$('pin').value
 if(act==='join'&&!/^\d{6}$/.test(code)){$('roomErr').textContent='請輸入完整的六位數房號。';$('pin').focus();return}
 busy=true;$('roomErr').textContent='連線中…';$('createRoom').disabled=$('joinRoom').disabled=true
 try{
  const key=crypto.randomUUID()
  const d=await send({act,code,key,hero:heroId(state.hero),mode:$('pickMode').value,s:+document.querySelector('input[name="duelSubject"]:checked').value,id:+$('pickLevel').value})
  session={code:d.code,key,previous:state.s};remember(session)
  closeDialog();receive(d)
 }catch(e){if($('roomErr'))$('roomErr').textContent=e.status?e.message:'無法連線，請再試一次。'}
 finally{busy=false;if($('createRoom'))$('createRoom').disabled=$('joinRoom').disabled=false}
}
function leaveLocal(message=''){
 let prev=session?.previous
 session=null;remember(null);online=null;onlineRun=null;screen='';unreachable=sent=leaving=false
 closeDialog();battle.vs(false);document.body.classList.remove('duel')
 $('duelOpen').disabled=$('e0').disabled=$('e1').disabled=$('hit').disabled=false
 $('exitRoom').hidden=$('roomPanel').hidden=true;$('solo').hidden=false
 $('hit').lastChild.textContent='攻擊';showHero();$('duelLabel').textContent=message||'1 對 1　開房或輸入房號'
 if(prev!==undefined)state.s=prev
 render()
}
function askLeave(){
 if(!online)return
 if(online.end||!online.at){leave();return}
 dialog('離開對戰？','<p>對戰中離開會判對手獲勝，單人進度不受影響。</p><div class="opts"><button class="pill" data-act="close">繼續對戰</button><button id="sureLeave" class="primary">離開對戰</button></div>')
 $('sureLeave').onclick=leave
}
async function leave(){
 if(leaving||!session)return
 const t=session;leaving=true
 closeDialog();$('duelLabel').textContent='正在離開…'
 try{await send({...t,act:'leave'})}catch{}
 if(t===session)leaveLocal()
}
function duelHud(){
 const d=online,i=d.who,j=1-i,q=quests[d.s][d.id],n=d.deck?5:q.steps.length
 $('heroName').textContent='你';$('enemy').textContent=d.paired?'對手':'等待中'
 $('lv').textContent=d.score[i]+'/'+n;$('left').textContent=d.score[j]+'/'+n
 const bars=k=>(d.deck||q.steps).map((_,m)=>'<i class="'+(m<d.score[k]?'':'off')+'"></i>').join('')
 $('hp').innerHTML=bars(i);$('energy').innerHTML=bars(j)
 $('stage').textContent='VS '+zero(d.round)
 $('progress').textContent='好友對戰 · 第 '+d.round+' 局'
 $('dots').innerHTML=q.steps.map((_,k)=>'<i class="'+(k<d.score[i]?'done':k===d.score[i]?'curr':'')+'"></i>').join('')
 $('status').textContent=unreachable?'連線中斷，正在重新連線…':d.deck?'每題 1 分，多選全對才得分。同分時先完成者勝。':'左邊是你，右邊是對手。先完成整題的人獲勝。'
 $('duelLabel').textContent=(unreachable?'重新連線中…':subjs[d.s]+' · '+types[d.mode]+'　房號 '+d.code)
}
function refreshClock(){
 const d=online;if(!d||leaving)return
 const now=serverTime(),left=Math.max(0,Math.ceil((d.until-now)/1000)),cool=Math.max(0,d.lock-now)
 $('combo').textContent=d.end?'結算':!d.at?'等候中':now<d.at?'準備':zero(Math.floor(left/60))+':'+zero(left%60)
 if($('sendPick'))$('sendPick').disabled=sent||unreachable||!left||!$('roomPanel').querySelector('input:checked')
 if($('count'))$('count').textContent=Math.max(1,Math.ceil((d.at-now)/1000))
 $('hit').disabled=sent||unreachable||!left||cool>0||!!d.end||!d.at||d.at>now
 if($('hit').lastChild.nodeType===3)$('hit').lastChild.textContent=sent?'判分中':cool>0?(cool/1000).toFixed(1)+' 秒':'攻擊'
 if(screen.startsWith('count')&&now>=d.at)showRoom()
}
function receive(d){
 if(!session||session.code!==d.code||(online&&d.rev<online.rev))return
 const last=online
 battle.heroes(d.heroes?.[d.who]??state.hero,d.heroes?.[1-d.who])
 online=d;offset=d.now-Date.now();unreachable=false
 if(!last){
  modeView();$('duelOpen').disabled=$('e0').disabled=$('e1').disabled=true
  $('exitRoom').hidden=false;document.body.classList.add('duel');battle.vs(true)
  state.s=d.s;$('e0').setAttribute('aria-pressed',String(!d.s));$('e1').setAttribute('aria-pressed',String(!!d.s))
 }
 if(!last||last.round!==d.round){
  onlineRun=blank(d.id);battle.level(d.s,d.id)
  closeDialog()
 }
 const i=d.who
 if(last&&d.round===last.round){
  if(d.score[i]>last.score[i])fx('hit','命中！')
  else if(d.score[1-i]>last.score[1-i])fx('miss','對手答對了！')
  if(d.deck&&d.miss[i]>last.miss[i]){
   const k=d.deck[d.picks.length-1],book=mcBook()
   book[k]=(book[k]||0)+1;save();fx('miss','答錯了！')
  }
  if(!d.deck&&d.miss[i]>last.miss[i]){
   onlineRun.i=last.score[i];wrong();save()
   feedback('這一步還不對，已存入本科錯題本。再檢查符號和分母。')
  }
 }
 showRoom();duelHud();refreshClock()
}
function showRoom(){
 const d=online,i=d.who,j=1-i,q=quests[d.s][d.id],panel=$('roomPanel')
 const phase=d.end?'end':!d.at?'lobby':serverTime()<d.at?'count':'play'
 const signature=[phase,d.round,d.paired,d.picks?.length,d.score[i],d.again.join(),d.left].join('-')
 if(screen===signature){if($('otherCount'))$('otherCount').textContent=d.answered[j];return}
 screen=signature
 panel.hidden=phase==='play';$('solo').hidden=!panel.hidden
 if(phase==='play'&&d.deck){
  panel.hidden=false;$('solo').hidden=true
  const pos=d.picks.length
  if(pos===5){
   panel.innerHTML='<span class="tag">作答完成</span><h2>你答對了 '+d.score[i]+' 題</h2><p>等待對手完成。對手已作答 <b id="otherCount">'+d.answered[j]+'</b> / 5 題。</p>'
   return
  }
  const q=bank[d.s][d.deck[pos]]
  panel.innerHTML='<div class="quiz"><div class="space"><span class="tag">第 '+(pos+1)+' / 5 題　'+types[q.type]+'</span><span class="seat">對手已答 <span id="otherCount">'+d.answered[j]+'</span> / 5</span></div>'+choiceHTML(q)+'<div class="quizFoot"><span>'+sourceHTML(q)+'</span><button class="primary" id="sendPick" disabled>確認作答</button></div></div>'
  panel.onchange=refreshClock
  $('sendPick').onclick=()=>{const answer=selected(panel);if(answer&&!sent)action('pick',{step:pos,answer})}
  return
 }
 if(phase==='play'){
  onlineRun.i=d.score[i];onlineRun.draft='';render()
  $('entry').focus({preventScroll:true})
  if(matchMedia('(pointer:coarse)').matches)$('entry').blur()
  return
 }
 if(phase==='end')closeDialog()
 let label='<span class="tag">'+subjs[d.s]+' · '+types[d.mode]+'　·　第 '+d.round+' 局</span>'
 if(phase==='lobby'){
  panel.innerHTML=label+'<h2>'+(d.paired?'兩位勇者已到齊':'把房號給朋友')+'</h2><div class="pin">'+d.code+'</div><div class="seat '+(d.paired?'ready':'')+'">'+(d.paired?'2 / 2　已就位':'1 / 2　等待對手加入')+'</div><p>'+(i?'你已加入，等待房主開始。':d.paired?'按下開始後，雙方倒數 4 秒。':'朋友開啟同一個網址，點「好友對戰」輸入房號。')+'</p><div class="opts"><button id="copyPin" class="pill">複製房號</button><button id="copyRoom" class="pill">複製邀請</button>'+(!i?'<button class="primary" id="startRoom" '+(d.paired?'':'disabled')+'>開始對戰</button>':'')+'</div>'
  for(let id of ['copyPin','copyRoom'])$(id).onclick=async e=>{
   let b=e.currentTarget
   try{await navigator.clipboard.writeText(id==='copyPin'?d.code:'電機勇者｜'+subjs[d.s]+' 1v1\n'+location.origin+'/\n點「好友對戰」加入房間，房號 '+d.code);b.textContent='已複製'}catch{b.textContent='請手動複製房號'}
  }
  if(!i)$('startRoom').onclick=()=>action('start')
 }else if(phase==='count'){
  panel.innerHTML=label+'<h2>準備對戰</h2><div class="countdown" id="count"></div><p>'+(d.deck?'5 題限時 5 分鐘，多選全對才得分。':'倒數結束後同時出題，先完成所有步驟的人獲勝。')+'</p>'
 }else{
  let outcome=!d.at?'房間已關閉':d.winner<0?'平手':d.winner===i?'你贏了！':'對手獲勝'
  let why=d.reason==='left'?'對方已離開房間。':d.reason==='timeout'?'時間到，按完成步數計分。':'完成推導，用時 '+((d.end-d.at)/1000).toFixed(1)+' 秒。'
  if(d.deck&&d.reason!=='left')why=(d.reason==='timeout'?'時間到。':'雙方作答完成。')+(d.score[i]===d.score[j]&&d.winner!==-1?'同分，先完成者勝。':'')
  panel.innerHTML=label+'<h2>'+outcome+'</h2>'+(d.at?'<div class="vsScore"><b>'+d.score[i]+'</b> : <em>'+d.score[j]+'</em></div><p>你答錯 '+d.miss[i]+' 次　對手答錯 '+d.miss[j]+' 次</p>':'')+'<p>'+why+(d.again[j]&&d.left===-1?' 對手想再來一局。':'')+'</p><div class="opts"><button class="pill" id="backSolo">回單人練習</button>'+(d.left!==-1?'':'<button id="againRoom" class="primary" '+(d.again[i]?'disabled':'')+'>'+(d.again[i]?'等待對手同意':'同科再戰')+'</button>')+'</div>'+(d.deck&&d.at?quizReview(d):d.at?'<details><summary>查看完整推導 · '+q.title+'</summary><div class="trail" style="max-height:none">'+historyHTML(q,q.steps.length)+'</div></details>':'')
  $('backSolo').onclick=leave
  if($('againRoom'))$('againRoom').onclick=()=>action('again')
 }
}
async function action(act,extra={}){
 const t=session
 if(!t||leaving||(act==='sync'?(syncing||sent):sent))return
 if(act==='sync')syncing=true
 else sent=true
 refreshClock()
 try{
  const d=await send({code:t.code,key:t.key,act,round:online?.round,...extra})
  if(t===session&&!leaving)receive(d)
 }catch(e){
  if(session!==t||leaving)return
  if(e.status===403||e.status===404){leaveLocal(e.message);return}
  if(e.status===400&&act==='answer'){feedback(e.message);return}
  if(act!=='sync'&&e.status===400){$('duelLabel').textContent=e.message;return}
  unreachable=true
  if(online)duelHud()
  else leaveLocal('連線失敗，請重新進房。')
 }finally{
  if(act==='sync')syncing=false
  else sent=false
  refreshClock()
 }
}
function submitDuel(){
 if(!online||$('hit').disabled||!screen.startsWith('play'))return
 let answer=$('entry').value.trim()
 if(!answer){feedback('先填入等號右邊的公式。');return}
 action('answer',{step:onlineRun.i,answer})
}
$('exitRoom').onclick=askLeave;$('duelOpen').onclick=lobby
try{session=JSON.parse(sessionStorage.getItem(ticket))}catch{}
if(session){$('duelOpen').disabled=true;action('sync')}
setInterval(refreshClock,150)
setInterval(()=>{if(session&&online?.left===-1&&!document.hidden)action('sync')},1050)
document.addEventListener('visibilitychange',()=>{if(session&&!document.hidden)action('sync')})

function selected(root){return Array.from(root.querySelectorAll('input:checked')).map(x=>x.value).join('')}
function choiceHTML(q){
 const multi=q.type==='multi'
 return '<h3>'+q.ask+'</h3><div class="seat">'+(multi?'可複選，請勾出所有正確選項':'單選，請選一個答案')+'</div><div class="choices">'+q.opts.map((v,i)=>{
 const l='ABCD'[i];return '<label><input type="'+(multi?'checkbox':'radio')+'" name="selectAnswer" value="'+l+'"><b>'+l+'</b><span>'+v+'</span></label>'}).join('')+'</div>'
}
function sourceHTML(q){
 const [src,url]=sources[q.src],text=src+' · 第 '+q.num+' 題考點改編'
 return url?'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+'</a>':text
}
function whyHTML(q,answer){
 const omitted=answer?[...q.correct].filter(c=>!answer.includes(c)).join(''):''
 const extra=answer?[...answer].filter(c=>!q.correct.includes(c)).join(''):''
 return '<div class="explain"><b>你的答案　'+(answer||'未作答')+'　正解　'+q.correct+'</b><p>'+(omitted?'漏選 '+omitted+'　':'')+(extra?'誤選 '+extra:'')+'</p>'+q.why+'<p class="seat">'+sourceHTML(q)+'</p></div>'
}
function quizReview(d){
 return '<div class="recap"><h3>逐題解析</h3>'+d.deck.map((k,n)=>{
 const q=bank[d.s][k],a=d.picks[n],ok=a===q.correct
 return '<details><summary><b class="'+(ok?'ready':'bad')+'">'+(n+1)+'　'+(ok?'答對':a?'答錯':'未答')+'</b>　'+q.ask+'</summary>'+q.opts.map((v,i)=>'<p><b>'+'ABCD'[i]+'</b>　'+v+'</p>').join('')+whyHTML(q,a)+'</details>'
 }).join('')+'</div>'
}
function replayMC(id){
 const q=bank[state.s][id]
 dialog(subjs[state.s]+' · 錯題重練','<div class="quiz">'+choiceHTML(q)+'<div id="mcMsg"></div><div class="opts"><button id="backBook" class="pill">回錯題本</button><button class="primary" id="checkMC">確認作答</button></div></div>')
 $('backBook').onclick=book
 $('checkMC').onclick=()=>{
  let a=selected($('modal'))
  if(!a){$('mcMsg').textContent='請先選擇答案。';return}
  let ok=a===q.correct
  if(ok)delete mcBook()[id];else mcBook()[id]++
  save();hud();$('modal').querySelectorAll('input').forEach(x=>x.disabled=true)
  $('checkMC').hidden=true
  $('mcMsg').innerHTML='<strong>'+(ok?'答對了！已移出錯題本。':'這題留在錯題本，重練答對就會移除。')+'</strong>'+whyHTML(q,a)
 }
}

// On static hosts there is no room service. Keep solo practice fully usable.
if (!document.body.hasAttribute('data-rooms')) {
  $('duelOpen').onclick = () => dialog('本機好友對戰',
    '<p>這是單人版。若要雙人練習，請下載原始碼，使用 Node.js 24 在專案目錄執行 <code>node server.mjs</code>，用兩個獨立分頁開啟首頁後建立及加入房間。</p>')
  $('duelLabel').textContent = '單人版 · 對戰需本機伺服器'
}
