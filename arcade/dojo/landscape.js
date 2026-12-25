// Cut concrete at the edge of the city. All geometry is cached on resize.
function yard(c,w,h,floor){
  const g=(v)=>'rgb('+v+','+v+','+v+')'
  function shape(tone,...p){
    c.fillStyle=g(tone);c.beginPath();c.moveTo(...p[0])
    for(const v of p.slice(1))c.lineTo(...v)
    c.closePath();c.fill()
  }
  function rect(tone,x,y,a,b){c.fillStyle=g(tone);c.fillRect(x,y,a,b)}
  const s=Math.min(w/755,h/620)
  const sky=c.createLinearGradient(0,0,0,floor)
  sky.addColorStop(0,'#bcbcbc');sky.addColorStop(.56,'#e2e2e2');sky.addColorStop(1,'#fafafa')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  const horizon=floor-44*s
  {
    // A low, hazy sun and thin strips of cloud.
    const deep=Math.max(0,floor-540*s)
    const sunX=w*.68,sunY=horizon-177*s-.53*deep,r=Math.min(w*.17,81*s+.08*deep)
    c.fillStyle='#f6f6f6';c.beginPath();c.arc(sunX,sunY,r,0,Math.PI*2);c.fill()
    for(const [x,y,l] of [[.47,149,.35],[.59,134,.39],[0,183,.37],[.08,193,.45],[.78,222,.21]]){
      const left=w*x,top=horizon-y*s-deep*(y/260)
      shape(y>160?223:232,[left,top],[left+w*l,top-4*s],[left+w*l*.74,top+3*s])
    }
    if(deep>h*.07){
      for(const [x,y,a] of [[.21,-.05,6],[.32,-.09,8],[.44,-.065,5],[.26,-.014,4]]){
        const X=x*w,Y=sunY+y*h,A=a*s*1.75
        shape(123,[X-A,Y-A*.28],[X,Y],[X+A*.87,Y-A*.6],[X,Y+A*.29])
      }
    }
    // Broken skylines with clear space around both fighters.
    let seed=272
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    c.save();c.translate(0,horizon);c.scale(s,s)
    const W=w/s
    for(let k=0;k<2;k++){
      for(let x=-60;x<W;){
        const b=17+rand()*57
        const depth=.4+Math.abs(x/W-.5)*1.4
        const a=(32+rand()*112)*depth*(1-k*.26)
        const t=k?205:218
        rect(t,x,-a,b,a+1)
        if(rand()>.51)rect(t,x+4,-a-6,b*.48,7)
        if(rand()>.69)rect(t,x+b*.32,-a-19,1.8,22)
        x+=b+rand()*14
      }
    }
    const fog=c.createLinearGradient(0,-160,0,0)
    fog.addColorStop(0,'#ffffff00');fog.addColorStop(1,'#ffffff9c')
    c.fillStyle=fog;c.fillRect(0,-160,W,162)
    for(let side of [1,-1]){
      c.save()
      if(side<0){c.translate(W,0);c.scale(-1,1)}
      const b=Math.min(W*.11,155),a=(side>0?191:141)+Math.min(120,deep/s*.21)
      const pole=b*.61
      // Silhouetted aerials and sagging utility lines frame the ring.
      rect(146,pole,-a-47,4,51)
      rect(146,pole-13,-a-39,30,2.6)
      for(const y of [37,29]){
        c.strokeStyle='#989898';c.lineWidth=1.35;c.beginPath();c.moveTo(-5,-a-y+11)
        c.quadraticCurveTo(pole*.39,-a-y+28,pole+3,-a-y)
        c.quadraticCurveTo(pole+45,-a-y+93,b+W*.13,-35);c.stroke()
      }
      rect(160,0,-a,b,a)
      shape(181,[b,-a],[b+24,-a+10],[b+24,1],[b,1])
      rect(148,0,-a-3,b+2,5)
      rect(179,b*.16,-a-12,b*.33,9)
      for(let j=0;j<3;j++)rect(150,0,-a+14+j*6,b*.74,2)
      rect(186,b+25,-a*.53,b*.38,a*.53)
      rect(179,0,-a*.34,b+52,a*.35)
      rect(155,0,-a*.34,b+54,4)
      for(let j=0;j<4;j++)rect(164,b+8,-a*.34+13+j*5,32,2)
      c.restore()
    }
    c.restore()
  }
  c.save();c.translate(0,horizon);c.scale(s,s)
  const W=w/s
  // Flat fighting plane, with all the perspective lines behind the feet.
  rect(140,0,-3,W,4);rect(202,0,0,W,44)
  rect(244,0,1,W,2)
  for(let i=-8;i<=8;i++){
    const u=(i+.5)*W/11
    shape(172,[W/2+u*.7,3],[W/2+u*.7+1.3,3],[W/2+u+2.2,44],[W/2+u,44])
  }
  rect(177,0,17,W,1.5);rect(219,0,19,W,1)
  rect(233,0,39,W,5)
  c.restore()
  rect(21,0,floor,w,h-floor)
  rect(4,0,floor,w,4*s);rect(69,0,floor+4*s,w,2*s)
  for(const side of [1,-1]){
    c.save()
    c.translate(side<0?w:0,floor);c.scale(side*s,s)
    for(let i=-1;i<8;i++){
      const x=i*19
      shape(54,[x,8],[x+11,8],[x+3,18],[x-8,18])
    }
    c.restore()
  }
}

// The skyline is painted once per resize. The fighting lane stays clear.
export function paint(c,w,h,floor,scale,plain=false,flat=false){
  c.save()
  const color=n=>'rgb('+n+','+n+','+n+')'
  function box(x,y,width,height,tone){
    c.fillStyle=color(tone);c.fillRect(x,y,width,height)
  }
  if(flat){
    // The ring is just two planes and the baseline. No camera motion on impact.
    box(0,0,w,h,228)
    const stop=Math.round(floor)
    box(0,stop,w,h-stop,204)
    box(0,stop,w,Math.max(2,Math.round(Math.min(h*.005,scale*2.6))),9)
    c.restore()
    return
  }
  if(plain){
    yard(c,w,h,floor)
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
