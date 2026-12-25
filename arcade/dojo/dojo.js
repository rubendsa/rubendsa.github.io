import {faceoff} from './opening.js?v=6'
import {paint} from './landscape.js?v=6'
import {drawActor,strike,effects,scuff} from './actors.js?v=6'
import {Match,moves,tick,limit} from './match.js?v=6'

const {min,max,round,ceil,abs,random}=Math
const $=id=>document.getElementById(id)
const ring=$('ring'),ctx=ring.getContext('2d'),bg=$('land').getContext('2d')
const bars=Array.from(document.querySelectorAll('.player')).map(e=>({health:e.querySelector('output'),bar:e.querySelector('em'),back:e.querySelector('i')}))
const buttons=Array.from(document.querySelectorAll('[data-key]'))
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'guard',KeyA:'left',KeyD:'right',KeyW:'jump',KeyS:'guard',KeyJ:'punch',KeyK:'kick'}
const buffer=new Map()
let parryUntil=0
let lastStep='',stepTime=-1,dash=0,chainUntil=0,preview=0
const keys=new Map(),store='stick-dojo-corrections-v1'
let brain,match,phase='loading',automatic=false,stored=true,last=0,time=0,budget=0
let floor,w,h,scale,center,zoom,shake=0,until=0,particles=[],finished=0,expiry=0
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
let stage='line',alternate='line',plain=true
const stageKey='stick-dojo-stage-v6'
try{
  const chosen=localStorage.getItem(stageKey)
  if(['summit','line','street','roof'].includes(chosen))stage=chosen
  const lastStage=localStorage.getItem('stick-dojo-alternate')
  if(['line','street','roof'].includes(lastStage))alternate=lastStage
}catch{}
// A shared arena link overrides this visit only. Keep saved choices and lessons.
const stageLinks=new Map([['grey','line'],['summit','summit'],['street','street'],['rooftop','roof']])
const linkedStage=stageLinks.get(new URLSearchParams(location.search).get('stage'))
if(linkedStage)stage=linkedStage
function setStage(value,save=true){
  stage=value
  plain=stage!=='roof'
  if(stage!=='summit')alternate=stage
  if(save)try{
    localStorage.setItem(stageKey,stage)
    localStorage.setItem('stick-dojo-alternate',alternate)
  }catch{}
  $('stage').value=stage
  const name=stage==='summit'?{line:'Use grey floor',street:'Use street arena',roof:'Use rooftop arena'}[alternate]:'Use summit arena'
  $('arena').title=name
  $('arena').setAttribute('aria-label',name)
  $('arena').setAttribute('aria-pressed',String(stage!=='summit'))
  document.body.classList.toggle('classic',stage==='street')
  document.body.classList.toggle('line',stage==='line'||stage==='summit')
  document.body.classList.toggle('summit',stage==='summit')
  $('versus').hidden=phase!=='ready'||plain
  shake=0
  resize()
}
$('stage').onchange=()=>setStage($('stage').value)
$('arena').onclick=()=>setStage(stage==='summit'?alternate:'summit')
function resize(){
  const ratio=min(2.25,devicePixelRatio)
  w=ring.clientWidth;h=ring.clientHeight
  if(!w||!h)return
  floor=$('base').getBoundingClientRect().top
  scale=min(h*.00210,w/401,max(0,(floor-document.querySelector('.hud').getBoundingClientRect().bottom-8)/246))
  for(let c of [ring,$('land')]){
    c.width=round(w*ratio);c.height=round(h*ratio)
  }
  paint(bg,ring.width,ring.height,floor*ratio,scale*ratio,plain,stage==='line',stage==='summit')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  zoom=scale
}
const modal=()=>!!document.querySelector('dialog[open]')
function notice(text,sec=1.4){
  $('toast').hidden=false;$('toast').textContent=text;until=time+sec
}
function memory(){
  return new Uint8Array(brain.memory.buffer,brain.data(),brain.bytes()).slice()
}
function setCount(){
  $('size').textContent=brain.count()
  $('memory').childNodes[1].nodeValue=brain.count()===1?' lesson ':' lessons '
}
function persist(){
  try{
    let bytes=memory(),binary=''
    for(let j=0;j<bytes.length;j+=4096)binary+=String.fromCharCode(...bytes.slice(j,j+4096))
    if(!bytes.length)localStorage.removeItem(store)
    else localStorage.setItem(store,btoa(binary))
    stored=true
  }catch{stored=false}
  setCount()
}
function retrieve(){
  try{
    const value=localStorage.getItem(store)
    if(value&&value.length<=98304){
      let data=Uint8Array.from(atob(value),c=>c.charCodeAt(0))
      if(data.length<=brain.capacity()*brain.stride()&&data.length%brain.stride()===0){
        new Uint8Array(brain.memory.buffer,brain.data(),data.length).set(data)
        brain.restore(data.length/brain.stride())
      }
    }
  }catch{stored=false}
  setCount()
}
function viewBook(){
  if(!brain)return
  $('status').textContent=brain.count()?(stored?'Saved on this device. ':'Available for this session only. ')+brain.count()+' of '+brain.capacity()+' examples. Oldest lessons drop out when full.':'No lessons yet. During a match, press T or tap Teach Grey to give the rival its first correction.'
  const rows=memory(),counts=moves.map(()=>0)
  for(let i=8;i<rows.length;i+=9)counts[rows[i]]++
  $('distribution').innerHTML=moves.map((m,i)=>'<div><span>'+m+'</span><i style="width:'+counts[i]*100/max(1,...counts)+'%"></i><b>'+counts[i]+'</b></div>').join('')
  $('save').disabled=$('erase').disabled=!rows.length
  $('erase').textContent='Clear all';expiry=0
  if(!$('book').open)show('book')
}
$('memory').onclick=viewBook
$('trained').onchange=()=>{
  match.useLessons=$('trained').checked
  $('decision').textContent=match.useLessons?'Lessons on':'Base only'
}
$('erase').onclick=()=>{
  if(performance.now()<expiry){
    brain.reset();persist();viewBook()
    if(phase==='teaching'){match.commit(null);switchTo('fight')}
    $('decision').textContent=''
  }else{expiry=performance.now()+4500;$('erase').textContent='Confirm clear'}
}
$('save').onclick=()=>{
  let bytes=memory(),examples=[]
  for(let i=0;i<bytes.length;i+=9)examples.push([...bytes.slice(i,i+9)])
  const json={version:1,actions:moves,columns:['distance','self_wall','opponent_wall','health','opponent_health','incoming_attack','opponent_in_air','opponent_guard','action_index'],featureScale:255,examples}
  const url=URL.createObjectURL(new Blob([JSON.stringify(json)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='stick-dojo-lessons.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function release(){
  keys.clear();buffer.clear();lastStep='';dash=0;buttons.forEach(b=>b.classList.remove('down'))
}
function show(id){
  if(!modal()){release();$(id).showModal()}
}
$('help').onclick=()=>show('guide')
$('pause').onclick=()=>show('stop')
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('restart').onclick=()=>{$('stop').close();if(brain)reset()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='fight')show('stop')})
window.addEventListener('blur',release)

function switchTo(p){
  phase=p
  document.body.dataset.phase=p
  $('versus').hidden=p!=='ready'||plain
  $('label').hidden=p!=='teaching'
  $('start').hidden=p!=='ready'&&p!=='over'
  $('pad').hidden=p!=='fight'
  $('banner').hidden=p!=='over'
  $('teach').disabled=false
  $('teach').querySelector('span').innerHTML='Teach Grey <kbd>T</kbd>'
  if(p!=='fight')release()
}
function reset(){
  match=new Match(brain,signal)
  match.useLessons=$('trained').checked
  particles=[];until=0;shake=0;finished=0;budget=0;preview=0
  $('chain').hidden=true;$('parry').hidden=true
  $('fight').firstChild.textContent='Fight'
  $('note').innerHTML=matchMedia('(pointer: coarse)').matches
    ? 'Fight as Black. Tap Teach Grey to coach your rival.'
    : 'Fight as Black. Press <b>T</b> to teach Grey.'
  $('decision').textContent=''
  $('toast').hidden=true
  center=0;zoom=scale
  switchTo('ready');setAuto(false);hud()
}
function setAuto(v){
  automatic=v;release()
  $('pilot').textContent=automatic?'Auto':'You'
  $('auto').textContent=automatic?'Take control':'Auto spar'
  buttons.forEach(b=>b.disabled=automatic)
  match.players[0].delay=0
}
function begin(v){
  if(!brain)return
  reset();setAuto(v);switchTo('fight')
}
$('fight').onclick=()=>begin(false)
$('watch').onclick=()=>begin(true)
$('auto').onclick=()=>{setAuto(!automatic);notice(automatic?'Auto spar • Black vs Grey':'You control Black')}
function ask(){
  if(!brain)return
  if(phase==='ready')begin(false)
  if(phase!=='fight'||match.ask)return
  match.ask=true
  $('teach').disabled=true
  $('teach').querySelector('span').textContent='Next decision…'
  release()
}
$('teach').onclick=ask
function correct(m){
  if(phase!=='teaching')return
  const old=match.suggestion
  match.commit(m);switchTo('fight')
  if(m!==null){
    persist()
    notice((m===old?'Confirmed • ':'Taught • ')+moves[m]+(stored?'':' (this session)'))
    $('decision').textContent='Coach / '+moves[m]
  }
}
$('skip').onclick=()=>correct(null)
moves.forEach((m,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<kbd>'+(i+1)+'</kbd>'+m
  b.onclick=()=>correct(i);$('choices').append(b)
})
function signal(event,d){
  if(event==='teach'){
    switchTo('teaching')
    $('choice').textContent='Grey chose '+moves[d]+'. Your call?'
    Array.from($('choices').children).forEach((b,i)=>b.classList.toggle('predicted',d===i))
    $('toast').hidden=true
  }else if(event==='rival'){
    $('decision').textContent=(d.influence>=.5?'Learned':'Base')+' / '+moves[d.move]
  }else if(event==='dash'||event==='land'){
    if(stage!=='line'&&!reduced.matches)scuff(particles,d.x,d.dir,event==='dash')
  }else if(event==='parry'){
    strike(particles,d.x,d.y,-d.dir,false,true,false,true)
    $('chain').hidden=true
    const tag=$('parry')
    tag.classList.toggle('rival',d.dir>0)
    tag.textContent=d.dir>0?'Grey parries':'Parry!'
    tag.hidden=false;parryUntil=time+.48
  }else if(event==='hit'){
    if(d.riposte){
      $('parry').textContent='Counter!'
      $('parry').classList.toggle('rival',d.dir<0)
      $('parry').hidden=false;parryUntil=time+.57
    }
    if(!plain)shake=d.guarded?1:d.strong?5:3
    strike(particles,d.x,d.y,d.dir,d.guarded,d.strong,stage==='line')
    $('chain').hidden=d.guarded||d.combo<2||d.riposte
    if(!$('chain').hidden){
      $('chain').classList.toggle('rival',d.dir<0)
      $('chain').firstElementChild.textContent=d.combo
      chainUntil=time+.62
    }
  }else if(event==='over'){
    switchTo('over');$('chain').hidden=true;$('parry').hidden=true
    $('banner').firstElementChild.textContent=d.ko?'Knockout':'Time'
    $('banner').lastElementChild.textContent=d.winner===0?'Draw':d.winner===1?'Black wins':'Grey wins'
    $('fight').firstChild.textContent='Rematch'
    $('note').textContent=match.nLessons+' lesson'+(match.nLessons===1?'':'s')+' this round • '+match.used+' AI move'+(match.used===1?'':'s')+' changed by lessons'
    $('toast').hidden=true
  }
}
function hud(){
  $('clock').textContent=String(ceil(match.clock)).padStart(2,'0')
  match.players.forEach((p,i)=>{
    if(+bars[i].health.textContent!==p.hp){
      bars[i].health.textContent=p.hp
      bars[i].bar.style.transform=bars[i].back.style.transform='scaleX('+p.hp/100+')'
    }
  })
}
function press(id,name){
  if(phase==='ready')begin(false)
  if(phase!=='fight'||automatic)return
  if(name==='left'||name==='right'){
    const now=performance.now()
    if(lastStep===name&&now-stepTime<=225&&![...keys.values()].includes(name)){
      dash=name==='right'?1:-1;lastStep=''
    }else{lastStep=name;stepTime=now}
    buffer.delete(name==='left'?'right':'left')
  }
  keys.set(id,name)
  // A quick tap during the contact freeze must reach the next playable tick.
  buffer.set(name,time+.09+max(0,match.hitStop))
  buttons.forEach(b=>b.classList.toggle('down',[...keys.values()].includes(b.dataset.key)))
}
function lift(id){
  keys.delete(id)
  buttons.forEach(b=>b.classList.toggle('down',[...keys.values()].includes(b.dataset.key)))
}
for(let b of buttons){
  b.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.key)
  }
  b.onlostpointercapture=e=>lift(e.pointerId)
  b.oncontextmenu=e=>e.preventDefault()
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||modal()||!brain)return
  if(e.code==='Escape'||e.code==='KeyP'){
    e.preventDefault()
    if(phase==='teaching')correct(null);else show('stop')
    return
  }
  if(e.repeat)return
  if(phase==='teaching'){
    const digit=e.code.startsWith('Numpad')?e.code.slice(-1):e.key
    if(/^[1-7]$/.test(digit)){e.preventDefault();correct(+digit-1)}
    if(e.code==='KeyT')correct(null)
    return
  }
  if(e.code==='KeyT'){e.preventDefault();ask()}
  else if(keymap[e.code]){e.preventDefault();press(e.code,keymap[e.code])}
  else if(e.code==='Space'&&(phase==='ready'||phase==='over')&&e.target===document.body){e.preventDefault();begin(false)}
})
window.addEventListener('keyup',e=>lift(e.code))
function controls(){
  const active=new Set(keys.values())
  for(const [name,deadline] of buffer){
    active.add(name)
    const player=match.players[0]
    const action=['jump','kick','punch'].includes(name)
    if(time>=deadline||action&&!player.swing&&!player.stun&&!match.hitStop)buffer.delete(name)
  }
  const impulse=dash
  if(!match.hitStop)dash=0
  return {dash:impulse,walk:Number(active.has('right'))-Number(active.has('left')),
    act:active.has('guard')&&!(match.players[0].counter>0&&(active.has('punch')||active.has('kick')))?6:active.has('kick')?5:active.has('punch')?4:active.has('jump')?3:0}
}
function draw(dt){
  if(!(scale>0))return
  ctx.clearRect(0,0,w,h)
  if(plain&&phase==='ready'){
    preview+=dt
    faceoff(ctx,w,h,floor,reduced.matches?0:preview,stage==='line',stage==='summit')
    return
  }
  const [a,b]=match.players
  const fallSide=b.hp===0?1:a.hp===0?-1:0
  const aimZoom=min(scale,w/(b.x-a.x+(fallSide?334:155)))
  zoom=min(aimZoom,zoom+(aimZoom-zoom)*min(1,dt*18))
  let span=w/zoom/2,edge=max(0,limit+80-span)
  const focus=fallSide?(a.x+b.x)*.5+fallSide*49:max(-edge,min(edge,(a.x+b.x)*.5))
  center+=(focus-center)*min(1,dt*12)
  if(!fallSide)center=max(b.x-span+77,min(center,a.x+span-77))
  else{
    // Keep room for the outstretched arms as the loser falls.
    const extent=78+96*min(1,finished*4.2)
    center=max(b.x-span+(fallSide===1?extent:78),min(center,a.x+span-(fallSide===-1?extent:78)))
  }
  const project=x=>(x-center)*zoom+w/2
  if(phase==='over'){
    finished+=dt
    for(let p of match.players){
      p.y=max(0,p.y-dt*270);p.v=0;p.swing=0;p.stun=0
      if(p.hp===0)p.ko=min(1,finished*3.7)
    }
  }
  ctx.save()
  ctx.beginPath();ctx.rect(0,0,w,floor+1);ctx.clip()
  if(!plain&&!reduced.matches&&shake>.12){ctx.translate((random()-.5)*shake,(random()-.5)*shake);shake*=Math.exp(-17*dt)}
  const order=a.swing?[b,a]:[a,b]
  if(stage==='street'&&!reduced.matches){
    for(const f of order){
      // Draw earlier states in world space, so panning leaves no false trails.
      if(!f.trail)f.trail=[]
      if(dt>0){
        f.trail=f.trail.filter(p=>time-p.at<.105)
        if((f.swing||f.stun>0||abs(f.v)>285||f.y>1)&&
            (!f.trail.length||time-f.trail[f.trail.length-1].at>=.026)){
          const {trail,...pose}=f
          trail.push({...pose,at:time,gap:b.x-a.x})
        }
      }
      for(const pose of f.trail){
        const lag=time-pose.at
        if(lag<.025)continue
        ctx.save()
        ctx.globalAlpha=.17*(1-lag/.105)
        drawActor(ctx,pose,pose.at,project(pose.x),floor,zoom,pose.id?-1:1,pose.gap,true,false)
        ctx.restore()
      }
    }
  }
  for(const f of order)drawActor(ctx,f,time,project(f.x),floor,zoom,f.id?-1:1,b.x-a.x,false,stage==='line',stage==='summit')
  effects(ctx,particles,project,floor,zoom,dt)
  ctx.restore()
  particles=particles.filter(p=>p.life>0)
}
function frame(now){
  requestAnimationFrame(frame)
  let dt=min(.08,(now-last)*.001);last=now
  if(modal())return
  if(phase==='teaching')dt=0
  time+=dt
  if(until<time)$('toast').hidden=true
  if(parryUntil<time)$('parry').hidden=true
  if(chainUntil<time)$('chain').hidden=true
  if(phase==='fight'){
    budget+=dt
    while(budget>=tick&&phase==='fight'){
      match.advance(tick,controls(),automatic)
      budget-=tick
    }
    hud()
  }
  draw(dt)
}
async function init(){
  setStage(stage,false)
  const layout=new ResizeObserver(resize)
  layout.observe(ring)
  layout.observe(document.querySelector('.hud'))
  const raw=await (await fetch('learn.wasm')).arrayBuffer()
  brain=(await WebAssembly.instantiate(raw)).instance.exports
  retrieve();reset()
  $('fight').disabled=$('watch').disabled=false
  requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('fight').firstChild.textContent='Retry';$('fight').disabled=false;$('fight').onclick=()=>location.reload()})
