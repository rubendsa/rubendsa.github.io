// The skyline is painted once per resize. The fighting lane stays clear.
export function paint(c,w,h,floor,scale,plain=false){
  c.save()
  const color=n=>'rgb('+n+','+n+','+n+')'
  function box(x,y,width,height,tone){
    c.fillStyle=color(tone);c.fillRect(x,y,width,height)
  }
  if(plain){
    const paper=c.createLinearGradient(0,0,0,floor)
    paper.addColorStop(0,'#e7e7e7');paper.addColorStop(.83,'#fafafa');paper.addColorStop(1,'#eaeaea')
    c.fillStyle=paper;c.fillRect(0,0,w,floor)
    box(0,floor,w,h-floor,22)
    c.restore()
    return
  }
  const deck=c.createLinearGradient(0,floor,0,h)
  deck.addColorStop(0,'#d8d8d8');deck.addColorStop(.22,'#e8e8e8');deck.addColorStop(1,'#f4f4f4')
  c.fillStyle=deck;c.fillRect(0,floor,w,h-floor)
  const shade=c.createLinearGradient(0,0,0,floor)
  shade.addColorStop(0,'#ebebeb');shade.addColorStop(.46,'#f8f8f8');shade.addColorStop(1,'#fff')
  c.fillStyle=shade
  c.fillRect(0,0,w,floor)
  let seed=647
  function rand(){
    seed=(1664525*seed+1013904223)>>>0
    return seed/4294967296
  }
  const unit=Math.min(w/730,floor/560)
  c.translate(0,floor)
  c.scale(unit,unit)
  const W=w/unit
  function line(x,y,ex,ey,tone,weight=1.5){
    c.beginPath();c.strokeStyle=color(tone);c.lineWidth=weight
    c.moveTo(x,y);c.lineTo(ex,ey);c.stroke()
  }
  function cable(x,y,m,n,x2,y2,tone,weight=1.4){
    c.beginPath();c.strokeStyle=color(tone);c.lineWidth=weight
    c.moveTo(x,y);c.quadraticCurveTo(m,n,x2,y2);c.stroke()
  }
  function radio(x,y,tone){
    line(x,y,x,y-28,tone,2)
    for(let i=0;i<4;i++)line(x-8+i,y-25+i*4,x+8-i,y-25+i*4,tone,1)
  }
  for(let k=0;k<3;k++){
    let tone=[230,219,207][k]
    for(let x=-10;x<W;){
      const bw=24+rand()*54+k*13
      const depth=.52+Math.abs(x/W-.5)*.94
      let sh=(92+rand()*167)*(1-.259*k)*depth
      box(x,-sh,bw,sh,tone)
      if(rand()>.23)box(x+bw*.23,-sh-11,bw*.45,11,tone)
      if(rand()>.52)radio(x+bw*.65,-sh-9,tone)
      if(k===1&&rand()>.26)for(let i=9;i<sh;i+=10)box(x+4,-sh+i,bw*.72,2,tone+6)
      if(k===2)box(x-3,-sh-4,bw+6,4,tone-4)
      x+=bw+rand()*24-4
    }
  }
  // Water tower, bracing and paired power lines at the edge of the roof.
  let a=W*.91
  const tone=177
  line(a-18,-156,a-29,-35,tone,4);line(a+18,-156,a+29,-35,tone,4)
  for(let y=-147;y<-50;y+=36){
    line(a-23,y,a+23,y+35,tone,2);line(a+23,y,a-23,y+35,tone,2)
  }
  box(a-35,-213,70,63,tone)
  box(a-39,-151,78,5,tone)
  box(a-29,-213,5,62,tone+7)
  for(let y of [-207,-184,-159])box(a-37,y,74,3,tone-7)
  c.fillStyle=color(tone);c.beginPath();c.moveTo(a-42,-213);c.lineTo(a,-230);c.lineTo(a+42,-213);c.fill()
  const p=W*.073
  box(p-4,-284,8,284,174)
  for(let y of [-273,-256]){
    box(p-32,y,64,4,174)
    for(let i of [-26,-14,14,26])box(p+i-2,y-6,4,6,174)
    cable(-10,y+40,p*.54,y+42,p-24,y-5,175)
    cable(p+25,y-5,W*.18,y+122,W*.305,-132+y+273,195,1.1)
  }
  // Haze separates the fighters from the buildings.
  const mist=c.createLinearGradient(0,-205,0,0)
  mist.addColorStop(0,'#ffffff00');mist.addColorStop(1,'#ffffff89')
  c.fillStyle=mist;c.fillRect(0,-205,W,205)
  box(0,-20,W,20,203);box(0,-22,W,3,183)
  for(let x=32;x<W;x+=100)box(x,-18,1.5,18,188)
  // Small details only at the ends of the playable surface.
  for(let x of [W*.029,W*.971]){
    line(x,-100,x,-21,173,4)
    let side=x<W*.5?1:-1
    line(x,-94,x+side*W*.091,-94,173,4)
    line(x,-61,x+side*W*.091,-61,173,2)
    line(x+side*W*.091,-94,x+side*W*.091,-20,173,4)
    line(x,-94,x-side*.05*W,-94,173,4);line(x,-61,x-side*.05*W,-61,173,2)
  }
  box(0,0,W,7,16)
  box(0,7,W,2,138)
  for(let x=0;x<W;x+=132){
    line(x,9,x-4,19,192,1)
    box(x+6,11,2,2,170)
  }
  c.restore()
}
