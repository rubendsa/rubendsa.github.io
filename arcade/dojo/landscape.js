/* The mountain court. Painted once beneath the fight, entirely in Canvas 2D. */
export function paint(ctx, w, h, floor, scale) {
  if (!(w > 0 && h > floor && floor > 0)) return;
  const c = ctx, { PI, sin, cos, min, max, abs, round } = Math;
  const unit = min(floor / 640, w / 710), W = w / unit, H = h / unit, F = floor / unit;
  const tall = W < 1020, cx = W * (tall ? .48 : .493), cy = F * (tall ? .494 : .463);
  const radius = min(F * .224, W * .228);
  let seed = 387;
  function rand() {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }
  const range = (a,b) => a+(b-a)*rand();
  function wash(y0,y1,...stops) {
    const f = c.createLinearGradient(0,y0,0,y1);
    stops.forEach((s,j)=>f.addColorStop(j/(stops.length-1),s));
    return f;
  }
  function rect(x,y,a,b,fill) {
    c.fillStyle=fill; c.fillRect(x,y,a,b);
  }
  function oval(x,y,a,b,fill,angle=0) {
    c.fillStyle=fill; c.beginPath(); c.ellipse(x,y,a,b,angle,0,PI*2); c.fill();
  }
  function pen(ink,t=1) {
    c.lineWidth=t; c.strokeStyle=ink; c.stroke();
  }
  function poly(p,fill,stroke,t) {
    c.beginPath();
    for(const [x,y] of p)c.lineTo(x,y);
    if(fill){c.closePath(); c.fillStyle=fill; c.fill()}
    if(stroke)pen(stroke,t);
  }
  function shape(d,fill,stroke,t=1) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=t;c.stroke(p)}
  }
  function at(x,y,s,draw) {
    c.save();c.translate(x,y);c.scale(s,s);draw();c.restore();
  }
  // Tapered, broken horizontal brush strokes for areas of suspended mist.
  function mists(x,y,span,depth,colour,count) {
    c.save();c.fillStyle=colour;
    for(let i=0;i<count;i++){
      const u=range(-1,1),l=range(.08,.6)*span*(1-.46*abs(u));
      const px=x+u*(span-l),py=y+range(-1,1)*depth;
      const r=range(.02,.28)*depth;
      c.beginPath();c.moveTo(px-l,py);
      c.bezierCurveTo(px-l*.2,py-r,px+l*.08,py-r,px+l,py);
      c.bezierCurveTo(px+l*.24,py+r*.48,px-l*.12,py+r,px-l,py);
      c.fill();
    }
    c.restore();
  }
  function sky() {
    rect(0,0,W,F,wash(0,F,'#fcf4df','#fff5df','#ffe6bf','#fde6c3','#f8eee0'));
    let glow=c.createRadialGradient(cx,cy,radius*.5,cx,cy,radius*2.4);
    glow.addColorStop(0,'#ffab5680');glow.addColorStop(1,'#ffce7900');
    rect(0,0,W,F,glow);
    c.save();
    c.beginPath();c.arc(cx,cy,radius,0,2*PI);c.clip();
    rect(cx-radius,cy-radius,2*radius,2*radius,
      wash(cy-radius,cy+radius,'#dd5037','#ec5a38','#f37847','#ffb26e'));
    for(let i=0;i<900;i++){
      const x=cx+range(-radius,radius), y=cy+range(-radius,radius);
      rect(x,y,range(2,48),range(.1,1.6),i%2?'#ffeba40f':'#902b1308');
    }
    c.restore();
    mists(cx+radius*.95,cy-.26*radius,radius*.86,8,'#fff2cd68',12);
    mists(cx-radius*.88,cy+.29*radius,radius*.94,10,'#ffedc79c',11);
    mists(cx,cy+.8*radius,W*.56,12,'#fff4d983',34);
    mists(W*.19,F*.23,W*.32,11,'#edd0a729',18);
    mists(W*.88,F*.259,W*.31,12,'#e9c89b30',19);
  }
  // A continuous ridge built from hand-set heights with smaller broken facets.
  function ridge(levels,base,rough,colour,fog,relief,trees=false) {
    const n=round(W/3.2),p=[];
    let d=0,k=0;
    for(let i=0;i<=n;i++){
      const u=i/n,x=u*W;
      while(k<levels.length-2 && levels[k+1][0]<u)k++;
      const [ua,a]=levels[k],[ub,b]=levels[k+1];
      const y=F*(a+(b-a)*(u-ua)/(ub-ua));
      d=.78*d+range(-rough,rough);
      p.push([x,y+d+rough*(sin(.082*x)+.5*sin(.38*x))]);
    }
    const top=min(...p.map(q=>q[1]));
    if(trees) {
      for(let i=0;i<p.length;i++){
        const [x,y]=p[i],edge=abs(x/W-.5);
        if(edge<.23 || rand()>.69)continue;
        const a=range(8,43)*min(1,7*(edge-.23)),b=a*range(.16,.38);
        const u=y+a*.25;
        poly([[x-b,u],[x-.5*b,u-a*.34],[x-b*.76,u-a*.31],[x-.38*b,u-a*.67],
          [x-b*.49,u-a*.59],[x,u-a],[x+.85*b,u-a*.46],[x+.43*b,u-a*.51],[x+b,u]],colour);
      }
    }
    poly([...p,[W,base],[0,base]],wash(top,base,colour,fog));
    if(!relief)return;
    c.save();c.clip();
    for(let j=5;j<p.length;j+=2+Math.floor(rand()*6)){
      const [x,y]=p[j],[u,v]=p[j-4];
      const l=range(.08,.38)*(base-top),a=range(.17,.9);
      const m=range(-12,8);
      poly([[x,y],[u,v],[u-.21*l*a+m,v+l*.3],[x-l*a*.47-3,y+l*.4],
           [x-l*a+range(-7,8),y+l],[x-6,y+l*.32]],v<y?'#23414d0e':'#fff4d91b');
    }
    c.restore();
  }
  function peak() {
    const x=W*(tall?.241:.305),y=F*(tall?.445:.405),s=min(F/640,W/1150);
    at(x,y,s,()=>{
      const silhouette='M-420 216 Q-212 139 -143 99 L-92 67 L-56 38 L-27 6 L-21 2 L-14 4 L-8 1 L1 1 L9 4 L18 3 L27 8 L55 35 L90 68 Q145 119 397 214Z';
      shape(silhouette,wash(0,211,'#768a98','#a4b0ae','#edd8b800'));
      c.save();c.clip(new Path2D(silhouette));
      for(let i=0;i<100;i++){
        const d=range(-1,1),a=range(30,110);
        poly([[d*30,0],[d*193+range(-12,15),145],[d*119,112],[d*50,53],[d*a*.6,34]],
          d<0?'#38566e18':'#fff2d827');
      }
      shape('M-136 62L-110 -7H108L151 92L81 54L102 76L59 50L82 85L44 52L56 76L31 46L38 61L15 40L21 58L12 49L2 59L10 35L-8 53L-1 35L-38 75L-27 49L-56 76L-36 44L-95 91L-63 57L-112 86Z','#fff4d9');
      shape('M-112 71L-55 36L-37 29L-9 -7L5 25L-4 42L-1 31L-17 44L-8 20L-31 42L-18 19Z','#c4c8c2');
      c.restore();
    });
  }
  function birds(){
    const x=cx-radius*(tall?.79:1.2),y=cy-radius*.60;
    for(const [u,v,s,a] of [[0,0,1.1,-.2],[-27,14,.87,.16],[25,-6,.7,-.18],[-8,-22,.61,.14],[57,9,.55,-.2],[17,18,.49,.32],[-56,9,.5,-.1]]){
      at(x+u,y+v,s,()=>{
        c.rotate(a);
        shape('M-12 -4Q-6 -5 0 0Q5 -5 12 -4Q4 -3 .4 3L-1 3Q-4 -2 -12 -4Z','#53575a');
      })
    }
  }
  function pineSpray(x,y,s,ink,tip) {
    // Long torch-like clusters of flat needles form overlapping wind-pruned pads.
    at(x,y,s,()=>{
      const p=[[-49,2]];
      for(let j=0;j<28;j++){
        const rx=-45+j*3.3,ry=-12+sq(rx/48)*12+range(-4,1.5);
        p.push([rx-3,ry+2],[rx+2,ry-range(1,4)],[rx+1,ry+1]);
      }
      p.push([50,2],[27,3],[36,6],[7,5],[-7,8],[-4,5],[-34,5],[-22,2]);
      poly(p,ink);
      for(let i=0;i<19;i++){
        const u=range(-40,40),v=-9+sq(u/42)*8+range(-3,3);
        poly([[u-6,v],[u+6,v+1],[u+10,v-4]],tip);
      }
    })
  }
  function sq(v){return v*v}
  function pine(x,y,size,flip,ink,tip,fade=1) {
    at(x,y,size,()=>{
      c.globalAlpha*=fade;
      c.scale(flip,1);
      shape('M-19 8Q-20 -17 -8 -42L-17 -59Q-23 -71 -9 -79L4 -95Q14 -101 16 -135L40 -154L51 -187L50 -160L74 -172L61 -159L34 -146Q24 -141 23 -123L21 -92L-1 -69Q-8 -62 13 -36L19 7Z',ink);
      shape('M-12 5Q-14 -17 2 -35L-12 -65L9 -91L17 -120L12 -88L-8 -64L7 -31L-1 -17Z',tip);
      const branches=[
        [6,-93,42,-88,79,-103,102,-102,.95],
        [10,-94,-5,-118,-39,-121,-58,-139,.78],
        [16,-125,52,-120,71,-136,96,-141,.64],
        [32,-149,11,-164,-15,-167,-26,-178,.86],
        [43,-154,72,-173,105,-174,120,-188,.69],
        [51,-177,44,-191,56,-207,74,-217,.87],
        [-6,-65,-35,-59,-46,-80,-90,-81,1.08],
        [2,-40,40,-56,74,-49,100,-65,.84]
      ];
      for(const [a,b,d,e,f,g,j,k,s] of branches){
        const u=(a+j)*.5;
        poly([[a,b+4*s],[d,e+3*s],[f,g+2*s],[j,k],[f,g-2*s],[d,e-3*s],[a,b-6*s]],ink);
        poly([[f,g],[u+9,k-7]],null,ink,2.45*s);
        poly([[f,g],[j-8,k-14],[j+9,k-10]],null,ink,2*s);
        pineSpray(j,k-3,s,ink,tip);
        pineSpray(u+7,k-10,.64*s,ink,tip);
        pineSpray(f+9,g-16,.64*s,ink,tip);
        if(s>.8)pineSpray(j+15,k-13,s*.52,ink,tip);
      }
      pineSpray(58,-228,.6,ink,tip);
      pineSpray(30,-212,.6,ink,tip);
    })
  }
  function temple(x,y,size) {
    const tile='#435761',dark='#3b4c56',beam='#745f55',gold='#dfbd86';
    at(x,y,size,()=>{
      // Stone footing, timber gallery and projecting brackets.
      poly([[-94,1],[-84,-19],[84,-19],[94,1]],'#6c7774');
      rect(-77,-45,154,27,dark);
      for(let i=-5;i<=5;i++)rect(i*13-2,-46,4,26,beam);
      for(let j=0;j<5;j++){
        const a=114-12*j, h=43+51*j;
        c.save();c.translate(0,-h);
        const w=a*.56;
        rect(-w,-36,w*2,36,dark);
        rect(-w,-22,w*2,17,'#c59564');
        for(let k=0;k<=12;k++){
          const u=-w+k*w/6;
          rect(u-1.5,-25,3,24,k%3?dark:beam);
          if(k%3===0)rect(u-3,-36,6,35,beam);
        }
        rect(-w,-12,2*w,2,dark);
        rect(-w-6,-5,2*w+12,6,beam);
        for(let i=-5;i<=5;i++){
          const u=i*w*.21;
          rect(u-2,-9,3,13,dark);
          rect(u-4,-24,8,5,beam);
          poly([[u-8,-28],[u+8,-28],[u+3,-19],[u-3,-19]],dark);
        }
        rect(-w-10,0,2*w+20,4,dark);rect(-w-11,-10,2*w+22,2,tile);
        c.scale(a/100,1);
        // Curved eave tiles, exposed rafters and ridge caps.
        shape('M-100 -34 Q-73 -25 -40 -45L-12 -64H12L40 -45Q73 -25 100 -34L89 -24Q50 -18 0 -22Q-50 -18 -89 -24Z',tile);
        shape('M-100 -34Q-83 -30 -50 -30L0 -33L50 -30Q83 -30 100 -34Q66 -21 0 -24Q-66 -21 -100 -34Z','#72828a');
        shape('M-100 -35 Q-81 -29 -48 -31L0 -34L48 -31Q81 -29 100 -35',null,'#a89c84',1.6);
        shape('M-94 -29Q-48 -22 0 -26Q48 -22 94 -29L84 -22H-84Z',dark);
        for(let k=-8;k<=8;k++){
          const u=k*10;
          poly([[u*.44,-49+abs(k)*1.8],[u,-32+min(2,abs(k)*.45)]],null,'#69747a',1);
          rect(u-2,-25,3,3,'#a88157');
        }
        for(const s of [-1,1]){
          oval(99*s,-35,2.8,2.8,dark);lineFinial(99*s,-36,7);
          poly([[99*s,-33],[104*s,-43],[103*s,-37]],dark);
        }
        c.restore();
      }
      function lineFinial(u,v,r){rect(u-.8,v-r,1.6,r,dark)}
      rect(-10,-322,20,14,tile);oval(0,-322,11,4,dark);
      rect(-1.5,-392,3,72,dark);
      for(let i=0;i<9;i++)oval(0,-329-i*5.7,10-.61*i,1.6,dark);
      oval(0,-383,3.5,5,beam);oval(0,-392,2.2,3.6,gold);
    })
  }
  function platform() {
    const bottom=H-F,band=min(31,max(19,11*(scale||1)/unit)),cap=band*1.3;
    c.save();c.translate(0,F);
    rect(0,0,W,bottom,wash(0,bottom,'#d9cbb6','#c2b9a7','#a29e94'));
    const tile=min(W/5,163);
    const blocks=Math.ceil(W/(2*tile))+1;
    for(let i=-blocks;i<=blocks;i++){
      const u=i*tile;
      const pts=[[u,0],[u+tile,0],[(u+tile)*1.16,cap],[u*1.16,cap]].map(([a,b])=>[W*.5+a,b]);
      poly(pts,i%2?'#dbceba':'#e6dbc6','#9a9489',.85);
      poly([[W*.5+u,2],[W*.5+u*1.16,cap]],null,'#fff4db',1.4);
    }
    rect(0,0,W,1.6,'#807f79');rect(0,1.6,W,2,'#f7ecd5');
    rect(0,cap-3,W,3,'#f8ecd2');
    rect(0,cap,W,band,wash(cap,cap+band,'#b1ab9f','#c9c1ae'));
    for(let u=W*.5%(tile*1.16);u<W;u+=tile*1.16){
      rect(u,cap,1,band,'#807e77');rect(u+1,cap,1.4,band,'#ddd4c0');
    }
    let top=cap+band;
    rect(0,top,W,13,'#787e79');rect(0,top+5,W,3,'#a09e91');
    top+=13;
    for(let row=0;top<bottom;row++){
      const height=band*1.91+row*3,wide=tile*1.44;
      for(let x=-(row%2?.29:.74)*wide;x<W;x+=wide){
        rect(x,top,wide,height,rand()>.46?'#aaa99e':'#b3afa3');
        rect(x,top,wide,2,'#d5cdbb');
        rect(x,top,2,height,'#878b85');
        rect(x+2,top,2,height,'#c3bfb2');
        rect(x,top+height-2,wide,2,'#8d9088');
        for(let j=0;j<15;j++)rect(x+range(2,wide-30),top+range(3,height-6),range(3,32),range(.4,1.3),'#f7e8c62e');
      }
      top+=height;
    }
    rect(0,cap+band+13,W,32,wash(cap+band+13,cap+band+45,'#4b545442','#4b545400'));
    rect(0,cap,W,bottom-cap,wash(cap,bottom,'#efdfc225','#b3afa390'));
    c.restore();
  }
  function paper() {
    if (typeof OffscreenCanvas==='undefined') return;
    const side=166,canvas=new OffscreenCanvas(side,side),g=canvas.getContext('2d');
    const img=g.createImageData(side,side);
    for(let i=0;i<img.data.length;i+=4){
      const v=rand()>.5?248:64;
      img.data[i]=v+6;img.data[i+1]=v;img.data[i+2]=v-8;img.data[i+3]=round(rand()*12);
    }
    g.putImageData(img,0,0);
    c.fillStyle=c.createPattern(canvas,'repeat');c.fillRect(0,0,w,h);
  }
  c.save();
  c.lineJoin='round';c.lineCap='round';
  c.scale(unit,unit);
  sky();
  ridge([[0,.33],[.12,.38],[.21,.47],[.42,.52],[.58,.46],[.72,.345],[.765,.39],[.82,.352],[.97,.29],[1,.32]],F*.66,2.4,'#b6b5af','#f1e4cb',true);
  peak();
  mists(W*.35,F*.586,.42*W,18,'#fff3d65a',17);
  ridge([[0,.434],[.065,.389],[.18,.54],[.36,.66],[.52,.594],[.55,.615],[.68,.47],[.71,.51],[.82,.438],[.87,.49],[1,.327]],F*.755,2.2,'#98a3a5','#e9e0cb',true);
  birds();
  ridge([[0,.51],[.12,.592],[.18,.55],[.24,.63],[.40,.72],[.54,.79],[.638,.67],[.68,.718],[.825,.578],[.88,.611],[1,.52]],F*.918,3,'#8b9d9f','#ede4ce',true);
  rect(0,F*.55,W,F*.45,wash(F*.55,F,'#fff6df00','#fff2d9b4','#e7dec9'));
  mists(W*.48,F*.688,W*.66,20,'#ffefd674',50);
  const px=W*(tall?.824:.822),py=F*(tall?.76:.82);
  const ts=min(F/795,W/995);
  temple(px,py,ts);
  pine(px+92*ts,py+5,.46*ts,1,'#516466','#657573');
  pine(px-87*ts,py+18,.35*ts,-1,'#586c70','#768384');

  ridge([[0,.59],[.15,.727],[.3,.88],[.43,.91],[.54,.936],[.68,.9],[.758,py/F-.017],[.863,py/F-.038],[1,.64]],F*1.06,2,'#657a7c','#d9d7c7',true,true);
  mists(px,py-.03*F,.263*W,20,'#f9f0d461',28);
  rect(0,F*.54,W,F*.46,wash(F*.54,F,'#ffeecf00','#fff4d791','#fff1dbcf'));

  pine(.032*W,.815*F,min(W*.00142,F*.00198),1,'#374d52','#5f726e',.94);
  pine(.004*W,.835*F,.79,1,'#435a5b','#75837c',.93);
  pine(.987*W,.816*F,min(W*.0009,.78),-1,'#485f61','#627a77');
  ridge([[0,.748],[.06,.788],[.12,.806],[.16,.878],[.23,.9],[.38,1],[.6,1.02],[.82,.937],[.88,.847],[.94,.826],[1,.715]],F*1.07,2,'#51676b','#b4b7ac',true,true);
  mists(W*.195,F*.878,W*.27,19,'#fff2d962',36);
  mists(W*.88,F*.896,W*.29,19,'#fff0d560',41);
  rect(0,F*.72,W,F*.28,wash(F*.72,F,'#fff3dc00','#fff3de90','#f3ead3ec'));
  platform();
  c.restore();
  c.save();paper();c.restore();
}
