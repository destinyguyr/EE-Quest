import {drawBot,heroId} from './heroes.js'
export const battle=(()=>{
 const can=document.querySelector('#world'),g=can.getContext('2d'),floor=Math.floor,round=Math.round;
 let versus=false,w,h=122,buf=document.createElement('canvas'),c,seed=90,magic=0,act='',theme=0,monster=0
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>floor(a+r()*(b-a)),at=(arr)=>arr[R(0,arr.length)]
 function b(x,y,W,H,color){c.fillStyle=color;c.fillRect(round(x),round(y),W,H)}
 function ball(x,y,rx,ry,color){for(let i=-ry;i<=ry;i++){let dx=round(rx*Math.sqrt(1-i*i/(ry*ry)));b(x-dx,y+i,dx*2+1,1,color)}}
 function line(x,y,u,v,col,size=1){let n=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=n;i++)b(x+(u-x)*i/n,y+(v-y)*i/n,size,size,col)}
 function cloud(x,y,size){let parts=[];for(let i=-5;i<=5;i++)parts.push([x+i*size,y+R(-2,3),size+R(2,7),R(3,7)+floor((5-Math.abs(i))*.33*size)]);for(let [co,off] of [['#a2d8ff',5],['#d8f4ff',3],['#fffef2',0]])for(let [a,d,k,l]of parts)ball(a,d+off,k,l,co);b(x-size*7,y+3,size*14,3,'#f9fffa')}
 function pine(x,y,s){b(x-1,y-s,2,s,'#214668');for(let k=0;k<s-3;k++){let d=floor(k*.29+(k%5)*.6);b(x-d,y-s+k,d*2+1,2,'#165572');b(x-d,y-s+k,d+1,1,'#198075');if(k%5==2)b(x-d,y-s+k,3,1,'#51b879')}}
 function land(){
  w=Math.max(212,round(can.clientWidth/Math.max(1,can.clientHeight)*h));can.width=buf.width=w;can.height=buf.height=h;c=buf.getContext('2d');seed=42+theme*32
  const sky=theme?['#5470d3','#788ce3','#9ea5f0','#e6c1eb','#ffdabf']:['#41a4f1','#55b5f6','#72c9fb','#8edbff','#b4eeff']
  sky.forEach((k,i)=>b(0,i*14,w,22,k))
  ball(w*.56,43,18,18,theme?'#ffccae':'#fff3a1');ball(w*.56,43,15,15,'#fffcd8')
  for(let i=0;i<10;i++)cloud(R(-8,w+10),R(19,58),R(2,7))
  for(let d=0;d<3;d++){
   let y=55+d*11,dy=0;for(let x=0;x<w;x++){
    if(x%2===0)dy=Math.max(-6,Math.min(6,dy+R(-1,2)))
    let k=floor(y+Math.sin(x/(19+6*d)+d)*7+Math.sin(x/9)*3+dy)
    b(x,k,1,100,['#83b4df','#4e93c2','#347ea3'][d]);b(x,k,1,R(2,8),['#a1d1ef','#68b4d3','#48a9af'][d])
   }
  }
  for(let i=0;i<w/11;i++){let x=R(0,w),t=R(9,25),y=90-t;b(x,y,9,t,'#367ca0');b(x,y,8,2,'#5eb5c8');b(x+1,y-2,4,2,'#478caf');for(let j=3;j<t;j+=4)b(x+2,y+j,3,1,'#95d8de')}
  // Distant transmission towers and hanging lines
  for(let x of [round(w*.32),round(w*.71)]){
   let k='#396c9a';line(x-6,88,x,46,k);line(x+6,88,x,46,k);for(let i=0;i<4;i++){let d=i*2+4,y=53+i*9;b(x-d,y,d*2+1,1,k);line(x-d+2,y,x+d-2,y+9,k);line(x+d-2,y,x-d+2,y+9,k);if(i<2)for(let q of [-1,1])b(x+q*d,y,1,3,k)}
  }
  for(let y of [55,64])for(let x=0;x<w;x++){let v=(x/w-.32)/.39;b(x,y+Math.abs(v*(1-v))*34%17,1,1,'#456b9e')}
  b(0,83,w,16,'#4bc2d9');for(let i=0;i<w/2;i++)b(R(0,w),R(84,99),R(1,10),1,at(['#98efe9','#53dfec','#46afdd']))
  for(let side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   for(let i=0;i<32;i++)pine(R(0,w*.163),R(91,102),R(10,42))
   for(let i=0;i<20;i++){let x=R(0,w*.44),y=R(89,97);for(let j of [0,1,2])ball(x,y+j*2,R(4,10),4,['#70cb66','#388a64','#17476a'][j])}
   let end=floor(w*.435)
   b(0,96,end,h-96,'#243659')
   for(let i=0;i<end;i+=6){let d=R(5,15);b(i,100,5,d,'#554d75');b(i,104,3,d-4,'#3a426c');b(i,100,6,R(3,8),'#775c75');b(i,101,3,2,'#ad746e');b(i,98,6,R(1,7),'#227458')}
   b(0,95,end,5,'#45a743');b(0,95,end,3,'#90d84c');b(0,95,end,1,'#e8fc7a')
   for(let i=0;i<end;i++){let x=R(0,end);b(x,96,2,1,at(['#cced4b','#72c442']));if(i%5==0)b(x,99,1,R(2,9),'#488549');if(i%8==0){let y=R(90,96);b(x,y,1,96-y,'#4e9d42');b(x-1,y,3,2,at(['#ff9f46','#fff5a4','#97ff80']))}}
   for(let i=0;i<4;i++){let x=end-R(2,18);b(x,99,1,R(6,22),'#49ab62');b(x-1,105,3,2,'#6ac852')}
   c.restore()
  }
  b(0,119,w,3,'#213250')
 }
 const knight=[
 '          kk                ',
 '         kyyk               ',
 '        kyyokk              ',
 '      kkyyokkkk             ',
 '     kgwwwwwwggk            ',
 '    kgwwgggggggbk           ',
 '   kgwgggwwwwgggbk          ',
 '   kwggwbkkkkkkkkk         a',
 '  kgggbkkddddddddk        aw',
 '  kgggbkdddaaaddak       awa',
 '  kgbbbkdddwaaddwk      awa ',
 '   kbbbkdddaadddak     awa  ',
 '    kkbbkkkkkkkkk     awa   ',
 ' orrkkkgggggggbk     awa    ',
 '  orrrrroooorrrk    awa     ',
 '  rooorkrrroook   yawa      ',
 ' orrkgggkwwggbk  kyyk       ',
 '    kwggkkgygbkkkggky       ',
 '    kgbbkkgygbkkgbbk        ',
 '     kkkdbbbbdkkkkk         ',
 '     kgwggkkgggk            ',
 '    kgggbbk kbbgk           ',
 '    kkkkkkk kkkkk           ']
 const imp=[
 '    kk                  kk   ',
 '    kyk                kyk   ',
 '    kyok              koyk   ',
 '    koyykkkkkkkkkkkkkkyyok   ',
 '     koovvppppppppppvvook    ',
 '     kkvppplllllllpppvvkk    ',
 ' k  kkvpplllwwlllllpppvvkk  k',
 ' kvkkvppplllwllppppppppvvkkvk',
 ' kpvkvpppppppppppppppppvvkvpk',
 ' kppvvvppppppppppppppppvvvvpk',
 '  kppvvkkpppppppppppkkvvvppk ',
 '   kpvvkyykkpppppkk yykkvpk  ',
 '   kvvvkzyyykkkkkyyyzzkvvvk  ',
 '  kppvvvkkkkvvvvvkkkkvvvppk  ',
 '  kvvvvvvvvvvkkvvvvvvvvvvvk  ',
 '   kbbvvvvvkwkkwkvvvvvvbbk   ',
 '    kbbbvvvvkkkkvvvvvbbbk    ',
 '     kkbbbbvvvvvvvvbbbkk     ',
 '       kkkkkbbbbbbkkkk       ',
 '            kkkkkk           ']
 const pal={k:'#172342',d:'#20345b',g:'#509aff',w:'#f5ffff',b:'#3054a7',a:'#53fffa',r:'#da3547',o:'#ff8436',y:'#ffdf36',v:'#6835b9',p:'#9c53ea',l:'#eb9ffd',z:'#fff79a'}
 function sprite(rows,x,y,p,s=2){rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(p[v])b(x+i*s,y+j*s,s,s,p[v])}))}
 let player=0,opponent=0
 const rivalKnight=knight.map(t=>[...t.padEnd(28)].reverse().join(''))
 const rivalPal={...pal,g:'#ff8a95',b:'#da3547',a:'#ffda7f',r:'#6f59eb',o:'#9f94ff'}
 function fighter(id,x,y,ms,mood,enemy=false){
  if(id===5){sprite(enemy?rivalKnight:knight,x-(enemy?29:24),y-45,enemy?rivalPal:pal);return}
  c.save();c.translate(x,y)
  if(enemy)c.scale(-1,1)
  drawBot(c,id,ms,mood)
  c.restore()
 }
 function portrait(canvas,id){
  const old=c
  c=canvas.getContext('2d')
  c.clearRect(0,0,64,56)
  fighter(id,id===5?29:32,52,600,'idle')
  c=old
 }
 function tick(ms){
  requestAnimationFrame(tick);if(document.hidden||!w||can.offsetWidth===0)return
  if(ms-(tick.last||0)<45)return;tick.last=ms
  c=g;c.imageSmoothingEnabled=false;c.drawImage(buf,0,0)
  let x=round(w*.211),u=round(w*.792),y=round(Math.sin(ms*.003)*2),f=Math.max(0,Math.min(1,(ms-magic)/540)),good=act==='hit',hit=f<1&&f>.45
  ball(x,96,24,2,'#236b52');ball(u,96,26,2,'#236b52')
  let p={...pal,...[{}, {v:'#9c294b',p:'#fb5971',l:'#ffb595',b:'#562145'},{v:'#006484',p:'#00b698',l:'#91ffe8',b:'#054363'}][monster%3]}
  const leap=good?Math.sin(f*Math.PI):0
  const hurt=hit&&!good&&act
  fighter(player,x+round(leap*10+(hurt?3*Math.sin(ms*.09):0)),95+round(Math.sin(ms*.003)-leap*5),ms,hurt?'hurt':good&&f<1?'hit':'idle')
  if(versus)fighter(opponent,u+(hit&&good?round(4*Math.sin(ms*.1)):0),95+round(Math.cos(ms*.003)),ms+870,hit&&good?'hurt':hurt?'hit':'idle',true)
  else sprite(imp,u-29+(hit&&good?round(4*Math.sin(ms*.1)):0),47+y,p)
  for(let i=0;i<10;i++){let a=ms/550+i*4.1,s=i%2?1:-1,xx=u+s*(31+Math.cos(a)*4),yy=68+Math.sin(a)*22;if(i%3)b(xx,yy,2,2,'#ffe059');else{b(xx-2,yy,5,1,'#fffcb5');b(xx,yy-2,1,5,'#fffcb5')}}
  for(let i=0;i<18;i++)b((i*133+ms*.01)%w,35+(i*23)%55+4*Math.sin(ms*.002+i),1,1,'#ffffda')
  if(act&&f<1){
   let a=good?x+27:u-22,d=good?u:x,k=good?'#fff693':'#ff886c',t=Math.min(1,f*1.8)
   if(t<1){let m=a+(d-a)*t;line(m,66,m-(d-a)*.18,66,k,3);ball(m,67,6,6,k);ball(m,67,3,3,'#ffffff')}
   else for(let i=0;i<13;i++){let j=i*6.28/13;b(d+Math.cos(j)*f*39,65+Math.sin(j)*f*29,4,4,i%2?k:'#fff')}
  }
 }
 new ResizeObserver(land).observe(can);land();requestAnimationFrame(tick)
 return {portrait,heroes(a,b){player=heroId(a);opponent=heroId(b)},vs(v){versus=v},effect(a){magic=performance.now();act=a},level(t,m){if(theme!==t){theme=t;land()}monster=m}}
})()
