export const W=9,H=17
const shapes=['1111','11/11','111/010','110/011','011/110','100/111','001/111']
export const row=()=>Array(W).fill(0)
export function spawn(g){
  if(!g.bag.length){
    g.bag=shapes.map((_,i)=>i)
    for(let i=g.bag.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[g.bag[i],g.bag[j]]=[g.bag[j],g.bag[i]]
    }
  }
  g.p=g.next
  const i=g.bag.pop()
  g.next=shapes[i].split('/').map(s=>Array.from(s,c=>+c*(i%7+1)))
  if(!g.p)return spawn(g)
  g.x=Math.floor((W-g.p[0].length)/2)
  g.y=0
  g.over=!fits(g,g.x,0)
}
export function create(){
  const g={board:Array.from({length:H},row),bag:[],score:0,lines:0,combo:0}
  spawn(g)
  return g
}
export function fits(g,x,y,p=g.p){
  return p.every((r,j)=>r.every((v,i)=>!v||g.board[y+j]?.[x+i]===0))
}
export function landing(g){
  let y=g.y
  while(fits(g,g.x,y+1))y++
  return y
}
export function clear(g){
  g.combo=0
  while(true){
    const rest=g.board.filter(r=>r.includes(0))
    const n=H-rest.length
    if(!n)return
    g.score+=100*n*n*(++g.combo)*(1+Math.floor(g.lines/8))
    g.lines+=n
    g.board=Array.from({length:H},row)
    for(let x=0;x<W;x++){
      let y=H
      for(let j=rest.length-1;j>=0;j--)if(rest[j][x])g.board[--y][x]=rest[j][x]
    }
  }
}
export function move(g,key){
  if(g.over)return
  if(key==='up'){
    const p=g.p[0].map((_,i)=>g.p.map(r=>r[i]).reverse())
    for(const dx of [0,-1,1,-2,2])if(fits(g,g.x+dx,g.y,p)){
      g.p=p
      g.x+=dx
      break
    }
    return
  }
  if(key==='left'||key==='right'){
    const x=g.x+(key==='left'?-1:1)
    if(fits(g,x,g.y))g.x=x
    return
  }
  if(key==='drop'){
    const y=landing(g)
    g.score+=2*(y-g.y)
    g.y=y
  }else if(fits(g,g.x,g.y+1)){
    g.y++
    if(key==='down')g.score++
    return
  }
  g.p.forEach((r,j)=>r.forEach((v,i)=>{if(v)g.board[g.y+j][g.x+i]=v}))
  clear(g)
  spawn(g)
  return true
}
