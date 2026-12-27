export function scene(t,w,h,rect,gradient,rand){
  if(t===1){
    gradient(0,h,['#030411','#0c1130','#321055','#070a1a'])
    for(let i=0;i<w*.55;i++)rect(rand()*w,rand()*185,1,1,rand()<.5?'#8654ee':'#84efff')
    const cx=w*.18
    for(let i=-26;i<=26;i++){
      const radius=Math.sqrt(680-i*i)
      if(i<0||i%4)rect(cx-radius,99+i,2*radius,1,i<0?'#29edff':'#139feb')
    }
    for(let layer=0;layer<3;layer++){
      for(let x=0;x<w;){
        const width=8+Math.floor(rand()*21),y=100+layer*39+rand()*65
        const base=['#1b1846','#100f2b','#07081c'][layer]
        const light=rand()<.5?'#27eaff':'#f63bfc'
        rect(x,y,width,240-y,base)
        rect(x,y,width,1,light+'88')
        if(rand()<.4){
          rect(x+4,y-15,1,15,base)
          rect(x+4,y-16,1,1,light)
        }
        for(let j=y+4;j<238;j+=5)for(let k=x+2;k<x+width-2;k+=4)
          if(rand()<.29)rect(k,j,2,2,light+(layer===0?'55':'99'))
        x+=width
      }
    }
    gradient(240,h,['#38105d','#07071c'])
    for(let y=0;y<60;y++){
      if([0,2,5,10,18,31,51].includes(y))rect(0,240+y,w,1,'#b644ef99')
      for(let i=-24;i<=24;i++)rect(w/2+i*(13+y*.73),240+y,1+Math.abs(i)*.67,1,'#5168ffaa')
    }
    return
  }
  gradient(0,h,['#4faffc','#7ce9ff','#fff3c9','#ffb6db'])
  function disc(x,y,r,color){
    for(let j=-r;j<=r;j++){
      const half=Math.sqrt(r*r-j*j)
      rect(x-half,y+j,2*half+1,1,color)
    }
  }
  disc(w*.79,68,31,'#fff9c785')
  disc(w*.79,68,25,'#ffec85')
  for(let i=0;i<w/23;i++){
    const x=rand()*w,y=45+rand()*153
    for(const [dy,col] of [[4,'#c6f4ff'],[0,'#fffef9']]){
      rect(x-20,y+dy,43,6,col)
      for(const [dx,r] of [[-13,8],[0,14],[14,9]])disc(x+dx,y+dy,r,col)
    }
  }
  for(const [layer,color] of ['#ad91e0','#ff93bc','#42c7b9','#198f98'].entries()){
    for(let x=0;x<w;x++){
      const y=191+layer*30+19*Math.sin(x*.022+layer*2)+7*Math.cos(x*.043)
      rect(x,y,1,h-y,color)
      rect(x,y,1,5,['#d7c3ff','#ffdbd6','#a5ef89','#58e5ad'][layer])
      if(rand()<.04)rect(x,y+9+rand()*10,3,2,'#fff7d6aa')
    }
  }
}