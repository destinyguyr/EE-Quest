export const Formula=(()=>{
const names={theta:'θ',beta:'β',phi:'φ',mu:'μ',eps:'ε',eps1:'ε₁',eps2:'ε₂',eta:'η',eta1:'η₁',eta2:'η₂',eta3:'η₃',omega:'ω',lam:'λ',pi:'π',rhoS:'ρₛ',Gamma:'Γ',GL:'ΓL',Gin:'Γin',Gmatch:'Γmatch',rpi:'rπ',t1:'θ₁',ti:'θi',tt:'θt',GmCD:'id / vg',GmEff:'id / vi',rootI:'√I',tan2:'tan θ₂',st:'sin θt',sc:'sin θc',tb:'tan θB',HzDer:'∂Hy / ∂z',EzDer:'∂Ex / ∂z',Ezz:'∂²Ex / ∂z²',Ett:'∂²Ex / ∂t²',Et:'Et',Ht:'Ht',Vmode:'Vₙ',dC:'dC / dx',divF:'∇ · F',curlZ:'(∇ × G)z',circ:'∮ G · dℓ',flux:'Φ',Lp:'L′',Cp:'C′',Vnorm:'Vin / (IL cos βl)',Inorm:'Iin / (IL cos βl)',aBack:'a₂',ratio:'b₂ / a₁',mag2:'|E|²',EyQ:'Ey(T/4)',Lfinal:'L',Vswitch:'VM',phase:'Δφ',turn:'Δφ',Vfree:'VOH',pole:'sₚ',zero:'s𝓏',ell:'ℓ',SWR:'VSWR',wp:'ωp',wf:'ωf'}
const fn=['sqrt','exp','sin','cos','tan','cot','ln']
const constants=['pi','j']
function label(s){return names[s]||s}
function format(s){
 if(names[s]||s.length===1||fn.includes(s)||['Req','Reff','match'].includes(s))return label(s)
 return /^([vViIrRgGCASZfHEBYPQkL])([a-zA-Z0-9]+)$/.test(s)?s[0]+'<sub>'+s.slice(1)+'</sub>':s
}
function standard(raw){return raw.normalize('NFC').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[×·⋅＊]/g,'*').replace(/[−–－]/g,'-').replace(/÷/g,'/').replace(/[（\[{]/g,'(').replace(/[）\]}]/g,')').replace(/[\uFF01-\uFF5E]/g,t=>String.fromCharCode(t.charCodeAt(0)-65248)).replace(/[₀-₉]/g,t=>String(t.charCodeAt(0)-8320)).replace(/[πεθφβμωηλℓΓ√]/g,v=>({'π':'pi','ε':'eps','θ':'theta','φ':'phi','β':'beta','μ':'mu','ω':'omega','η':'eta','λ':'lam','ℓ':'ell','Γ':'Gamma','√':'sqrt'})[v]).replace(/_/g,'').replace(/\*\*/g,'^').trim()}
function parse(raw,syms){
 const str=standard(raw)
 if(!str||str.length>180)throw Error('請填寫等號右邊的算式，最多 180 字。')
 let vars=Array.from(new Set([...syms,...fn,...constants])).sort((a,b)=>b.length-a.length),t=[],i=0
 while(i<str.length){
  let s=str.slice(i),d=s.match(/^(?:\d+\.?\d*|\.\d+)/)
  if(/\s/.test(s[0])){i++;continue}
  if(d){if(t.length&&!isNaN(+t[t.length-1]))throw Error('兩個數字中間請加上運算符號。');t.push(d[0]);i+=d[0].length;continue}
  if('()+-*/^'.includes(s[0])){t.push(s[0]);i++;continue}
  const found=vars.find(v=>s.startsWith(v))||vars.find(v=>s.toLowerCase().startsWith(v.toLowerCase()))
  const longer=vars.find(v=>s.toLowerCase().startsWith(v.toLowerCase()))
  let k=found&&longer&&longer.length>found.length?longer:found
  if(!k)throw Error('認不出「'+s.slice(0,8)+'」。可以點下方的符號輸入。')
  t.push(k);i+=k.length
 }
 if(t.length>100)throw Error('請先化簡算式。')
 i=0
 function expr(p=0){
  let k=t[i++],a
  if(!k)throw Error('算式還沒寫完。')
  if(k==='+'||k==='-')a={op:k==='-'?'neg':'pos',a:expr(3)}
  else if(k==='('){a=expr();if(t[i++]!==')')throw Error('少了一個右括號。')}
  else if(fn.includes(k)){
   if(t[i]!=='(')throw Error(k+' 後面需要括號。')
   a={op:k,a:expr(5)}
  }else if(vars.includes(k)||!isNaN(+k))a={v:k}
  else throw Error('請檢查括號或運算符號。')
  while(i<t.length&&t[i]!==')'){
   let o=t[i],implicit=!'+-*/^'.includes(o)
   if(implicit)o='*'
   let prec=o==='^'?4:'*/'.includes(o)?2:1
   if(prec<p)break
   if(!implicit)i++
   a={op:o,a,b:expr(prec+(o==='^'?0:1))}
  }
  return a
 }
 let tree=expr();if(i!==t.length)throw Error('多了一個右括號。');return tree
}
function render(n,p=0){
 if(n.v)return '<span>'+format(n.v)+'</span>'
 let {op,a,b}=n
 const wrap=(txt,k)=>p>k?'('+txt+')':txt
 if(op==='/')return '<span class="frac"><span>'+render(a)+'</span><span>'+render(b)+'</span></span>'
 if(op==='^')return render(a,5)+'<sup>'+render(b)+'</sup>'
 if(op==='sqrt')return '<span class="rad">√<span>'+render(a)+'</span></span>'
 if(fn.includes(op))return op+'('+render(a)+')'
 if(op==='neg'||op==='pos')return wrap((op==='neg'?'−':'+')+render(a,3),3)
 let pr=op==='*'?2:1
 return wrap(render(a,pr)+({'+':' + ','-':' − ','*':' · '})[op]+render(b,pr+(op==='-'?1:0)),pr)
}
const add=([a,b],[c,d])=>[a+c,b+d],mul=([a,b],[c,d])=>[a*c-b*d,b*c+a*d]
function calc(n,env){
 if(n.v)return env[n.v]||[Number(n.v),0]
 const a=calc(n.a,env),b=n.b?calc(n.b,env):[0,0],x=a[0],y=b[0]
 switch(n.op){
 case 'neg':return [-x,-a[1]]
 case 'pos':return a
 case '+':return add(a,b)
 case '-':return add(a,[-y,-b[1]])
 case '*':return mul(a,b)
 case '/':{let l=y*y+b[1]*b[1];return mul(a,[y/l,-b[1]/l])}
 case '^':if(b[1]!==0)return [NaN,NaN];if(!a[1])return [x**y,0];let t=Math.atan2(a[1],x)*y,r=Math.hypot(...a)**y;return [r*Math.cos(t),r*Math.sin(t)]
 default:if(a[1]!==0)return [NaN,NaN];return [(n.op==='cot'?1/Math.tan(x):Math[n.op==='ln'?'log':n.op](x)),0]
 }
}
const symbols=(q,i)=>Array.from(new Set(q.syms.concat(q.steps.slice(0,i).map(s=>s.lhs))))
function grade(q,i,raw){
 let s=symbols(q,i),ans=parse(raw,s),prev=q.steps.slice(0,i+1).map((e,k)=>parse(e.ans,symbols(q,k)))
 let counter=0,seed=(713+i+Math.random()*100000)|0
 let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let k=0;k<30&&counter<10;k++){
  let env={pi:[Math.PI,0],j:[0,1]}
  for(let v of q.syms){
   if(v==='pi'||v==='j')continue
   let x=.4+rand()*3.1
   if(['ti','tt','t1','theta','m','b'].includes(v))x=.12+.77*rand()
   if(['n','n1'].includes(v))x=1.4+rand()*1.7
   if(v==='a'&&q.syms.includes('kc')===false&&q.title.includes('波導'))x=3+rand()
   if(v==='omega')x=3+rand()*2
   env[v]=[x,0]
  }
  for(let j=0;j<i;j++)env[q.steps[j].lhs]=calc(prev[j],env)
  const right=calc(prev[i],env),resp=calc(ans,env)
  if(!right.every(Number.isFinite))continue
  if(!resp.every(Number.isFinite))throw Error('算式在測試值下無法計算，請檢查分母和根號。')
  let err=Math.hypot(right[0]-resp[0],right[1]-resp[1])
  if(err>1e-8*Math.max(1,Math.hypot(...right)))return false
  counter++
 }
 if(counter<8)throw Error('算式無法比較，請換個寫法。')
 return true
}
return {grade,render,parse,symbols,format,label}
})()
