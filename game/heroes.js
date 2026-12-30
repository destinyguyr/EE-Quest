export const heroes = ['脈衝機甲','電波斥候','磁通守衛','雷光技師','光子射手','電機勇者']
export const heroId = id => Number.isInteger(id) && id >= 0 && id < heroes.length ? id : 0
const paint = ['#ffbe26','#43d59d','#5e9dfa','#e68aff','#ff8069']

// All coordinates are relative to the robot's feet.
export function drawBot(ctx,id,ms,mood='idle'){
  const dark='#132540', light='#eaffff', shell=mood==='hurt'?'#ff5155':paint[id]
  const box = (x,y,w,h,color) => { ctx.fillStyle=color; ctx.fillRect(x,y,w,h) }
  const plate = (x,y,w,h,color) => {
    box(x,y,w,h,dark)
    box(x+2,y+2,w-4,h-4,color)
    box(x+2,y+2,w-4,2,light)
  }
  const recoil = mood==='hit'? 5:0
  for(const side of [-1,1]){
    const x=side*8
    plate(x-6,-10,12,10,shell)
    plate(x*2-5+recoil,-23,10,15,shell)
  }
  plate(-13,-24,26,18,shell)
  box(-4,-17,9,7,dark)
  box(-2,-15,5,3,'#52ffff')
  plate(-17,-41,34,22,shell)
  box(-12,-35,26,12,dark)
  const blink=ms%3100<140||mood==='hurt'
  for(const x of [-6,7]) box(x,-30,4,blink?2:5,'#8dffff')
  for(let i=0;i<=id;i++) box(i*5-id*2,-40,3,5,dark)
  if(id===0 || id===3){
    box(-7,-48,3,8,dark);plate(-10,-52,9,8,shell)
  }else for(const side of [-1,1]){
    const x=side*16
    plate(x-4,-43-id,9,11+id,shell)
  }
}
