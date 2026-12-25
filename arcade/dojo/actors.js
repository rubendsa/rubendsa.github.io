// Round heads, uninterrupted strokes and two-link joints in fighter-local space.
const { PI, cos, sin, hypot, sqrt, max, min, abs, atan2 } = Math
const sat = n => min(1, max(0, n))
const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]
const shift = ([x,y], dx,dy) => [x+dx,y+dy]
const inks = ['#060606','#666666']
function bend(a,b,r,direction) {
  const dx=b[0]-a[0],dy=b[1]-a[1],d=max(1,hypot(dx,dy))
  const arc=direction*sqrt(max(0,r*r-d*d*.25))/d
  return shift(mix(a,b,.5),-dy*arc,dx*arc)
}
function stroke(c,points,width,color) {
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(...points[0])
  for(const p of points.slice(1))c.lineTo(...p)
  c.stroke()
}
function solid(c,points,color){
  c.beginPath();c.moveTo(...points[0])
  for(const p of points.slice(1))c.lineTo(...p)
  c.closePath();c.fillStyle=color;c.fill()
}
function disk(c,p,r,color){
  c.beginPath();c.arc(...p,r,0,PI*2);c.fillStyle=color;c.fill()
}
function ease(q){q=sat(q);return q*q*(3-2*q)}
function snap(t,peak,end) {
  if(t<peak)return ease((t/peak-.32)/.68)
  return 1-ease((t-end)/(1-end))
}
function swoosh(c,tip,angle,r,color,alpha){
  c.save()
  c.translate(...tip);c.rotate(angle);c.globalAlpha=alpha
  for(const [i,f] of [[0,1],[-1,.54],[1,.74]]){
    c.beginPath()
    c.moveTo(1,i*9)
    c.quadraticCurveTo(-r*.5*f,i*12,-r*f,i*11+6)
    c.quadraticCurveTo(-r*.35*f,i*11+4,1,i*9+4)
    c.closePath();c.fillStyle=color;c.fill()
  }
  c.restore()
}
function kickArc(c,a,color){
  c.save();c.globalAlpha=a
  c.beginPath();c.moveTo(34,-9)
  c.quadraticCurveTo(105,-28,103,-114)
  c.quadraticCurveTo(117,-30,34,-9)
  c.fillStyle=color;c.fill();c.restore()
}
export function drawActor(c,f,time,x,y,s,dir,gap=254,trace=false,thin=false,peak=false){
  const ink=inks[f.id],down=f.ko,walk=sat(abs(f.v)/186)*(1-sat(f.stun/.14)),up=sat(f.y/50)
  const progress=f.swing?1-f.left/f.duration:0
  const rising=f.swing===4&&f.style===2,cross=f.swing===4&&f.style===1
  const rush=sat(f.dash/.06)
  const jab=f.swing===4?snap(progress,rising?.404:.306,rising?.585:.47):0
  const kick=f.swing===5?snap(progress,.402,.575):0
  const low=f.sweep?kick:0,fly=f.fly?kick:0
  const trip=f.tripped&&f.stun>0?sin(PI*sat((.38-f.stun)/.38)):0
  const chamber=f.swing===5?sin(PI*progress):0
  const wind=f.swing?sin(PI*sat(progress/(f.swing===4&&!rising?.28:.36))):0
  const guard=f.block,hit=sat(f.stun/.14)*(peak?ease((f.recoil-f.stun)/.045):1),phase=f.phase
  const sway=sin(time*3.68+f.id*2.2)*(1-walk)*(1-down)
  const stride=sin(phase)*walk
  const grey=f.id*(1-guard)*(1-max(chamber,jab,wind))
  const reach=max(43,gap-17)
  const brace=peak?sat(f.counter*6):0
  const lean=4*sway+walk*9+3*grey+rush*17
  const offset=3*sway+guard*11+hit*4+walk*cos(phase*2)*5+rush*28+(rising?wind*25-jab*9:0)
  let hip=[-5+jab*6+kick*7-wind*6,-67+offset*.56+grey*3]
  let shoulder=[9+lean+jab*(cross?34:24)-kick*31-hit*28+guard*4-wind*8,-111+offset+grey*4]
  hip=mix(hip,[-12,-51],brace)
  shoulder=mix(shoulder,[5,-92],brace)
  hip=mix(hip,[-6,-27],low)
  shoulder=mix(shoulder,[-43,-52],low)
  shoulder=mix(shoulder,[-27,-98],fly)
  // At close range the fighter keeps the head behind the striking arm.
  // Both rigs obey the same limit, including during simultaneous attacks.
  const neck=7+jab*4-kick*5-hit*22
  shoulder[0]=min(shoulder[0],(gap-34)/2-neck)
  let head=shift(shoulder,neck,-27+guard*5+hit*6)
  head=mix(head,shift(shoulder,-5,-25),low)
  let back=[-54-27*stride-grey*5,-4.35-20*walk*max(0,cos(phase))]
  let front=[38+27*stride+grey*7,-4.35-20*walk*max(0,-cos(phase))]
  back=mix(back,[-44,-32],up)
  front=mix(front,[18,-46],up)
  back=mix(back,[-77,-5],rush)
  front=mix(front,[26,-4.35],rush)
  back=mix(back,[-18,-4.35],chamber)
  front=mix(front,[8,-58],chamber)
  front=mix(front,[min(reach,108),-109+up*36],kick)
  back=mix(back,[-32,-4.35],low)
  front=mix(front,[min(gap-13,105),-16],low)
  back=mix(back,[-19,-16],fly)
  front=mix(front,[min(gap-13,108),-109+Math.min(86,f.y)],fly)
  let guardFist=shift(shoulder,50+3*sway+grey*5,-9+walk*6*sin(phase)+grey*8)
  let lead=shift(shoulder,23,-17+6*walk*cos(phase)+sway*1.3+grey*4)
  guardFist=mix(guardFist,shift(shoulder,cross?-25:18,cross?31:10),jab)
  guardFist=mix(guardFist,shift(shoulder,-66,13),rush)
  lead=mix(lead,shift(shoulder,32,22),rush)
  lead=mix(lead,shift(shoulder,rising?19:-8,rising?47:9),wind)
  const hook=rising?ease((progress-.31)/.21):0
  lead=mix(lead,[min(reach,rising?109-26*hook:107),(rising?-93-60*hook:cross?-99:-118)+up*30],jab)
  lead=mix(lead,shift(shoulder,-43,25),chamber)
  guardFist=mix(guardFist,shift(shoulder,15,-12),chamber)
  guardFist=mix(guardFist,shift(shoulder,26,-30),guard)
  lead=mix(lead,shift(shoulder,18,-14),guard)
  guardFist=mix(guardFist,shift(shoulder,34,24),hit)
  lead=mix(lead,shift(shoulder,-32,20),hit)
  back=mix(back,[-65,-4.35],guard)
  front=mix(front,[30,-4.35],guard)
  lead=mix(lead,[-57,-3],low)
  guardFist=mix(guardFist,[15,-59],low)
  lead=mix(lead,shift(shoulder,-59,22),fly)
  guardFist=mix(guardFist,shift(shoulder,39,-25),fly)
  lead=mix(lead,shift(shoulder,17,-26),brace)
  guardFist=mix(guardFist,shift(shoulder,45,-15),brace)
  // A short stance prevents the leading knees from crossing in a clinch.
  if(!kick&&!up)front[0]=min(front[0],(gap-21)/2)
  // Fold the limbs onto the plane as the fighter falls.
  back=mix(back,[thin?-7:peak?-6.5:0,6],down);front=mix(front,[peak?-6:9,-3],down)
  lead=mix(lead,[-5,-55],down)
  guardFist=mix(guardFist,[0,-165],down)
  head=mix(head,[5,-141],down)
  c.save();c.translate(x,y);c.scale(dir*s,s)
  if(!trace&&!thin){
    const shadow=c.createRadialGradient(0,0,0,0,0,1)
    shadow.addColorStop(0,'#0004');shadow.addColorStop(1,'#0000')
    c.save();c.translate(-down*60,0);c.scale(72-up*21+down*48,5-up)
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.translate(0,-f.y-(peak?10.7:thin?9.7:13)*down);c.rotate(-down*PI/2)
  if(trip){
    c.translate(0,-60-24*trip);c.rotate(-trip*1.19);c.translate(0,60)
  }
  if(peak&&!trace){
    // Fast strokes trail a taper that follows the striking limb.
    const power=rising?jab:kick
    if(power>.16){
      c.save()
      c.globalAlpha=power*.84
      c.fillStyle=ink
      const [u,v]=rising?lead:front
      for(let j=0;j<3;j++){
        const end=u+5+j*6, q=v+j*4
        c.beginPath();c.moveTo(end,q)
        if(low||fly){
          c.quadraticCurveTo(13,q+26+j*6,-57,q-5+j*8)
          c.quadraticCurveTo(9,q+19+j*6,end,q-3+j)
        }else{
          c.quadraticCurveTo(end+14,-20-j*6,14,-8-j*4)
          c.quadraticCurveTo(end+4,-23-j*6,end-6+j*2,q-1)
        }
        c.fill()
      }
      c.restore()
    }
  }
  if(!trace&&jab>.16){
    swoosh(c,lead,rising?-1.16:cross?.17:-.10,76,ink,.39*jab)
    if(rising&&!peak)kickArc(c,.34*jab,ink)
  }
  if(!trace&&low>.2)swoosh(c,front,-.08,91,ink,.37*low)
  if(!trace&&kick>.19&&!low){
    swoosh(c,front,fly?.14:-.39,82,ink,.28*kick)
    if(!fly&&gap>113&&!peak)kickArc(c,.32*kick,ink)
  }
  if(!trace&&rush>.2)swoosh(c,hip,f.v*dir>0?-.11:PI,101,ink,.45*rush)
  if(!trace&&abs(f.v)>255&&hit>.28)swoosh(c,hip,PI,69,ink,.19)
  function arm(to){
    const elbow=bend(shoulder,to,30,1-down*.89)
    stroke(c,[shoulder,elbow,to],peak?7.6:thin?5.6:8,ink)
    disk(c,to,peak?3.86:thin?2.9:4.35,ink)
  }
  function leg(to,near){
    if(thin&&!down)to=shift(to,0,1.4)
    let knee=bend(hip,to,42,-1)
    if(!near&&low)knee=mix(knee,[hip[0]+21,-7],ease(low/.77))
    const toe=peak?to:shift(to,thin?5:near?9:7,near?kick*3:0)
    stroke(c,[hip,knee,to,toe],peak?8.2:thin?5.95:8.35,ink)
  }
  leg(back,false);arm(guardFist)
  stroke(c,[hip,shoulder,head],peak?9.0:thin?6.55:9.15,ink)
  leg(front,true);arm(lead)
  disk(c,head,peak?15.65:thin?14.7:15,ink)
  if(!trace&&guard>.38){
    c.globalAlpha=guard*.62;c.strokeStyle=ink;c.lineWidth=2
    c.beginPath();c.arc(12,-106,49,-.91,.65);c.stroke()
  }
  c.restore()
}
// A short contact flash, expanding ring and directional ink slashes.
export function strike(list,x,y,dir,guarded,big,thin=false,parry=false){
  const size=(guarded?.63:big?1.24:1)*(thin?.72:1)
  list.push({parry,kind:'burst',x,y,size,dir,life:.20,guarded})
  for(let i=0;i<(guarded?5:thin?9:15);i++){
    const angle=(Math.random()-.5)*2.46+(i%4===0?PI:0),v=(182+Math.random()*310)*size
    list.push({x,y,vx:dir*cos(angle)*v,vy:sin(angle)*v,len:9+Math.random()*25,
      width:1.4+Math.random()*3.1,col:i%3?'#161616':'#fff',life:.14+Math.random()*.18})
  }
}
// Gravel skates along the ground on a dash, and fans out on landing.
export function scuff(items,x,dir,dash){
  for(let k=0;k<13;k++){
    const sign=dash?-dir:k%2?-1:1
    items.push({kind:'grit',x:x+sign*(16+Math.random()*24),y:-1,
      vx:sign*(80+Math.random()*(dash?310:185)),vy:-Math.random()*(dash?110:82),
      len:3+Math.random()*(dash?32:10),width:1.2+Math.random()*2.5,
      col:k%2?'#fff':'#434343',life:.15+Math.random()*.16})
  }
}
export function effects(c,items,project,floor,s,dt){
  for(const p of items){
    p.life-=dt
    if(p.life<=0)continue
    c.save()
    if(p.kind==='burst'){
      let u=1-p.life/.2
      c.translate(project(p.x),floor+p.y*s);c.scale(p.dir*s*p.size,s*p.size)
      c.globalAlpha=(1-u)**1.5
      c.lineWidth=3*(1-u)+.25;c.strokeStyle=p.guarded?'#222':'#fff'
      c.beginPath();c.arc(0,0,12+62*Math.sqrt(u),0,2*PI);c.stroke()
      if(p.parry){
        c.strokeStyle='#121212'
        for(let j=0;j<3;j++){
          c.beginPath();c.lineWidth=(3-j)*1.45
          c.arc(0,0,(16+40*u)*(1+j*.33),-.56+j*.08,3.7+j*.86)
          c.stroke()
        }
        c.rotate(-.85)
        solid(c,[[-95,0],[0,-3],[95,0],[0,3]],'#111')
      }
      if(!p.guarded&&u<.66){
        let flash=[]
        for(let k=0;k<24;k++){
          let a=PI*k/12,r=k%2?10:(k%6===0?57:32)*(1-u)
          flash.push([r*cos(a),r*sin(a)])
        }
        solid(c,flash,'#fff')
      }
    }else{
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt
      if(p.kind==='grit'&&p.y>0){p.life=0;c.restore();continue}
      c.translate(project(p.x),floor+p.y*s);c.rotate(atan2(p.vy,p.vx));c.scale(s,s)
      c.globalAlpha=sat(p.life*6)
      solid(c,[[0,-p.width/2],[-p.len,0],[0,p.width/2]],p.col)
    }
    c.restore()
  }
}

// Allow an already cached pre-monochrome entry point to load this module.
export function leaves(){}
