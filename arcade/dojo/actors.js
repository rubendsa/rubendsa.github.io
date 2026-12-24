// Articulated figures in local coordinates. Each begins at the midpoint of the stance.
const {sin,cos,PI,hypot,sqrt,atan2,max,min,abs}=Math
const sat=n=>max(0,min(n,1))
const point=(x,y)=>[x,y]
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const offset=(p,x,y)=>[p[0]+x,p[1]+y]
const style=[
 ['#121c25','#293846','#21686e','#6cbdb4','#f1edcb'],
 ['#b42c1d','#801e16','#611a14','#ffb63f','#fff1c8']
]
function hinge(start,end,length,bend){
  let dx=end[0]-start[0],dy=end[1]-start[1],d=max(1,hypot(dx,dy)),off=sqrt(max(0,length**2-.25*d*d))*bend/d
  return offset(mix(start,end,.5),-dy*off,dx*off)
}
function pulse(t,center,after){
  return t<0?0:t<center?Math.pow(t/center,2.35):t<after?1:1-sat((t-after)/(1-after))**.7
}
export function drawActor(c,f,time,x,y,s,dir){
  const [ink,far,band,shine,rice]=style[f.id]
  const phase=f.phase,walk=sat(abs(f.v)/158),hop=sat(f.y/39),breathe=sin(time*3+f.id*.8)
  const progress=f.swing?1-f.left/f.duration:0
  const punch=f.swing===4?pulse(progress,.31,.47):0
  const kick=f.swing===5?pulse(progress,.41,.57):0
  const chamber=f.swing===5?sin(PI*progress):0
  const guard=f.block
  const hurt=sat(f.stun/.15),down=f.ko
  c.save();c.translate(x,y);c.scale(s*dir,s)
  function disc(p,r,col){
    c.fillStyle=col;c.beginPath();c.arc(...p,r,0,2*PI);c.fill()
  }
  function line(a,b,width,col){
    c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round'
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  function fill(col,...points){
    c.fillStyle=col;c.beginPath();c.moveTo(...points[0])
    for(let i=1;i<points.length;i++)c.lineTo(...points[i])
    c.closePath();c.fill()
  }
  c.fillStyle='#251e1840';c.beginPath();c.ellipse(0,2,69-hop*20,5-hop*1.2,0,0,2*PI);c.fill()
  c.translate(0,-f.y-down*14);c.rotate(-down*1.58)
  let offsetY=guard*9+hurt*4-3*breathe+4*walk*cos(phase*2)
  let hip=point(-4+kick*11+punch*6,-64+offsetY*.45)
  let shoulder=point(12+punch*23-kick*30-19*hurt+guard*4,-111+offsetY)
  let head=offset(shoulder,5+punch*5-kick*6-14*hurt,-29+6*guard)
  let backAnkle=point(-46-29*walk*sin(phase),-6-19*max(0,cos(phase))*walk)
  let ankle=point(33+30*walk*sin(phase),-6-19*max(0,-cos(phase))*walk)
  backAnkle=mix(backAnkle,[-43,-36],hop)
  ankle=mix(ankle,[28,-36],hop)
  backAnkle=mix(backAnkle,[-15,-6],chamber)
  ankle=mix(mix(ankle,[7,-59],chamber),[103,-111],kick)
  backAnkle=mix(backAnkle,[0,-2],down)
  ankle=mix(ankle,[12,-12],down)
  let backHand=offset(shoulder,41+5*breathe,-6+6*walk*sin(phase))
  let hand=offset(shoulder,11,-2+5*walk*cos(phase)+3*breathe)
  backHand=mix(backHand,offset(shoulder,20,17),punch)
  hand=mix(hand,[107,-118],punch)
  hand=mix(hand,offset(shoulder,-26,29),chamber)
  backHand=mix(backHand,offset(shoulder,27,-28),guard)
  hand=mix(hand,offset(shoulder,19,-18),guard)
  hand=mix(hand,offset(shoulder,-27,29),max(hurt,down))
  backHand=mix(backHand,offset(shoulder,37,19),max(hurt,down))
  hand=mix(hand,offset(shoulder,-9,29),down)
  const leg=(from,to,col,front)=>{
    const knee=hinge(from,to,42,-1)
    line(from,knee,13.8,col);line(knee,to,11.6,col)
    let toes=offset(to,front?12:10,(front?kick*4:0)+1.5)
    line(offset(to,-2,0),toes,10.4,col)
    line(mix(knee,to,.46),mix(knee,to,.79),12.4,band)
    line(mix(knee,to,.54),mix(knee,to,.58),12.2,front?shine:ink)
  }
  const arm=(from,to,col)=>{
    const elbow=hinge(from,to,32,1-down*.75)
    line(from,elbow,11.8,col);line(elbow,to,10.7,col)
    line(mix(elbow,to,.44),mix(elbow,to,.79),11.4,band)
    line(mix(elbow,to,.70),mix(elbow,to,.78),11.9,shine)
    disc(to,8.3,col)
  }
  if(punch>.48||kick>.42){
    const fwd=kick>.42?ankle:hand
    for(let i=-1;i<=1;i++){
      const p=offset(fwd,0,i*9)
      fill('#fff4cbd4',p,offset(p,-68+9*abs(i),i*8+kick*29),offset(p,-20,4))
    }
  }
  leg(hip,backAnkle,far,false);arm(shoulder,backHand,far)
  line(hip,shoulder,18,ink)
  line(shoulder,head,12,ink)
  leg(hip,ankle,ink,true)
  // A double-ended sash on the trailing side, moving with the hips.
  for(let j=0;j<2;j++){
    const p=offset(hip,-8,-6),v=time*5+j
    let pts=[],rev=[]
    for(let k=0;k<=12;k++){
      let u=k/12
      let z=offset(p,-u*(40-j*12+abs(f.v)*.09),u*(22+j*8-10*walk)+u*7*sin(5*u-v))
      z=mix(z,offset(hip,-6,32*u),down)
      pts.push(z);rev.unshift(offset(z,0,5-u*4))
    }
    fill(j?band:far,...pts,...rev)
  }
  line(mix(hip,shoulder,.1),mix(hip,shoulder,.17),19.1,band)
  // A long split headband, its silhouette following the fighter.
  for(let j=0;j<2;j++){
    let pts=[],rev=[]
    const p=offset(head,-15,-2)
    for(let k=0;k<=20;k++){
      let u=k/20
      let z=offset(p,-u*(77-j*22+walk*14),u*(8+j*14-14*walk-16*kick)+sin(8*u-4*time+j)*9*u)
      z=mix(z,offset(head,-15-u*8,-50*u+j*12*u),down)
      pts.push(z);rev.unshift(offset(z,0,8-6*u))
    }
    fill(j?band:ink,...pts,...rev)
  }
  disc(head,19,ink)
  c.save();c.translate(...head);c.rotate(.11+guard*.2-hurt*.3)
  line([-17,-6],[16,-6],5.7,band)
  line([-17,-7.2],[17,-7.2],1.6,shine)
  if(down<.1)fill(rice,[6,-1],[18,1],[12,4],[7,3])
  else line([6,2],[14,3],1.8,rice)
  c.restore()
  arm(shoulder,hand,ink)
  if(guard>.3){
    c.lineWidth=3;c.strokeStyle='#fff8e5';c.beginPath();c.arc(7,-100,59,-1.02,.92);c.stroke()
  }
  c.restore()
}
export function strike(list,x,y,dir,guarded,big){
  let n=guarded?10:big?24:17
  for(let i=0;i<n;i++){
    let a=Math.random()*PI*2,v=100+Math.random()*(big?420:290)
    list.push({x,y,vx:dir*62+cos(a)*v,vy:sin(a)*v,len:Math.random()*20+7,width:1+Math.random()*4,col:guarded?'#f6fdff':['#fff9d5','#ffb31d','#ffedaf','#2e2420'][i%4],life:.12+Math.random()*.26})
  }
}
export function effects(c,items,project,floor,s,dt){
  for(const p of items){
    p.life-=dt
    if(p.life<=0)continue
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt
    c.save()
    c.translate(project(p.x),floor+p.y*s);c.rotate(atan2(p.vy,p.vx));c.scale(s,s)
    c.globalAlpha=min(p.life*9,1);c.fillStyle=p.col;c.beginPath()
    c.moveTo(0,-p.width/2);c.lineTo(-p.len*1.7,0);c.lineTo(1,p.width/2);c.fill()
    c.restore()
  }
}
export function leaves(c,w,h,ground,t){
  for(let i=0;i<29;i++){
    const q=i*7.51, u=(t*(.016+.01*sin(q))+.52*cos(q)+.6)%1
    const x=w*((i*.364+t*.047+sin(t*1.2+q)*.021)%1)
    c.save();c.translate(x,ground*(.18+.82*u))
    let r=min(w/710,h/480)
    c.scale(r,r);c.rotate(sin(t*3+q)*1.2)
    c.fillStyle=i%3?'#ab422b84':'#e97c408f';c.beginPath()
    c.ellipse(0,0,1.5+i%4,max(.45,abs(1.8*cos(q+t*2.8))),0,0,PI*2);c.fill()
    c.restore()
  }
}
