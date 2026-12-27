import {scene} from './scenes'
export function landscape(canvas,t){
  const h=300,w=Math.round(h*innerWidth/innerHeight)
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d')
  let seed=311
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function rect(x,y,a,b,color){
    c.fillStyle=color
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))
  }
  const [a,b,d,e,f,m,n,p,q,r]=[
    ['#211452','#623398','#d55da0','#ffa06c','#fff4ac','#aa528a','#673e88','#372963','#201947','#0f1030'],
    ['#081530','#15346c','#346da2','#60e4dd','#edffff','#3779a1','#1c5384','#14355e','#111d40','#070f25'],
    ['#262343','#705080','#e8868a','#ffca87','#fffbcd','#c57678','#91536c','#56355a','#302446','#18162d']
  ][t]
  function gradient(y,end,colors){
    const g=c.createLinearGradient(0,y,0,end)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    rect(0,y,w,end-y,g)
  }
  if(t)return scene(t,w,h,rect,gradient,rand)
  gradient(0,211,[a,b,d,e])
  for(let i=0;i<w*.46;i++){
    const x=rand()*w,y=rand()*132
    rect(x,y,1,1,rand()<.6?'#ffffff66':f)
    if(i%14===0){
      rect(x-1,y,3,1,f)
      rect(x,y-2,1,5,f)
    }
  }
  const sx=.77*w,sy=173
  const glow=c.createRadialGradient(sx,sy,19,sx,sy,70)
  glow.addColorStop(0,f+'88')
  glow.addColorStop(1,f+'00')
  rect(sx-70,sy-70,140,140,glow)
  for(let j=-24;j<=24;j++){
    const x=Math.sqrt(600-j*j)
    if(j<5||j%5!==0)rect(sx-x,sy+j,2*x,1,f)
  }
  for(let i=0;i<w/9;i++){
    const x=rand()*w,y=70+rand()*117
    for(let k=0;k<8;k++)rect(x+rand()*39-21,y-rand()*rand()*9,5+rand()*21,1+rand()*3,y>142?e+'88':d+'40')
  }
  for(const [layer,col] of [m,n,p].entries()){
    let noise=0
    for(let x=0;x<w;x++){
      noise=noise*.91+rand()*3-1.5
      const y=178+layer*11+noise+10*Math.sin(x*.042+layer*3)+5*Math.sin(x*.097)+13*Math.cos(x*.023+layer)-24*Math.abs(x/w-.5)
      rect(x,y,1,216-y,col)
      if(layer===2&&rand()<.36)rect(x,y-rand()*5,1,7,col)
    }
  }
  gradient(213,300,[d,n,p,q])
  for(let i=0;i<w*3;i++){
    const y=rand()*87,x=rand()*w
    rect(x,y+213,rand()*12+1,1,Math.abs(x-sx)<rand()*(17+y*.55)?f+'a0':rand()<.5?p+'77':e+'55')
  }
  function pine(x,y,size,color){
    rect(x-1,y-size,2,size,color)
    for(let j=0;j<size*.86;j++){
      const radius=(j*.19+1)*(.68+.32*Math.sin(j*32/size))+rand()*1.7
      rect(x-radius,y-size+j,radius*2,1,color)
    }
  }
  for(const [i,color] of [q,r].entries()){
    for(let x=0;x<w;x++){
      const y=270+i*25-73*Math.pow(Math.abs(x/w-.5)*2,2)+Math.sin(x*.058)*4
      rect(x,y,1,310-y,color)
      if(rand()<.18)pine(x,y+4,7+rand()*(9+Math.pow(Math.abs(x/w-.5)*2,4)*92),color)
    }
  }
}
const letters={
 C:['01111','11000','11000','11000','11000','11000','01111'],
 A:['01110','11011','11011','11111','11011','11011','11011'],
 S:['01111','11000','11000','01110','00011','00011','11110'],
 D:['11110','11011','11011','11011','11011','11011','11110'],
 E:['11111','11000','11000','11110','11000','11000','11111']
}
export function logo(canvas){
  const c=canvas.getContext('2d')
  for(const [pad,shift,color] of [[4,7,'#17112f'],[4,0,'#17112f'],[0,7,'#ab4663'],[0,4,'#ef784d'],[0,0,null]]){
    ;[...'CASCADE'].forEach((letter,i)=>letters[letter].forEach((line,y)=>[...line].forEach((v,x)=>{
      if(v==='0')return
      c.fillStyle=color||['#fffef1','#fffbe1','#fff7cc','#ffedaa','#ffdf85','#ffcb65','#ffb74c'][y]
      c.fillRect(6+(i*6+x)*6-pad,6+y*6-pad+shift,6+pad*2,6+pad*2)
    })))
  }
}
