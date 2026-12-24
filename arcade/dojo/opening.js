// Title pose. The two rigs meet at the point of a blocked flying kick.
const black='#080808',grey='#747474'
export function faceoff(c,w,h,floor,pulse){
  const s=Math.min(w/386,h*.00233,(floor-h*.228)/211)
  const t=Math.sin(pulse*2.6)
  c.save()
  c.translate(w/2,floor);c.scale(s,s)
  c.lineCap=c.lineJoin='round'
  function limb(ink,size,...points){
    c.strokeStyle=ink;c.lineWidth=size
    c.beginPath();c.moveTo(...points[0])
    for(const p of points.slice(1))c.lineTo(...p)
    c.stroke()
  }
  function head(ink,x,y){
    c.beginPath();c.arc(x,y,15.6,0,Math.PI*2)
    c.fillStyle=ink;c.fill()
  }
  function slash(ink,x,y,x2,y2,width){
    const d=Math.hypot(x2-x,y2-y),dx=(y2-y)/d*width/2,dy=(x-x2)/d*width/2
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x2+dx,y2+dy);c.lineTo(x2-dx,y2-dy)
    c.fillStyle=ink;c.fill()
  }
  function shade(x,sz,alpha){
    c.save()
    c.translate(x,0);c.scale(sz,5)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(1,'#0000')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  shade(-63,89,.15);shade(105,98,.39)
  // The strokes taper away from the direction of travel.
  c.save()
  c.translate(0,t*1.3)
  for(const [x,y,u,v,a] of [
    [-302,-112,-110,-135,2],[-234,-113,-81,-127,4],[-193,-53,-95,-77,2],
    [-278,-133,-114,-152,1],[-209,-62,-62,-89,4],[-201,-121,-91,-134,1],
    [-184,-86,-37,-109,2],[-151,-114,18,-124,3],[-127,-99,-9,-114,1]
  ])slash('#08080830',x,y,u,v,a)
  const hip=[-56,-106],shoulder=[-92,-140]
  limb(black,8.3,shoulder,[-126,-135],[-155,-119])
  limb(black,8.7,hip,[-31,-71],[-70,-63],[-80,-59])
  limb(black,9.6,hip,shoulder,[-99,-165])
  limb(black,8.3,shoulder,[-61,-139],[-50,-166])
  limb(black,8.7,hip,[-13,-113],[29,-123],[38,-123])
  head(black,-99,-165)
  c.restore()
  c.save()
  const body=[92+t,-101],base=[111,-62]
  limb(grey,8.7,base,[135,-32],[167,-4],[159,-4])
  limb(grey,8.7,base,[71,-47],[54,-4],[45,-4])
  limb(grey,9.6,base,body,[83+t,-126])
  limb(grey,8.3,body,[78,-76],[65,-105])
  limb(grey,8.3,body,[55,-94],[41,-132])
  head(grey,83+t,-126)
  c.restore()
  // Ground scuffs, deflection lines, and a pinprick of white at contact.
  for(let i=0;i<9;i++){
    const x=163+i*2,y=-6-i%3*1.7
    slash('#3338',x+12+i*3,y-i*i*.45,x,y,1.7)
  }
  c.translate(40,-122+t)
  const radius=26+1.4*t
  c.lineWidth=1;c.strokeStyle='#fff';c.beginPath()
  c.arc(0,0,radius,-2.68,2.76);c.stroke()
  for(let i=0;i<29;i++){
    const a=i*2.4+.09,dx=Math.cos(a),dy=Math.sin(a)
    const r=12+(i*79%33)+(i%5===0?18:0),inner=i%3?6:13
    if(dx<-.9||dx>.9)continue
    slash(i%4===0?'#fff':i%2?'#151515':'#555',dx*r,dy*r,dx*inner,dy*inner,1+i%4)
    if(i%3===0)slash(black,dx*(r+12),dy*(r+12),dx*(r+7),dy*(r+7),1.8)
  }
  for(let i=0;i<13;i++){
    const a=2*Math.PI*i/13,r=10+(i*23%14)
    slash('#fff',Math.cos(a)*r,Math.sin(a)*r,0,0,9)
  }
  c.restore()
}
