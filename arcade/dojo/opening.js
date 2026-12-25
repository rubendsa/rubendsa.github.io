// Hand-keyed title loop at 60 frames per second. Frame zero is also the
// reduced-motion still. Both rigs are keyed facing right, in floor coordinates.
// frame | hips | torso,neck lean | rear arm,lead arm angles | ankles | toe angles
const black='#060606',grey='#666',rad=Math.PI/180
const kick=[-56,106, -46,-16, -82,-61, 88,157, -70,63, 29,123, -161,0]
const block=[-111,62, 26,19, 27,153, 76,156, -167,4, -54,4, 0,0]
const ink=[
  [60,...kick],
  // Fold the striking leg, turn the hips, and drop onto the lead foot.
  [66,-63,105,-30,-9, -80,-76, 76,148, -95,47, 6,89, -136,-14],
  [73,-77,91,-2,13, -66,-40, 60,140, -122,27, -37,43, -79,-15],
  [79,-88,67,19,23, -51,-14, 57,128, -147,14, -49,4, -56,0],
  [85,-92,39,44,30, -81,-41, 47,124, -168,4, -49,4, 0,0],
  [90,-94,44,38,27, -73,-17, 44,145, -168,4, -49,4, 0,0],
  [103,-102,72,8,14, 12,155, 63,158, -143,4, -49,4, 0,0],
  [116,-102,66,15,19, 16,157, 59,157, -143,4, -49,4, 0,0],
  [129,-96,71,12,13, 11,153, 61,155, -143,4, -49,4, 0,0],
  // Slip under the straight, then counter into the guard.
  [136,-91,65,17,20, -8,125, 56,173, -143,4, -44,12, 0,-34],
  [142,-78,38,51,35, -90,-57, 37,158, -154,4, -32,4, 0,0],
  [151,-76,36,53,37, -94,-56, 33,159, -155,4, -32,4, 0,0],
  [156,-72,45,40,28, -75,-20, 18,125, -145,4, -26,7, 0,-10],
  [160,-62,57,31,26, -29,92, 45,127, -133,11, -13,4, -45,0],
  [164,-53,64,27,21, 9,147, 93,110, -119,13, -13,4, -65,0],
  [172,-53,64,27,21, 9,147, 93,110, -119,13, -13,4, -65,0],
  [178,-50,61,29,21, -18,129, 82,134, -109,11, -13,4, -44,0],
  [190,-72,73,7,9, 17,154, 62,155, -117,4, -24,11, 0,-35],
  [203,-88,64,12,18, 14,153, 61,157, -117,4, -46,4, 0,0],
  // Wind up, jump and chamber before snapping the leg out.
  [213,-97,67,11,11, -15,130, 49,147, -142,4, -46,4, 0,0],
  [225,-99,49,37,29, -71,-69, 30,105, -162,4, -46,4, 0,0],
  [230,-91,55,26,17, -58,-51, 40,127, -157,4, -46,4, 0,0],
  [235,-80,80,4,9, -29,9, 77,160, -126,12, -36,28, -52,-33],
  [241,-70,102,-24,-6, -51,-26, 105,154, -105,29, -24,81, -110,-41],
  [246,-65,108,-39,-13, -79,-68, 103,145, -86,52, -9,113, -143,-22],
  [250,...kick]
]
const ash=[
  [60,...block],
  [66,-119,57,12,14, 22,149, 77,148, -176,4, -67,4, 0,0],
  [78,-122,62,18,17, 13,150, 64,157, -176,4, -73,4, 0,0],
  [90,-115,70,13,16, 16,155, 63,158, -155,4, -73,4, 0,0],
  [105,-110,65,19,17, 18,158, 65,153, -155,4, -59,4, 0,0],
  [117,-113,70,12,15, 15,150, 60,157, -155,4, -59,4, 0,0],
  // Step through the punch. Pull back into a cross guard.
  [129,-118,55,25,19, -34,81, 66,156, -167,4, -59,4, 0,0],
  [135,-104,50,41,32, -69,0, 42,137, -167,4, -44,12, 0,-19],
  [141,-67,59,41,31, -79,-26, 94,128, -130,16, -14,4, -63,0],
  [145,-49,62,37,27, -83,-46, 105,109, -115,14, -14,4, -64,0],
  [150,-45,61,38,29, -78,-36, 110,107, -109,12, -14,4, -54,0],
  [156,-66,63,21,18, -35,72, 91,142, -117,4, -14,4, 0,0],
  [164,-95,59,15,11, 23,160, 76,150, -144,4, -35,4, 0,0],
  [172,-95,59,15,11, 23,160, 76,150, -144,4, -35,4, 0,0],
  [178,-105,68,-2,2, 37,159, 77,150, -160,11, -47,12, -26,-24],
  [184,-119,74,-6,-2, 19,139, 58,118, -167,4, -68,13, 0,-25],
  [191,-122,51,17,24, 12,134, 36,131, -171,4, -65,4, 0,0],
  [207,-115,67,13,16, 13,158, 62,158, -161,4, -65,4, 0,0],
  [224,-108,71,15,12, 14,150, 65,152, -161,4, -58,4, 0,0],
  [235,-101,61,22,19, 11,139, 56,153, -161,4, -46,4, 0,0],
  [245,-103,65,25,19, 22,149, 75,162, -161,4, -46,4, 0,0],
  [250,...block]
]

// Monotone cubic curves give planted feet and held keys zero velocity.
function pose(keys,f){
  if(f<=keys[0][0])return keys[0]
  if(f>=keys.at(-1)[0])return keys.at(-1)
  const i=keys.findIndex(k=>k[0]>f)
  const a=keys[i-1],b=keys[i],d=b[0]-a[0],t=(f-a[0])/d
  function tangent(k,j){
    if(!k||k===keys.length-1)return 0
    const p=keys[k-1],q=keys[k],r=keys[k+1]
    const u=(q[j]-p[j])/(q[0]-p[0]),v=(r[j]-q[j])/(r[0]-q[0])
    return u*v>0?2*u*v/(u+v):0
  }
  return a.map((value,j)=>value+(b[j]-value)*t*t*(3-2*t)+
    d*t*(1-t)*((1-t)*tangent(i-1,j)-t*tangent(i,j)))
}

function rig(c,color,side,[,x,y,lean,neck,arm,wrist,lead,fist,bx,by,fx,fy,heel,toe],thin,peak){
  c.save();c.scale(side,1)
  function bone(p,angle,len){
    return [p[0]+Math.sin(angle*rad)*len,p[1]+Math.cos(angle*rad)*len]
  }
  function stroke(size,...points){
    c.lineWidth=peak?size*.94:thin?size*.685:size;c.beginPath();c.moveTo(...points[0])
    for(const p of points.slice(1))c.lineTo(...p)
    c.stroke()
  }
  const hip=[x,y],shoulder=bone(hip,lean,47),head=bone(shoulder,neck,25)
  c.strokeStyle=c.fillStyle=color
  function leg(u,v,angle){
    // Two-link knee solve keeps the feet on their marks through weight shifts.
    const a=u-x,b=v-y,d=Math.hypot(a,b)
    const k=Math.sqrt(Math.max(0,43.4**2-d*d/4))/d
    const tip=bone([u,v],90-angle,thin?5:9)
    tip[1]=Math.max(4,tip[1])
    if(thin){tip[1]=Math.max(2.85,tip[1]-1.15);v-=1.15}
    stroke(8.7,hip,[x+a/2-b*k,y+b/2+a*k],[u,v],peak?[u,v]:tip)
  }
  function hand(a,b){
    const elbow=bone(shoulder,180-a,33.5)
    stroke(8.3,shoulder,elbow,bone(elbow,180-b,33.5))
  }
  leg(bx,by,heel);hand(arm,wrist)
  stroke(9.6,hip,shoulder,head)
  leg(fx,fy,toe);hand(lead,fist)
  c.beginPath();c.arc(...head,peak?15.65:thin?14.7:15.6,0,Math.PI*2);c.fill()
  c.restore()
}

function slash(c,color,x,y,u,v,size){
  const d=Math.hypot(u-x,v-y)||1,a=(v-y)*size/(d*2),b=(x-u)*size/(d*2)
  c.fillStyle=color
  c.beginPath();c.moveTo(x,y);c.lineTo(u+a,v+b);c.lineTo(u-a,v-b);c.fill()
}

function star(c,x,y,size,age){
  c.save();c.translate(x,y);c.scale(size,size)
  c.globalAlpha*=1-age*age
  c.lineWidth=1;c.strokeStyle='#fff';c.beginPath()
  c.arc(0,0,26+age*28,-2.68,2.76);c.stroke()
  for(let i=0;i<29;i++){
    const a=i*2.4+.09,dx=Math.cos(a),dy=Math.sin(a)
    if(Math.abs(dx)>.9)continue
    const r=12+(i*79%33)+(i%5===0?18:0)+age*(19+i%7*4)
    const inner=(i%3?6:13)*(1-age)+r*age
    slash(c,i%4===0?'white':i%2?black:'#555',dx*r,dy*r,dx*inner,dy*inner,1+i%4)
    if(i%3===0)slash(c,black,dx*(r+12),dy*(r+12),dx*(r+7),dy*(r+7),1.8)
  }
  if(age<.55){
    for(let i=0;i<13;i++){
      const a=2*Math.PI*i/13,r=(10+(i*23%14))*(1-age/.55)
      slash(c,'white',Math.cos(a)*r,Math.sin(a)*r,0,0,9)
    }
  }
  c.restore()
}

// Chips leave the floor in a fan and fall back in short arcs.
function scuff(c,x,direction,age,scale=1){
  if(age<0||age>=1)return
  c.save();c.translate(x,1);c.scale(scale*direction,scale)
  c.globalAlpha*=1-age
  for(let i=0;i<11;i++){
    const t=Math.min(1,age*(1+i%4*.22)),r=22+i%3*24+i
    const a=5+i*1.4+t*r,b=2+i%3+4*t*(1-t)*(7+i*i*.21)
    slash(c,i%3?'#3339':'white',a+(1-t)*(9+i*3),b+(1-t)*i*i*.35,a,b,1.5+i%3)
  }
  for(let i=0;i<7;i++){
    const u=4+i*4+age*(30+i*7)
    c.fillStyle=i%2?'#fff9':'#aaa6';c.beginPath()
    c.arc(u,3+age*(10+i%3*6),3+i%3+age*7,0,Math.PI*2);c.fill()
  }
  c.restore()
}

function shade(c,x,r,alpha){
  c.save();c.translate(x,0);c.scale(r,6)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(1,'#0000')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}

export function faceoff(c,w,h,floor,pulse,thin=false,peak=false){
  const s=peak?Math.min(w/362,h*.00255,(floor-h*.247)/203):thin?Math.min(w/384,h*.00226,(floor-h*.261)/216):Math.min(w/386,h*.00233,(floor-h*.228)/211)
  if(!(s>0))return
  const f=peak?(pulse*61+12)%286:thin?(pulse*75+39)%276:pulse*60%310,a=pose(ink,f),b=pose(ash,f)
  const fade=(low,high)=>Math.min(1,Math.max(0,(f-low)/(high-low)))
  c.save()
  c.translate(w/2,floor);c.scale(s,-s)
  c.lineCap=c.lineJoin='round'
  c.beginPath();c.rect(-w/s,-.5,2*w/s,h/s);c.clip()
  if(!thin){
  shade(c,a[1],89,.39-.004*Math.min(a[10],a[12]))
  shade(c,-b[1],93,.39)
  const power=f<80?1-fade(60,69):fade(236,250)
  if(power){
    c.save();c.globalAlpha*=power
    for(const [x,y,u,v,width] of [
      [-302,112,-110,135,2],[-234,113,-81,127,4],[-193,53,-95,77,2],
      [-278,133,-114,152,1],[-209,62,-62,89,4],[-201,121,-91,134,1],
      [-184,86,-37,109,2],[-151,114,18,124,3],[-127,99,-9,114,1]
    ])slash(c,'#06060636',x,y,u,v,width)
    scuff(c,-130,-1,Math.min(1,(f-232)/24),.85)
    c.restore()
  }
  scuff(c,165,1,f>=250?0:Math.max(0,(f-60)/18))
  scuff(c,-155,-1,(f-82)/19)
  scuff(c,-45,1,(f-79)/16,.8)
  scuff(c,160,1,(f-133)/18,.9)
  scuff(c,-138,-1,(f-157)/15,.7)
  scuff(c,161,1,(f-183)/21)
  // Track the dashing silhouette and straight punches with tapered lines.
  const dash=fade(133,144)*(1-fade(151,158))
  const jab=fade(156,164)*(1-fade(172,179))
  if(dash||jab){
    c.save();c.globalAlpha*=dash||jab
    for(let i=0;i<9;i++){
      const x=dash?-b[1]-71+i*11:a[1]+76-i*12,y=120-(i*11%64)
      slash(c,'#06060635',x+(dash?1:-1)*(70+i%3*31),y-4,x,y,1+i%3)
    }
    c.restore()
  }
  }
  if(thin){
    const slide=fade(132,145)*(1-fade(150,157))
    const rush=fade(233,250)*(1-fade(60,70)+fade(230,250))
    const air=f<70?1-fade(60,70):rush
    c.save()
    c.globalAlpha=.35*Math.max(air,slide)
    for(const [x,y,u,v,width] of [[-196,116,-94,125,1.45],[-185,111,-126,117,.7],[-141,51,-69,61,2],[-165,88,-135,91,1]]){
      if(slide)slash(c,grey,-x-42,y,-u-36,v,width)
      else slash(c,grey,x,y,u,v,width)
    }
    c.restore()
  }
  if(!thin)for(const [keys,color,side] of [[ash,grey,-1],[ink,black,1]]){
    if((side===-1&&f>134&&f<149)||(side===1&&(f>155&&f<168||f>234&&f<254))){
      c.save()
      const end=side===-1?145:f<200?164:250
      c.globalAlpha*=.09*(1-fade(end,end+4))
      rig(c,color,side,pose(keys,f-4))
      c.globalAlpha*=1.5
      rig(c,color,side,pose(keys,f-2))
      c.restore()
    }
  }
  if(peak&&(f>234||f<68)){
    const intensity=f<68?1-fade(60,68):fade(234,250)
    c.save();c.globalAlpha=.48*intensity
    // A crescent traced by the striking foot at full extension.
    for(let i=0;i<3;i++){
      c.beginPath()
      c.moveTo(40,120+i*3)
      c.quadraticCurveTo(-79,151+i*9,-164-i*12,53)
      c.quadraticCurveTo(-73,140+i*11,40,120+i*3)
      c.fillStyle='#151515';c.fill()
    }
    c.restore()
  }
  rig(c,grey,-1,b,thin,peak);rig(c,black,1,a,thin,peak)
  if(f>=164&&f<184)star(c,35,119,thin?.51:.77,fade(172,184))
  if(f>=250||f<73)star(c,40,122,thin?.63:1,f>=250?0:fade(60,73))
  c.restore()
}
