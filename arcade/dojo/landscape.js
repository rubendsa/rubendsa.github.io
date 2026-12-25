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
// A fixed monochrome ink wash. The drawing is cached on the background canvas.
function summit(c,w,h,floor) {
  let seed=7463
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const tone=(n,a=1)=>'rgba('+n+','+n+','+n+','+a+')'
  const size=Math.min(w/1080,h/680)
  const sky=c.createLinearGradient(0,0,0,floor)
  sky.addColorStop(0,'#ededed');sky.addColorStop(.44,'#fafafa');sky.addColorStop(1,'#fefefe')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  function poly(fill,...pts){
    c.beginPath();c.moveTo(...pts[0])
    for(const p of pts.slice(1))c.lineTo(...p)
    c.closePath();c.fillStyle=fill;c.fill()
  }
  function line(fill,width,...pts){
    c.beginPath();c.moveTo(...pts[0])
    for(const p of pts.slice(1))c.lineTo(...p)
    c.strokeStyle=fill;c.lineWidth=width;c.stroke()
  }
  function temple(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    const color='#858585'
    line(color,1, [0,0],[0,124])
    for(let k=0;k<5;k++){
      const b=k*18,r=32-k*3.2
      const roof=b+10
      poly(color,[-r*.57,b-1],[-r*.52,roof+2],[r*.52,roof+2],[r*.57,b-1])
      for(let j=-2;j<=2;j++){
        const a=j*4
        poly('#aaa',[a-1,b+1],[a+1,b+1],[a+1,b+7],[a-1,b+7])
      }
      c.beginPath();c.moveTo(-r,roof+4)
      c.quadraticCurveTo(-r*.68,roof,0,roof+(k===4?22:13))
      c.quadraticCurveTo(r*.68,roof,r,roof+4)
      c.lineTo(r*.73,roof-.6);c.lineTo(-r*.73,roof-.6)
      c.closePath();c.fillStyle=color;c.fill()
      line(color,1.5,[-r*.74,b-1],[r*.74,b-1])
    }
    for(let k=0;k<6;k++)line(color,1.2,[-3+k*.34,104+2*k],[3-k*.34,104+2*k])
    c.restore()
  }
  function pine(x,y,s,shade){
    c.save();c.translate(x,y);c.scale(s,s)
    const lean=rnd()*9-4
    poly(shade,[-.8,-1],[lean,30],[1.4,-1])
    for(let i=0;i<13;i++){
      const a=5+i*1.9,l=(rnd()+.55)*(26-a)*.31*(i%2?1:-1),t=lean*a/30
      poly(shade,[t,a+5],[t+l*.8,a+1],[t+l,a+2],[t+.8*l,a-.7],[t,a-.9])
    }
    c.restore()
  }
  c.save();c.translate(0,floor);c.scale(w/1200,-size)
  // Ridge heights are midpoint-displaced at several scales. Keep the centre
  // low and let the layers dissolve into the haze behind the fighters.
  function ridge(points,n,snow,trees){
    const edge=[]
    function segment([x,y],[u,v],noise){
      if(u-x<=1){edge.push([x,y]);return}
      const mid=[(x+u)/2,(y+v)/2+noise*(rnd()-.5)]
      segment([x,y],mid,noise*.62);segment(mid,[u,v],noise*.62)
    }
    for(let k=1;k<points.length;k++)segment(points[k-1],points[k],Math.min(42,.49*(points[k][0]-points[k-1][0])))
    edge.push(points.at(-1))
    c.save()
    const g=c.createLinearGradient(0,0,0,snow)
    g.addColorStop(0,tone(252));g.addColorStop(.33,tone(n+(249-n)*.55));g.addColorStop(1,tone(n))
    poly(g,[0,-2],...edge,[1200,-2])
    c.clip()
    for(let k=0;k<265;k++){
      const [x,y]=edge[Math.floor(rnd()*edge.length)]
      const a=5+rnd()*32,drift=(x<600?-1:1)*rnd()*72
      poly(rnd()<.48?'#ffffff20':'#00000005',[x,y+10],[x+a,y-12],[x+drift,y-22-rnd()*80])
    }
    c.restore()
    if(trees)for(const [x,y] of edge){
      if(rnd()<.18&&(x<234||x>988)&&y>13)pine(x,y-3,(.11+rnd()**3*.88)*trees,tone(n+15,.79))
    }
  }
  c.save()
  const portrait=w<h
  c.translate(portrait?942:906,portrait?Math.min(floor/size*.5,631):205)
  c.scale(1200*size/w,1)
  c.beginPath();c.arc(0,0,portrait?132:69,0,Math.PI*2);c.fillStyle='#e2e2e2';c.fill()
  c.restore()
  ridge([[0,254],[87,203],[146,196],[214,133],[305,175],[339,166],[455,72],[590,53],[727,92],[802,83],[930,183],[1023,152],[1162,263],[1200,235]],220,205,0)
  ridge([[0,172],[71,149],[142,165],[242,97],[320,111],[458,42],[638,25],[737,57],[821,43],[920,110],[1016,179],[1091,111],[1200,182]],197,149,0)
  temple(122,125,.87)
  ridge([[0,121],[38,139],[82,127],[128,127],[168,122],[176,96],[208,88],[280,28],[550,3],[785,12],[858,20],[935,52],[978,57],[1050,99],[1120,113],[1200,173]],145,136,.8)
  ridge([[0,85],[57,61],[89,33],[204,11],[303,3],[780,0],[946,6],[1041,18],[1124,60],[1200,80]],104,82,1.65)
  if(portrait){
    c.save()
    c.translate(772,Math.min(floor/size*.5,631)+24)
    for(const [x,y,s] of [[0,-60,2.4],[80,-9,1.5],[-81,6,1.76],[155,48,.98],[46,46,.83]]){
      poly('#828282',[x-13*s,y+6*s],[x-6*s,y+5*s],[x,y],[x+7*s,y+4*s],[x+12*s,y+5*s],[x,y-2*s])
    }
    c.restore()
  }
  for(const [x,y,s] of [[226,219,.72],[251,210,.48],[263,243,.51],[277,223,.57],[301,237,.3],[281,252,.25],[989,210,.45],[1022,226,.7],[1053,228,.29]]){
    const a=1+5*rnd()
    poly('#727272',[x-13*s,y+a*s],[x-6*s,y+(a-.4)*s],[x,y],[x+6*s,y+5*s],[x+13*s,y+6*s],[x+5*s,y+3*s],[x,y-2*s])
  }
  c.restore()
  const stop=Math.round(floor)
  const paper=c.createLinearGradient(0,stop,0,h)
  paper.addColorStop(0,'#d4d4d4');paper.addColorStop(.32,'#e7e7e7');paper.addColorStop(1,'#efefef')
  c.fillStyle=paper;c.fillRect(0,stop,w,h-stop)
  c.fillStyle='#101010';c.fillRect(0,stop,w,Math.max(2,size*4))
  for(let i=0;i<320;i++){
    const x=rnd()*w,y=stop+size*(rnd()**2*14+2),d=(5+rnd()**4*154)*size
    poly(tone(12,.17+rnd()*.48),[x-d,y],[x,y-size*rnd()*2.3],[x+rnd()*d,y+size*.81])
  }
}

export function paint(c,w,h,floor,scale,plain=false,flat=false,peak=false){
  if(peak)return summit(c,w,h,floor)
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
