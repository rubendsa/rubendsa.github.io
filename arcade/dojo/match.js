// Fixed-rate, side-on combat simulation. Both players face the opponent.
export const moves=['Wait','Approach','Retreat','Jump','Punch','Kick','Guard']
export const limit=372, tick=1/120
const {abs,min,max,sign,random}=Math
const clamp=x=>min(limit,max(-limit,x))
function create(id){
  return {id,x:id?127:-127,y:0,v:0,vy:0,hp:100,left:0,duration:0,stun:0,recoil:0,guard:false,block:0,parry:0,guardLock:0,counter:0,ko:0,phase:id*1.5,swing:0,hit:false,delay:0,plan:0,combo:0,comboTime:0,punches:0,style:0,dash:0,cooldown:0,jumpGate:false}
}
export function inputs(a,b){
  return [abs(a.x-b.x)/550,abs(a.x)/limit,abs(b.x)/limit,a.hp/100,b.hp/100,b.swing===4?.5:b.swing===5?1:0,b.y>0?1:0,b.guard?1:0]
}
// Initial rule policy, used for the sparring partner and unseen observations.
function fallback(a,b){
  const gap=abs(a.x-b.x),r=random()
  if(gap>175)return r<.94?1:3
  if(b.swing && !b.hit && gap<143 && r<.64)return 6
  if(b.y>12 && gap<130)return r<.50?2:6
  if(gap>128)return r<.76?1:r<.85?3:r<.95?5:0
  if(b.guard)return r<.42?5:r<.66?2:4
  if(gap>100)return r<.5?5:r<.78?1:r<.9?6:2
  return r<.38?4:r<.62?5:r<.77?6:r<.87?2:r<.94?3:0
}
function ready(f){return !f.swing&&f.stun<=0&&f.y<=.01}
function plan(f,m){
  f.plan=m;f.jumpGate=false
  f.delay=([.19,.205,.22,.45,.395,.572,.32])[m]+random()*.05
}
function attack(f,m,gap){
  // The seven policy actions stay unchanged. A successful jab opens a follow-up.
  f.riposte=f.counter>0
  f.counter=0
  f.style=m===4?(f.riposte?2:f.punches):0
  // Kick adapts to the distance. This preserves all seven action labels.
  f.sweep=m===5&&!f.y&&f.punches>0&&gap<180
  f.fly=m===5&&!f.sweep&&(f.y>0||gap>145&&gap<239)
  if(f.fly){
    if(!f.y)f.vy=307
    f.v=(f.id?-1:1)*414
  }
  f.swing=m;f.duration=m===4?(f.riposte?.268:[.254,.244,.39][f.style]):f.fly?.536:f.sweep?.39:.455;f.left=f.duration;f.hit=false;f.guard=false
}
function move(a,b,input,dt,signal){
  let face=a.id?-1:1,blocked=a.stun>0
  a.stun=max(0,a.stun-dt)
  a.comboTime-=dt;if(a.comboTime<=0){a.combo=0;a.punches=0}
  a.cooldown=max(0,a.cooldown-dt);a.dash=max(0,a.dash-dt)
  if(a.swing && (a.left-=dt)<=0){a.swing=0;a.hit=false}
  // Only the leading edge of a guard can deflect a strike. Holding it
  // still blocks, but mashing it cannot renew the window every tick.
  const guarding=a.guard
  a.guard=false
  a.guardLock=max(0,a.guardLock-dt)
  a.counter=max(0,a.counter-dt)
  a.parry=max(0,a.parry-dt)
  if(!blocked){
    let q=0
    let act=input?input.act:a.plan
    if(input?.dash&&!a.cooldown&&!a.swing&&!a.y){
      a.dash=.126;a.cooldown=.42;a.v=face*input.dash*748
      signal('dash',{x:a.x,dir:Math.sign(a.v),id:a.id})
    }
    if(a.dash&&act>=3&&a.dash<.085){a.dash=0;a.v*=.36}
    if(!a.swing&&!a.dash){
      if(act===6 && !a.y){
        a.guard=true
        if(!guarding&&!a.guardLock){a.parry=.083;a.guardLock=.52}
      }
      else if(act===4||act===5)attack(a,act,abs(a.x-b.x))
      else{
        if(act===3&&!a.y&&!a.jumpGate){a.vy=462;a.jumpGate=true}
        q=input?input.walk:act===1?face:act===2?-face:0
      }
      if(act!==3)a.jumpGate=false
    }
    let speed=q*229
    let acc=a.y?.045:.245
    if(a.swing&&a.left>a.duration*.68)speed=face*(a.swing===5?(a.sweep?308:84):[86,190,212][a.style])
    if(a.swing&&a.fly){
      speed=face*386*min(1,a.left/.26)
      if(abs(a.x-b.x)<105)speed=0
    }
    if(a.dash)a.v*=.988
    else if(!a.guard)a.v+=(speed-a.v)*acc
    else a.v*=.71
  }else a.v*=.922
  a.x=clamp(a.x+a.v*dt)
  a.vy-=1270*dt;a.y+=a.vy*dt
  if(a.y<0){
    if(a.vy < -275)signal('land',{x:a.x,dir:face,id:a.id})
    a.y=0;a.vy=0
  }
  a.phase+=a.v*dt*.046*face
  if(!a.guard)a.parry=0
  a.block+=((a.guard?1:0)-a.block)*.27
}
function contact(a,b){
  if(!a.swing||a.hit)return
  const rise=a.swing===4&&a.style===2,strong=a.swing===5||rise,phase=1-a.left/a.duration
  if(phase<(strong?.397:.289)||phase>(strong?.58:.46))return
  const gap=abs(a.x-b.x)
  if(gap>(a.sweep?136:strong?137:122)||b.y-a.y>67||a.y-b.y>(a.fly?86:47)||a.sweep&&b.y>13)return
  a.hit=true
  return {a,b,strong,rise,sweep:a.sweep,guarded:b.guard}
}
export class Match {
  constructor(brain,signal){
    this.brain=brain;this.signal=signal;this.players=[create(0),create(1)]
    this.clock=60;this.ask=false;this.frozen=false;this.hitStop=0;this.end=false
    this.useLessons=true;this.nLessons=0;this.used=0
  }
  commit(action){
    if(!this.frozen)return
    const [a,b]=this.players
    if(action!==null&&action>=0&&action<moves.length){
      this.brain.observe(...inputs(b,a))
      this.brain.teach(action)
      this.nLessons++
    }
    plan(b,action??this.suggestion)
    this.ask=false;this.frozen=false
  }
  advance(dt,controls,auto){
    if(this.frozen||this.end)return
    if(this.hitStop>0){this.hitStop-=dt;return}
    let [a,b]=this.players
    b.delay-=dt;a.delay-=dt
    // Intervene before a move, keeping the exact same observation for labeling.
    if(ready(b)&&(b.delay<=0||this.ask)){
      const rule=fallback(b,a)
      this.brain.observe(...inputs(b,a))
      this.suggestion=this.useLessons?this.brain.predict(rule):rule
      const influence=this.useLessons?this.brain.influence():0
      if(this.ask){
        this.frozen=true
        this.signal('teach',this.suggestion);return
      }
      if(this.suggestion!==rule)this.used++
      plan(b,this.suggestion)
      this.signal('rival',{move:b.plan,influence,rule})
    }
    if(auto && ready(a)&&a.delay<=0)plan(a,fallback(a,b))
    this.clock=max(0,this.clock-dt)
    if(!ready(b)&&b.delay<=0)b.plan=0
    if(auto&&!ready(a)&&a.delay<=0)a.plan=0
    move(a,b,auto?null:controls,dt,this.signal);move(b,a,null,dt,this.signal)
    const separation=86
    if(b.x-a.x<separation){
      a.x=min(limit-separation,clamp((a.x+b.x-separation)/2));b.x=a.x+separation
      for(const p of [a,b])if(p.dash){p.dash=0;p.v=0}
    }
    // Test both attacks before recoil so simultaneous hits are possible.
    let collisions=[contact(a,b),contact(b,a)].filter(Boolean)
    for(let {a:src,b:dst,strong,rise,sweep,guarded} of collisions){
      let dir=src.id?-1:1
      if(guarded&&dst.parry>0){
        dst.parry=0;dst.counter=.40
        src.swing=0;src.left=0;src.plan=0;src.delay=0;src.recoil=src.stun=.305;src.tripped=false
        src.combo=0;src.punches=0;src.v=-dir*142
        dst.v=0;dst.block=1
        this.hitStop=.093
        this.signal('parry',{x:dst.x-32*dir,y:-dst.y-(sweep?23:113),dir})
        continue
      }
      dst.hp=max(0,dst.hp-(guarded?(strong?3:1):src.riposte?20:strong?16:10))
      dst.dash=0;dst.counter=0
      dst.v=dir*(guarded?117:rise?427:strong?555:315)
      src.v=-dir*(guarded?96:64)
      if(!guarded){
        dst.recoil=dst.stun=rise?.345:sweep?.38:strong?.245:.168
        dst.tripped=sweep
        dst.combo=0;dst.punches=0
        dst.swing=0;dst.left=0;dst.hit=false;dst.plan=0;dst.delay=0
        if(strong)dst.vy=max(rise?396:sweep?207:128,dst.vy)
        src.combo++;src.comboTime=.79
        src.punches=src.swing===4?(src.style+1)%3:0
      }else{src.punches=0;src.combo=0}
      this.hitStop=guarded?.028:rise?.086:strong?.064:.043
      this.signal('hit',{x:dst.x-21*dir,y:-dst.y-(sweep?23:strong?106:114),dir,strong,rise,sweep,fly:src.fly,riposte:src.riposte,guarded,combo:src.combo})
    }
    if(a.hp===0||b.hp===0||this.clock<=0){
      this.end=true;this.signal('over',{winner:sign(a.hp-b.hp),ko:this.clock>0})
    }
  }
}
