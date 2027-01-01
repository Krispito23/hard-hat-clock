/*
 * Hard Hat Clock: the scene. Planning, poses and figures are ported from SegmentCrew
 * (https://github.com/pcupit/SegmentCrew), MIT License, Copyright (c) 2026 SegmentCrew contributors. See LICENSE.
 */
import {TEXTE} from './texts.js';

export function createScene(root){
const $=id=>root.getElementById(id);
let VW=1,VH=1; // Größe der Karte in CSS-Pixeln
let H=null,C={},probe=false; // hass, Konfiguration, Beispielwerte zeigen?
let TX=TEXTE.en,LG='en',deutsch=false,zwoelf=false,fahrenheit=false,sued=false;
const mitKalender=()=>probe||(C.calendars||[]).some(k=>k&&k.entity);
// ---------- Ziffern ----------
const MASK=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f], ORIGIN=[18,82,186,250];
const CX=[26,47,47,26,5,5,26], CY=[73,94,136,157,136,94,115];
// Alle sieben Segmente haben dieselbe Form: ein gerader Balken mit Spitzen an beiden Enden, Mitte bei 0/0.
// Die Mittelpunkte liegen 42 Einheiten auseinander, die Spitze endet bei 19,6. So bleibt an jeder Ecke die gleiche Fuge.
const BALKEN=[[-14.1,-5.5],[14.1,-5.5],[19.6,0],[14.1,5.5],[-14.1,5.5],[-19.6,0]];
const tilted=i=>i!==0&&i!==3&&i!==6; // senkrechte Segmente
const BARS=CX.map((x,i)=>BALKEN.map(p=>tilted(i)?[x-p[1],CY[i]-65+p[0]]:[x+p[0],CY[i]-65+p[1]]));
const two=n=>(n<10?'0':'')+n;
const face=ms=>{const d=new Date(ms);const h=d.getHours(),s=zwoelf?String((h+11)%12+1).padStart(2,' '):two(h);return (s+two(d.getMinutes())).split('').map(n=>n===' '?0:MASK[n])};

// ---------- Ablaufplan. Zeiten in ms ab Sekunde 50, Ziffernwechsel bei 10000 ----------
const BOUND=10000, FLOOR=224, EXCH=7000, EXIT=12000, GAP=600, PX=8, abs=Math.abs;
const ramp=(t,a,b)=>{if(t<=a)return 0;if(t>=b)return 1;const f=(t-a)/(b-a);return f*f*(3-2*f)};
const mix=(a,b,f)=>a+(b-a)*f;
const latest=j=>j.passY?(j.install?4300:3300):j.mate>=0?(j.install?3800:1800):(j.install?7500:6900);
const pickup=j=>j.mate<0?BOUND:j.passY?5400:4000;
const walkX=(j,t)=>t<=j.delay?j.edge:t>=j.arrival?j.base:j.edge+(j.base-j.edge)*(t-j.delay)/(j.arrival-j.delay);

function makePlan(from,to,seed,extra,kran){
  const L=-35-extra, R=355+extra, jobs=[];
  const rnd=()=>seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  for(let d=0;d<4;d++)for(let i=0;i<7;i++){
    if(!((from[d]^to[d])>>i&1))continue;
    rnd();
    jobs.push({d,i,cx:ORIGIN[d]+CX[i],cy:CY[i],mate:-1,edge:seed>>>31?R:L,lane:jobs.length%3,
      install:!!(to[d]>>i&1),base:0,passY:0,delay:0,arrival:0,leave:0,exitX:0});
  }
  // Zur vollen Stunde übernimmt der Kran einen Balken in seiner Reichweite, außer er hat gerade die Abrissbirne am Seil
  let lift=null;
  if(kran){
    const worth=j=>(j.install?4:0)+(j.i===0?2:0)+(tilted(j.i)?0:1);
    lift=jobs.filter(j=>j.cx<craneX()+craneLen()-6).sort((a,b)=>worth(b)-worth(a))[0]||null;
    if(lift)jobs.splice(jobs.indexOf(lift),1);
  }
  const n=jobs.length;
  // Abgebaute Balken an die nächstgelegene Einbaustelle weitergeben
  for(;;){
    let best=1e9,a=-1,b=-1;
    jobs.forEach((p,x)=>{if(!p.install&&p.mate<0)jobs.forEach((q,y)=>{if(q.install&&q.mate<0){
      const c=(p.cx-q.cx)**2+(p.cy-q.cy)**2;if(c<best){best=c;a=x;b=y}}})});
    if(a<0)break;
    jobs[a].mate=b;jobs[b].mate=a;jobs[b].lane=jobs[a].lane;
  }
  // Leitern stellen: nahe Paare reichen den Balken oben weiter
  jobs.forEach(a=>{
    if(a.install||a.mate<0)return;
    const b=jobs[a.mate];
    if(abs(a.cx-b.cx)>48||abs(a.cy-b.cy)>48)return;
    const mid=(a.cx+b.cx)/2,dir=a.cx<=b.cx?1:-1,ax=mid-12*dir,bx=mid+12*dir;
    if(mid<22||mid>297||jobs.some(k=>k.passY&&(abs(k.base-ax)<18||abs(k.base-bx)<18)))return;
    a.base=ax;b.base=bx;a.passY=b.passY=(a.cy+b.cy)/2;
  });
  jobs.forEach((j,i)=>{
    if(j.passY)return;
    let best=-1e9;
    for(let s=-16;s<=16;s+=2){
      const x=j.cx+s;if(x<10||x>309)continue;
      let gap=22;
      jobs.forEach((k,m)=>{if(m<i||k.passY)gap=Math.min(gap,abs(k.base-x))});
      const score=gap*20-abs(abs(s)-12);
      if(score>best){best=score;j.base=x}
    }
  });
  // Auftritte: Wege wählen, die sich möglichst wenig kreuzen
  const first=(n>5?-3000:0)-extra*PX;
  const order=jobs.slice().sort((a,b)=>latest(a)-latest(b));
  order.forEach((j,m)=>{
    let best=1e12,choice=null;
    [L,R].forEach(edge=>{
      const end=latest(j),walk=Math.min(400+PX*abs(edge-j.base),end-first);
      const ideal=Math.min(first+m*650,end-walk);
      for(let t=first;t+walk<=end;t+=200){
        const tr={edge,delay:t,arrival:t+walk,base:j.base};
        let cost=(rnd()>>>24)+(edge===j.edge?0:90)+abs(t-ideal)/4;
        for(let k=0;k<m;k++){
          const o=order[k],g=abs(o.delay-t);
          if(o.edge===edge&&g<600)cost+=10000;else if(g<400)cost+=500;
          for(let ms=t;ms<tr.arrival+400;ms+=100){
            if(ms<o.delay||ms>o.arrival+500)continue;
            const dx=abs(walkX(tr,ms)-walkX(o,ms));
            if(dx<20)cost+=(20-dx)*15;
          }
        }
        if(cost<best){best=cost;choice=tr}
      }
    });
    Object.assign(j,choice);
  });
  // Abgang: je Seite geht zuerst, wer der Tür am nächsten steht
  let finish=EXIT;
  jobs.forEach(j=>j.exitX=j.base<160?L:R);
  const both=jobs.some(j=>j.exitX!==jobs[0].exitX);
  jobs.forEach((j,i)=>{
    const ahead=jobs.filter((o,k)=>o.exitX===j.exitX&&(o.base===j.base?k<i:abs(o.base-j.exitX)<abs(j.base-j.exitX))).length;
    j.leave=EXIT+(both&&j.exitX>0?GAP/2:0)+ahead*GAP;
    j.clear=j.leave+abs(j.exitX-j.base)*PX;
    finish=Math.max(finish,j.clear);
  });
  return {before:from,jobs,lift,first:lift?Math.min(first,-3000):first,finish:lift?Math.max(finish,19000):finish};
}

function standing(plan,t){
  const f=plan.before.slice();
  plan.jobs.forEach(j=>{
    if(j.install&&t>=BOUND)f[j.d]|=1<<j.i;
    if(!j.install&&t>=pickup(j))f[j.d]&=~(1<<j.i);
  });
  const l=plan.lift;
  if(l&&l.install&&t>=BOUND)f[l.d]|=1<<l.i;
  if(l&&!l.install&&t>=5000)f[l.d]&=~(1<<l.i);
  return f;
}

function pose(plan,j,t){
  const base=j.base,ground=FLOOR,paired=j.mate>=0,high=!!j.passY,side=j.edge<0?1:-1;
  const up=paired&&!high&&j.install?8000:j.arrival+400, upEnd=up+1500;
  const down=!j.install&&paired?(high?7700:4600):10500;
  const h=ramp(t,up,upEnd)-ramp(t,down,down+1400);
  let x=walkX(j,t),workY=j.cy;
  if(high)workY=mix(j.cy,j.passY,j.install?1-ramp(t,7450,9000):ramp(t,5900,6600));
  const feet=mix(ground,workY+18,h);
  let dir=t<up?side:(j.cx>base?1:-1),grip=side*6,reach=0,hand=0;
  if(paired){
    const other=plan.jobs[j.mate].base,to=other>base?1:other<base?-1:(j.install?-1:1);
    if(high){
      hand=ramp(t,6150,6800)-ramp(t,7200,7900);
      if(hand>0)dir=to;
      reach=5*to*hand;grip=mix(6*to,12*to,hand);
    }else{
      const tr=(j.install?ramp(t,3900,7000):ramp(t,6000,7000))-ramp(t,7000,8000);
      if(tr>0){x=mix(base,(base+other)/2-10*to,tr);dir=t<7000?to:-to}
      grip=mix(6*to,10*to,tr);
    }
  }
  if(t>=j.leave){dir=j.exitX<0?-1:1;x=t>=j.clear?j.exitX:base+dir*(t-j.leave)/PX}
  const carrying=j.install?((!paired||t>=EXCH)&&t<BOUND):(t>=pickup(j)&&(!paired||t<EXCH));
  const lock=j.install?ramp(t,9300,BOUND):1-ramp(t,pickup(j),pickup(j)+600);
  const upright=tilted(j.i);
  const tip=(high&&j.passY<j.cy?j.passY:j.cy)-13;
  const moving=(t>j.delay&&t<j.arrival)||(h>0&&h<1)||(paired&&!high&&t>(j.install?3900:6000)&&t<8000)
    ||(high&&(j.install?t>7450&&t<9000:t>5900&&t<6600))||(t>j.leave&&t<j.clear);
  return {x,feet,ground,dir,reach,carrying,base,onGround:h===0,
    ladder:mix(ground,tip,ramp(t,up-400,up)-ramp(t,down+1400,down+1900)),
    step:moving?(Math.floor((t-j.delay)/165)%2?1:-1):0,
    lock,seg:j.i,lx:mix(x+grip,j.cx,lock),ly:mix(feet-18,j.cy,lock),
    angle:-0.54*(1-hand)*(1-lock)+lock*(upright?-Math.PI/2:0)};
}

// ---------- Zeichnen ----------
const cv=$('c'),screen=cv.getContext('2d'),back2=document.createElement('canvas'),bctx=back2.getContext('2d'),vorn=document.createElement('canvas'),vctx=vorn.getContext('2d'); // back2: Himmel, vorn: Stadt, Kran und Hochhaus
let g=screen;
const INK='#080810',STEEL='#738284',BLUE='#2f7ea3',YEL='#ffe029',ORA='#ff7500',WHI='#e6e6e6';
const sparsam=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let calm=sparsam,still=false; // still: Betriebsart „Minimal plus“, dann bewegt sich gar nichts, siehe einstellen()
let DPR=1,skyKey='',W=0,HP=0,S=1,ox=0,oy=0,x0=0,y0=0,extra=0,dirty=true;
function size(){
  const r=DPR=Math.min(window.devicePixelRatio||1,VW>700?1.5:2);
  W=back2.width=vorn.width=cv.width=Math.max(1,Math.round(VW*r));HP=back2.height=vorn.height=cv.height=Math.max(1,Math.round(VH*r));
  // Szene oben, Kalender unter der Plattform. Ohne Kalender füllt die Szene die ganze Karte
  const k=$('kal');k.hidden=!mitKalender()||VH<300;
  const quer=W>HP*1.3,A=k.hidden?HP:HP*(quer?.6:.53);
  S=Math.min(W/324,A/(quer?237:325));y0=A-233*S;
  k.style.top=Math.round((A+3*S)/r)+'px';
  x0=(W-320*S)/2;
  extra=Math.ceil(Math.max(0,x0/S));skyKey='';dirty=true;
}
const box=(x,y,w,h,c)=>{
  const a=Math.round(ox+x*S),b=Math.round(oy+y*S);
  g.fillStyle=c;g.fillRect(a,b,Math.round(ox+(x+w)*S)-a,Math.round(oy+(y+h)*S)-b);
};
function path(v){
  g.beginPath();
  v.forEach((p,i)=>g[i?'lineTo':'moveTo'](ox+p[0]*S,oy+p[1]*S));
  g.closePath();
}
function bars(list){ // erst alle Lichthöfe, dann die Balken, sonst trübt einer den anderen
  g.lineJoin='round';g.strokeStyle=pal.halo;g.lineWidth=5*S;
  list.forEach(v=>{path(v);g.stroke()});
  g.fillStyle='#fff';g.strokeStyle=pal.edge;g.lineWidth=.9*S;
  list.forEach(v=>{path(v);g.fill();g.stroke()});
}
function ladder(p){
  if(p.ground-p.ladder<1)return;
  box(p.base-7,p.ladder,2,p.ground-p.ladder,STEEL);box(p.base+7,p.ladder,2,p.ground-p.ladder,STEEL);
  for(let y=p.ground-5;y>=p.ladder;y-=9)box(p.base-5,y,12,2,STEEL);
}
function worker(p){
  const x=p.x,d=p.dir,k=p.look||{hat:YEL,hat2:'#ffffa5',body:nass()?'#f2c200':ORA,trim:nass()?'#d99a00':YEL};let y=p.feet+(p.bob||0);
  [-1,1].forEach(s=>{
    const f=p.foot||(p.sit?224:y-(p.step*s>0?3:0)),l=x+s*3+(p.onGround?s*p.step:0);
    box(l-2,y-9,4,f-y+9,BLUE);box(l-2+(d<0?-1:0),f-2,5,3,INK);box(l-2,f-2,4,1,WHI);
  });
  if(p.step===1)y--;
  box(x-6,y-17,12,11,INK);box(x-5,y-17,10,9,k.body);
  box(x-3,y-16,2,8,k.trim);box(x+2,y-16,2,8,k.trim);if(!p.look)box(x-5,y-12,10,2,nass()?'#fff':WHI);
  box(x-5,y-24,10,7,INK);box(x-4+d,y-23,8,5,'#ffc27b');if(p.sleep)box(x-3,y-20.5,2.5,1,INK),box(x+1.5,y-20.5,2.5,1,INK);else box(x+2*d-1,y-23,2,3,INK);
  box(x-5,y-27,10,4,k.hat);
  if(p.look)box(x-5+2*d,y-24.5,10,1.5,k.hat2);
  else box(x-3,y-29,6,3,YEL),box(x-1,y-28,2,3,k.hat2),box(x-6+d,y-25,12,2,ORA);
  [-1,1].forEach(s=>{
    let hand=p.carrying?y-17:!p.onGround?y-16+s*p.step*4:y-12+s*p.step,end=x+7*s;
    if(p.hands){const q=p.hands[s<0?0:1];end=x+q[0];hand=y+q[1]}
    if(s*p.reach>0){end+=p.reach;hand=y-19}
    g.strokeStyle=BLUE;g.lineWidth=3*S;g.beginPath();
    g.moveTo(ox+(x+4*s)*S,oy+(y-14.5)*S);g.lineTo(ox+end*S,oy+(hand+1.5)*S);g.stroke();
    box(end-1,hand,3,3,WHI);
  });
}
// ---------- Himmel und Stadt ----------
// Sonnenstand am Standort von Home Assistant. u läuft von -1 (Aufgang) bis 1 (Untergang).
const RAD=Math.PI/180;let LAT=52.5*RAD,LON=13.4;
function sun(ms){
  const n=ms/86400000-10957.5,M=(357.529+.98560028*n)*RAD,q=280.459+.98564736*n;
  const L=(q+1.915*Math.sin(M)+.02*Math.sin(2*M))*RAD,e=23.439*RAD;
  const dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/RAD;
  let h=(280.46062+360.98564737*n+LON-ra)%360;
  if(h>180)h-=360;if(h<-180)h+=360;
  const ss=Math.sin(LAT)*Math.sin(dec),cc=Math.cos(LAT)*Math.cos(dec);
  const h0=Math.acos((Math.sin(-.833*RAD)-ss)/cc)/RAD;
  return {el:Math.asin(ss+cc*Math.cos(h*RAD))/RAD,day:Math.abs(h)<h0,
    u:Math.abs(h)<h0?h/h0:((h<0?h+360:h)-180)/(180-h0)};
}
// Farben je Sonnenhöhe in Grad, dazwischen wird gemischt. Letzter Wert einer Farbe = Deckkraft.
const KEYS=[
 {el:-12,top:[5,12,32],mid:[20,42,88],low:[38,76,122],far:[24,46,82],near:[13,27,52],pit:[7,14,30],cloud:[70,105,160,.35],crane:[150,84,40],plat:[112,142,170],stripe:[190,146,78],halo:[57,255,115,.14],edge:[57,255,115],shade:[4,10,26],ghost:[4,10,26,.38],star:1,win:1,puff:0},
 {el:-5,top:[20,28,72],mid:[62,58,118],low:[188,98,104],far:[52,48,92],near:[28,30,62],pit:[14,17,38],cloud:[150,100,140,.4],crane:[142,70,38],plat:[132,140,168],stripe:[206,152,76],halo:[20,60,60,.4],edge:[57,240,125],shade:[14,16,44],ghost:[12,14,40,.34],star:.45,win:1,puff:.3},
 {el:0,top:[44,62,124],mid:[128,82,128],low:[246,146,84],far:[112,74,106],near:[62,46,82],pit:[34,28,56],cloud:[255,176,140,.45],crane:[196,84,30],plat:[170,150,160],stripe:[232,166,66],halo:[34,24,62,.6],edge:[40,120,100],shade:[34,24,62],ghost:[34,24,62,.3],star:0,win:.55,puff:.8},
 {el:8,top:[26,98,176],mid:[52,132,202],low:[150,208,236],far:[112,160,192],near:[74,112,146],pit:[46,78,110],cloud:[240,249,255,.5],crane:[255,122,14],plat:[206,214,218],stripe:[250,196,40],halo:[8,38,78,.62],edge:[14,72,96],shade:[8,38,78],ghost:[8,38,78,.2],star:0,win:0,puff:1}];
// Der Morgen ist kühler und rosa, der Abend kräftig orange. Bei Nacht und am Tag sind beide gleich.
const FRUEH={'-5':{top:[22,36,86],mid:[78,80,146],low:[214,140,168],far:[60,60,108],cloud:[204,146,184,.42]},'0':{top:[60,92,162],mid:[146,134,184],low:[252,190,198],far:[116,102,144],near:[62,60,98],cloud:[255,208,216,.5]}};
const SPAET={'-5':{top:[22,24,66],mid:[92,48,98],low:[226,92,52],far:[62,38,74],cloud:[196,92,92,.45]},'0':{top:[46,52,112],mid:[172,78,92],low:[255,134,40],far:[126,64,78],near:[68,42,66],cloud:[255,156,88,.52]}};
let moon=[160,48],pal={},mode=0,lapse=0;
function palette(el,trueb,frueh){
  let i=0;while(i<KEYS.length-2&&el>KEYS[i+1].el)i++;
  const art=k=>({...k,...(frueh?FRUEH:SPAET)[k.el]}),a=art(KEYS[i]),b=art(KEYS[i+1]),f=Math.max(0,Math.min(1,(el-a.el)/(b.el-a.el))),o={raw:{}};
  Object.keys(a).forEach(k=>{
    if(!a[k].map){o[k]=mix(a[k],b[k],f);return}
    const c=a[k].map((v,n)=>n<3?Math.round(mix(v,b[k][n],f)):mix(v,b[k][n],f));
    if(trueb&&/top|mid|low|far|near/.test(k)){ // bedeckter Himmel wird grauer und dunkler
      const y=(c[0]*.3+c[1]*.59+c[2]*.11)*.86;for(let n=0;n<3;n++)c[n]=Math.round(mix(c[n],y+n*5,trueb*.8));
    }
    o.raw[k]=c;o[k]=c.length>3?'rgba('+c+')':'rgb('+c+')';
  });
  o.glass=blend(o.raw.shade,[150,200,230],.28);
  return o;
}
const hash=n=>{let h=Math.imul(n^0x5bd1e995,0x9e3779b1);h=Math.imul(h^(h>>>15),0x85ebca6b);return((h^(h>>>13))>>>0)/4294967296};
const blend=(a,b,f)=>'rgb('+[0,1,2].map(i=>Math.round(mix(a[i],b[i],f)))+')';
const fade=(c,a)=>'rgba('+c.slice(0,3)+','+a+')';
function skyTime(){
  if(lapse){
    const d=Date.now()-lapse;
    if(d<24000)return Date.now()+d*3600;
    lapse=0;skyKey='';
  }
  if(!mode)return Date.now();
  const d=new Date();d.setHours(mode===3?23:12,mode===3?0:15,0,0);
  let t=d.getTime();
  if(mode===2)while(sun(t).el>-1&&t<d.getTime()+432e5)t+=300000;
  if(mode===4)while(sun(t).el>-1&&t>d.getTime()-432e5)t-=300000;
  return t;
}
function disc(cx,cy,R,color,lit){
  for(let y=-R;y<R;y+=1.5){
    const w=Math.sqrt(Math.max(0,R*R-(y+.75)*(y+.75))),[a,b]=lit?lit(w):[-w,w];
    const l=Math.round(a/1.5)*1.5,r=Math.round(b/1.5)*1.5;
    if(r>l)box(cx+l,cy+y,r-l,1.5,color);
  }
}
function line(x1,y1,x2,y2,w){
  g.lineWidth=w*S;g.beginPath();g.moveTo(ox+x1*S,oy+y1*S);g.lineTo(ox+x2*S,oy+y2*S);g.stroke();
}
function houses(seed,l,r,yMin,yVar,bottom,color,dim,wins){
  for(let x=l-hash(seed)*12,n=seed;x<r;n+=101){
    const w=16+Math.floor(hash(n+1)*4)*5,y=yMin+Math.floor(hash(n+2)*yVar);
    box(x,y,w,bottom-y,color);
    if(hash(n+3)<.45)box(x+3,y-4,w*.4,4,color);
    if(hash(n+4)<.3)box(x+w-5,y-9,1,9,color);
    for(let b=y+5,k=n*31;b<bottom-4;b+=7)for(let a=x+3;a<x+w-3;a+=5,k++){
      const lit=hash(k)<.17*wins;
      if(lit)box(a,b,2,3,hash(k+7)<.7?'#ffcf7a':'#ffe9b8');
      else if(dim)box(a,b,2,3,dim);
    }
    x+=w+Math.floor(hash(n+5)*3)*2;
  }
}
function mast(x,y,bis,c){ // Gitterturm des großen Krans
  [[.7,pal.rand],[0,c]].forEach(([o,f])=>{
    g.strokeStyle=f;for(let q=y+8;q<bis;q+=8)line(x-3,q,x+3.5,q-8,.9+2*o),line(x+3.5,q,x-3,q-8,.9+2*o);
    box(x-4.4-o,y-o,2+2*o,bis-y+2*o,f);box(x+2.9-o,y-o,2+2*o,bis-y+2*o,f);
  });
}
function crane(x,y,c,lamp){
  // Turm und Ausleger als Gitter mit dunklem Rand, die Laufkatze wandert langsam
  const e=x+craneLen(),a=x-32,teil=(o,f)=>{ // o: Rand
    const b=(p,q,w,h)=>box(p-o,q-o,w+2*o,h+2*o,f),z=(p,q,r,t,w)=>line(p,q,r,t,w+2*o);g.strokeStyle=f;
    for(let p=a;p<e-4;p+=6)z(p,y-1,p+3,y-5,.9),z(p+3,y-5,p+6,y-1,.9);
    b(a,y-1.2,e-a,1.7);b(a,y-6.3,e-a,1.7);
    b(x-1.2,y-22,2.4,20);z(x,y-21,a+3,y-5,.8);z(x,y-21,x+105,y-5,.8);b(x-5,y,14,9);
  };
  mast(x,y,225,c);teil(.7,pal.rand);teil(0,c);
  box(a+1.4,y-.6,16.2,9.8,pal.rand);box(a+2,y,15,8.6,pal.last);box(a+7,y,.7,8.6,pal.rand);box(a+12,y,.7,8.6,pal.rand);
  box(x+3,y+2,5,4,lamp?'#ffcf7a':'#dff3ff');
  if(!lamp)return;
  const k=wide()?1.6:1; // nachts rote Warnlichter an der Spitze und am Ende des Auslegers, auf dem Tablet größer
  [[x,y-23.4],[e-1.4,y-7.6]].forEach(q=>{disc(q[0],q[1],5*k,'rgba(255,60,50,.16)');disc(q[0],q[1],2.9*k,'rgba(255,60,50,.32)');box(q[0]-1.2*k,q[1]-1.2*k,2.4*k,2.4*k,'#ff5a4a')});
}
function scenery(){
  const ms=skyTime(),now=Date.now(),zug=still?0:now,key=lapse?Math.floor(now/60):mode+'/'+Math.floor((now+7500)/15000)+'/'+(active('fahrrad')>=0);
  if(key===skyKey)return;
  skyKey=key;
  // Sehr langsames Wandern schützt das Display vor Einbrennen
  ox=x0+Math.round(Math.sin(now/420000)*2*S);oy=y0+Math.round(Math.cos(now/310000)*2*S);
  const s=sun(ms);const dicht=DICHT[lage()]||0;pal=palette(s.el,dicht,s.day?s.u<0:s.u>0);pal.el=s.el;pal.rand=blend([26,16,14],pal.raw.pit,.35);pal.last=blend([150,158,166],pal.raw.pit,.2+pal.win*.4);pal.dicht=dicht;pal.star*=Math.max(0,1-dicht*1.6);const c=pal.raw;
  g=bctx;
  const l=-x0/S-4,r=320+x0/S+4,top=-y0/S-4,bot=(HP-y0)/S+4,tall=top<-60;
  for(let y=top;y<225;y+=5){
    const f=(y-top)/(225-top);
    box(l,y,r-l,5.5,f<.6?blend(c.top,c.mid,f/.6):blend(c.mid,c.low,(f-.6)/.4));
  }
  box(l,225,r-l,bot-225,blend(c.low,c.far,.6));
  if(pal.star>0)for(let i=0;i<150;i++){
    const x=mix(l,r,hash(i*3+1)),y=mix(top,190,Math.pow(hash(i*3+2),1.3)),z=hash(i*3+3);
    const tw=hash(i*7+Math.floor(zug/15000))<.15?.4:1;
    g.globalAlpha=pal.star*tw*(.35+.6*z);
    box(x,y,z>.9?1.5:.9,z>.9?1.5:.9,'#fff');
    if(z>.96){box(x-1.5,y+.4,4.5,.6,'#fff');box(x+.4,y-1.5,.6,4.5,'#fff')}
  }
  g.globalAlpha=1;
  const span=r-l+80,viele=8+Math.round(dicht*22);
  for(let i=0;i<viele;i++){
    const w=26+hash(i+50)*26,x=l-60+(i/viele*span+hash(i+70)*20+zug/15000*(.6+hash(i+60)*.6))%span;
    const y=mix(top+10,tall?-8:60,hash(i+90));
    box(x,y,w,2.5,pal.cloud);box(x+w*.3,y+2.5,w*.5,1.5,pal.cloud);
    if(pal.puff>.05){
      const q=fade(c.cloud,c.cloud[3]*pal.puff);
      box(x+w*.15,y-3,w*.6,3,q);box(x+w*.3,y-6,w*.28,3,q);
    }
  }
  // Sonne und Mond stehen im freien Himmel: in flachem Bogen über Kran und Ziffern.
  // Die Bahn ist vereinfacht, die Seite stimmt: links nach dem Aufgang, rechts vor dem Untergang.
  // Die Bahn beginnt rechts von Kranspitze und Windsack.
  // Hochkant über dem Kran und links vom Hochhaus, sonst hängen die Tafeln davor.
  const frei=schmal(),cx=mix(craneX()+44,frei?192:304+extra,(s.u+1)/2),cy=frei?craneY()-40:tall?-5:27-5*Math.sqrt(1-s.u*s.u);
  // Bei Wolken, Regen, Schnee und Nebel sind sie weg.
  moon=[cx,cy,dicht>=.5];
  if(dicht>=.5||!s.day&&active('fahrrad')>=0);
  else if(s.day){
    disc(cx,cy,18,'rgba(255,236,150,.22)');disc(cx,cy,12,s.el<4?s.u<0?'#ffd3b0':'#ffb54a':'#ffe37a');
  }else{
    const p=((ms-947182440000)/86400000/29.530588)%1,k=Math.cos(2*Math.PI*p);
    disc(cx,cy,16,'rgba(255,240,205,.12)');disc(cx,cy,12,blend(c.top,c.mid,.9));
    disc(cx,cy,12,'#ffe6b5',w=>p<.5?[Math.min(w*k,w*.8),w]:[-w,Math.max(-w*k,-w*.8)]);
  }
  const dim=blend(c.near,c.pit,.55);
  g=vctx;g.clearRect(0,0,W,HP);
  houses(11,l,r,184,28,bot,pal.far,'',pal.win*.8);
  rohbau(ms,bot);
  if(schmal()){hochhaus(l);fallrohr()} // das Rohr läuft hinter dem Ausleger
  crane(craneX(),craneY(),pal.crane,pal.win>.6);
  if(!schmal())hochhaus(l);
  // Unter der Plattform: Stadt im Dunst, nach unten dunkler
  houses(907,l,r,238,26,bot,pal.near,dim,pal.win);
  unterbau(bot);
  if(bot>260){
    const v=g.createLinearGradient(0,oy+250*S,0,HP);
    v.addColorStop(0,fade(c.pit,0));v.addColorStop(1,fade(c.pit,.92));
    g.fillStyle=v;g.fillRect(0,oy+250*S,W,HP);
    for(let x=Math.ceil(l/48)*48;x<r;x+=48)box(x,232,2,bot-232,fade(c.plat,.16));
  }
  box(l,225,r-l,8,pal.pit);box(l,225,r-l,2,pal.plat);
  for(let x=Math.floor(l/16)*16;x<r;x+=16)for(let k=0;k<4;k++)box(x+3-k,228+k,8,1,pal.stripe);
  // Werkzeugkiste und Leitkegel
  const px=polX()+5;box(px+22,217,14,8,'#b4502c');box(px+22,217,14,2,'#d8743c');box(px+27,215,4,2,'#7c3520');box(px+28,220,2,2,'#ffd27a');
  const tp=tonnenPlan(),bis=tp?wide()?tp.tage[0].x-8:-999:999; // die Leitkegel machen den Tonnen Platz
  [0,12,24].forEach(d=>{const x=(!shell()?269:Math.max(269,Math.min(304,r-31)))+d;if(x>bis)return;box(x-5,223,10,2,'#c4511f');box(x-3,219,6,4,'#ff7a2e');box(x-2,217,4,2,'#fff');box(x-1,214,2,3,'#ff7a2e')});
  // Unbeleuchtete Segmente
  g.fillStyle=pal.ghost;
  ORIGIN.forEach(o=>BARS.forEach(v=>{path(v.map(p=>[o+p[0],65+p[1]]));g.fill()}));
  g=screen;
}

// ---------- Tafeln: Schilder, Warnung. Dazu Wetter auf dem Hochhaus und Mülltonnen ----------
// D enthält die Anzeigewerte. In Home Assistant kommen sie von dort, sonst sind es Beispiele.
const D={schnee:false,wetter:null,warnung:null,ampel:null,regen:null,sonne:null,windkmh:null,temp:null,schild:null,tafeln:[],tonnen:[],tonnenTage:-1,tage:{}};
const FONT='"Trebuchet MS","Avenir Next",system-ui,sans-serif';
const GREY='#8fa0b3';
const wide=()=>extra>=68&&!isTall();
// ---------- Antippen: Jedes Bild merkt sich, wo Schilder und Anzeigen stehen ----------
let ziele=[]; // [Entität oder Funktion, x, y, Breite, Höhe] in Bildpunkten der Leinwand
const ziel=(was,x,y,w,h)=>{if(was)ziele.push([was,x,y,w,h])};
const zielE=(was,x,y,w,h)=>ziel(was,ox+x*S,oy+y*S,w*S,h*S);
function treffer(e){
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*HP/r.height;let nah=10*DPR,gut=null;
  for(let i=ziele.length-1;i>=0;i--){ // oben liegende zuerst, knapp daneben zählt auch
    const [was,a,b,w,h]=ziele[i],d=Math.max(a-x,x-a-w,b-y,y-b-h,0);
    if(!d)return was;if(d<nah){nah=d;gut=was}
  }
  return gut;
}
const mehrInfo=id=>{if(H&&H.states[id])root.host.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:id}}))};
cv.addEventListener('click',e=>{const z=treffer(e);if(typeof z==='function')z();else if(z)mehrInfo(z)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cv.style.cursor=treffer(e)?'pointer':''});
const unit=()=>wide()?Math.min(1.35,(extra+8)/96)*S:Math.max(S,1.62*DPR);
function label(s,x,y,size,color,align,weight,max,kleiner){ // kleiner: so weit darf die Schrift schrumpfen, 1 heißt gar nicht
  g.font=(weight||700)+' '+size+'px '+FONT;g.textAlign=align||'left';g.textBaseline='alphabetic';g.fillStyle=color;
  const breit=max?g.measureText(s).width/max:0,k=kleiner||1.45; // zu lang: erst kleiner setzen, dann kürzen
  if(breit>1)g.font=(weight||700)+' '+size/Math.min(breit,k)+'px '+FONT;
  if(breit>k){while(s.length>2&&g.measureText(s+'…').width>max)s=s.slice(0,-1).trimEnd();s+='…'}
  g.fillText(s,x,y);
}
function plate(cx,y,u,accent,hoch){ // Tafel 94 Einheiten breit, gibt linke obere Ecke in Pixeln zurück
  const w=94*u,h=hoch*u,X=Math.round(ox+cx*S-w/2),Y=Math.round(oy+y*S);
  g.fillStyle=INK;g.fillRect(X-1.5*u,Y-1.5*u,w+3*u,h+3*u);
  g.fillStyle='#f4f1e6';g.fillRect(X,Y,w,h);
  g.fillStyle=accent;g.fillRect(X,Y,w,2.5*u);
  return [X,Y,w,h];
}
// Hochhaus mit Leuchtschrift: links neben den Ziffern. Auf hohen, schmalen Bildschirmen steht es hinter den Ziffern
// und ragt rechts über den Kran. TURM merkt sich, wo die Leuchtschrift hängt.
let TURM=null;
const turm=()=>extra>=58&&(isTall()||wide()),schmal=()=>!turm()&&-y0/S<=-84;
const shell=()=>C.building!==false&&!schmal(); // Rohbau: im Hochformat kein Platz
function hochhaus(l){
  TURM=null;
  const T2=schildText();if(!T2||!turm()&&!schmal())return;
  const eng=!turm(),re=10,li=wide()?craneX()+7:Math.max(l+6,-90),w=eng?88:Math.min(88,re-li),x=eng?226+Math.min(extra,10):(wide()?(re+li)/2:re-w/2)-w/2,y=eng?craneY()-56:76,h=37;
  const c=pal.raw,k=w/88,wand=blend(c.near,c.pit,.35),dunkel=blend(c.near,c.pit,.8),dach=y+h+9,sp=[],ze=[];
  TURM={x,y,w,h,eng,sp,ze,wand,dunkel,dach};
  for(let a=x+12*k;a<x+w-14*k;a+=7)sp.push(a);
  box(x+7*k,dach,w-14*k,225-dach,wand);box(x+7*k,dach,w-14*k,2,blend(c.near,c.far,.6));
  for(let b=dach+7,n=5000;b<(eng?56:220);ze.push(b),b+=8)for(let a=x+12*k;a<x+w-14*k;a+=7,n++)box(a,b,3.5,4,hash(n)<.12+.3*pal.win?'#ffcf7a':dunkel);
  for(let a=x+14*k;a<x+w-10*k;a+=(w-28*k)/3-.1)box(a-1,y+h,2,dach-y-h,dunkel); // Gestell auf dem Dach
  const neon=(t,py,size,farbe)=>{
    g.save();g.shadowColor=farbe;g.shadowBlur=size*S*.45;
    label(t,ox+(x+w/2)*S,oy+py*S,size*S,farbe,'center',800,(w-9)*S);
    g.shadowBlur=0;g.globalAlpha=.55;label(t,ox+(x+w/2)*S,oy+py*S,size*S,'#fff','center',800,(w-9)*S);g.restore();
  };
  box(x,y,w,h,INK);box(x+1.2,y+1.2,w-2.4,h-2.4,'#ff8a3c');box(x+2.4,y+2.4,w-4.8,h-4.8,'#0c1226');
  neon(T2[0],T2[1]?y+18:y+25,(T2[1]?17:19)*Math.max(.75,k),T2[2]);if(T2[1])neon(T2[1],y+31.5,11.5,'#59e6ff');
}
function unterbau(bot){ // Hochhaus, Rohbau und Kran stehen unten auf der Straße und gehen unter der Plattform weiter
  g.save();g.beginPath();g.rect(0,oy+225*S,W,HP);g.clip();rohbau(skyTime(),bot);mast(craneX(),craneY(),bot+8,pal.crane);g.restore();
  if(TURM){
    const {x,w,wand,dunkel}=TURM,k=w/88;
    box(x+7*k,225,w-14*k,bot-225,wand);
    for(let b=TURM.dach+7+8*Math.ceil((234-TURM.dach-7)/8),n=7000;b<bot;b+=8)for(let a=x+12*k;a<x+w-14*k;a+=7,n++)box(a,b,3.5,4,hash(n)<.12+.3*pal.win?'#ffcf7a':dunkel);
  }
}
function windsack(){ // hängt bei Flaute schlaff herunter und steht ab etwa 40 km/h waagerecht
  const v=D.windkmh;if(v==null)return;
  const x=craneX(),y=Math.max(craneY()-(schmal()?33:39),3-y0/S),k=Math.min(1,v/40),t=calm?0:Date.now()/(260-150*k),steif=Math.pow(k,.7);
  box(x-.6,y-1,1.2,craneY()-21-y,INK);
  let a=x+.6,b=y+3.2;
  for(let i=0;i<5;i++){
    const w=(1-steif)*(1.05+i*.12)+Math.sin(t-i*.9)*(.05+.13*k)*(.5+i*.25),c=Math.cos(Math.min(1.5,w)),d=Math.sin(Math.min(1.5,w)),h=3.2-i*.4,n=a+4.6*c,m=b+4.6*d,h2=h-.4;
    path([[a-d*h,b-c*-h],[n-d*h2,m+c*h2],[n+d*h2,m-c*h2],[a+d*h,b-c*h]]);g.fillStyle=i%2?'#ffffff':'#ff4b3a';g.fill();g.strokeStyle=INK;g.lineWidth=.5*S;g.stroke();
    a=n;b=m;
  }
}
// Für alles, was groß über den Himmel zieht, machen die Tafeln kurz Platz
const PLATZ=['ballon','fahrrad','jagd'];
let sicht=1,sichtZeit=0;
function platzMachen(T){
  const ziel=PLATZ.some(k=>active(k)>=0)||rockets(T)===420?0:1,now=Date.now(),d=calm?1:Math.min(100,now-sichtZeit)/700;
  sichtZeit=now;
  sicht=ziel>sicht?Math.min(ziel,sicht+d):Math.max(ziel,sicht-d);
  if(sicht!==ziel)dirty=true;
}
const MEHR=4; // so viele Schilder hängen höchstens gleichzeitig
function boards(T){
  platzMachen(T);windsack();
  if(TURM)zielE(schildQuelle(),TURM.x,TURM.y,TURM.w,TURM.h);
  if(D.windkmh!=null)zielE(D.windQuelle,craneX()-3,Math.max(craneY()-(schmal()?33:39),3-y0/S)-3,28,18);
  const big=wide(),jib=craneY(),liste=D.tafeln.slice(0,D.warnung?MEHR-1:MEHR); // eine Warnung verdrängt das letzte Schild
  if(D.warnung)liste.push([25,WARN[D.warnung.stufe]||WARN[1],warnung,D.warnung.id||zeigeWarnText]);
  const tippen=(p,a)=>{if(sicht>.5)ziel(p[3],...a)};
  const T2=!TURM&&schildText();
  if(T2){ // kein Platz für das Hochhaus
    const X=ox+160*S,Y=oy+(jib-8)*S,t=T2[0]+'  '+T2[1],f=15.4*DPR;
    label(t,X+DPR,Y+DPR,f,pal.shade,'center',700,200*S);label(t,X,Y,f,'#fff','center',700,200*S);
    ziel(schildQuelle(),X-70*S,Y-f,140*S,f*1.3);
  }
  if(sicht>0&&liste.length){
    g.globalAlpha=sicht;
    if(big){ // rechts untereinander auf zwei Pfosten
      const cx=314+extra/2,oben=40,luft=5,summe=liste.reduce((n,p)=>n+p[0],0),u=Math.min(unit(),(130-luft*(liste.length-1))/summe*S);
      [-30,28].forEach(d=>box(cx+d*u/S,oben+4,3,221-oben,'#5d6874'));
      let y=oben;liste.forEach(p=>{const a=plate(cx,y,u,p[1],p[0]);p[2](a[0],a[1],u);tippen(p,a);y+=p[0]*u/S+luft});
    }else{ // am Kran, höchstens zwei nebeneinander, wenn die Höhe reicht
      const n=liste.length,oben=!isTall(),luft=5,platz=Math.min(324+2*extra,430),start=jib+(schmal()?5:8),frei=oben?jib-8+y0/S:60-start; // flach: über dem Ausleger, sonst verdecken sie die Ziffern
      const reihen=sp=>{const r=[];for(let i=0;i<n;i+=sp)r.push(Math.max.apply(0,liste.slice(i,i+sp).map(p=>p[0])));return r};
      const mass=sp=>{const r=reihen(sp),h=r.reduce((x,y)=>x+y,0);return Math.min(unit()/S,schmal()?1.3:9,(platz/sp-7)/94,(Math.max(frei,30)-luft*(r.length-1))/h)};
      const sp=n>2&&mass(n)>mass(2)*1.05?n:2,u=mass(sp)*S,r=reihen(sp),breit=94*u/S+7,hoch=r.reduce((x,y)=>x+y*u/S,luft*(r.length-1));
      const mitte=n===1?[242]:sp===2?[160-Math.max(82,breit/2),160+Math.max(82,breit/2)]:liste.map((p,i)=>160+(i-(n-1)/2)*breit),p=active('fenster');
      let y=oben?Math.max(2-y0/S,jib-6-hoch):start,seil=jib;
      r.forEach((h,z)=>{
        liste.slice(z*sp,z*sp+sp).forEach((q,i)=>{
          if(schmal()&&z&&i&&p>=0)g.globalAlpha=sicht*(1-ramp(p,0,700)+ramp(p,FENSTERZEIT-700,FENSTERZEIT)); // gibt das Bild im Hochhaus frei
          if(!oben)[-34,34].forEach(d=>{const x=mitte[i]+d*u/S,ab=z?seil+(liste[i][0]-r[0])*u/S:jib;box(x-1,ab,2,y-ab,INK);box(x-.5,ab,1,y-ab,'#d8c9a0')});
          const e=plate(mitte[i],y,u,q[1],q[0]);q[2](e[0],e[1],u);if(g.globalAlpha>.5)tippen(q,e);g.globalAlpha=sicht;
        });
        y+=h*u/S;seil=y;y+=luft;
      });
    }
    g.globalAlpha=1;
  }
  const alt=tonnenRechts;tonnenLinks=999;tonnenRechts=-999;tonneX=null;
  const q=tonnenPlan();
  if(q){
    const u=unit(),f=8*u,ho=1+9.8*q.zeilen,Y=oy+192*S-(ho+2)*u;
    q.tage.forEach(d=>{
      d.tonnen.forEach((b,i)=>{bin(d.x+i*22,b.farbe,b.deckel);zielE(b.id,d.x+i*22-1,197,21,27)});
      const X=ox+d.l*S,w=d.w*S;g.fillStyle=INK;g.fillRect(X-u,Y-u,w+2*u,(ho+2)*u);g.fillStyle='#ffd23f';g.fillRect(X,Y,w,ho*u);
      d.text.forEach((t,i)=>label(t,X+w/2,Y+(8.4+i*9.4)*u,f,INK,'center',700,w-4*u));ziel(d.tonnen[0].id,X,Y,w,ho*u);
    });
    const z=q.tage[q.tage.length-1];tonnenLinks=q.tage[0].l;tonnenRechts=z.l+z.w;tonneX=q.tage[0].x;
  }
  if(abs(alt-tonnenRechts)>1)dirty=true; // Erweiterungen richten sich danach
}
let tonnenLinks=999,tonnenRechts=-999,tonneX=null;
const kurz=(q,eng)=>/ \+ /.test(q)?(eng?q.replace(/restmüll/ig,'Rest'):q).replace(/ ?tonne| bin\b/ig,''):q; // mehrere Tonnen teilen sich eine Zeile
const tagName=n=>{ // heute und morgen in Worten, bis sechs Tage vorher der Wochentag, der ist dann eindeutig
  if(n<2)return n?TX.morgen:TX.heute;if(n>6)return TX.inTagen(n);
  const t=plus(heuteAb(),n).toLocaleDateString(LG,{weekday:'long'});return t.charAt(0).toUpperCase()+t.slice(1);
};
// Wo Tonnen und Schilder stehen, in Einheiten der Szene. Jeder Abholtag bekommt sein eigenes Schild, es erscheinen so viele Tage, wie Platz haben
let planMerk=['',null];
function tonnenPlan(){
  if(!D.tonnen.length)return null;
  const key=[+heuteAb(),extra,S,W,LG,shell(),D.tonnen.map(t=>t.name+t.tage+t.farbe)].join();if(planMerk[0]===key)return planMerk[1];
  const k=unit()/S,big=wide(),eng=turm()&&!big,rand=big||turm(),re=320+extra-4,eins=big?1e9:rand?320+2*extra-8:80+extra-4,mehr=big?re-(shell()?300:238):k>1.6?re-302:(re+extra)*.47+12; // Platz für einen oder mehrere Tage
  let tage=[];D.tonnen.forEach(t=>{const l=tage[tage.length-1];if(l&&l.n===t.tage)l.tonnen.push(t);else tage.push({n:t.tage,tonnen:[t]})});
  g.save();g.font='700 '+8*unit()+'px '+FONT;
  const messen=viele=>tage.forEach(d=>{
    const namen=d.tonnen.map(t=>t.name).join(' + '),n=d.tonnen.length;
    d.text=big&&!viele&&n<2?[tagName(d.n)+': '+namen]:[tagName(d.n),kurz(namen,viele||n>2&&!rand)];
    if(!big&&n>2&&g.measureText(d.text[1]).width*.75/S>(viele?mehr:eins))d.text[1]=n+(deutsch?' Tonnen':' bins'); // zu lang fürs Handy
    d.w=Math.max(...d.text.map(t=>g.measureText(t).width))/S+7*k;d.min=Math.max(d.w*.74,n*22-2);
  });
  const luft=4*k,summe=m=>tage.reduce((a,d)=>a+d[m],0)+luft*(tage.length-1);
  messen(tage.length>1);
  while(tage.length>1&&summe('min')>mehr)tage.pop();
  if(tage.length<2)messen(false);
  g.restore();
  const platz=tage.length>1?mehr:eins,zu=summe('w')-platz;if(zu>0){const m=summe('min'),v=tage.length>1?Math.max(0,(platz-m)/(platz+zu-m)):0;tage.forEach(d=>{d.w=tage.length>1?d.min+(d.w-d.min)*v:platz})}
  // Schilder nebeneinander, die Tonnen stehen mittig darunter
  const B=summe('w'),n=D.tonnen.length,mitte=big?322+extra*.36:tage.length>1?re-B/2:(eng?Math.min(318+extra*.5-n*11,316+extra-n*22):n>2?312-n*22:284-n*22)+n*11-2;
  let l=Math.min(re-(big&&tage.length===2?16:0)-B,mitte-B/2);if(tage.length>1)l=Math.max(l,re-platz);else if(!rand)l=Math.max(239,l);
  tage.forEach(d=>{d.l=l;const m=d.tonnen.length*22-4;d.x=Math.min(tage.length>1?l+d.w/2-m/2:mitte-m/2,re-m-1);l+=d.w+luft});
  return (planMerk=[key,{tage,zeilen:tage[0].text.length}])[1];
}
const GRAU='#3b4654',WARN={1:'#ffd23f',2:'#ff9a2e',3:'#ff4b3a',4:'#b04be0'};
function warnung(X,Y,u){
  const w=D.warnung;
  g.fillStyle=INK;g.beginPath();g.moveTo(X+12*u,Y+4.5*u);g.lineTo(X+22.5*u,Y+22*u);g.lineTo(X+1.5*u,Y+22*u);g.fill();
  g.fillStyle=WARN[w.stufe]||WARN[1];g.beginPath();g.moveTo(X+12*u,Y+7.8*u);g.lineTo(X+19.8*u,Y+20.5*u);g.lineTo(X+4.2*u,Y+20.5*u);g.fill();
  g.fillStyle=INK;g.fillRect(X+11*u,Y+11.5*u,2*u,5*u);g.fillRect(X+11*u,Y+17.5*u,2*u,1.8*u);
  label(w.titel,X+26*u,Y+12.8*u,9.5*u,INK,'left',800,65*u);
  label(w.wann,X+26*u,Y+21.3*u,7.4*u,GRAU,'left',600,65*u);
}
function bin(x,c,lid){
  box(x-1,199,20,24,INK);box(x,204,18,18,c);box(x+3,207,2,12,'rgba(255,255,255,.22)');box(x+8,207,2,12,'rgba(255,255,255,.22)');box(x+13,207,2,12,'rgba(255,255,255,.22)');
  box(x-1.5,200,21,4,lid);box(x+2,198,14,2.5,lid);box(x+1,220,4,4,INK);box(x+13,220,4,4,INK);
}

// ---------- Wetter am Himmel ----------
const DICHT={partlycloudy:.12,cloudy:.55,fog:.6,rainy:.65,pouring:.85,lightning:.75,'lightning-rainy':.85,snowy:.5,'snowy-rainy':.6,hail:.75,windy:.15,'windy-variant':.5};
const lage=()=>D.wetter&&!lapse?D.wetter.lage:'';
const grad=()=>D.wetter&&!lapse&&D.wetter.grad!=null&&!nass()&&pal.el>0?D.wetter.grad:0;
const nass=()=>/rainy|pouring|hail/.test(lage());
function weather(){
  const c=lage();if(!c)return;
  const now=calm?0:Date.now(),l=-extra-4,r=324+extra,top=-y0/S-4,span=r-l,high=225-top;
  if(nass()){
    const n=Math.round((/pouring|lightning/.test(c)?130:70)*span/320);
    for(let i=0;i<n;i++){
      const v=.16+hash(i+5)*.08,y=(hash(i+900)*high+now*v)%high,x=l+((hash(i+300)*span-y*.18)%span+span)%span;
      if(schirm&&x>schirm.l&&x<schirm.r&&top+y>schirm.y){ // prallt vom Schirm ab
        if(top+y<schirm.y+9)box(x+(i%2?2:-2),schirm.y+Math.abs(x-(schirm.l+schirm.r)/2)*.3-1.5,1.4,1,'rgba(200,225,245,.8)');
        continue;
      }
      box(x,top+y,.9,6,'rgba(170,205,240,.55)');
      if(i%4===0)box(l+hash(i+Math.floor(now/160))*span,223.6,2,1,'rgba(200,225,245,.7)');
    }
  }
  if(/snowy/.test(c)){
    const n=Math.round(90*span/320);
    for(let i=0;i<n;i++){
      const v=.012+hash(i+5)*.014,y=(hash(i+900)*high+now*v)%high,x=l+((hash(i+300)*span+Math.sin(now/1400+i)*5)%span+span)%span,z=1+hash(i)*1.3;
      box(x,top+y,z,z,'rgba(255,255,255,.9)');
    }
    box(l,223.4,span,2,'#f4f9ff');for(let x=Math.floor(l/9)*9;x<r;x+=9)box(x,222.6,3+hash(x+999)*4,1,'#f4f9ff');
  }
  if(c==='fog')box(l,top,span,high,'rgba(215,224,234,.16)');
  if(c==='fog')for(let i=0;i<7;i++){
    const y=mix(60,215,i/6),d=((now/160+hash(i)*300)%(span+200))-200;
    box(l+d,y-4,190,8,'rgba(225,232,240,.13)');
  }
  if(/lightning/.test(c)&&!calm){
    const k=Math.floor(now/7000),p=now%7000-hash(k)*5000;
    if(p>0&&p<260){
      if(p<90||p>150)box(l,top,span,high,'rgba(225,235,255,.22)');
      let x=mix(l+30,r-30,hash(k+3)),y=top;
      for(let i=0;y<185;i++){const nx=x+(hash(k*9+i)-.5)*22,ny=y+14+hash(k*7+i)*10;g.strokeStyle='#fffbe0';line(x,y,nx,ny,1.8);x=nx;y=ny}
    }
  }
}

// ---------- Kran: baut zur vollen Stunde einen Balken ein oder holt einen ab ----------
const isTall=()=>-y0/S-4<-60;
const craneX=()=>wide()?34-extra:extra>=24?Math.max(-extra*.45-2,-22):8, craneY=()=>isTall()?(schmal()?Math.max(-66,-y0/S+62):-66):50;
const craneLen=()=>(wide()?172:312)-craneX();
const DEEP=262; // Haken unter der Plattform, dort wird die Last gewechselt
function hoist(job,t,T,teil){
  if(seil)return; // die Abrissbirne hängt am Seil
  const w=wechsel,mauerZeit=!calm&&(w?w.p<23700?w.alt:w.neu:teil)==='mauer';
  const jib=craneY(),home=mauerZeit?GX:(wide()?82:134)+(still?0:(wide()?34:5)*Math.sin(Date.now()/240000)),rest=jib+11;
  let x=home,y=rest,load='crate',lock=0;
  if(w&&w.p>=9000&&w.p<17000){ // nimmt das alte Teil an den Haken und setzt es auf der Plattform ab
    x=mix(home,GX,ramp(w.p,9000,10200)-ramp(w.p,16000,17000));
    y=w.p<14600?mix(rest,HAKEN,ramp(w.p,10200,11800))+AB*ramp(w.p,12000,14400):mix(HAKEN+AB,rest,ramp(w.p,14700,16100));
    load=w.p<10200||w.p>16000?'crate':'';
  }else if(w&&w.p>=17000){ // hebt das neue Teil für die Mitte herauf
    x=mix(home,GX,ramp(w.p,21500,23700)-ramp(w.p,27500,29500));
    y=w.p<19200?mix(rest,DEEP,ramp(w.p,17000,19000)):w.p<26200?mix(mix(DEEP,64,ramp(w.p,19200,21500)),HAKEN,ramp(w.p,23800,25800)):mix(HAKEN,rest,ramp(w.p,26200,27500));
    load=w.p<19100||w.p>27400?'crate':w.p<26000?'teil':'';
  }else if(job&&t>-3000&&t<19000){
    const up=tilted(job.i),grab=job.cy-mix(12,up?27:12,1);
    x=mix(home,job.cx,ramp(t,-3000,-1500)-ramp(t,17000,19000));
    if(job.install){
      lock=ramp(t,8000,9800);
      y=t<1650?mix(rest,DEEP,ramp(t,-1500,1500)):t<10150?mix(mix(DEEP,job.cy-12,ramp(t,1800,6500)),grab,lock)
        :t<13650?mix(grab,DEEP,ramp(t,10300,13500)):mix(DEEP,rest,ramp(t,13800,17000));
      load=t<1650||t>13650?'crate':t<BOUND?'beam':'';
    }else{
      lock=1-ramp(t,5000,6300);
      y=t<1600?mix(rest,DEEP,ramp(t,-1500,1500)):t<5000?mix(DEEP,grab,ramp(t,1700,4700))
        :t<10650?mix(mix(job.cy-12,grab,lock),DEEP,ramp(t,6500,10500)):mix(DEEP,rest,ramp(t,10800,14500));
      load=t<1600||t>10650?'crate':t>=5000?'beam':'';
    }
  }
  else{
    const p=baumLage(T).auf;
    if(p>=0){x=mix(home,baumX(),ramp(p,mauerZeit?700:0,1400)-ramp(p,9000,11000));y=p<7600?seilHoehe(p,rest):rest;load=p<3100||p>8000?'crate':''}
  }
  g.save();g.beginPath();g.rect(0,0,W,Math.round(oy+225*S));g.clip();
  box(x-3,jib,6,2,pal.crane);
  // dunkler Rand, damit das Seil auch vor den Ziffern zu sehen ist
  if(y>rest+2)box(x-1.1,jib+2,2.2,y-jib-2,pal.shade);
  box(x-.4,jib+2,.8,y-jib-2,y>rest+2?'#ffd27a':pal.crane);
  if(load==='crate')box(x-4,y,8,4,'#d9a45c');
  else{box(x-2,y-2,4,3,'#ffb02e');box(x-.5,y+1,1,2,'#ffb02e')}
  if(load==='teil'||w&&w.p>11800&&w.p<14600){
    g.strokeStyle='#ffd27a';const [b,h]=(load==='teil'?w.neu:w.alt)==='mauer'?[16.5,BODEN-HAKEN]:[13,9]; // die Mauer ist noch niedrig und hängt an ihrem Brett
    line(x,y+1,x-b,y+h,.8);line(x,y+1,x+b,y+h,.8);
    if(load==='teil')versetzt(x-GX,y-HAKEN,()=>TEILE[w.neu][1](w.neu==='mauer'?26000:w.ms,false));
  }
  if(load==='beam'){
    const up=tilted(job.i),cy=y+mix(12,up?27:12,lock);
    g.strokeStyle='#ffd27a';
    if(lock<.5){line(x,y+1,x-12,cy-5,.8);line(x,y+1,x+12,cy-5,.8)}
    beam(x,cy,up?-Math.PI/2*lock:0,job.i,lock);
  }
  g.restore();
}
function beam(lx,ly,angle,seg,lock){
  const c=Math.cos(angle),s=Math.sin(angle);
  bars([BALKEN.map(q=>[lx+c*q[0]-s*q[1],ly+s*q[0]+c*q[1]])]);
}

// ---------- Polier ----------
const figur=p=>worker(p);
let schirm=null; // Platz unter dem Schirm, dort bleibt es trocken
function haube(cx,y,w,h){ // gewölbter Regenschirm mit Zacken am Rand
  box(cx-.8,y-3,1.6,4,INK);
  const n=6,rand=k=>-w+2*w*k/n,bogen=q=>y+h*(1-Math.sqrt(Math.max(0,1-q*q)));
  for(let k=0;k<n;k++){
    const a=rand(k),b=rand(k+1),v=[];
    for(let i=0;i<=6;i++){const x=mix(a,b,i/6);v.push([cx+x,bogen(x/w)])}
    v.push([cx+b,y+h],[cx+(a+b)/2,y+h-2.2],[cx+a,y+h]);
    path(v);g.fillStyle=k%2?'#f7f3e8':'#e2483d';g.fill();
    g.strokeStyle=INK;g.lineWidth=.6*S;g.stroke();
  }
}
function polier(T,busy){
  const abend=tvLage();if(abend)return abend[0]==='ab'&&abend[1]>=14200?tragtWeg(abend[1]):fernsehabend(T,abend);
  const ms=still?0:((T%60000)+60000)%60000,act=still?0:Math.floor(T/20000)%3;
  schirm=null;
  const worker=p=>{ // bei Regen hält er in der linken Hand einen Schirm über sich
    if(!nass()||p.jubel)return figur(p);
    const y=p.feet+(p.bob||0),hand=p.hands||[[-7,-12],[7,-12]],cx=p.x-8;
    // Der Stock steht genau unter der Schirmmitte, die Hand greift ihn vor der Brust
    p.hands=[[-8,-15],hand[1]];figur(p);
    box(cx-.7,y-42,1.4,30,INK);box(cx-3.3,y-13,4,1.4,INK);box(cx-3.3,y-15,1.3,3,INK);
    box(cx-2,y-15.5,4,3.5,WHI);
    haube(cx,y-45,19,12);
    schirm={l:cx-19,r:cx+19,y:y-44};
  };
  const w={x:12,feet:224,dir:1,step:0,reach:0,carrying:false,onGround:true};
  if(grad()>=28&&rockets(T)!==420){becken(w,ms,busy,worker);return}
  if(grad()>=24&&!busy&&act!==1&&rockets(T)!==420){ // Eis essen und schwitzen
    const leck=ramp(ms%4000,900,1500)-ramp(ms%4000,2200,2800),ex=mix(9,5,leck),ey=mix(-14,-19,leck);
    w.hands=[[-7,-12],[ex,ey]];worker(w);
    box(12+ex-.8,224+ey-2,2,4,'#d9a45c');box(12+ex-1.8,224+ey-5.5,4,3.8,INK);box(12+ex-1.3,224+ey-5,3,3,'#ffa6c9');schweiss(12,224);return;
  }
  if(grad()>=24)schweiss(12,224);
  if(busy){ // Trupp ist da: einweisen
    const up=Math.floor(ms/450)%2;
    w.hands=[[-8,-12],[11,up?-25:-19]];worker(w);return;
  }
  if(rockets(T)===420){ // Feuerwerk: jubeln
    const j=calm?0:Math.floor(ms/300)%2;
    w.hands=[[-9,-24-j*3],[9,-27+j*3]];w.bob=j?-1.5:0;w.jubel=true;worker(w);return;
  }
  if(act===1){ // Kaffee
    const sip=ramp(ms%5000,1200,1900)-ramp(ms%5000,3000,3700),cx=mix(8,5,sip),cy=mix(-13,-20,sip);
    w.hands=[[-7,-12],[cx,cy]];worker(w);
    box(12+cx,224+cy-3,4,4,'#fff');box(12+cx+4,224+cy-2,1,2,'#fff');
    if(sip<.2)for(let i=0;i<3;i++)box(13+cx+(Math.floor(ms/300)+i)%2,224+cy-6-i*2,1,1.2,'rgba(255,255,255,.7)');
  }else if(act===2){ // Handy
    w.hands=[[2,-13],[7,-14+(Math.floor(ms/500)%5===0?1:0)]];worker(w);
    box(17,206,4,6,INK);box(17.7,206.8,2.6,4.2,Math.floor(ms/2500)%2?'#8fe3ff':'#b8ffcf');
  }else{
    w.dir=still||Math.floor(ms/5000)%2?1:-1;worker(w);
  }
}

// Zeichnet eine Gruppe kleiner: der Punkt (ax, ay) landet auf (zx, zy)
function gruppe(k,ax,ay,zx,zy,f){const a=ox,b=oy,c=S;ox+=(zx-ax*k)*S;oy+=(zy-ay*k)*S;S*=k;f();ox=a;oy=b;S=c}
function mattscheibe(x,y,w,h,was,t){
  g.save();g.beginPath();g.rect(ox+x*S,oy+y*S,w*S,h*S);g.clip();
  if(was==='fussball'){
    for(let i=0;i<6;i++)box(x+i*w/6,y,w/6+.1,h,i%2?'#3fae4c':'#4cc05a');
    box(x,y,w,2.6,'#6b7787');for(let i=0;i<9;i++)box(x+.6+i*2.2,y+.7,1.1,1.1,['#ffd23f','#ff5a4a','#fff'][i%3]);
    box(x+w/2-.3,y+2.6,.6,h,'#e9ffe9');box(x+w-2.6,y+5,2.6,6,'#e9ffe9');box(x+w-2,y+5.6,2,4.8,'#3fae4c');
    const l=Math.sin(t/600)*2.4;[[4+l,6.4,'#ff4b3a'],[12.5-l,8.6,'#2f6fe0'],[8.6+l,10,'#ff4b3a']].forEach(([a,b,c],i)=>{box(x+a,y+b-1.6,1.4,1.4,'#ffc27b');box(x+a-.3,y+b-.2,2,2.2,c);box(x+a-.2+(Math.floor(t/200+i)%2)*.8,y+b+2,.8,1.4,'#fff')});
    box(x+6.8+l*1.6,y+11,1.2,1.2,'#fff');
  }else if(was==='western'){
    box(x,y,w,h,'#ff9a4a');box(x,y+3.6,w,h,'#ffb868');disc(x+13,y+7,3.4,'#fff0b0');
    box(x,y+9.4,w,h,'#b4532c');box(x+1.6,y+6.4,4,3.2,'#c96a3c');box(x+2.2,y+4.8,2.8,2,'#c96a3c');
    box(x+15.6,y+5.4,1.2,5,'#2f6b3c');box(x+14.2,y+6.6,1.4,.9,'#2f6b3c');box(x+14.2,y+5.8,.9,1.2,'#2f6b3c');
    const r=x+7.6+Math.sin(t/900)*1.6,b=y+(Math.floor(t/180)%2)*.4; // Reiter
    box(r,b+8,5,1.9,'#3b2418');box(r+4.4,b+6.4,1.5,2.2,'#3b2418');box(r+.3,b+9.8,.8,2,'#3b2418');box(r+3.8,b+9.8,.8,2,'#3b2418');box(r+1.6,b+5.2,1.7,3,'#7a2620');box(r+1.8,b+4,1.3,1.3,'#ffc27b');box(r+1,b+3.4,2.9,.8,'#2a1a12');box(r+1.7,b+2.6,1.5,.9,'#2a1a12');
  }else for(let i=0;i<w;i+=1.2)for(let j=0;j<h;j+=1.2){const v=Math.floor(hash(i*13.7+j*91.3+Math.floor(t/90)*7.1)*200)+40;box(x+i,y+j,1.25,1.25,`rgb(${v},${v},${v+8})`)}
  g.restore();
}
const ROT='#e2483d',HAUT='#ffc27b',ALU='#c3ced8';
// Kopf von der Seite, gleiche Maße wie bei den Arbeitern. Schläft er, rutscht der Helm über die Augen
function kopf(x,y,zu,kaut,muede){
  box(x,y,10,7,INK);box(x+2,y+1,8,5,HAUT);box(x+10,y+2.5,1,2,HAUT);
  if(zu)box(x+7,y+4.6,2,1.4,'#8c3d2a');else{box(x+7,y+(muede?3:1),2,muede?1:3,INK);box(x+7,y+5,2.4,kaut?1.4:.8,'#8c3d2a')}
  const h=zu?2.6:0;box(x,y-3+h,10,4,YEL);box(x+2,y-5+h,6,3,YEL);box(x+4,y-4+h,2,3,'#ffffa5');box(x-.5,y-1+h,13,2,ORA);
}
function tuete(x,y,um){ // Popcorn
  if(um){box(x,y+1,8,6,INK);for(let i=0;i<3;i++)box(x+1,y+2+i*1.4,6,1.4,i%2?'#fff':ROT);[[9,5.4],[11.4,5.6],[14,5.4],[10.4,3.6]].forEach(p=>box(x+p[0],y+p[1],1.6,1.6,'#fff3c4'));return}
  box(x-.6,y-.6,7.2,8.6,INK);for(let i=0;i<5;i++)box(x+i*1.2,y,1.25,7.4,i%2?'#fff':ROT);
  box(x-.6,y-2.6,7.2,2.6,INK);box(x,y-2,2,2,'#fff3c4');box(x+2,y-2.6,2,2.6,'#ffffff');box(x+4,y-2,2,2,'#fff3c4');box(x+1,y-3,1.6,1.4,'#fff3c4');box(x+3.6,y-3.2,1.6,1.4,'#fff3c4');
}
function schnarcht(x,y){
  const ms=calm?0:Date.now();
  for(let i=0;i<3;i++){const f=calm?i/3:((ms/3600+i/3)%1),z=1+f*.7,a=x+f*9+Math.sin(f*6)*1.5,b=y-f*20;g.globalAlpha=Math.min(1,(1-f)*2.5);box(a,b,4*z,z,'#fff');box(a+2*z,b+z,z,z,'#fff');box(a+z,b+2*z,z,z,'#fff');box(a,b+3*z,4*z,z,'#fff');g.globalAlpha=1}
}
function stuhl(){
  box(-4,203,5,17,INK);box(-3,204,3,15,ROT);box(-3,204,1,15,'#ff7a6a');
  box(-2.6,219,2,5,INK);box(11.4,219,2,5,INK);box(-2.1,219,1,4.6,ALU);box(11.9,219,1,4.6,ALU);
  box(-3,217,17,3,INK);box(-2,217.6,15,1.6,ROT);
}
function sitzt(t,art,f,muede){ // art: 'isst', 'schlaeft' oder 'wach' ohne Popcorn. f: wie weit die Hand am Mund ist
  const zu=art==='schlaeft',b=calm?0:Math.sin(t/(zu?900:1300))*.4,W2=nass()?'#f2c200':ORA,T2=nass()?'#d99a00':YEL;
  box(0,206+b,12,12-b,INK);box(1,206+b,10,11-b,W2);box(3,207+b,2,10-b,T2);box(8,207+b,2,10-b,T2);box(1,211+b,10,2,WHI);
  box(-3,217,17,3,INK);box(-2,217.6,15,1.6,ROT);
  box(6,213.6,12,4,BLUE);box(14,216,4,6,BLUE);box(14,221,6.4,3,INK);box(14,221,4,1,WHI);
  box(6,217.2,8,.8,'#285d96');
  kopf(zu?2:1,zu?201+b:200+b,zu,art==='isst'&&f>.6&&Math.floor(t/160)%2,muede);
  if(zu){ // der Arm hängt herunter, die Tüte ist umgekippt
    box(3,208+b,3.4,8,BLUE);box(3,215,3.4,3,WHI);tuete(20.6,217,true);return;
  }
  if(art==='isst')tuete(12.4,208);
  if(f>.5){box(3,208+b,3,4,BLUE);box(5,207+b,5,3,BLUE);box(9.4,206+b,3,3,WHI);if(art==='isst')box(10.4,205+b,1.6,1.4,'#fff3c4')}
  else{box(3,208+b,3,5,BLUE);box(5,210.4,6,3,BLUE);box(10.4,210.4,3,3,WHI)}
}
// Nach Feierabend: Um 18 Uhr holt der Polier Fernseher und Stuhl, gegen 22 Uhr schläft er ein, um 6 Uhr räumt er alles weg
const TVX=64,TVAUF=15300,TVAB=20200;
function tvLage(){ // [was, Zeit in ms] oder leer
  if(mode===2)return ['isst',0]; // Vorführung am Abend
  if(still)return null; // in „Minimal plus“ steht er einfach da
  const jetzt=skyTime(),d=new Date(jetzt),h=d.getHours(),p=jetzt-new Date(d.getFullYear(),d.getMonth(),d.getDate(),h).getTime()-32000,ruck=calm||lapse||mode; // zur vollen Stunde wechselt erst noch die Mitte
  if(h===18&&p<TVAUF&&!ruck)return p<0?null:['auf',p];
  if(h===6&&p<TVAB&&!ruck)return p<0?['schlaeft',0]:['ab',p];
  return h>=22||h<6?['schlaeft',0]:h>=18?['isst',h===21&&d.getMinutes()>=45?1:0]:null;
}
function fernseher(x,hoch,was,t){ // x: Mitte, hoch: so hoch wird er getragen
  versetzt(x-TVX,-hoch,()=>gruppe(.74,TVX,224,TVX,224,()=>{
    const X=TVX;
    box(X-10,211,22,13.4,INK);for(let i=0;i<3;i++)box(X-9.2,212+i*4.1,20.4,3.3,i%2?'#b98449':'#c99455');box(X-8.6,212,1.8,11.6,'#8d5f30');box(X+8.8,212,1.8,11.6,'#8d5f30');
    for(let i=0;i<5;i++){box(X-1.9-i*1.3,188.6-i*2,2.6,3.4,INK);box(X+.9+i*1.5,188.6-i*1.7,2.8,3.2,INK)}for(let i=0;i<5;i++){box(X-1.2-i*1.3,189.2-i*2,1.3,2.4,ALU);box(X+1.6+i*1.5,189.2-i*1.7,1.5,2.2,ALU)}disc(X-6,181,1.1,'#ff5a4a');disc(X+9,183,1.1,'#ff5a4a');
    box(X-13.6,191,28.4,20.4,INK);box(X-12.8,191.8,26.8,18.8,'#8a5630');box(X-12.8,191.8,26.8,1.4,'#b0764a');
    box(X-11.2,194,19.8,14.8,INK);if(was)mattscheibe(X-10.4,194.8,18.2,13.2,was,t);else box(X-10.4,194.8,18.2,13.2,'#2b3440');
    box(X-9.6,195.6,4.6,.8,'rgba(255,255,255,.55)');box(X-9.6,195.6,.8,2.6,'rgba(255,255,255,.55)');
    disc(X+11.2,196.6,1.5,'#ffd27a');disc(X+11.2,201,1.5,'#e8dcc0');for(let i=0;i<3;i++)box(X+9.8,204.2+i*1.5,2.9,.7,INK);
  }));
}
function umzug(auf,p){ // holt erst den Fernseher, dann den Stuhl. Morgens umgekehrt
  const L=-extra-50-polX(),gang=(x,dir,hands)=>figur({x,feet:224,dir,step:Math.floor(p/140)%2?1:-1,reach:0,onGround:true,hands}),TRAEGT=[[-5,-29],[5,-29]];
  const f=(a,b)=>ramp(p,a,b),hoch=(a,b)=>4*f(a,a+350)*(1-f(b-350,b));
  if(auf){
    if(p>=7000)fernseher(TVX,0,p>14500?'rauschen':'',p);
    if(p<3000)return gang(mix(12,L,f(0,3000)),-1);
    if(p<7000){const x=mix(L,TVX-20,f(3000,7000));fernseher(x+20,hoch(2600,7000),'',p);return gang(x,1,[[6,-12],[10,-14]])}
    if(p<10000)return gang(mix(TVX-20,L,f(7000,10000)),-1);
    if(p<13500){const x=mix(L,5,f(10000,13500));versetzt(x-5,-28,stuhl);return gang(x,1,TRAEGT)}
    versetzt(0,-28*(1-f(13500,14100)),stuhl);
    if(p<14100)figur({x:5,feet:224,dir:1,step:0,reach:0,onGround:true,hands:TRAEGT});else sitzt(p,p<14700?'wach':'isst',0);
    return;
  }
  if(p<14200)fernseher(TVX,0,p<1200?'rauschen':'',p);
  if(p<2600){stuhl();return sitzt(p,'wach',p>1400&&p<2200?1:0,p<700)} // wacht auf und gähnt
  if(p<3200){versetzt(0,-28*f(2600,3200),stuhl);return figur({x:5,feet:224,dir:1,step:0,reach:0,onGround:true,hands:TRAEGT})}
  if(p<6400){const x=mix(5,L,f(3200,6400));versetzt(x-5,-28,stuhl);return gang(x,-1,TRAEGT)}
  if(p<14200)return p<10600?gang(mix(L,TVX+21,f(6400,10600)),1):figur({x:TVX+21,feet:224,dir:-1,step:0,reach:0,onGround:true,hands:[[-10,-14],[-6,-12]]});
}
function tragtWeg(p){ // morgens zum Schluss: der Fernseher, dann steht der Polier wieder da
  const L=-extra-70-polX(),step=Math.floor(p/140)%2?1:-1;schirm=null;
  const x=p<17600?mix(TVX+21,L,ramp(p,14200,17600)):mix(L,12,ramp(p,17600,TVAB));
  if(p<17600)fernseher(x-21,4*ramp(p,14200,14500),'',p);
  figur({x,feet:224,dir:p<17600?-1:1,step,reach:0,onGround:true,hands:p<17600?[[-10,-14],[-6,-12]]:null});
}
function fernsehabend(T,lage){
  const [art,p]=lage,t=calm?0:Date.now();schirm=null;
  if(art==='auf'||art==='ab')return umzug(art==='auf',p);
  const zu=art==='schlaeft',jubel=rockets(T)===420,sender=['western','fussball'][still?0:Math.floor(Date.now()/20000)%2],was=zu&&!jubel||!calm&&t%20000<350?'rauschen':sender;
  const f=calm||t%6400>2600?0:ramp(t%6400,0,500)-ramp(t%6400,1700,2300);
  // Schein des Fernsehers: hinter allem groß und bläulich, auf dem Polier schwach
  const fl=calm?1:.82+.18*Math.sin(t/130)*Math.sin(t/47),c=was==='western'?'255,190,130':was==='fussball'?'150,235,200':'170,205,255';
  const schein=(x,y,r,a,k)=>{if(pal.win<.3)return;const q=g.createRadialGradient(ox+x*S,oy+y*S,0,ox+x*S,oy+y*S,r*S);q.addColorStop(0,`rgba(${k},${a*fl})`);q.addColorStop(.45,`rgba(${k},${a*fl*.45})`);q.addColorStop(1,`rgba(${k},0)`);
    g.save();g.beginPath();g.rect(0,0,W,oy+233*S);g.clip();g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(ox+(x-r)*S,oy+(y-r)*S,2*r*S,2*r*S);g.restore()};
  schein(TVX-3,206,54,.75,'105,165,255');
  if(nass()){box(30.2,186,1.6,38,INK);box(27,222,8,2,INK)}
  fernseher(TVX,0,was,t);stuhl();
  if(jubel){const j=calm?0:Math.floor(t/300)%2;figur({x:26,feet:224,dir:1,step:0,reach:0,onGround:true,bob:j?-1.5:0,hands:[[-9,-24-j*3],[9,-27+j*3]]})}
  else sitzt(t,zu?'schlaeft':'isst',f,!!p&&t%5000>3400);
  schein(TVX-24,209,26,.4,c);
  if(nass()){haube(31,176,37,14);schirm={l:-6,r:68,y:177}}
  if(zu&&!jubel)schnarcht(13,nass()?172:194);
}

// ---------- Rohbau weit hinten in der Stadt: jeden Tag ein Stück, jeden Monat ein Stockwerk, am 1. Januar von vorn ----------
// Er steht unten auf der Straße, die Plattform verdeckt ihn zum Teil. Gezeichnet wird er mit der Stadt, er bewegt sich nicht.
function rohbau(ms,bot){
  if(!shell())return;
  const d=new Date(ms),n=d.getMonth()+1,f=d.getDate()/new Date(d.getFullYear(),n,0).getDate(),H=3.3,x=257,w=33,top=224-n*H,nacht=Math.min(1,pal.win);
  const F=(a,b)=>{const c=q=>[1,3,5].map(i=>parseInt(q.substr(i,2),16)),m=[0,1,2].map(i=>mix(c(a)[i],c(b)[i],nacht));return blend(m,pal.raw.far,.3)}; // Farbe am Tag und bei Nacht, im Dunst
  const beton=F('#c3cacf','#4d586b'),stuetze=F('#8f98a1','#3c4758'),innen=F('#5a6b7d','#141c30'),wandF=F('#dcb88f','#5d4a46'),glas=F('#7fb0cc','#1b2438'),eisen=F('#a85a32','#6a4436'),kran=F('#f0b429','#6d5630');
  // Kran dahinter, nachts mit roten Warnlichtern
  const kx=x+w+4.5,ky=224-12*H-10;
  box(kx-1,ky,2,bot-ky,kran);for(let y=ky+3;y<bot;y+=4)box(kx-.4,y,.8,2.2,F('#a87a1c','#3f3426'));
  box(x-2,ky,w+13,1.4,kran);box(kx-.6,ky-4,1.2,4,kran);box(kx+3.5,ky+1,3.5,3,stuetze);box(kx-2.6,ky+1.4,2.2,2.6,stuetze);
  g.strokeStyle=kran;line(kx,ky-4,x+6,ky,.5);line(kx,ky-4,kx+7,ky,.5);
  box(x+9.8,ky+1.4,.5,3.4,stuetze);box(x+8.8,ky+4.8,2.5,1.4,stuetze);
  if(pal.win>.6)[[kx,ky-4.4],[x-1.4,ky-.4]].forEach(q=>{disc(q[0],q[1],3.2,'rgba(255,60,50,.18)');disc(q[0],q[1],1.8,'rgba(255,60,50,.34)');box(q[0]-.75,q[1]-.75,1.5,1.5,'#ff5a4a')});
  // fertige Stockwerke
  for(let y=top+H;y<bot;y+=H){box(x,y,w,H+.1,wandF);for(let i=0;i<7;i++)box(x+2.2+i*4.35,y+1.3,2.5,1.4,glas);box(x-.7,y,w+1.4,.9,beton)}
  // Stockwerk dieses Monats: erst wachsen die Stützen, dann die Decke, danach kommen Wand und Fenster
  const st=Math.min(1,f/.4)*6,de=Math.min(1,Math.max(0,(f-.4)/.2)),wa=Math.max(0,(f-.6)/.4)*7;
  if(de>0)box(x,top,w*de,H,innen);
  for(let i=0;i<6;i++){const h=(H-.4)*Math.min(1,Math.max(0,st-i));if(h>0){box(x+i*(w-1.4)/5,top+H-h,1.4,h,stuetze);if(!de)box(x+.45+i*(w-1.4)/5,top+H-h-1.3,.5,1.3,eisen)}}
  for(let i=0;i<7;i++){const q=Math.min(1,wa-i);if(q>.02){const l=x+i*w/7;box(l,top+H-(H*q),w/7+.1,H*q+.1,wandF);if(q>.99)box(x+2.2+i*4.35,top+1.3,2.5,1.4,glas)}}
  if(de>0)box(x-.7,top,(w+1.4)*de,.9,beton);
  if(de>=1&&f<1)for(let i=0;i<9;i++)box(x+1+i*(w-2.6)/8,top-1.8-i%3*.5,.5,1.8+i%3*.5,eisen); // Bewehrung für das nächste Stockwerk
  if(D.schnee&&!lapse)box(x-.7,(de>=1?top:top+H)-.6,w+1.4,.9,'#e8eef6');
}
// ---------- Ampel auf der Plattform: zeigt einen Sensor mit eigenen Grenzen. Nur im Querformat ist dafür Platz ----------
const LAMPEN=[['#ff4b3a','#5a2320','rgba(255,75,58,.28)','#ff8a7a'],['#ffcf3a','#574a1e','rgba(255,207,58,.28)','#ffd23f'],['#4be07a','#1f4a30','rgba(75,224,122,.28)','#7be39a']];
function sensorAmpel(){
  const a=D.ampel;if(!a||!wide())return;
  const x=232;
  box(x-1.4,203,2.8,21,INK);box(x-.7,203,1.4,21,'#8a95a1');box(x-5,222,10,2.4,INK);
  box(x-5.6,184,11.2,28,INK);box(x-4.8,184.8,9.6,26.4,'#2b3440');
  LAMPEN.forEach((f,k)=>{const y=189.4+k*8.6;if(k===a.stufe)disc(x,y,8,f[2]);disc(x,y,3.5,k===a.stufe?f[0]:f[1]);box(x-4.4,185+k*8.6,8.8,1.2,INK)});
  zielE(a.id,x-7,184,14,40);
  schildchen(a.text,219,170.5,a.stufe<0?'#dfe6ee':LAMPEN[a.stufe][3],'links',.9,a.id);
}

function schweiss(x,feet){
  const t=calm?300:Date.now();
  for(let i=0;i<4;i++){const q=(t/1500+i/4)%1,s=i%2?1:-1;g.globalAlpha=1-q;box(x+s*(6+q*5),feet-25-Math.sin(q*3.1)*4+q*8,1.6,2.4,'#8fdcff')}
  g.globalAlpha=1;
}
function becken(w,ms,busy,figur){ // Planschbecken: der Polier weist den Trupp vom Wasser aus ein
  const x=10,t=calm?0:Date.now(),up=Math.floor(ms/450)%2;
  box(x-19,212,38,3,INK);box(x-18,212.6,36,3,'#3aa6e8');
  w.x=x-3;w.feet=227+(calm?0:Math.sin(t/900)*.5);w.sit=true;w.foot=227;
  w.hands=busy?[[-9,-13],[11,up?-25:-19]]:[[-10,-13],[10,-13]];figur(w);
  const y=w.feet;box(w.x-4,y-23,9,2.6,INK);box(w.x-3,y-22.4,2,.8,'#7fd4ff');box(w.x+2,y-22.4,2,.8,'#7fd4ff'); // Sonnenbrille
  box(x-20,214.5,40,10.5,INK);box(x-19,215.5,38,9,'#ff7fb0');
  for(let i=0;i<5;i++)box(x-17+i*7.6,215.5,3.8,9,'#fff3df');
  box(x-20,213.5,40,2.6,'#ffd23f');
  for(let i=0;i<5;i++)box(x-16+i*7+Math.sin(t/700+i)*1.2,212,4,1.2,'#a9e2ff');
  const e=x+11+Math.sin(t/1700)*2,b=Math.sin(t/600)*.5;
  box(e-3,209.5+b,6,3.2,'#ffd21f');box(e+.6,206.5+b,3,3.4,'#ffd21f');box(e+3.4,208+b,1.6,1.1,'#ff7a2e');box(e+2.2,207.2+b,.8,.8,INK);
  if(!calm&&ms%9000<700)for(let i=0;i<6;i++){const q=ms%9000/700;box(x-14+(i-2.5)*q*5,211-Math.sin(q*3.1)*(6+i%3*3),1.6,1.6,'#a9e2ff')}
}

// ---------- Schneemann: baut sich bei Schnee auf und bleibt stehen, solange es kalt bleibt ----------
let schneeZeit=0;
function merkeSchnee(){
  const w=D.wetter,jetzt=Date.now();
  if(w&&/snowy/.test(w.lage))schneeZeit=jetzt;
  D.schnee=!!schneeZeit&&!!w&&jetzt-schneeZeit<172800000&&(/snowy/.test(w.lage)||w.grad<=2);
}
function schneemann(){if(D.schnee&&!lapse){const x=turm()?126:97;gruppe(.8,x,224,x,224,schneeBild)}}
function schneeBild(){
  const x=turm()?126:97,ball=(y,R)=>{disc(x,y,R+1,INK);disc(x,y,R,'#f6fbff');disc(x-R*.25,y-R*.25,R*.55,'#ffffff')};
  g.strokeStyle='#5d3d20';line(x-7,208,x-15,201,1.3);line(x-13,203,x-16,204,1);line(x+7,208,x+15,200,1.3);line(x+13,202,x+16,203,1);
  ball(215,8);ball(205,6.2);ball(196.5,4.8);
  box(x-5,199.5,10,2.4,'#e2483d');box(x+2,201,2.6,6,'#e2483d');
  box(x-2.4,194.5,1.3,1.5,INK);box(x+1.2,194.5,1.3,1.5,INK);box(x,196.5,5,1.4,'#ff7a2e');
  box(x-.7,205,1.4,1.4,INK);box(x-.7,209,1.4,1.4,INK);box(x-.7,214,1.4,1.4,INK);
  box(x-6,191,12,1.6,INK);box(x-4,185.5,8,6,YEL);box(x-4,189,8,1.6,ORA); // Bauhelm
}

// ---------- Überraschungen ----------
// [Name, Abstand, Dauer] in ms. Je Zeitfenster kommt jede einmal, aber nur in den ruhigen Sekunden zwischen zwei Umbauten.
const EVENTS={
  mittag:['Mittagspause',0,20000,'tag'],ufo:['Ufo',1200000,24000,'nacht'],fahrrad:['Fahrrad vor dem Mond',1140000,21000,'nacht'],jagd:['Sternenjäger',900000,16200,'nacht'],
  ballon:['Heißluftballon',1500000,30000,'tag'],feierabend:['Feierabend an der Stechuhr',0,30000],
  // Tierbesuch: ein gemeinsamer Platz im Zeitplan, immer nur ein Tier zur Zeit, siehe tier()
  katze:['Katze',360000,26000],fledermaus:['Fledermäuse',360000,30000,'nacht'],eule:['Eule',360000,30000,'nacht'],eichhorn:['Eichhörnchen',360000,24000,'tag'],waschbaer:['Waschbär',360000,28000,'nacht'],fuchs:['Fuchs',360000,22000,'abend'],
  flugzeug:['Flugzeug',420000,20000],hubschrauber:['Hubschrauber',780000,23000],doppeldecker:['Doppeldecker',600000,30000,'tag'],spatzen:['Spatzen auf der Plattform',0,32000,'tag'],tauben:['Tauben auf dem Kran',0,16000,'tag'],voegel:['Vogelschwarm',300000,15000,'tag'],
  schnuppe:['Sternschnuppe',60000,1300,'nacht'],regen:['Sternschnuppenregen',840000,9000,'nacht'],feuerwerk:['Feuerwerk',0,16000,'nacht'],
  fenster:['Bilder im Hochhaus',240000,22000],baumauf:['Weihnachtsbaum aufstellen',0,16500],baumab:['Weihnachtsbaum abbauen',0,15000]};
let force=null;
// Aus der Konfiguration der Karte, siehe einstellen()
const TAKT={selten:2,normal:1,oft:.5};
let E={mitte:'wechsel',takt:'normal',baum:true,deko:true,aus:[],banner:{text:'',datum:''}};
const aus=kind=>E.aus.indexOf(kind)>=0;
const abstand=kind=>Math.max(EVENTS[kind][1]*TAKT[E.takt],EVENTS[kind][2]*1.5),zyklus=kind=>Math.floor(Date.now()/abstand(kind));
// Die großen Überraschungen am Himmel teilen sich einen Zeitplan, damit nie zwei zugleich kommen.
// Je Abschnitt ist höchstens eine an der Reihe, möglichst früh, danach ist einige Minuten Ruhe.
const GROSS=['fahrrad','jagd','ufo'],ABSCHNITT=270000;
const imPlan=kind=>kind==='ballon'||GROSS.indexOf(kind)>=0,laenge=kind=>imPlan(kind)?ABSCHNITT*TAKT[E.takt]:abstand(kind);
function anDerReihe(kind,k){
  if(kind==='ballon')return k%6===0;
  const runde=Math.floor(k/GROSS.length),folge=GROSS.map((x,i)=>[hash(runde*17+i*5),x]).sort((x,y)=>x[0]-y[0]); // jede Runde kommt jede einmal, in wechselnder Reihenfolge
  return folge[k%GROSS.length][1]===kind;
}
const WILD=['fledermaus','eule','eichhorn','waschbaer','fuchs'],TIERE=['katze'].concat(WILD);
function tier(k){ // welches Tier kommt im Zeitfenster k? Ist es abgewählt, bleibt der Platz leer
  const t=(k+.5)*abstand('katze'),el=sun(t).el,m=(new Date(t).getMonth()+(sued?6:0))%12;
  const l=el>4?['katze','eichhorn']:el>-7?['katze','fuchs','fuchs']:['katze'].concat(m>=3&&m<=9?['fledermaus','fledermaus','eule']:['eule','eule']); // im Winter schlafen die Fledermäuse
  if(el<=-7&&D.tonnen.length)l.push('waschbaer','waschbaer');
  if(el<=-7&&fest(t)==='kuerbis')l.push('fledermaus','fledermaus','fledermaus');
  return l[Math.floor(hash(k*11+5)*l.length)];
}
// Ruhige Zeit einer Minute: vom Abgang der Arbeiter (zur vollen Stunde auch nach dem Wechsel der Mitte) bis zu ihrem nächsten Auftritt
let merk={},merkFuer='';
function ruhe(m){
  const t=m*60000;
  return merk['r'+m]||(merk['r'+m]=[Math.max(planFor(t).finish-BOUND,mitte==='wechsel'&&!calm&&m%60===0?30000:3000),Math.min(planFor(t+60000).first+60000-BOUND,56800)]);
}
// Von diesen kommt je Minute höchstens eine, die vorderen haben Vorrang. Sternschnuppe und Hochhaus-Bilder stören nicht.
const RANG=['fahrrad','jagd','ufo','ballon','regen','doppeldecker','hubschrauber','flugzeug','voegel'].concat(TIERE);
function belegt(m,kind){
  const tn=x=>/tag|nacht/.test(EVENTS[x][3])?EVENTS[x][3]:'',zeit=tn(kind);
  return RANG.slice(0,Math.max(0,RANG.indexOf(kind))).some(x=>{
    if(aus(x)||zeit&&tn(x)&&tn(x)!==zeit)return false;
    const a=laenge(x);
    for(let k=Math.floor(m*60000/a);k*a<(m+1)*60000;k++){const b=beginn(x,k);if(b>=0&&Math.floor(b/60000)===m)return true}
    return false;
  });
}
function beginn(kind,k){ // Startzeit im Zeitfenster k oder -1
  const key=kind+k;if(merk[key]!=null)return merk[key];
  if(imPlan(kind)&&!anDerReihe(kind,k)||TIERE.indexOf(kind)>=0&&tier(k)!==kind)return merk[key]=-1;
  const a=laenge(kind),von=k*a,bis=von+a,dauer=EVENTS[kind][2],m0=Math.floor(von/60000),n=Math.floor((bis-1)/60000)-m0+1,z=hash(k*13+dauer),los=imPlan(kind)?0:Math.floor(z*n);
  for(let voll=0;voll<2;voll++)for(let i=0;i<n;i++){ // erst freie Minuten, sonst zusammen mit einer anderen Überraschung
    const m=m0+(los+i)%n,r=ruhe(m),A=Math.max(m*60000+r[0],von),B=Math.min(m*60000+r[1],bis)-dauer;
    if(B>=A&&(voll||!belegt(m,kind)))return merk[key]=A+hash(k*7+dauer)*(B-A);
  }
  return merk[key]=-1;
}
function active(kind){
  const now=Date.now(),e=EVENTS[kind];
  if(force&&force.kind===kind)return now>=force.at&&now-force.at<e[2]?now-force.at:-1;
  if(calm||!e[1]||aus(kind))return -1;
  if(e[3]==='tag'&&pal.el<0||e[3]==='nacht'&&pal.el>-7)return -1; // Sonnenstand, damit Wolken nichts ausfallen lassen
  if((kind==='schnuppe'||kind==='regen')&&pal.dicht>=.5)return -1; // wie der Mond nur bei freiem Himmel
  if(offset||force&&imPlan(kind))return -1; // Vorführung läuft
  const art=[extra,mitte,E.takt,E.aus,zwoelf,D.tonnen.length>0,LAT].join();
  if(art!==merkFuer||Object.keys(merk).length>600){merk={};merkFuer=art}
  const b=beginn(kind,Math.floor(now/laenge(kind)));
  return b>=0&&now>=b&&now<b+e[2]?now-b:-1;
}
let naht=.05; // gedrehte Bilder überlappen mehr, sonst sieht man Fugen
function sprite(rows,x,y,z,flip,col){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){
    const c=col[row[i]];if(c)box(x+(flip?row.length-1-i:i)*z,y+j*z,z+naht,z+naht,c);
  }});
}
const CAT={o:'#f39a3d',d:'#c96f22',w:'#fff3df',k:'#10131c',p:'#ff9fa0'};
const WALK=['o..........o.o','o..........ooo','oo.........oko','.o.........oop','.ooodoodoooow.','..oodoodoooo..','..ooooooowwo..'];
const LEGS=[['..o.o....o.o..','.oo..o..oo..o.'],['..oo......oo..','..oo......oo..']];
const SIT=['...o.o','...ooo','...oko','...oop','..oow.','.odow.','.odow.','oooow.','oooooo'];
function katze(){ // Lauf der Katze: herein, hinsetzen, schauen, weiter
  const p=active('katze');if(p<0||active('ufo')>=0)return null;
  const left=(force?1:zyklus('katze'))%2===0,L=-extra-24,R=320+extra+8,stop=205,from=left?R:L,to=left?L:R;
  return {p,left,x:p<10000?mix(from,stop,p/10000):p<16000?stop:mix(stop,to,(p-16000)/10000)};
}
function cat(){
  const k=katze();if(!k)return;
  const {p,left,x}=k,z=1.35,jagt=schar.spatzen&&!schar.spatzen.weg;
  if(p>=10000&&p<16000){
    sprite(SIT,x+4,224-9*z,z,left,CAT);
    const tail=Math.floor(p/400)%2;box(left?x+4+6*z:x+4-3*z,224-(tail?3:1.5)*z,3*z,1.4*z,CAT.o);
    if(p%2600<180)box(x+4+(left?1:4)*z,224-7*z,z,z,CAT.o);
  }else sprite(WALK.concat(LEGS[Math.floor(p/(jagt?300:170))%2]),x,224-(jagt?8.2:9)*z,z,left,CAT); // sieht sie Spatzen, schleicht sie geduckt
}
// ---------- Wildtiere ----------
function gedreht(x,y,w,f){const X=ox+x*S,Y=oy+y*S;g.save();g.translate(X,Y);g.rotate(w);g.translate(-X,-Y);naht=w?.4:.05;f();naht=.05;g.restore()}
// Wo kann man oben auf den Ziffern stehen? [x, y] von links nach rechts
const oben=(m,d)=>m&1?[[ORIGIN[d]+15,67.6],[ORIGIN[d]+37,67.6]]:(m&32?[[ORIGIN[d]+5,74.6]]:[]).concat(m&2?[[ORIGIN[d]+47,74.6]]:[]);
const FLEDER=[['kk..b.b..kk','kkkkbbbkkkk','.kkkebekkk.','..k..b..k..','...........'],['....b.b....','..kkbbbkk..','.kkkebekkk.','kkk..b..kkk','k.........k']];
const HAENGT=[['.b.b.','.bkb.','kkbkk','kkbkk','kkbkk','.bbb.','.ebe.','.b.b.'],['...b.b...','...bkb...','kkkbbbkkk','kkkkbkkkk','kk.bbb.kk','...bbb...','...ebe...','...b.b...']];
function fledermaus(T,digits){ // hängen sich kopfüber an die waagerechten Balken und fliegen vor dem Umbau weg
  const p=active('fledermaus'),z0=1.15;if(p<0)return; // mit offenen Flügeln so breit wie die Eule
  const n=Math.floor((Date.now()-p)/1000),viele=fest(T)==='kuerbis'?9:5,o=[],col={k:'#7d6cb8',b:'#574889',e:'#ffe45c'};
  [[0,78.6],[6,120.6],[3,162.6]].forEach(([b,y])=>{if(b===3&&o.length>=viele)return;digits.forEach((m,d)=>{if(m>>b&1)o.push([ORIGIN[d]+17,y],[ORIGIN[d]+35,y])})});
  if(o.length<viele)for(let i=0;i<viele;i++)o.push([70+i*22,craneY()+1]); // 11:11 hat keine waagerechten Balken
  o.map((q,i)=>[hash(n+i*13),q]).sort((a,b)=>a[0]-b[0]).slice(0,viele).forEach(([z,q],i)=>{
    const an=(p-i*380)/4600,ab=(p-24600-i*170)/3800;if(an<=0||ab>=1)return;
    const f=an<1?1-Math.pow(1-an,1.8):Math.max(0,ab),da=an<1?1-f:f,s=(i+n+(an<1?0:1))%2?1:-1;
    if(da>0){
      const x=mix(q[0],s>0?340+extra:-extra-20,da),y=mix(q[1]+4,craneY()-6+i*9,da)+Math.sin(p/230+i*2)*7*Math.min(1,da*4);
      return sprite(FLEDER[Math.floor(p/95+i)%2],x-5.5*z0,y-2.5*z0,z0,false,col);
    }
    const auf=(p+i*1900)%7000<420,w=calm?0:Math.sin(p/700+i)*.07;
    gedreht(q[0],q[1],w,()=>sprite(HAENGT[auf?1:0],q[0]-(auf?4.5:2.5)*z0,q[1]-.4,z0,false,(p+i*900)%3100<150?{...col,e:col.b}:col));
  });
}
const EULE=['b.......b','bbb...bbb','bbbbbbbbb','bwwwbwwwb','bwkwbwkwb','bwwwowwwb','bbbbobbbb','dbwbwbwbd','dbbwbwbbd','dbwbwbwbd','.dbbbbbd.','..o...o..'];
const KOPF=['b.......b','bbb...bbb','bbbbbbbbb','bbbwwwbww','bbbwkwbwk','bbbwwwoww','bbbbbbobb']; // schaut zur Seite
const SCHWINGE=[['d...............d','dd...b.....b...dd','ddd..bbbbbbb..ddd','.dddbbwkbwkbbddd.','..ddbbwwowwbbdd..','....bbbbobbbb....','.....bwbwbwb.....','......bbbbb......','.......bbb.......'],['.....b.....b.....','.....bbbbbbb.....','....bbwkbwkbb....','..ddbbwwowwbbdd..','.dddbbbbobbbbddd.','ddd..bwbwbwb..ddd','dd....bbbbb....dd','d......bbb......d']];
function eule(T,digits){ // sitzt auf einer Stundenziffer, dreht den Kopf und blinzelt
  const p=active('eule');if(p<0)return;
  const haken=(wide()?82:134)+(wide()?34:5)*Math.sin(Date.now()/240000),sitz=[0,1].map(d=>oben(digits[d],d)).filter(o=>o.length).map(o=>o.length>1&&o[0][1]<70?[(o[0][0]+o[1][0])/2,o[0][1]]:o[o.length-1]).sort((a,b)=>abs(b[0]-haken)-abs(a[0]-haken))[0]; // nicht unter dem Kranhaken
  if(!sitz)return;
  const links=rueck('eule'),z=1.25,col={b:'#a9794a',d:'#7d5532',w:'#f6e7c4',k:INK,o:'#ffb02e'},[x,y]=sitz;
  if(p<4000||p>26000){ // gleitet lautlos, nur ab und zu ein Flügelschlag
    const f=p<4000?Math.pow(1-p/4000,1.7):Math.pow((p-26000)/4000,1.5),weg=(p<4000)===links?340+extra:-extra-20,k=p<3300&&p%1500>600?0:Math.floor(p/170)%2;
    return sprite(SCHWINGE[k],mix(x,weg,f)-8.5*z,mix(y-14,craneY()-24,Math.min(1,f*1.6))-Math.sin(f*3.1)*5,z,false,col);
  }
  const h=hash(Math.floor(p/1700)+7),seite=h<.3?-1:h<.6?1:0,zu=p%3900<170;
  sprite(EULE.slice(seite?7:0),x-4.5*z,y-(seite?5:12)*z,z,false,zu&&!seite?{...col,w:col.d,k:col.d}:col);
  if(seite)sprite(KOPF,x-4.5*z,y-12*z,z,seite<0,zu?{...col,w:col.d,k:col.d}:col);
}
const HOERN=[['.dr.........','drrr.....r..','drrrr...rrr.','.drrr..rrrkr','..drrrrrrrr.','...rrrrrww..','..rr....rr..'],['............','.drr.....r..','drrrr...rrr.','drrrrrrrrrkr','.dd.rrrrrrr.','....rrrrww..','.....rrrr...']];
const HOCKT=['.drr.....','drrrr..r.','dr.rr.rrr','dr..r.rkr','drr.rrrr.','.drrrrwn.','..rrrrww.','..rrrrww.','..rrrrr..','..rr.rr..'];
// An welcher Seite der Ziffer m kann es klettern? Nur wo der untere Balken leuchtet, am liebsten außen und durchgehend. [Seite, oberes Ende]
const kletterSeite=(m,d,aussen)=>[aussen,-aussen].map(s=>[s,m&(s<0?16:4)?m&(s<0?32:2)?77:119:0]).filter(q=>q[1]).sort((a,b)=>a[1]-b[1])[0];
function eichhorn(T,digits){ // springt an die erste Ziffer, klettert an ihren Balken hoch, oben von Zahl zu Zahl und an der letzten wieder herunter
  const p=active('eichhorn');if(p<0)return;
  const links=rueck('eichhorn'),d=links?-1:1,z=1.3,col={r:'#c4622f',d:'#8f3e1e',w:'#fff0d8',k:INK,n:'#7a4a24'};
  const da=[0,1,2,3].filter(i=>digits[i]);if(!da.length)return;if(links)da.reverse();
  const a=da[0],b=da[da.length-1],A=kletterSeite(digits[a],a,-d),B=kletterSeite(digits[b],b,d);if(!A||!B)return;
  const kante=(i,q)=>ORIGIN[i]+(q[0]<0?-3:55),hin=kante(a,A),her=kante(b,B),U=149;
  let o=[].concat(...da.map(i=>{const l=oben(digits[i],i);return links?l.reverse():l}));
  // Punkte weglassen, die es sonst rückwärts laufen müsste
  const anfang=o.filter(q=>q[0]>ORIGIN[a]-1&&q[0]<ORIGIN[a]+53),schluss=o.filter(q=>q[0]>ORIGIN[b]-1&&q[0]<ORIGIN[b]+53);
  if(A[0]===d)o=o.filter(q=>anfang.indexOf(q)<0||q===anfang[anfang.length-1]);
  if(B[0]===-d&&a!==b)o=o.filter(q=>schluss.indexOf(q)<0||q===schluss[0]);
  const start=links?340+extra:-extra-20,ziel=links?-extra-20:340+extra,n=o.length,SP=520,ruhig=(24000-11800-(n-1)*SP)/n;
  const lauf=(x,y,flip)=>sprite(HOERN[Math.floor(p/90)%2],x-6*z,y-7*z,z,flip,col);
  const klettern=(x,y,s,ab)=>gedreht(x,y,(s<0?-1:1)*Math.PI/2,()=>lauf(x,y+3.5*z,ab?s<0:s>0));
  const sprung=(P,Q,f,h)=>{const x=mix(P[0],Q[0],f),y=mix(P[1],Q[1],f)-Math.sin(f*Math.PI)*h,s=Q[0]<P[0]?-1:1;gedreht(x,y-4,s*Math.atan2(Q[1]-P[1]-Math.cos(f*Math.PI)*h*3,abs(Q[0]-P[0])+8)*.8,()=>sprite(HOERN[0],x-6*z,y-7*z,z,s<0,col))};
  const ab=[hin+A[0]*20,224],an=[her+B[0]*20,224];
  if(p<3000)return lauf(mix(start,ab[0],p/3000),224,links);
  if(p<3600)return sprung(ab,[hin,U+4],(p-3000)/600,8);
  if(p<5200)return klettern(hin,mix(U,A[1],(p-3600)/1600),A[0]);
  if(p<5700)return sprung([hin,A[1]+4],o[0],(p-5200)/500,9);
  let q=p-5700;
  for(let i=0;i<n;i++){
    if(q<ruhig){
      const knabbert=q%360<180;sprite(HOCKT,o[i][0]-4.5*z,o[i][1]-10*z+(knabbert?0:.4),z,(links?1:0)!==(q>ruhig*.35&&q<ruhig*.6&&i%2?1:0),col);return;
    }
    q-=ruhig;
    if(i<n-1){
      if(q<SP){const f=q/SP,P=o[i],Q=o[i+1],w=abs(Q[0]-P[0]),h=Math.min(12,4+w*.14);gedreht(mix(P[0],Q[0],f),mix(P[1],Q[1],f)-Math.sin(f*Math.PI)*h-4,d*(f-.5)*.9,()=>sprite(HOERN[0],mix(P[0],Q[0],f)-6*z,mix(P[1],Q[1],f)-Math.sin(f*Math.PI)*h-7*z,z,links,col));return}
      q-=SP;
    }
  }
  if(q<500)return sprung(o[n-1],[her,B[1]+4],q/500,6);
  if(q<2100)return klettern(her,mix(B[1],U,(q-500)/1600),B[0],true);
  if(q<2700)return sprung([her,U+4],an,(q-2100)/600,8);
  lauf(mix(an[0],ziel,Math.min(1,(q-2700)/3000)),224,links);
}
const FUCHS=['.............d..d..','.............oo.oo.','.ww..........ooooo.','wwwoo.......oookook','wwooooooooooooowwwk','.wooooooooooooowww.','...ooooooooooooww..','....oooooooooo.....'];
const PFOTEN=[['.....d.d.....d.d...','....d...d...d...d..'],['......dd.....dd....','......dd.....dd....']];
function fuchsX(p){ // [x, nach links?]
  const links=rueck('fuchs'),L=-extra-30,R=330+extra,von=links?R:L,zu=links?L:R,d=links?-1:1,stop=links?160:140;
  return [p<8000?mix(von,stop,p/8000):p<11000?stop:p<12100?stop+d*24*(p-11000)/1100:p<14200?stop+d*24:mix(stop+d*24,zu,(p-14200)/7800),links];
}
function fuchs(){ // bleibt stehen, lauscht und springt auf eine Maus, die immer entkommt
  const p=active('fuchs');if(p<0)return;
  const [x,links]=fuchsX(p),z=1.35,d=links?-1:1,col={o:'#e8772e',w:'#fff3df',d:'#6b4330',k:INK},steht=p>=8000&&p<14200;
  const bild=y=>sprite(FUCHS.concat(PFOTEN[steht?1:Math.floor(p/150)%2]),x,y,z,links,col),m=x+9.5*z;
  if(p>8600&&p<14800){ // Maus
    const t=p<11900?0:(p-11900)/2900,mx=(links?160:140+19*z)+d*(26+t*70)+(t?0:Math.sin(p/300)*1.5);
    if(p<11600||t)box(mx-2,221.6,4.4,2.4,'#b9b2ad'),box(mx+(d>0?1.6:-1.8),220.6,1.4,1.4,'#e9a8a8'),box(mx+(d>0?-4.6:2.4),223,2.8,.7,'#e9a8a8');
  }
  if(p>=11000&&p<12100){const f=(p-11000)/1100,h=Math.sin(f*Math.PI)*24;return gedreht(m,224-h-6*z,d*(f*1.5-.55),()=>bild(224-10*z-h))}
  if(p>=12100&&p<13100)return gedreht(m,220,d*.32,()=>bild(224-10*z+1));
  if(steht&&p<11000)gedreht(m,224,d*(p%1500<750?.05:-.03),()=>bild(224-10*z));else bild(224-10*z);
}
const WASCH=['.............g..g..','.............gggg..','.gk.........gwwwwg.','ggkgk......gkekkek.','kgkgkgggggggggwwwwk','.gkgkggggggggggww..','....gggggggggggg...','....gggggggggggg...'];
const TATZEN=[['.....k..k....k..k..','....k....k..k....k.'],['......kk......kk...','......kk......kk...']];
const GUCKT=['gg.....gg','ggggggggg','gwwwgwwwg','kkekgkekk','kkkkwkkkk','.wwwkwww.','..wwwww..','.ggggggg.','gggwwwggg','kggwwwggk','.ggwwwgg.','.ggggggg.','.kkk.kkk.'];
function waschbaer(){ // steigt in die Mülltonne, guckt unter dem Deckel hervor und wirft Müll heraus
  const p=active('waschbaer');if(p<0)return;
  const z=1.3,col={g:'#8d97a5',k:'#2a2f3a',w:'#eef1f5',e:'#ffffff'},da=tonneX!=null,X=da?tonneX+9:246,geht=x=>sprite(WASCH.concat(TATZEN[Math.floor(p/160)%2]),x-9.5*z,224-10*z,z,true,col);
  if(p<4200)return geht(mix(345+extra,X,p/4200));
  if(p>21000)return geht(mix(X,-extra-30,(p-21000)/7000));
  const t=p-4200,zu=p%3300<150?{...col,e:col.k}:col;
  if(!da){sprite(GUCKT,X-4.5*z,224-13*z,z,false,zu);const y=224-5.4*z-(p%700<350?2.4:0);box(X-2,y,4,3,'#e2483d');return}
  const deckel=D.tonnen[0].deckel,hoch=4+3*Math.sin(t/900)*Math.min(1,t/900);
  box(X-10,196.5,20,7,INK);box(X-8.5,200.5,17,2.5,'#1a1e28'); // offene Tonne
  g.save();path([[X-30,150],[X+30,150],[X+30,203],[X-30,203]]);g.clip();sprite(GUCKT,X-4.5*z,203-hoch-3.6*z,z,false,zu);g.restore();
  box(X-9,203,18,1.5,D.tonnen[0].farbe);
  const by=203.6-hoch-3.6*z;gedreht(X,by,Math.sin(t/900)*.12,()=>{box(X-11,by-3.6,22,4.4,INK);box(X-10,by-2.8,20,2.8,deckel)});
  for(let i=0;i<4;i++){ // Dose, Bananenschale, Knochen, Papier
    const q=(t-1500-i*3600)/1100;if(q<0||t>16300)continue;
    const f=Math.min(1,q),x=X-10-f*(16+i*9),y=mix(199,222,f*f)-Math.sin(f*Math.PI)*10;
    gedreht(x,y,f*5,()=>{if(i===0)box(x-1.6,y-2.4,3.4,4.6,'#e2483d'),box(x-1.6,y-.6,3.4,1,'#fff');if(i===1)box(x-3,y-.8,6,1.6,'#ffd84a'),box(x-.8,y-2.6,1.6,4,'#ffd84a');if(i===2)box(x-3,y-.7,6,1.4,'#f3ece0'),box(x-3.6,y-1.6,1.6,3.2,'#f3ece0'),box(x+2.2,y-1.6,1.6,3.2,'#f3ece0');if(i===3)box(x-2,y-2,4,4,'#cfd8e2')});
  }
}
const PLANE=['ww..............','www.............','wwwwwwwwwwwwww..','wrrwbwbwbwbwbwkw','.wwwwwwwwwwwwww.','.....gggg.......','....ggg.........'];
const BIRD=[['k...k','.k.k.','..k..'],['.....','kk.kk','..k..']];
const FIRE=['#ff5a5a','#ffd84a','#5affa0','#66c8ff','#ff8af0','#ffffff'];
function schnuppe(n,f,top,tall){
  if(f<0||f>1)return;
  const x=mix(-extra*.6+60,290+extra,hash(n))-f*110,y=(tall?top*.75:2)+hash(n+9)*20+f*48;
  for(let i=0;i<22;i++){
    g.globalAlpha=(1-i/22)*Math.min(1,(1-f)*3);
    box(x+i*2.2,y-i*.96,i<2?2.4:1.4,i<2?2.4:1.4,i<4?'#fff':'#cfe4ff');
  }
  g.globalAlpha=1;
}
function schnuppen(){ // vor dem Himmel, aber hinter Kran, Hochhaus, Ziffern und Schildern
  const top=-y0/S,tall=isTall();let p=active('schnuppe');
  if(p>=0)schnuppe(force?3:zyklus('schnuppe'),p/1300,top,tall);
  p=active('regen');
  if(p>=0)for(let i=0;i<14;i++)schnuppe(i*37+(force?5:zyklus('regen')),(p-i*580-hash(i)*400)/(900+hash(i+3)*500),top,tall);
}
// Flugzeug, Doppeldecker und Hubschrauber kommen mal von links, mal von rechts
const rueck=kind=>(force&&force.kind===kind?Math.floor(force.at/1000):Math.floor(hash(zyklus(kind)*7+EVENTS[kind][2])*2))%2===1;
const HELI=['........k.......','r.....yyyyyy....','rr...yyyyyyybbb.','yyyyyyyyyyyybbbb','rr...ryrryrryyyy','......yyyyyyyyy.','.......k....k...','.....kkkkkkkkkkk'];
const DOPPEL=['....rrrrrrrr....','.....k..h.k.....','r....k.hh.k.....','rr..rrrrrrrrrr..','rrrrwwwwwwwwwrg.','..rrrrrrrrrrrr..','....rrrrrrrr....','.......k..k.....','.......kkkk.....'];
function flugzeug(){ // weit weg: hinter Hochhaus, Kran, Ziffern und Schildern
  const top=-y0/S,L=-extra-30,R=350+extra,tall=isTall(),dark=pal.el<-4,p=active('flugzeug');
  if(p>=0){
    const links=rueck('flugzeug'),x=links?mix(R,L,p/20000):mix(L,R,p/20000),y=tall?top*.8:3-p/20000*2;
    for(let i=0;i<14;i++)box(links?x+19+i*4:x-5-i*4,y+3.5,4.05,1.4,'rgba(255,255,255,'+(dark?.18:.5)*(1-i/14)+')');
    sprite(PLANE,x,y,1.15,links,dark?{w:'#8c9dbd',r:'#a34a52',b:'#ffe3a0',k:'#ffe3a0',g:'#5f7090'}:{w:'#ffffff',r:'#e2483d',b:'#2f6ea8',k:'#2f6ea8',g:'#c3d0da'});
    if(p%1000<180)box(x+(links?9.4:7),y+7,2,2,'#ff4a4a');
    if(p%1000>500&&p%1000<620)box(links?x+16.4:x,y-1.5,2,2,'#fff');
  }
}
function hubschrauber(){ // ganz vorn, auch der Lichtkegel. Er fliegt ein, bleibt kurz stehen, leuchtet nachts die Baustelle ab und fliegt weiter
  const p=active('hubschrauber');if(p<0)return;
  const top=-y0/S,tall=isTall(),L=-extra-30,R=350+extra;
  const links=rueck('hubschrauber'),a=links?R:L,b=links?L:R,halt=turm()?200:150,z=1.8,steht=ramp(p,7000,8200)-ramp(p,14500,15700);
  const x=p<8000?mix(a,halt,1-Math.pow(1-p/8000,1.6)):p<15000?halt+Math.sin((p-8000)/900)*3:mix(halt+Math.sin(7000/900)*3,b,Math.pow((p-15000)/8000,1.6)),y=(tall?top*.72:14)+Math.sin(p/600)*1.6;
  if(steht>0&&pal.el<-3){
    const m=x+8*z,u=m+Math.sin(p/1100)*34;
    g.globalAlpha=steht;path([[m-1,y+8*z],[m+1,y+8*z],[u+17,224],[u-17,224]]);g.fillStyle='rgba(255,246,200,.15)';g.fill();g.globalAlpha=1;
  }
  sprite(HELI,x,y,z,links,{y:'#ffcf2e',r:'#e2483d',b:'#9fdcff',k:'#1b2233'});
  const m=x+(links?7.5:8.5)*z,w=calm?17:6+abs(Math.sin(p/38))*13;box(m-w,y-1,2*w,1.1,'#c9d3df');
  const h=x+(links?15.5:.5)*z,v=Math.floor(p/60)%2;box(h-(v?2.4:.5),y+(v?5:3.1),v?4.8:1,v?1:4.8,'#c9d3df');
  if(p%900<150)box(m-1,y+7*z,2,2,'#ff4a4a');
}
function doppeldecker(top,tall,L,R){ // zieht ein Banner hinter sich her
  const p=active('doppeldecker');if(p<0)return;
  const links=rueck('doppeldecker'),z=1.9,f=p/30000,y=(tall?Math.max(top+4,craneY()-27):10)+Math.sin(p/900)*(tall?1.5:3),d=links?1:-1;
  const s=(force||zyklus('doppeldecker')%3?bannerText(T0):'')||fensterListe(T0).concat([[]])[0].filter(q=>q.t).map(q=>q.t)[0]||TX.gruss(9),u=11*S;g.font='800 '+u+'px '+FONT;
  const w=Math.max(34,g.measureText(s).width/S+10),x=links?mix(R,L-w-30,f):mix(L-20,R+w+30,f),heck=links?x+16*z:x,an=heck+d*9,von=links?an:an-w,welle=q=>Math.sin(p/170-(q*d+0)/11)*.9;
  g.strokeStyle='#dfe6ee';line(heck,y+7,an,y+8+welle(0),.6);
  for(let i=0;i<w;i+=2)box(von+i,y+.8+welle(links?i:i-w),2.05,16,'#fff7e2'),box(von+i,y+.8+welle(links?i:i-w),2.05,.9,'#e2483d'),box(von+i,y+15.9+welle(links?i:i-w),2.05,.9,'#e2483d');
  label(s,ox+(von+w/2)*S,oy+(y+12.4+welle(links?w/2:-w/2))*S,u,'#1b2233','center',800);
  sprite(DOPPEL,x,y,z,links,{r:'#e2483d',w:'#fff3df',k:'#3b2a20',h:'#ffc27b',g:'#c9d3df'});
  const n=links?x+.6*z:x+15.4*z,h=calm?4:1+abs(Math.sin(p/32))*5;box(n-.5,y+7.6-h,1,2*h,'#dfe6ee');
}
let T0=0; // Uhrzeit des Bildes
function skyLife(T){
  T0=T;
  const top=-y0/S,L=-extra-30,R=320+extra+30,tall=isTall();
  visitors(top,tall);
  let p;
  doppeldecker(top,tall,L,R);
  p=active('voegel');
  if(p>=0)for(let i=0;i<7;i++){
    const row=Math.ceil(i/2),x=mix(R+50,L-50,p/15000)+row*13,y=(tall?top*.42:24)+(i%2?1:-1)*row*5+Math.sin(p/700+i)*2;
    sprite(BIRD[(Math.floor(p/190)+i)%2],x,y,1.7,false,{k:pal.shade});
  }
  fireworks(T,top,tall);
}
// ---------- Mittagspause: elf Leute auf der Kante, wie auf dem berühmten Foto von 1932 ----------
const CREW=[0,1,2,3,4,5,6,7,8,9,10].map(i=>[
  {hat:'#6f5b46',hat2:'#8a7359',body:'#7d8896',trim:'#5d6874'},null,{hat:'#4c515c',hat2:'#646b78',body:'#b08a5e',trim:'#8d6c47'},
  null,{hat:'#7a4a3a',hat2:'#96604c',body:'#5f7f73',trim:'#4a665c'}][i%5]);
function lunch(T){
  const d=new Date(T),m=d.getHours()*60+d.getMinutes();
  if(active('mittag')<0&&(m<720||m>=750||lapse||aus('mittag')))return;
  const now=calm?0:Date.now();
  CREW.forEach((look,i)=>{
    const x=36+i*25.5,ms=now+i*1370,kind=i%4,b=Math.floor(ms/900)%2*.5;
    const eat=ramp(ms%4200,900,1500)-ramp(ms%4200,2300,2900);
    // Nachbarn schauen sich paarweise an
    const p={x,feet:235,dir:i%2?-1:1,step:0,reach:0,onGround:true,sit:true,foot:237+(Math.floor(ms/700)%2&&i%3===0?-1:0),bob:b,look};
    if(kind===0)p.hands=[[-7,-11],[mix(7,4,eat),mix(-12,-19,eat)]];
    if(kind===1)p.hands=[[mix(-7,-4,eat),mix(-12,-19,eat)],[6,-9]];
    if(kind===2)p.hands=[[-7,-14],[7,-14]];
    if(kind===3)p.hands=[[-6,-9],[9+Math.floor(ms/350)%2,-17]];
    worker(p);
    const y=235+b;
    if(kind===0)box(x+mix(7,4,eat)-1,y+mix(-12,-19,eat)-2,5,2,'#e8c48a'),box(x+mix(7,4,eat)-1,y+mix(-12,-19,eat)-.6,5,1,'#7fb04f');
    if(kind===1)box(x+mix(-7,-4,eat)-2,y+mix(-12,-19,eat)-3,3,4,'#dfe7ee');
    if(kind===2){box(x-7,y-17,14,9,'#f2efe4');for(let k=0;k<3;k++)box(x-5.5,y-15+k*2.4,k?5:11,1,'#9b9a92'),k&&box(x+1,y-15+k*2.4,4.5,1,'#9b9a92')}
    if(i%3===1)box(x+10,221,6,4,'#5b6a78'),box(x+11.5,220,3,1,'#8fa1b1');
  });
}

// ---------- Besuch aus dem All und aus der Luft (eigene Entwürfe) ----------
const UFO=['......cccc......','.....caaaac.....','....cckaakcc....','..mmmmmmmmmmmm..','mm1mm2mm1mm2mm1m','..dddddddddddd..','.....dddddd.....'];
const DART=['gg.......','.gwww....','rwwwwbww.','.gwww....','gg.......'];
const HAWK=['dd..dd...','.dddd....','rrdddkddd','.dddd....','dd..dd...'];

// Hund für die verwandelte Katze, schaut wie sie nach rechts
const HUND=['..oooo.','..dokoo','..doook','..doow.','..ooww.','.ooow..','.oooow.','ooooow.','ooo.oo.'];
const HUNDLAUF=['..........oooo.','o.........dokoo','oo........doook','.oooooooooodoo.','..oooooooooooo.','..oooooooowwo..','..owwwwwwwwo...'];
const ANDERS=['alien','helm','neon','hund'];
function verwandelt(art,lauf,x,y,z,p){ // lauf: Beinstellung oder null, wenn sie sitzt. Sie schaut nach links
  const hund=art==='hund',rows=lauf?(hund?HUNDLAUF.concat(lauf.map(r=>r+'.')):WALK.concat(lauf)):hund?HUND:SIT,kx=x+1.5*z,ky=y+(lauf?2.5:1.5)*z;
  const n=calm?200:p/4%360,neon=v=>'hsl('+Math.round((n+v)%360)+',100%,62%)';
  const col=art==='alien'?{o:'#62d95c',d:'#2f9a3c',w:'#d8ffcf',k:'#10131c',p:'#2f9a3c'}:hund?{o:'#bb8450',d:'#6e4526',w:'#f2dfc2',k:'#10131c'}:art==='neon'?{o:neon(0),d:neon(70),w:neon(180),k:'#ffffff',p:neon(120)}:CAT;
  if(art==='neon'){const m=x+(lauf?7:3)*z;disc(m,y+5*z,(lauf?12:9)*z,'hsla('+Math.round(n)+',100%,60%,.16)');disc(m,y+5*z,(lauf?8:6)*z,'hsla('+Math.round(n)+',100%,60%,.22)')}
  sprite(rows,x,y,z,true,col);
  if(art==='alien')[-1,1].forEach(s=>{const w=Math.sin(p/180+s)*.8;g.strokeStyle='#2f9a3c';line(kx+s*1.2,ky-1.2*z,kx+s*3.4+w,ky-4.6*z,1);disc(kx+s*3.4+w,ky-4.8*z,1.1,'#d8ff5a')});
  if(art==='helm'){disc(kx,ky,3.5*z,'rgba(255,255,255,.75)');disc(kx,ky,3*z,'rgba(60,110,170,.95)');sprite((lauf?WALK.slice(0,5).map(r=>r.slice(11)):SIT.slice(0,4).map(r=>r.slice(3))),kx-1.5*z,ky-(lauf?2.5:1.5)*z,z,true,CAT);disc(kx,ky,3*z,'rgba(170,220,255,.28)');box(kx-1.9*z,ky-1.9*z,1.1*z,.8*z,'#fff');box(kx-2.6*z,ky+2.7*z,5.2*z,1*z,'#e4e9ef')}
}
function ufo(){ // fliegt herein, hebt die Katze an und setzt sie verwandelt wieder ab
  const p=active('ufo');if(p<0)return;
  const X=212,away=320+extra+40,z=1.35,blink=Math.floor(p/220)%2;
  const lift=ramp(p,8000,10500)-ramp(p,13500,16000),y=224-9*z-lift*22;
  const art=ANDERS[Math.floor(force&&force.kind==='ufo'?force.at/1000:(Date.now()-p)/laenge('ufo')/GROSS.length)%4]; // jedes Mal eine andere
  if(p<5000)sprite(WALK.concat(LEGS[Math.floor(p/170)%2]),mix(away,X-6,p/5000),224-9*z,z,true,CAT);
  else if(p>19500)verwandelt(art,LEGS[Math.floor(p/90)%2],mix(X-6,-extra-40,(p-19500)/4400),224-9*z,z,p);
  const ux=p<7000?mix(away,X-14,ramp(p,3500,7000)):mix(X-14,away+20,Math.pow(Math.max(0,(p-17000)/2200),2)),uy=172+Math.sin(p/500)*1.5-Math.max(0,p-17000)/40;
  const beamOn=Math.min(ramp(p,7000,7500),1-ramp(p,16200,16800));
  if(beamOn>0){
    g.globalAlpha=beamOn;path([[ux+9,uy+10],[ux+19,uy+10],[ux+29,224],[ux-1,224]]);
    g.fillStyle='rgba(150,255,170,.34)';g.fill();
    for(let k=0;k<3;k++){const q=(p/900+k/3)%1,w=mix(14,5,q);box(ux+14-w,mix(222,uy+12,q),2*w,1,'rgba(220,255,225,.6)')}
    g.globalAlpha=1;
  }
  if(p>=5000&&p<=19500){
    const x=X-4+(lift>.02?Math.sin(p/160)*1.2:0);
    if(p<12000)sprite(SIT,x,y,z,true,CAT);else verwandelt(art,null,x,y,z,p);
    const blitz=1-Math.abs(p-12000)/450;if(blitz>0){g.globalAlpha=blitz;disc(x+4*z,y+4.5*z,9*z,'#eafff0');g.globalAlpha=1}
    if(p>16900&&Math.floor(p/350)%4)label('?',ox+(x+2*z)*S,oy+(y-(art==='alien'?6:4))*S,9*S,'#ffe27a','center',800); // nanu?
  }
  if(p>=3500&&p<20000)sprite(UFO,ux,uy,1.75,false,{c:'#a9d8ea',a:'#7bea6a',k:'#10131c',m:'#b9c3d2',d:'#6d788c','1':blink?'#ffe45c':'#ff5f7a','2':blink?'#ff5f7a':'#66e0ff'});
}
function balloon(cx,cy,p){
  const C=['#d8403a','#ffd24a','#f7f3e8','#ffd24a','#d8403a'];
  for(let y=-14;y<17;y+=1.5){
    const w=y<0?Math.sqrt(Math.max(0,196-y*y)):mix(14,4,Math.pow(y/17,1.5)),cut=[-1,-.72,-.28,.28,.72,1];
    for(let i=0;i<5;i++)box(cx+cut[i]*w,cy+y,(cut[i+1]-cut[i])*w+.1,1.6,C[i]);
  }
  box(cx-3.6,cy+17,.7,6,INK);box(cx+3,cy+17,.7,6,INK);
  if(p%5000<900)box(cx-1,cy+17.5+(Math.floor(p/80)%2),2,3,'#ff9d2e');
  box(cx-1.5,cy+20.5,3,3,'#ffc27b');box(cx-2,cy+19.5,4,1.4,'#e2483d');
  box(cx-4,cy+23,8,5,'#8a5a30');box(cx-4,cy+23,8,1.2,'#b57b45');
}
const BIKE=['......kkk.........','.....kkkkk........','.....kkkkk...kk...','......kkk...kkkk..','.....kkkk...kkkk..','.....kkkkkk.kkkk..','.....kkk.kkkkkkk..','.....kkkkk..kkkk..','......kkkkk.kk....','..kkk...kkkkk.kkk.','.k...k.kkk.k.k...k','.k.k.kkkk..k.k.k.k','.k...k.......k...k','..kkk.........kkk.'];
function bike(){ // Der Mond wird groß, ein Fahrrad mit Fahrgast im Korb fliegt davor vorbei
  const p=active('fahrrad');if(p<0)return;
  // Der Mond wandert während des Flugs etwas zur Mitte und danach zurück. Der gezeichnete im Hintergrund ist solange weg.
  const grow=ramp(p,0,2800)-ramp(p,17800,20600),tanne=baumLage(T0).da&&abs(moon[0]-baumX())<40?baumX()+42:moon[0],mx=mix(moon[0],Math.max(40,Math.min(250,tanne)),grow),my=moon[1]+(isTall()?0:5*grow);
  if(grow>0){
    const R=12+10*grow;
    if(moon[2])g.globalAlpha=Math.min(1,grow*3);
    disc(mx,my,R+4,'rgba(255,240,200,.14)');disc(mx,my,R,'#ffeec6');
    disc(mx-R*.35,my-R*.3,R*.2,'#f0d9a4');disc(mx+R*.4,my+R*.1,R*.26,'#f0d9a4');disc(mx-R*.1,my+R*.52,R*.16,'#f0d9a4');
    g.globalAlpha=1;
  }
  const q=(p-2200)/16000;if(q<0||q>1)return;
  const v=q*2-1,u=v*(.22+.78*v*v),x=mx+u*(200+extra)-13,y=(isTall()?my-9:my-2)+u*u*(isTall()?14:-6)+Math.sin(p/420)*1.2;
  [[-1,0],[1,0],[0,-1],[0,1]].forEach(o=>sprite(BIKE,x+o[0]*.8,y+o[1]*.8,1.45,false,{k:'rgba(120,150,215,.55)'}));
  sprite(BIKE,x,y,1.45,false,{k:'#0a0e1c'});
  if(p%1400<800)box(x+24.5,y+5.5,2,2,'#ff8a3c');
}
function visitors(top,tall){
  bike();
  const L=-extra-50,R=320+extra+50;
  let p=active('ballon');
  if(p>=0)balloon(mix(L,R,p/30000),(tall?top*.5:32)+Math.sin(p/2600)*4,p);
  p=active('jagd');
  if(p>=0){ // hin: einer jagt einen, rote Schüsse. Zurück: Der Verfolgte hat zwei Freunde geholt, zu dritt schießen sie grün
    const zurueck=p>=8300,t=zurueck?p-8300:p,base=tall?top*.45:25,Q=7100;
    const at=(ms,k,h)=>{const q=ms/Q,x=mix(L,R+130,q);return [zurueck?320-x-12.6:x,base+h+Math.sin(q*14+k)*(tall?20:9)]};
    const jaeger=(rows,o,col,feuer)=>{const l=5+p%3;box(zurueck?o[0]+12.6:o[0]-l,o[1]+2.8,l,1.6,feuer);sprite(rows,o[0],o[1],1.4,zurueck,col)};
    const D1={g:'#8b97aa',w:'#e9eef5',r:'#ff8a4a',b:'#3f7fc0'},H1={d:'#77839a',r:'#e2483d',k:'#ff6a5a'};
    const hinten=zurueck?[[1000,.5,0],[1550,.2,-13],[1750,.8,13]]:[[920,.5,0]];
    hinten.forEach((v,j)=>{for(let n=0;n<14;n++){ // Schüsse gehen knapp vorbei
      const s=600+v[0]*.4+n*(zurueck?640:420)+j*210,q=(t-s)/700;if(q<0||q>1)continue;
      const o=at(s-v[0],v[1],v[2]);box(zurueck?o[0]-10-q*150:o[0]+14+q*150,o[1]+3+(n%2?1:-1)*q*9,9,1.5,zurueck?'#5dff6e':'#ff4a42');
    }});
    jaeger(zurueck?HAWK:DART,at(t,0,0),zurueck?H1:D1,zurueck?'#ff9d5a':'#7fd4ff');
    hinten.forEach(v=>jaeger(zurueck?DART:HAWK,at(t-v[0],v[1],v[2]),zurueck?D1:H1,zurueck?'#7fd4ff':'#ff9d5a'));
  }
}
// Silvester: ab 18 Uhr einzelne Raketen, von 0:00 bis 0:30 das große Feuerwerk
function rockets(T){
  if(active('feuerwerk')>=0)return 420;
  if(calm||aus('feuerwerk'))return 0;
  const d=new Date(T),m=d.getHours()*60+d.getMinutes();
  if(d.getMonth()===11&&d.getDate()===31&&m>=1080)return 9000;
  if(d.getMonth()===0&&d.getDate()===1&&m<30)return 420;
  return 0;
}
function fireworks(T,top,tall){
  const gap=rockets(T);if(!gap)return;
  const now=Date.now(),last=Math.floor(now/gap);
  for(let n=last;n>=0&&now-n*gap<3000;n--){
    if(force&&force.kind==='feuerwerk'&&n*gap<force.at)break;
    const id=n%1000003,age=now-n*gap,x=mix(-extra+15,305+extra,hash(id*5)),y=tall&&hash(id*5+1)<.75?mix(top+35,-15,hash(id*5+2)):mix(30,130,hash(id*5+2));
    const color=FIRE[Math.floor(hash(id*5+3)*FIRE.length)],second=FIRE[Math.floor(hash(id*5+4)*FIRE.length)];
    if(age<900){
      const f=1-Math.pow(1-age/900,2);
      for(let i=0;i<5;i++){g.globalAlpha=1-i/5;box(x-.7,mix(188,y,f)+i*3,1.4,3,'#ffe7a8')}
      g.globalAlpha=1;continue;
    }
    const a=(age-900)/2100,spread=(26+hash(id+77)*16)*(1-Math.pow(1-a,3));
    if(a<.06)disc(x,y,7,'#fff');
    for(let i=0;i<44;i++){
      const ring=i<28?1:.52,q=i<28?i/28:(i-28)/16,an=q*Math.PI*2;
      g.globalAlpha=Math.max(0,Math.min(1,(1-a)*1.8))*(a>.55&&(i+Math.floor(age/90))%3===0?.25:1);
      const px=x+Math.cos(an)*spread*ring,py=y+Math.sin(an)*spread*ring+a*a*16;
      box(px-.9,py-.9,1.9,1.9,i<28?color:second);
      g.globalAlpha*=.4;box(px-Math.cos(an)*3-.6,py-Math.sin(an)*3-.6,1.3,1.3,i<28?color:second);
    }
    g.globalAlpha=1;
  }
}
const lively=T=>{const tv=tvLage();if(tv&&(tv[0]==='auf'||tv[0]==='ab')||schar.spatzen&&schar.spatzen.fliegt||schar.tauben&&schar.tauben.fliegt||Object.keys(EVENTS).some(k=>active(k)>=0)||rockets(T)>0)return true;const b=baumLage(T);return b.auf>=0||b.ab>=0};

// ---------- Sanduhr: läuft in einer Minute durch und dreht sich zum Minutenwechsel ----------
const GX=160, GY=115, FLIP=900;
const bulb=y=>Math.min(10,1+9*Math.pow(abs(y)/15,1.3));   // halbe Glasbreite in Zeile y
const ROWS=[];for(let y=.5;y<23;y++)ROWS.push(y);
const SAND=ROWS.reduce((n,y)=>n+bulb(y),0)*.72;            // Sandmenge
const heap=(y,peak)=>Math.max(0,Math.min(bulb(y),(y-peak)*1.8));
function solve(want,area,lo,hi){ // area fällt von lo nach hi
  for(let i=0;i<16;i++){const m=(lo+hi)/2;if(area(m)>want)lo=m;else hi=m}
  return (lo+hi)/2;
}
function hourglass(ms){
  const turn=!calm&&ms<FLIP,f=turn?1:Math.min(1,(ms-(calm?0:FLIP))/(59500-FLIP));
  const row=(y,w,c)=>box(GX-w,GY+y-.5,2*w,1.05,c);
  g.save();
  if(turn){
    const x=ox+GX*S,y=oy+GY*S;
    g.translate(x,y);g.rotate(Math.PI*ramp(ms,0,FLIP)-Math.PI);g.translate(-x,-y);
    // Gedreht gezeichnet: Der volle Kolben kommt von unten nach oben
    g.translate(x,y);g.rotate(Math.PI);g.translate(-x,-y);
  }
  ROWS.forEach(y=>[-y,y].forEach(v=>{row(v,bulb(y)+2.4,pal.shade)}));
  ROWS.forEach(y=>[-y,y].forEach(v=>{row(v,bulb(y)+1.2,'#d9f1ff')}));
  ROWS.forEach(y=>[-y,y].forEach(v=>{row(v,bulb(y),pal.glass)}));
  const left=(1-f)*SAND;
  if(left>.3){
    const h=solve(left,m=>-ROWS.reduce((n,y)=>n+bulb(y)*Math.max(0,Math.min(1,m-y+.5)),0)+2*left,0,23);
    ROWS.forEach(y=>{const k=Math.min(1,h-y+.5);if(k>0)box(GX-bulb(y),GY-y+.5-k,2*bulb(y),k+.05,'#ffc22e')});
  }
  const peak=f>0?solve(f*SAND,m=>ROWS.reduce((n,y)=>n+heap(y,m),0),-2,23):23;
  ROWS.forEach(y=>{const w=heap(y,peak);if(w>0)row(y,w,y-peak<2?'#ffdc78':'#ffc22e')});
  if(!turn&&f<1)for(let y=-1;y<peak;y++)if((y-Math.floor(ms/70)%4+8)%4)box(GX-.6,GY+y,1.2,1.05,'#ffdc78');
  ROWS.forEach(y=>{if(y>8&&y<19)[-y,y].forEach(v=>box(GX-bulb(y)+1.5,GY+v-.5,1.2,1.05,'rgba(255,255,255,.55)'))});
  [-1,1].forEach(d=>{
    const y=GY+d*25;
    box(GX-15,y-3,30,6,pal.shade);box(GX-14,y-2,28,4,'#c9793a');box(GX-14,y-2,28,1.2,'#eba45c');
  });
  g.restore();
}

// ---------- Weitere Teile für die Mitte: Mauer, Betonmischer, Presslufthammer, Ampel, Punkte ----------
// Der Kran hat immer nur eins am Seil: Abrissbirne oder Haken. 1: Die Birne hängt ganz unten, 0: Sie ist weg
function birne(T,teil){
  const w=wechsel;
  if(calm)return 0;
  if(w)return w.alt==='mauer'?1-ramp(w.p,7000,8800):w.neu==='mauer'?ramp(w.p,27600,29600):0;
  if(teil!=='mauer')return 0;
  const p=baumLage(T).auf;
  return p<0?1:1-ramp(p,0,700)+ramp(p,11100,12600);
}
let seil=0;
// Jedes Teil bekommt die Millisekunden der laufenden Minute. frei ist falsch, solange es getragen wird oder am Haken hängt.
const HAKEN=80,BODEN=143,AB=224-BODEN-3; // AB: so tief liegt die Plattform unter dem Platz in der Mitte
function versetzt(dx,dy,f){const a=ox,b=oy;ox+=dx*S;oy+=dy*S;f();ox=a;oy=b}
const brett=()=>{box(GX-18,BODEN-1,36,4,pal.shade);box(GX-17,BODEN,34,2.4,'#c9793a');box(GX-17,BODEN,34,.8,'#eba45c')};
const STEIN=['#c4552f','#b0492a','#d06a3c'];
function stein(i,dx,dy){
  const reihe=i>>1,lang=(reihe+i)%2,x=(i%2?GX+16-(lang?18.5:12.5):GX-16)+dx,w=lang?18.5:12.5,y=BODEN-8*(reihe+1)-1+dy;
  box(x-.8,y-.8,w+1.6,8.6,pal.shade);box(x,y,w,7,STEIN[Math.floor(hash(i+40)*3)]);box(x,y,w,1.2,'rgba(255,255,255,.25)');
}
function mauer(ms,frei){ // zwölf Steine, alle fünf Sekunden einer. Zur vollen Minute kommt die Abrissbirne
  brett();
  if(!calm&&frei&&ms<1700){
    const t=ms/1000;g.globalAlpha=1-ramp(ms,1200,1700);
    for(let i=0;i<12;i++){
      const vx=14+hash(i+7)*44,vy=-20-hash(i+17)*50,fall=vy*t+150*t*t,tief=224-(BODEN-8*(i>>1)-2);
      stein(i,vx*Math.min(t,1.1),Math.min(fall,tief));
    }
    g.globalAlpha=1;
  }
  for(let i=0;i<12;i++){
    const q=(ms-1800-i*5000)/380;if(q<0)break;
    stein(i,0,calm||q>=1?0:-26*(1-q*q));
  }
  if(!seil||!frei)return;
  let a=.26*Math.sin(ms*Math.PI/1000),len=22;
  const weit=.78;
  if(ms>56800){len=mix(22,70,ramp(ms,57400,58900));a=mix(a,-weit,ramp(ms,56800,58600));if(ms>59000)a=-weit*Math.cos((ms-59000)/1000*Math.PI/2)}
  else if(ms<3000){const e=1-ramp(ms,900,3000);len=mix(22,70,e);a=mix(a,weit*.8*Math.sin(Math.min(1,ms/800)*Math.PI/2),e)}
  // Das Seil hängt an einer Laufkatze am Ausleger. Je höher der Kran, desto länger das Seil und desto flacher der Schwung
  const oben=craneY()+4,weg=Math.sin(a)*len,lang=50+len-oben,X=GX+weg*seil,Y=mix(oben+9,oben+Math.sqrt(lang*lang-weg*weg),seil);
  g.strokeStyle=pal.shade;line(GX,oben,X,Y,2.2);g.strokeStyle='#c3ccd4';line(GX,oben,X,Y,.9);
  box(GX-6,oben-4,12,5,pal.shade);box(GX-5,oben-3.2,10,3,'#ffb02e');
  disc(X,Y,7.2,pal.shade);disc(X,Y,6,'#5d6874');box(X-3.5,Y-3.5,2.5,2.5,'#b9c6d2');
}
function mischer(ms,frei){ // kippt zur vollen Minute aus, danach leert sich die Wanne bis zur nächsten
  brett();
  const kipp=frei&&!calm?ramp(ms,0,600)-ramp(ms,1900,2500):0,t=calm?0:ms;
  const voll=frei&&!calm&&ms<1900?ramp(ms,500,1900):1-Math.max(0,ms-1900)/58100;
  box(GX-14,104,3,38,pal.shade);box(GX-13.2,104,1.5,38,'#ffb02e');
  // Wanne
  box(GX-10,126,27,17,pal.shade);box(GX-9,127,25,15,'#40505e');
  const h=14*voll;box(GX-9,142-h,25,h,'#b9bdbc');if(h>1)box(GX-9,142-h,25,1.4,'#dfe2e0');
  for(let i=1;i<4;i++)box(GX+13,142-i*3.6,3,.8,'#fff');
  // Trommel, die Öffnung zeigt nach rechts oben, beim Kippen nach rechts unten
  const cx=GX-4,cy=104,a=mix(-.6,.7,kipp),c=Math.cos(a),n=Math.sin(a),p=(u,v)=>[cx+u*c-v*n,cy+u*n+v*c];
  const form=z=>[[-12,-6],[-8,-10],[3,-11],[14,-6],[14,6],[3,11],[-8,10],[-12,6]].map(q=>p(q[0]+Math.sign(q[0])*z,q[1]+Math.sign(q[1])*z));
  if(kipp>.8&&ms>450&&ms<1850){const m=p(15,2);box(m[0]-2.5,m[1],5,Math.max(0,140-m[1]),'#b9bdbc')}
  path(form(1.2));g.fillStyle=pal.shade;g.fill();path(form(0));g.fillStyle='#ffb02e';g.fill();
  g.strokeStyle='#b45f12';
  for(let k=0;k<3;k++){
    const v=((t/2400+k/3)%1)*18-9,b=(v>0?1:1)*Math.sqrt(1-v*v/100);
    const q=p(-9*b,v),z=p(11*b,v*.8);line(q[0],q[1],z[0],z[1],1.7);
  }
  path([p(12,-6),p(15,-6.6),p(15,6.6),p(12,6)]);g.fillStyle='#6b3a10';g.fill();
  disc(GX-12.5,105,3,pal.shade);disc(GX-12.5,105,2,'#c3ccd4');
}
function hammer(ms,frei){ // arbeitet sich in einer Minute nach unten
  brett();
  const f=frei&&!calm&&ms<1300?1-ramp(ms,0,1300):ms/60000,d=18*f,oben=BODEN-22,z=calm?0:Math.floor(ms/80)%2,an=!calm&&ms>1400&&Math.floor(ms/4000)%4!==3;
  const rand=GX-16;
  box(rand-1,oben-1,34,24,pal.shade);
  box(rand,oben,32,4,'#59636e');box(rand,oben+4,32,8,'#a06a3a');box(rand,oben+12,32,10,'#7c4d2a');
  for(let i=0;i<9;i++)box(rand+1+hash(i+3)*28,oben+5+hash(i+33)*15,2.5,1.4,i%2?'#c08a55':'#5f3a1e');
  box(rand+4,oben,24,d,'#241712');
  const y=oben+d+(an?z*.6:0),x=GX-2;
  worker({x,feet:oben+d,dir:1,step:0,reach:0,onGround:true,bob:an?z*.5:0,hands:[[3,-14],[11,-14]]});
  box(x+3,y-14,12,2,INK);box(x+6,y-13,6,8,INK);box(x+6.8,y-12.2,4.4,6.4,YEL);box(x+8.2,y-5,1.7,5,'#d5dde4');
  if(an)for(let i=0;i<5;i++){
    const q=(ms/420+i/5)%1;box(x+9+(i-2)*5*q,oben+d-1-9*q*(1.4-q)-(i%2)*2,1.5,1.5,i%2?'#d8b48a':'#8b949d');
  }
}
function ampel(ms){ // zwei Lampen blinken im Sekundentakt wie ein Doppelpunkt, die letzten fünf Sekunden rot
  brett();
  const an=calm||ms%1000<520,rot=ms>=55000&&!calm,f=rot?'#ff4b3a':'#ffc21f';
  box(GX-2.2,88,4.4,55,pal.shade);box(GX-1.2,89,2.4,53,'#8a95a1');
  [98,125].forEach(y=>{
    box(GX-11,y-11,22,22,pal.shade);box(GX-10,y-10,20,20,'#ffb02e');box(GX-9,y-9,18,18,'#20262e');
    if(an){g.globalAlpha=.3;disc(GX,y,13,f);g.globalAlpha=1}
    disc(GX,y,7.5,an?f:'#4a3a1c');if(an)box(GX-4,y-4.5,3,2.4,'#fff');
    box(GX-10,y-12,20,2.4,INK);
  });
}
function punkte(ms){ // blinkender Doppelpunkt wie bei einer normalen Digitaluhr, in „Minimal plus“ steht er fest
  const v=[94,126].map(y=>[[GX-5,y],[GX+5,y],[GX+5,y+10],[GX-5,y+10]]);
  if(calm||ms%1000<520)bars(v);else{g.fillStyle=pal.ghost;v.forEach(q=>{path(q);g.fill()})}
}
const TEILE={mauer:['Mauer',mauer],mischer:['Betonmischer',mischer],hammer:['Presslufthammer',hammer],ampel:['Ampel',ampel],sanduhr:['Sanduhr',hourglass],punkte:['Punkte',punkte]};
const REIHE=['mauer','mischer','hammer','ampel','sanduhr'];
let mitte=TEILE[E.mitte]?E.mitte:'wechsel';
let wechsel=null; // läuft in den ersten 30 Sekunden jeder Stunde: altes Teil weg, neues Teil her
const mitteUm=T=>mitte==='wechsel'?REIHE[(Math.floor(T/3600000)%5+5)%5]:mitte;
function mitteStellen(T){
  const p=((T%3600000)+3600000)%3600000,n=Math.floor(T/3600000);
  const teil=k=>mitte==='wechsel'?REIHE[((n+k)%5+5)%5]:mitte;
  wechsel=mitte==='wechsel'&&!calm&&p<30000?{p,ms:p%60000,alt:teil(-1),neu:teil(0)}:null;
  return teil(0);
}
function mitteZeichnen(T,teil){
  const ms=((T%60000)+60000)%60000,w=wechsel;
  if(!w||w.p>=26000){TEILE[teil][1](still?teil==='mauer'?59000:30000:ms,true);if(!w)return}
  if(w.p<12000)TEILE[w.alt][1](altZeit(w),true);
}
const altZeit=w=>w.alt==='mauer'?Math.min(w.ms,11700):w.ms; // am Haken kommt kein Stein mehr dazu
function wegtragen(){ // kommt erst nach Solarpanel und Regentonne, das alte Teil zieht davor vorbei
  const w=wechsel;if(!w)return;
  const p=w.p,dx=Math.max(0,p-14800)*.03;
  if(p>=12000&&dx<200+extra)versetzt(dx,AB*ramp(p,12000,14400),()=>TEILE[w.alt][1](altZeit(w),false));
  // Zwei Arbeiter kommen von beiden Seiten und tragen das alte Teil nach rechts weg
  if(p<29900)[-1,1].forEach(d=>{
    const weg=Math.max(0,11800-p)*.04,x=GX+d*(25+weg)+dx,geht=weg>0||dx>0;
    if(x<-extra-20||x>340+extra)return;
    worker({x,feet:224,dir:dx>0?1:-d,step:geht?(Math.floor(p/150)%2?1:-1):0,reach:0,onGround:true,hands:p>14300?(d<0?[[5,-19],[9,-14]]:[[-9,-14],[-5,-19]]):p>11800?[[-5,-26],[5,-26]]:null});
  });
}
const mitteFluessig=T=>{ // hier lohnen sich alle Bilder, sonst reichen zwölf je Sekunde
  if(calm)return false;
  const ms=((T%60000)+60000)%60000;
  return !!wechsel||ms<3000||ms>56800;
};

// ---------- Regentonne: zeigt den Regen von heute ----------
function rohrbogen(){ // kurzer Bogen vom Fallrohr an der Hauswand in die Tonne, läuft hinter den Schildern
  if(!D.regen||!TURM)return;
  const o=orte(),x=o.t;
  const a=o.links?wand()+.2:x-1.6,b=o.links?x+1.6:wand()-.2;
  box(a-.8,182.2,b-a+1.6,4.8,INK);box(x-2.4,182.2,4.8,7,INK);box(a,183,b-a,3.2,ROHR);box(a,185.2,b-a,1,ROHR2);box(x-1.6,184,3.2,4.4,ROHR);box(x-2,186.8,4,1.8,ROHR2);
}
function fass(){
  const r=D.regen;if(!r)return;
  
  const o=orte(),x=o.t,oben=194,t=calm?0:Date.now(),v=r.heute<.1?0:Math.max(.07,Math.min(1,r.stand)),leer=!v,giesst=nass()&&!calm;
  // Runde Tonne: Zeile für Zeile, in der Mitte am breitesten
  const breit=y=>10.2+2.6*(1-Math.pow((y-209)/15,2));
  for(let y=oben;y<224;y+=1.5){const w=breit(y+.75);box(x-w-1.2,y-.2,2*w+2.4,1.9,INK)}
  for(let y=oben;y<223.5;y+=1.5){
    const w=breit(y+.75);box(x-w,y,2*w,1.55,'#9a6536');
    box(x-w,y,w*.3,1.55,'#7d4f29');box(x+w*.62,y,w*.38,1.55,'#7d4f29');box(x-w*.52,y,w*.16,1.55,'#b57b45');
    [-.72,-.36,.36,.72].forEach(k=>box(x+k*w-.3,y,.6,1.55,'#5d3a1e'));
  }
  [197.5,203,214.5,219.5].forEach(y=>{const w=breit(y+1);box(x-w-.4,y,2*w+.8,2,'#5a6672');box(x-w-.4,y,2*w+.8,.7,'#93a2b1')});
  // Rand und Wasserfläche
  box(x-11.6,oben-2.4,23.2,3,INK);box(x-10.8,oben-1.8,21.6,1.9,v>.85?'#4aa8ea':'#33200f');
  // Sichtfenster mit Wasserstand
  const fx=x-3.4,fy=200,fh=19,h=fh*v;
  box(fx-1.1,fy-1.1,9,fh+2.2,INK);box(fx,fy,6.8,fh,'#13263a');
  if(!leer){
    box(fx,fy+fh-h,6.8,h,'#2f8fd8');box(fx,fy+fh-h,6.8,Math.min(h,1.2),'#a9e2ff');
    for(let i=0;i<2;i++){const q=(t/2600+i/2)%1;if(h>4)box(fx+1.6+i*2.6,fy+fh-1.4-q*(h-2.6),1,1,'rgba(200,238,255,.7)')}
  }
  for(let i=1;i<4;i++)box(fx+(i===2?3.6:4.8),fy+fh-i*fh/4,i===2?3.2:2,.7,'rgba(255,255,255,.8)');
  box(fx+.7,fy+1,.9,fh-2,'rgba(255,255,255,.3)');
  if(v>.7){const b=Math.sin(t/800)*.4,e=x+4.5+Math.sin(t/5200)*2.4;box(e-3,oben-4.6+b,6,3,'#ffd21f');box(e+.6,oben-7.6+b,3,3.4,'#ffd21f');box(e+3.4,oben-6.2+b,1.6,1.1,'#ff7a2e');box(e+2.2,oben-6.9+b,.8,.8,INK)}
  if(giesst){ // aus dem Rohr läuft es in die Tonne, ist sie voll, läuft sie über
    box(x-.9,188.4,1.8,oben-189.4,'#7cc8f5');for(let i=0;i<3;i++){const q=(t/260+i/3)%1;box(x-1.3+i*.9,188.4+q*(oben-190.6),.9,2,'#d6f1ff')}
    for(let i=0;i<4;i++){const q=(t/420+i/4)%1;box(x+(i%2?1:-1)*(1+q*5),oben-2-Math.sin(q*Math.PI)*3.4,1,1,'#bfe8ff')}
    if(v>=1)for(let i=0;i<4;i++){const q=(t/900+i/4)%1;box(i%2?x+13.4:x-14.8,oben+q*28,1.4,3,'#7cc8f5')}
  }
}

// ---------- Neue Ideen: Solarpanel, Thermometer, Banner, Feste ----------
// ORT legt fest, wo auf der Plattform was steht. Die Regentonne lehnt immer an der Hauswand.
const wand=()=>TURM?(TURM.eng?TURM.x+7*TURM.w/88:TURM.x+TURM.w-7*TURM.w/88):0;
const polX=()=>turm()?39:8; // der Polier rückt neben die Tonne
function orte(){
  const links=TURM&&!TURM.eng,q=links?null:tonnenPlan(),frei=q?Math.min(q.tage[0].x-15.5,q.tage.length>1?q.tage[0].l-4:999):999,t=links?wand()+16:Math.min(TURM?wand()-15:219,frei); // bei vielen Tonnen rückt die Regentonne zur Seite
  return {t,s:links?(t+90<32?t+66:197):t-46,links};
}
const wert=id=>probe?null:id; // Beispieldaten haben keine Entität
function schildchen(s,x,y,farbe,anker,klein,was){ // kleines Schild, gibt linke und rechte Kante zurück
  const u=Math.min(unit(),1.35*S)*(klein||1),f=7.6*u;g.font='700 '+f+'px '+FONT;
  const b=g.measureText(s).width+6*u,m=ox+x*S,X=anker==='links'?m:anker==='rechts'?m-b:m-b/2,Y=oy+y*S;
  g.fillStyle=INK;g.fillRect(X-u,Y-u,b+2*u,12*u);g.fillStyle=farbe;g.fillRect(X,Y,b,10*u);
  label(s,X+b/2,Y+7.8*u,f,INK,'center',700);ziel(was,X,Y,b,10*u);
  return [(X-u-ox)/S,(X+b+u-ox)/S];
}
const komma=n=>n.toLocaleString(LG,{maximumFractionDigits:1});
const ROHR='#9fb0c0',ROHR2='#6d7d8d';
function fallrohr(){ // läuft an der Hauswand herunter, hinter den Ziffern
  if(!D.regen||!TURM)return;
  const x=TURM.eng?wand()-3.4:wand()+.2,a=TURM.dach+1;
  box(x-.8,a-.8,4.8,190-a,INK);box(x,a,3.2,189-a,ROHR);box(TURM.eng?x:x+2.2,a,1,189-a,ROHR2);
  for(let y=a+9;y<180;y+=22)box(x-1,y,5.2,1.6,ROHR2);
}
// Solarpanel: am Tag die Leistung, abends der Ertrag des Tages. Ohne Leistungssensor die Sonnenstunden
const abends=s=>s.el<=0||s.u>0&&D.sonne.watt<1;
const zeigtErtrag=()=>D.sonne.ertrag!=null&&(D.sonne.watt==null||abends(sun(skyTime())));
const sonnenQuelle=()=>D.sonne.ertrag!=null&&C.solar_yield_entity&&zeigtErtrag()?C.solar_yield_entity:C.solar_entity||C.solar_yield_entity;
function sonnenText(){
  const s=D.sonne;
  return '☀ '+(s.stunden!=null?komma(s.stunden)+' h':zeigtErtrag()?komma(s.ertrag)+' kWh':s.watt>=1000?komma(s.watt/1000)+' kW':Math.round(s.watt)+' W');
}
function werteSchilder(){
  if(D.sonne!=null)zielE(wert(sonnenQuelle()),orte().s-19,192,38,32);
  if(D.regen)zielE(wert(C.rain_entity),orte().t-14,190,28,34);
  const o=orte();let ende=o.links?0:233;
  if(!o.links&&tonnenLinks<ende+3)ende=tonnenLinks-3;
  if(D.regen&&D.regen.heute>=.1){const e=schildchen(komma(D.regen.heute)+' mm',o.links?wand()+5.4:ende,170.5,'#a9e2ff',o.links?'links':'rechts',1,wert(C.rain_entity));ende=e[0]-2}
  if(D.sonne!=null)schildchen(sonnenText(),o.links?D.ampel&&wide()?216:o.s:Math.min(o.s+18,ende),170.5,'#ffe27a',o.links&&!(D.ampel&&wide())?'':'rechts',1,wert(sonnenQuelle()));
}
function solar(T){
  if(D.sonne==null)return;
  const x=orte().s,t=calm?0:Date.now(),s=sun(skyTime()),tag=s.el>0,schnee=D.schnee&&!lapse,sonnig=tag&&/sunny|partly/.test(lage());
  const kraft=D.sonne.watt==null||lapse||mode||probe?null:Math.min(1,Math.max(0,D.sonne.watt/D.sonne.spitze)); // wie viel das Panel gerade liefert
  const scheint=tag&&(kraft==null?sonnig:kraft>.12),hell=!tag?0:kraft==null?sonnig?.8:.3:.15+.85*Math.sqrt(kraft);
  const cy=203,dreh=tag&&!schnee?s.u:0,wi=dreh*.42,co=Math.cos(wi),si=Math.sin(wi),P=(a,b)=>[x+a*co-b*si,cy+a*si+b*co],feld=(a,b,c,d,f)=>{path([P(a,b),P(c,b),P(c,d),P(a,d)]);g.fillStyle=f;g.fill()};
  box(x-1.8,205,3.6,19,INK);box(x-1,205,2,19,'#8a95a1');box(x-7,221.5,14,2.5,INK);box(x-6,222,12,1.4,'#8a95a1');
  feld(-18,-10,18,10,INK);feld(-17,-9,17,9,'#c3ced8');
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)feld(-16+i*8.1,-8+j*8.2,-8.6+i*8.1,-.6+j*8.2,tag?blend([30,62,116],(i+j)%2?[45,108,214]:[58,126,232],hell):'#1a2f5c');
  if(scheint&&!schnee){ // feste Spiegelung, sie wandert nur mit der Drehung des Panels
    const m=-dreh*13;g.save();path([P(-17,-9),P(17,-9),P(17,9),P(-17,9)]);g.clip();
    [[-4,5,.42],[4.5,1.8,.3]].forEach(q=>{const a=m+q[0];path([P(a+3,-9),P(a+3+q[1],-9),P(a-6+q[1],9),P(a-6,9)]);g.fillStyle='rgba(255,255,255,'+q[2]+')';g.fill()});
    g.restore();
  }
  if(schnee){ // jemand fegt das Panel frei, danach schneit es wieder zu
    const p=t%26000,fegt=p<9000&&!calm,frei=fegt?p/9000:Math.max(0,1-(p-12000)/14000),a=fegt?mix(-17,17,frei):-17,d=fegt?3.6:3.6*(1-frei);
    if(fegt){box(x+a,cy-12.5,17-a,4.5,'#f6fbff');for(let i=0;i<5;i++){const q=(t/500+i/5)%1;box(x+a+q*9,cy-12-Math.sin(q*3.1)*5+q*14,1.4,1.4,'#fff')}}
    else if(d>.2)box(x-17,cy-9-d,34,d+1.4,'#f6fbff');
    const k=fegt?Math.sin(t/110)*2:0,wx=x-29,hx=fegt?x+a-1:wx+9;
    worker({x:wx,feet:224,dir:1,step:0,reach:0,onGround:true,hands:fegt?[[2,-14],[8,-17]]:[[-7,-12],[9,-14]]});
    g.strokeStyle='#b98a55';
    if(fegt){line(wx+3,212,hx+k,cy-10,1.4);box(hx+k-1,cy-14,3.4,5,'#d9a441')}
    else{line(wx+9,224,wx+9,199,1.4);box(wx+6.5,219,5,5,'#d9a441')}
  }
}
function thermometer(){ // hängt am Kranmast, kleine Schilder zeigen Höchst- und Tiefstwert 
  if(!D.temp||C.temperature_minmax===false)return;
  const w={grad:D.temp.jetzt},m=[D.temp.min,D.temp.max];
  const x=craneX()+.2,hoch=isTall(),oben=hoch?4:82,h=hoch?48:84,rechts=hoch,platz=hoch||extra+craneX()>=26;
  const lo=Math.min(-15,m[0]-3),hi=Math.max(40,m[1]+3),Y=v=>oben+h*(hi-v)/(hi-lo),c=w.grad<=0?'#59b8ff':w.grad<25?'#ff5a4a':'#ff3a2a';
  box(x-4.4,oben-4,8.8,h+14,INK);box(x-3.4,oben-3,6.8,h+12,'#f4f1e6');
  box(x-1.5,oben-1.4,3,h+3,'#c9d2da');box(x-1,Y(w.grad),2,oben+h+3-Y(w.grad),c);disc(x,oben+h+4.6,3,c);
  for(let v=Math.ceil(lo/10)*10;v<=hi;v+=10)box(x+1.8,Y(v)-.3,1.6,.7,v?'#5d6874':INK);
  zielE(wert(C.temperature_entity),x-5,oben-4,10,h+15);
  const u=Math.min(unit(),1.35*S)/S;let a=Y(m[1]),b=Y(m[0]);const d=12.6*u-(b-a);if(d>0){a-=d/2;b+=d/2}
  const unten=schmal()&&D.tafeln.length+(D.warnung?1:0)>2;let ende=x+4; // Handy hochkant mit zwei Reihen Schildern: Werte unter die Ziffern
  [[m[1],a,'#ff8a7a','▲'],[m[0],b,'#8fd0ff','▼']].forEach(z=>{
    const y=Y(z[0]);box(x-4.4,y-.6,8.8,1.2,z[2]);
    if(unten){ende=schildchen(z[3]+Math.round(ausC(z[0]))+'°',ende+2.5,170.5,z[2],'links',1,wert(C.temperature_entity))[1];return}
    if(platz)schildchen(z[3]+Math.round(ausC(z[0]))+'°',rechts?x+6.4:x-6.4,z[1]-5*u,z[2],rechts?'links':'rechts',rechts?1:.88,wert(C.temperature_entity));
  });
}
// Banner: zieht der Doppeldecker hinter sich her
function bannerText(T){
  const b=E.banner,s=(b.text||'').trim();
  if(!b.datum)return s;
  const z=b.datum.split('-').map(Number),n=Math.round((new Date(z[0],z[1]-1,z[2])-tag0(new Date(T)))/86400000);
  return !s||isNaN(n)||n<0?'':n===0?TX.heute+': '+s+'!':n===1?TX.morgen+': '+s:TX.noch(n,s);
}
// ---------- Feste im Jahr: Kürbisse, Ostereier, Maibaum ----------
function ostern(j){ // Ostersonntag nach Gauß/Butcher
  const a=j%19,b=Math.floor(j/100),c=j%100,d=b>>2,e=b%4,f=(b+8)/25|0,k=(b-f+1)/3|0,h=(19*a+b-d-k+15)%30,i=c>>2,l=(32+2*e+2*i-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;
  return new Date(j,(n/31|0)-1,n%31+1);
}
function fest(T){
  if(aus('feste')&&Date.now()>=festBis)return '';
  const d=tag0(festtag(T)),m=d.getMonth(),t=d.getDate(),o=Math.round((d-ostern(d.getFullYear()))/86400000);
  return m===9&&t>=24?'kuerbis':m===4?'mai':o>=-7&&o<=1?'ostern':'';
}
function kuerbis(x,b,i){
  const y=224-b*.78,f=calm?.7:.65+.35*Math.sin(Date.now()/130+i*2)*Math.sin(Date.now()/310+i);
  for(const r of [1,0])for(let k=0;k<5;k++){const w=b*[.55,.8,.9,.8,.55][k];disc(x+(k-2)*b*.21,y,w*.78+r,r?INK:k%2?'#ff8a1f':'#f27512')}
  box(x-1.2,y-b*.86-2.5,2.6,4,'#4f7a32');
  g.globalAlpha=.25*f;disc(x,y,b*1.5,'#ffb52e');g.globalAlpha=1;
  const c=f>.6?'#ffe27a':'#ffc23f',z=b/9;
  path([[x-5*z,y-1*z],[x-1.4*z,y-1*z],[x-3.2*z,y-4.4*z]]);g.fillStyle=c;g.fill();path([[x+5*z,y-1*z],[x+1.4*z,y-1*z],[x+3.2*z,y-4.4*z]]);g.fill();
  path([[x-5.4*z,y+1.2*z],[x-3*z,y+2.4*z],[x-1.6*z,y+1.4*z],[x,y+2.6*z],[x+1.6*z,y+1.4*z],[x+3*z,y+2.4*z],[x+5.4*z,y+1.2*z],[x+3*z,y+4.8*z],[x-3*z,y+4.8*z]]);g.fill();
}
function ei(x,y,w,a,b){
  for(const r of [1,0])for(let k=-7;k<6;k++){const q=k<0?k/7.2:k/6,v=w*Math.sqrt(Math.max(0,1-q*q));box(x-v-r,y+k*w/5-r*.6,2*v+2*r,w/5+.2+1.2*r,r?INK:(k+8)%5<2?b:a)}
}
const HASE=['..ww..ww..','..wp..pw..','..wp..pw..','..wp..pw..','..wwwwww..','.wwwwwwww.','.wkwwwwkw.','.wwwppwww.','..wwwwww..','.wwwwwwww.','wwwbbbbwww','wwwbbbbwww','.wwbbbbww.','.www..www.'];
function festSchmuck(T){
  const f=fest(T),x=turm()?16:0;
  if(f==='kuerbis')[[108,8,0],[126,10.5,1],[143,7,2]].forEach(k=>kuerbis(x+k[0],k[1],k[2]));
  if(f==='ostern'){
    const h=calm?0:Date.now()%3600;
    sprite(HASE,x+101,224-14*1.7-(h<420?Math.sin(h/420*Math.PI)*4:0),1.7,false,{w:'#f3ece0',p:'#ff9fb8',k:INK,b:'#ffffff'});
    [[125,'#ff5a7a','#ffd23f'],[134,'#4fb4ff','#ffffff'],[143,'#7ed957','#ff8ae0'],[152,'#ffb52e','#7a5cff']].forEach((k,i)=>ei(x+k[0],219.6,4+i%2*.5,k[1],k[2]));
    for(let i=0;i<20;i++)box(x+120+i*1.9,224-2.6-hash(i)*2.4,1,5,i%2?'#4fae4a':'#3a8f3f');
  }
  if(f==='mai'){ // Maibaum auf dem Kranausleger
    const X=baumX(),y=craneY()-6,t=calm?0:Date.now(),h=isTall()?34:40;
    box(X-1.8,y-h,3.6,h,INK);for(let i=0;i<h/3;i++)box(X-1,y-h+i*3,2,3,i%2?'#3a8fe0':'#ffffff');
    [0,1,2].forEach(i=>box(X-4.5+i*1.6,y-h-3-i*2.6,9-i*3.2,3,'#3f9a45'));
    const k=y-h+9;['#ff5a4a','#ffd23f','#59c8ff','#ff8af0'].forEach((c,i)=>{const s=(i-1.5)*5.4;g.strokeStyle=c;g.lineWidth=1.3*S;g.beginPath();g.moveTo(ox+(X+s)*S,oy+k*S);g.quadraticCurveTo(ox+(X+s*1.2+Math.sin(t/600+i)*2)*S,oy+(k+7)*S,ox+(X+s*1.3+Math.sin(t/600+i+1)*3.4)*S,oy+(k+15)*S);g.stroke()});
    for(let i=0;i<11;i++)box(X-10+i*1.9,k-1.6+Math.sin(i/10*Math.PI)*1.8,2,3,i%3===1?'#ff6f91':i%2?'#3f9a45':'#5dbb55');
  }
}
// ---------- Leuchtschild am Hochhaus: Inhalt frei wählbar ----------
function schildQuelle(){ // was sich beim Antippen des Leuchtschilds öffnet
  const art=C.sign_content||'weather';if(probe||art==='text'&&C.sign_text)return null;
  return art==='entity'&&D.schild?C.sign_entity:art==='countdown'&&E.banner.text&&E.banner.datum?null:C.weather_entity;
}
function schildText(){ // [groß, klein, Farbe] oder leer
  const farbe=C.sign_color||'#ffd23f',mit=(a,b)=>[(C.sign_icon?C.sign_icon+' ':'')+a,C.sign_name||b,farbe],art=C.sign_content||'weather';
  if(art==='none')return null;
  if(art==='text'&&C.sign_text)return mit(C.sign_text,'');
  if(art==='entity'&&D.schild)return mit(D.schild[0],D.schild[1]);
  if(art==='countdown'){
    const z=E.banner.datum?E.banner.datum.split('-').map(Number):null,n=z?Math.round((new Date(z[0],z[1]-1,z[2])-tag0(new Date()))/86400000):-1;
    if(E.banner.text&&n>=0)return n<2?mit(n?TX.morgen:TX.heute,E.banner.text):mit(TX.nochKurz(n)[0],TX.nochKurz(n)[1]+E.banner.text);
  }
  return D.wetter?mit(D.wetter.temp||D.wetter.name,D.wetter.temp?D.wetter.name:''):null;
}

function feier(T){ // um 17:01, 17:11 und 17:21 Uhr oder über den Knopf
  const p=active('feierabend');if(p>=0)return p;
  if(calm||lapse||aus('feierabend'))return -1;
  const d=new Date(T),q=d.getSeconds()*1000+d.getMilliseconds()-14000;
  return d.getHours()===17&&[1,11,21].indexOf(d.getMinutes())>=0&&q>=0&&q<30000?q:-1;
}
function stechuhr(T){
  const p=feier(T);if(p<0)return;
  const X=250,an=[0,1,2,3,4].map(i=>6500+i*2600),stempelt=an.some(a=>p>a+350&&p<a+900),d=new Date(T);
  g.globalAlpha=Math.min(1,p/500,(30000-p)/800);
  box(X-1.5,210,4,14,INK);box(X-.7,210,2.4,14,'#8a95a1');
  box(X-9,184,19,27,INK);box(X-8,185,17,25,'#3f6b54');box(X-8,185,17,1.4,'#6c9c82');
  disc(X+.5,193,6.4,INK);disc(X+.5,193,5.6,'#f7f3e8');
  g.strokeStyle=INK;[[d.getHours()/12+d.getMinutes()/720,3],[d.getMinutes()/60,4.6]].forEach(z=>line(X+.5,193,X+.5+Math.sin(z[0]*6.2832)*z[1],193-Math.cos(z[0]*6.2832)*z[1],1));
  box(X-6,202,9,2.4,INK);box(X+5,202,2.6,2.6,stempelt?'#5dff8a':'#ff5a4a');
  const u=Math.min(unit(),1.3*S),f=8*u;g.font='700 '+f+'px '+FONT;
  const s=TX.feierabend,b=g.measureText(s).width+8*u,mx=ox+X*S,Y=oy+181*S-12*u;
  g.fillStyle=INK;g.fillRect(mx-b/2-u,Y-u,b+2*u,13*u);g.fillStyle='#ffd23f';g.fillRect(mx-b/2,Y,b,11*u);label(s,mx,Y+8.4*u,f,INK,'center',700);
  g.globalAlpha=1;
  an.forEach((a,i)=>{
    const vor=Math.max(0,a-p)*.036,weg=Math.max(0,p-a-1250)*.042,x=X-17-vor+weg;
    if(x<-extra-20||x>340+extra)return;
    const steht=!vor&&!weg,geht=!steht,karte=steht&&p>a+150;
    worker({x,feet:224,dir:1,step:geht?(Math.floor((p+i*70)/140)%2?1:-1):0,reach:0,onGround:true,look:CREW[i],
      hands:karte?[[-7,-12],[11,-21+(stempelt?1.5:0)]]:weg>14&&weg<70?[[-7,-12],[9,Math.floor(p/200)%2?-27:-23]]:null});
    if(karte)box(x+10,224-24+(stempelt?1.5:0),4,3,'#fff');
    if(vor>0||weg>0){box(x-12,212,5,5,'#5b6a78');box(x-11,211,3,1,'#8fa1b1')} // Brotdose
  });
}

// ---------- Weihnachten: Baum auf dem Kranausleger, Adventskerzen, Adventskalender im Hochhaus ----------
// Der Baum steht vom 1. Advent bis zum 6. Januar. Er lässt sich in den Einstellungen abschalten.
const advent1=j=>new Date(j,11,24-new Date(j,11,24).getDay()-21);
let festTest=0,festBis=0; // Vorführung eines Festes
const festtag=T=>new Date(Date.now()<festBis?festTest:T);
const kerzenAn=d=>{const a=advent1(d.getFullYear());return d.getMonth()<10||d<a||d.getMonth()===11&&d.getDate()>26?0:Math.min(4,1+Math.floor((tag0(d)-a+7200000)/604800000))};
const BAUMAUF=16500,BAUMAB=15000;
function baumLage(T){ // da: steht er? auf/ab: Millisekunden seit Beginn von Aufbau oder Abbau
  const d=festtag(T),a=advent1(d.getFullYear()),ende=new Date(d.getFullYear(),0,6),heute=+tag0(d);
  const seit=h=>d-new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,5,15);
  let auf=active('baumauf'),ab=active('baumab'),da=d>=a||tag0(d)<=ende;
  if(!E.baum&&Date.now()>=festBis&&auf<0&&ab<0)return {da:false,auf,ab};
  if(auf<0&&ab<0&&!calm&&!aus('baumauf')){
    if(heute===+a){const s=seit(10);if(s<0)da=false;else if(s<BAUMAUF)auf=s}
    if(heute===+ende){const s=seit(18);if(s>=BAUMAB)da=false;else if(s>=0)ab=s}
  }
  return {da,auf,ab};
}
const baumX=()=>turm()?128:schmal()?112:285;
const seilHoehe=(p,rest)=>p<3200?mix(rest,DEEP,ramp(p,1400,3100)):mix(DEEP,rest,ramp(p,3200,7600));
const LICHTER=[[-2,-21],[2.5,-18.5],[-3.5,-15.5],[.5,-14],[4.5,-11.5],[-1.5,-10.5],[-6,-7.5],[2,-7.5],[6.5,-5],[-3.5,-4.8]];
function tannenbaum(x,feet,an){
  const reihen=[1,2,3,4,5,3,4.5,6,7,5,6.5,8,9];
  box(x-2,feet-4,4,4,'#5d3d20');
  for(const rand of [1,0])reihen.forEach((w,i)=>box(x-w-rand,feet-23+i*1.5-rand,2*(w+rand),1.55+2*rand,rand?INK:i===4||i===8||i===12?'#1c6b3a':'#2c9150'));
  const t=calm?0:Math.floor(Date.now()/650);
  LICHTER.forEach((l,i)=>{
    const hell=an&&(t+i)%3!==0,c=['#ff5a4a','#ffd23f','#59c8ff','#ff8af0'][i%4];
    if(hell){g.globalAlpha=.28;box(x+l[0]-1.9,feet+l[1]-1.4,3.8,3.8,c);g.globalAlpha=1}
    box(x+l[0]-.9,feet+l[1]-.4,1.8,1.8,hell?c:an?'#8a7a4a':'#4b5a50');
  });
  if(an){g.globalAlpha=.22;disc(x,feet-25,6,'#ffe27a');g.globalAlpha=1}
  box(x-.8,feet-28,1.6,6,'#ffd23f');box(x-3,feet-26,6,1.8,'#ffd23f');
}
function baum(T){
  const b=baumLage(T);if(!b.da&&b.auf<0&&b.ab<0)return;
  const x=baumX(),oben=craneY()-6,start=craneX()+8;
  const kerl=(px,geht,dir,p,hoch)=>worker({x:px,feet:oben,dir,step:geht?(Math.floor(p/150)%2?1:-1):0,reach:0,onGround:true,hands:hoch});
  if(b.auf>=0){
    const p=b.auf,rest=craneY()+11,y=seilHoehe(p,rest);
    const feet=p<7600?y+31:mix(rest+31,oben,ramp(p,7800,9200));
    if(p>3100){g.save();g.beginPath();g.rect(0,0,W,Math.round(oy+225*S));g.clip();tannenbaum(x,feet,p>10400&&(p>11200||Math.floor(p/130)%2===0));g.restore()}
    g.globalAlpha=ramp(p,1200,1600)-ramp(p,16000,16500);
    [-1,1].forEach(s=>{ // zwei Leute kommen über den Ausleger, stellen ihn auf und gehen zurück
      const ziel=x+s*16,hin=Math.min(1,Math.max(0,(p-1600)/5400)),weg=Math.max(0,p-12900)/3600,px=mix(mix(start+(s>0?16:0),ziel,hin),start+(s>0?16:0),weg);
      const jubel=p>10400&&p<12900,z=Math.floor(p/200)%2*2;
      kerl(px,hin<1||weg>0,weg>0?-1:hin<1?1:-s,p,p>7600&&p<9400?[[-s>0?7:-9,-9],[-s>0?9:-7,-9]]:jubel?[[-8,-25-z],[8,-27+z]]:null);
    });
    g.globalAlpha=1;
  }else if(b.ab>=0){
    const p=b.ab,hin=Math.min(1,p/4600),weg=Math.max(0,Math.min(1,(p-6600)/6400)),bx=mix(x,start+16,weg),blass=1-ramp(p,13400,14600);
    g.globalAlpha=blass;tannenbaum(bx,oben-(weg>0?3:0),p<5200);
    g.globalAlpha=Math.min(ramp(p,0,400),blass);
    [-1,1].forEach(s=>kerl(mix(start+16+s*13,x+s*13,hin)+bx-x,hin<1||weg>0&&weg<1,weg>0?-1:hin<1?1:-s,p,p>5400?(s<0?[[-3,-13],[9,-13]]:[[-9,-13],[3,-13]]):null));
    g.globalAlpha=1;
  }else tannenbaum(x,oben,true);
}
function kerzen(T){ // jeden Adventssonntag brennt eine mehr, bis zum zweiten Feiertag
  const n=E.deko||Date.now()<festBis?kerzenAn(festtag(T)):0;if(!n)return;
  for(let i=0;i<4;i++){
    const x=turm()?144+i*9.6:115+i*10,h=i<n?21-(n-i)*2:21,y=224-h,f=calm?0:Math.sin(Date.now()/170+i*2.3)*.5+Math.sin(Date.now()/67+i)*.3;
    box(x-4.6,y-1,9.2,h+1,INK);box(x-3.6,y,7.2,h,'#d8342c');box(x-3.6,y,2,h,'#f0594c');box(x-3.6,y,7.2,1.6,'#ff8d7d');box(x+1.4,y+1.6,1.4,3.4,'#ff8d7d');
    box(x-.5,y-3,1,3,INK);box(x-6,222,12,2,'#c9a23c');
    if(i<n){
      disc(x,y-6,10,'rgba(255,200,90,.13)');disc(x,y-6,6,'rgba(255,210,110,.2)');
      box(x-1.8+f*.4,y-6.5,3.6,4,'#ff9a2e');box(x-1.2+f*.7,y-8.6,2.4,3,'#ffc23f');box(x-.5+f,y-10-Math.abs(f),1.1,2,'#ffe9a0');box(x-.8,y-5.4,1.6,2.4,'#fff3c4');
    }
  }
}
// ---------- Bilder und Laufschrift aus den Fenstern des Hochhauses ----------
// Jeder Buchstabe besteht aus Spalten, das niedrigste Bit ist die oberste Zeile. Sieben Zeilen hoch.
const SCHRIFT={A:'7e11117e',B:'7f494936',C:'3e414122',D:'7f41413e',E:'7f494941',F:'7f090901',G:'3e415172',H:'7f08087f',I:'7f',J:'2040403f',K:'7f081463',L:'7f404040',M:'7f020c027f',N:'7f06187f',O:'3e41413e',P:'7f090906',Q:'3e41617e',R:'7f091966',S:'26494932',T:'01017f0101',U:'3f40403f',V:'1f60601f',W:'3f4038403f',X:'631c1c63',Y:'0304780403',Z:'71494543','Ä':'7d12127d','Ö':'3d42423d','Ü':'3d40403d',
 0:'3e41413e',1:'427f40',2:'62514946',3:'22494936',4:'1c127f10',5:'27454539',6:'3e494932',7:'01710d03',8:'36494936',9:'2649493e','.':'40',':':'24','!':'5f','-':'080808','+':'081c08',' ':'0000'};
const GLAS={r:'#ff4b3a',y:'#ffd84a',g:'#3ddc6b',b:'#4fb4ff',w:'#ffffff',p:'#ff8ab0',o:'#ff9a3c',n:'#b0703a'};
const BILDER={
  herz:['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....'],
  stern:['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','.yyy.yyy.','.y.....y.'],
  smiley:['..yyyyy..','.yyyyyyy.','yy.yyy.yy','yy.yyy.yy','yyyyyyyyy','yy.yyy.yy','yyy...yyy','.yyyyyyy.','..yyyyy..'],
  baum:['....y....','...ggg...','..ggrgg..','...ggg...','..gbggg..','.gggggyg.','..ggggg..','.grggggg.','ggggbgggg','....n....','....n....'],
  flocke:['....w....','.w..b..w.','..w.w.w..','...bwb...','wbwwwwwbw','...bwb...','..w.w.w..','.w..b..w.','....w....'],
  katze:['o.......o','oo.....oo','ooooooooo','oogoooogo','ooooooooo','oooopoooo','oo.o.o.oo','.oo.o.oo.','..ooooo..'],
  torte:['..y.y.y..','..w.w.w..','..w.w.w..','.ppppppp.','.pwpwpwp.','.nnnnnnn.','ppppppppp','pwpwpwpwp','nnnnnnnnn'],
  tonne:['...ddd...','ddddddddd','.........','.ttttttt.','.t.t.t.t.','.t.t.t.t.','.t.t.t.t.','.t.t.t.t.','.ttttttt.','..w...w..']};
BILDER.katze[3]='oogooogoo';
const FENSTERZEIT=22000;
let fensterTest=-1;
function fensterListe(T){ // [besondere Anlässe, sonst]
  const d=festtag(T),h=d.getHours()+d.getMinutes()/60,m=d.getMonth(),t=d.getDate(),fest=[],normal=[],heute=tag0(new Date()),morgen=plus(heute,1);
  termine.forEach(e=>{
    if(!(e.von<morgen&&e.bis>heute)||e.icon!=='🎂')return;
    const n=e.name.replace(/\(.*?\)/g,'').trim();fest.push({b:['torte','herz']},{t:TX.geburtstag(n),c:'p'});
  });
  const deko=E.deko||Date.now()<festBis;
  if(deko&&m===11&&t===6)fest.push({t:TX.nikolaus,c:'r'});
  if(deko&&m===11&&t>=24&&t<=26)fest.push({t:TX.weihnachten,c:'g'});
  else if(deko&&d.getDay()===0&&kerzenAn(d))fest.push({t:TX.advent(kerzenAn(d)),c:'r'});
  if(m===11&&t>=28&&(t<31||h<18))fest.push({t:TX.rutsch,c:'b'});
  if(m===11&&t===31&&h>=18||m===0&&t===1)fest.push({t:TX.prost(d.getFullYear()+(m===11?1:0)),c:'y'});
  if(D.tonnenTage===1&&h>=16)fest.push({b:['tonne','tonne']});
  normal.push({b:['herz','smiley']},{t:TX.gruss(h),c:'y'},{b:['katze','stern']});
  if(m===11||m<2)normal.push({b:[baumLage(T).da?'baum':'smiley','flocke']});
  return [fest,normal];
}
function fensterWahl(T){
  const l=fensterListe(T),alle=l[0].concat(l[1]);
  if(fensterTest>=0&&force&&force.kind==='fenster')return alle[fensterTest%alle.length];
  const k=Math.floor((force&&force.kind==='fenster'?force.at/1000:zyklus('fenster')));
  return l[0].length&&k%2===0?l[0][(k>>1)%l[0].length]:l[1][(l[0].length?k>>1:k)%l[1].length];
}
let textSpalten={};
function spaltenVon(s){
  if(!textSpalten[s]){
    const a=[];s.toUpperCase().replace(/ß/g,'SS').split('').forEach(z=>{const q=SCHRIFT[z];if(!q)return;for(let i=0;i<q.length;i+=2)a.push(parseInt(q.substr(i,2),16));a.push(0)});
    textSpalten={};textSpalten[s]=a;
  }
  return textSpalten[s];
}
let schau=null; // Auswahl bleibt für die Dauer einer Vorführung gleich
function fenster(T){
  if(!TURM||TURM.sp.length<9)return;
  const {sp,ze,dunkel,eng}=TURM,d=festtag(T),links=(sp.length-9)>>1,p=active('fenster');
  // Adventskalender: 24 Fenster, jeden Tag leuchtet eins mehr, das von heute blinkt
  if((E.deko||Date.now()<festBis)&&d.getMonth()===11&&d.getDate()<=24&&!eng&&ze.length>=11){
    const n=d.getDate();
    for(let i=0;i<24;i++){
      const o=i*7%24,x=sp[links+1+o%4*2],y=ze[Math.floor(o/4)*2],auf=i<n,blink=i===n-1&&!calm&&Math.floor(Date.now()/600)%2;
      box(x-1,y-1,5.5,6,auf?INK:'#6b5630');box(x,y,3.5,4,!auf?dunkel:blink?'#ffffff':['#ff5a4a','#3ddc6b','#ffd23f','#59c8ff','#ff8af0'][i%5]);
    }
  }
  if(p<0){schau=null;return}
  if(!schau)schau=fensterWahl(T);
  const s=schau,oben=eng?Math.max(0,ze.length-9):0,hoehe=Math.min(ze.length,eng?9:12) /* hochkant nur der freie Teil unter den Tafeln */,an=(c,r)=>{ // Farbe eines Fensters oder leer
    if(s.t){
      const a=spaltenVon(s.t),lang=a.length+9,n=Math.max(1,Math.floor(20*5.5/lang)),i=Math.floor(Math.max(0,p-1100)*n*lang/20300)%lang-8+c,z=r-(hoehe>9?2:1);
      return i>=0&&i<a.length&&z>=0&&z<7&&a[i]>>z&1?GLAS[s.c]:'';
    }
    const zwei=(p-FENSTERZEIT/2)/900>hash(c*31+r*7+3)?1:0,name=s.b[zwei],bild=BILDER[name],z=bild[r-((hoehe-bild.length)>>1)],f=z&&z[c];
    if(!f||f==='.')return name==='smiley'&&f==='.'&&!calm&&p%3000<180&&(r-((hoehe-9)>>1))===2&&c>1&&c<7?GLAS.y:'';
    if(name==='tonne'){const l=D.tonnen.filter(t=>t.tage===D.tonnenTage),t=l[zwei%Math.max(1,l.length)]||{farbe:'#7a5230',deckel:'#ffd21f'};return f==='w'?'#c3d0da':blend2(f==='d'?t.deckel:t.farbe)}
    if(f==='y'&&(name==='torte')&&!calm&&Math.floor(p/220+c)%3===0)return GLAS.o;
    return GLAS[f];
  };
  for(let r=0;r<hoehe;r++)for(let c=0;c<sp.length;c++){
    const h=hash(c*17+r*53+9);if(p<h*1000||p>FENSTERZEIT-1000+h*900)continue; // Fenster für Fenster umschalten
    const f=c>=links&&c<links+9||s.t?an(c-links,r):'',x=sp[c],y=ze[r+oben];
    box(x-1,y-1,5.5,6,TURM.wand);
    if(f){g.globalAlpha=.3;box(x-1,y-1,5.5,6,f);g.globalAlpha=1}
    box(x-.4,y-.4,4.3,4.8,f||dunkel);
  }
}
const blend2=c=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.substr(i,2),16)*1.35+45)).toString(16).padStart(2,'0')).join(''); // dunkle Tonnen aufhellen

// ---------- Vögel: Spatzen auf der Plattform, Tauben auf dem Kranausleger ----------
// Die Spatzen fliegen auf, sobald ein Arbeiter oder die Katze kommt, die Tauben, sobald der Kran arbeitet.
const SPATZ=[['...bb.','...bko','bbbbb.','.bwww.','..o.o.'],['......','b.....','bbbb..','.bwbb.','..o.bk']];
const FLUG=[['b...b','.bbb.','..b..'],['.....','bbbbb','.b.b.']];
const schar={spatzen:null,tauben:null};
const vogelZeit=(T,n,anteil)=>hash(Math.floor(T/60000)+n)<anteil/TAKT[E.takt]&&pal.el>-3&&!nass();
function landen(art,T,plan){ // Orte für einen neuen Schwarm oder leer
  const s=((T%60000)+60000)%60000,p=active(art),n=Math.floor(Date.now()/1000);
  if(p>=0?force.fertig:calm||aus(art)||force&&force.kind!=='katze')return null;
  if(art==='spatzen'){
    const k=katze(),mitKatze=k&&k.p<1500&&!plan&&s<36000&&pal.el>-3&&!nass();
    if(p<0&&!mitKatze&&(k||wechsel||s<24000||s>27000||!vogelZeit(T,77,.45)))return null;
    return [0,1,2,3,4,5,6].map(i=>100+i*24+hash(i+n)*12);
  }
  if(!turm()&&!schmal())return null; // dort hängt das Wetter am Ausleger
  const letzte=new Date(T).getMinutes()===58; // vor der vollen Stunde, damit der Kran sie aufscheucht
  if(p<0&&(wechsel||s<16000||s>19000||!(letzte?pal.el>-3&&!nass():vogelZeit(T,555,.25))))return null;
  const b=baumLage(T),von=craneX()+40,bis=craneX()+craneLen()-8,a=mix(von,bis-90,hash(n));
  return [0,1,2,3,4,5,6].map(i=>a+i*13+hash(i+n)*5).filter(x=>x<bis&&!((b.da||fest(T)==='mai')&&abs(x-baumX())<16));
}
function stoerer(art,T,plan,t,da){ // wo kommt jemand zu nah?
  const v=schar[art].v;
  if(art==='spatzen'){
    const l=plan?plan.jobs.filter(j=>t>j.delay).map(j=>pose(plan,j,t).x):[],k=katze();if(k)l.push(k.x+8);if(active('fuchs')>=0)l.push(fuchsX(active('fuchs'))[0]+10);
    return l.filter(x=>v.some(o=>abs(o.x-x)<30));
  }
  const b=baumLage(T),l=plan&&plan.lift&&t>-3000&&t<19000||wechsel&&wechsel.p>17000||b.auf>=0||b.ab>=0||force&&force.kind===art&&da>9000;
  return l?[craneX()]:[];
}
function voegelSitzen(art,T,plan,t){
  const now=Date.now(),oben=art==='tauben',L=-extra-20,R=340+extra;
  if(!schar[art]){
    const o=landen(art,T,plan);if(!o)return;
    schar[art]={start:now,links:Math.floor(now/1000)%2,weg:0,v:o.map((x,i)=>({x,an:i*260+hash(i+3)*300}))};
  }
  const q0=schar[art],z=oben?1.8:2.1,da=now-q0.start,boden=oben?craneY()-6:224;
  if(!q0.weg){
    const nah=stoerer(art,T,plan,t,da);
    if(nah.length||da>(oben?130000:40000)){q0.weg=now;q0.vor=nah.length?nah[0]:160;if(force&&force.kind===art)force.fertig=true}
  }
  q0.fliegt=!!q0.weg||da<4600;
  let sichtbar=0;
  q0.v.forEach((v,i)=>{
    const f=(da-v.an)/2200,q=q0.weg?(now-q0.weg-abs(v.x-q0.vor)*5)/2600:0,seite=v.x<q0.vor?-1:1;
    if(q>=1||f<=0){if(f<=0&&!q0.weg)sichtbar++;return}
    sichtbar++;
    const flug=FLUG[Math.floor(now/90+i)%2],col=oben?{b:i%3?'#7f8ca0':'#a4afbf',w:'#c9d2de',k:INK,o:'#e07a6a'}:{b:i%3?'#7a5233':'#5f4a3a',w:'#e8d5b5',k:INK,o:'#e08a2e'},fz=oben?2:2.3;
    if(q>0)return sprite(flug,v.x+seite*q*(110+i*9),boden-9-Math.pow(q,.8)*((oben?70:190)+i*8)+Math.sin(now/120+i)*2,fz,false,col);
    if(f<1){const a=q0.links?L:R,r=1-Math.pow(1-f,1.7);return sprite(flug,mix(a,v.x,r),mix(oben?boden-60+i*4:60+i*9,boden-7,r*r),fz,false,col)}
    const k=Math.floor(now/700+i*1.7),pickt=hash(k+i*31)<(oben?.15:.45),hopp=!oben&&hash(k+i*57)>.8?Math.sin((now/700+i*1.7)%1*Math.PI)*4:0;
    sprite(SPATZ[pickt&&!hopp?1:0],v.x-4,boden-5*z-hopp,z,hash(Math.floor(k/(oben?9:4))+i)<.5,col);
  });
  if(!sichtbar)schar[art]=null;
}

function draw(T,digits,plan,t){
  scenery();
  T0=T;ziele=[];
  const teil=mitteStellen(T),ms=((T%60000)+60000)%60000;
  seil=birne(T,teil);
  g.drawImage(back2,0,0);
  const stoss=seil>.5&&ms<800&&(wechsel?wechsel.alt:teil)==='mauer';
  g.save();
  if(stoss){ // Einschlag der Abrissbirne: Die Baustelle wackelt kurz, Himmel und Kalender bleiben ruhig
    const f=1-ms/800,k=f*f*2.4*S,m=Math.ceil(2.5*S);
    [[0,0,m,HP],[W-m,0,m,HP],[0,HP-m,W,m]].forEach(r=>g.drawImage(vorn,...r,...r)); // Ränder füllen
    g.translate(Math.round(k*Math.cos(ms*.05)),Math.round(k*.6*Math.sin(ms*.07)));
  }
  schnuppen();flugzeug();skyLife(T); // weit weg, deshalb hinter Kran und Hochhaus
  g.drawImage(vorn,0,0);
  fenster(T);
  thermometer();if(!schmal())fallrohr();
  const lit=[];
  digits.forEach((m,d)=>BARS.forEach((v,i)=>{if(m>>i&1)lit.push(v.map(p=>[ORIGIN[d]+p[0],65+p[1]]))}));
  bars(lit);
  hoist(plan&&plan.lift,t,T,teil);
  voegelSitzen('tauben',T,plan,t);
  baum(T);
  mitteZeichnen(T,teil);
  fledermaus(T,digits);eule(T,digits);eichhorn(T,digits);
  erweiterungen();
  rohrbogen();boards(T);
  solar(T);fass();sensorAmpel();
  schneemann();
  kerzen(T);festSchmuck(T);
  voegelSitzen('spatzen',T,plan,t);
  werteSchilder();
  wegtragen();
  cat();fuchs();waschbaer();
  ufo();
  versetzt(polX(),0,()=>polier(T,!!plan));if(schirm){schirm.l+=polX();schirm.r+=polX()}
  if(plan)trupp(plan,t);
  stechuhr(T);
  hubschrauber();
  weather();
  lunch(T);
  g.restore();
}
function trupp(plan,t){
  const ps=plan.jobs.map(j=>pose(plan,j,t));
  ps.forEach(ladder);
  for(let lane=2;lane>=0;lane--)ps.forEach((p,i)=>{
    if(plan.jobs[i].lane!==lane)return;
    if(p.carrying)beam(p.lx,p.ly,p.angle,plan.jobs[i].i,p.lock);
    worker(p);
  });
}

// ---------- Uhr ----------
let offset=0,back=0,cache={},last=0,lastSec=-1;
function planFor(min){
  const stunde=new Date(min).getMinutes()===0,birne=stunde&&!calm&&mitteUm(min-1)==='mauer',key=min+'/'+extra+'/'+birne;
  if(!cache[key]){
    if(Object.keys(cache).length>12)cache={};
    cache[key]=makePlan(face(min-60000),face(min),(min/60000*2654435761)>>>0,extra,stunde&&!birne);
  }
  return cache[key];
}
function render(T){
  const min=Math.floor(T/60000)*60000,ph=T-min,next=planFor(min+60000),cur=planFor(min);
  let plan=null,t=0;
  if(ph-50000>=next.first){plan=next;t=ph-50000}
  else if(ph+BOUND<cur.finish){plan=cur;t=ph+BOUND}
  if(calm&&!offset)plan=null;
  const sec=Math.floor(T/(still?60000:calm?1000:80)); // Sand rieselt mit rund 12 Bildern je Sekunde
  if(!plan&&!dirty&&!lapse&&!lively(T)&&!mitteFluessig(T)&&feier(T)<0&&sec===lastSec)return;
  lastSec=sec;dirty=false;
  draw(T,plan?standing(plan,t):face(min),plan,t);
}
let bild=0;
function loop(ts){
  bild=requestAnimationFrame(loop);
  if(ts-last<30)return;
  last=ts;
  let T=Date.now()+offset;
  if(offset&&T>=back){offset=0;T=Date.now();dirty=true}
  if(force&&Date.now()-force.at>EVENTS[force.kind][2]+(force.kind==='feuerwerk'?0:300)){
    const sky=force.sky,zurueck=force.zurueck||0;force=null;if(sky){mode=zurueck;skyKey=''}dirty=true;
  }
  render(T);
}

// ---------- Kalender ----------
const GRUND='#90a4ae';
let FARBEN={};
const ICONS=[
 [/biotonne|bioabfall|organic waste|compost/i,'🌱'],
 [/^papier|paper bin|recycling/i,'📦'],
 [/gelbe tonne|gelber sack/i,'♻️'],
 [/restmüll|restabfall|schwarze tonne|trash|garbage/i,'🗑️'],
 [/kino|\bfsk\s?\d|cinema|movie/i,'🍿'],
 [/feuerwehr|gerätehaus|fire brigade/i,'🚒'],
 [/friseur|frisör|haare|haircut|hairdresser/i,'💇'],
 [/zahnarzt|zahnärzt|kieferortho|zahnreinigung|dentist/i,'🦷'],
 [/tierarzt|tierärzt|katze|kater|\bvet\b|\bcat\b/i,'🐾'],
 [/augenarzt|augenärzt|optiker|brille|optician/i,'👓'],
 [/impf|blutabnahme|vaccin/i,'💉'],
 [/physio|massage/i,'💆'],
 [/arzt|ärzt|praxis|klinik|krankenhaus|doctor|hospital/i,'🩺'],
 [/geburtstag|birthday/i,'🎂'],
 [/weihnacht|heiligabend|christmas/i,'🎄'],
 [/silvester|neujahr|new year/i,'🎆'],
 [/urlaub|ferien|holiday|vacation/i,'🏖️'],
 [/ausflug|wandern|hiking|\btrip\b/i,'🎒'],
 [/flug|flieg|flight/i,'✈️'],
 [/bahnhof|\bhbf\b|→|➔|➝|➞|⟶|\bzug\b|\bice\b|\btrain\b/i,'🚆'],
 [/geocach/i,'🧭'],
 [/seminar|lehrgang|fortbildung|workshop/i,'🎓'],
 [/schule|elternabend|zeugnis|klassen|school/i,'🏫'],
 [/tüv|werkstatt|reifen|inspektion|garage/i,'🚗'],
 [/handwerker|monteur|schornstein|reparatur|plumber|repair/i,'🔧'],
 [/bundesliga|fußball|training|\bsport|turnier|football|soccer/i,'⚽'],
 [/konzert|theater|concert/i,'🎵'],
 [/restaurant|\bessen|grillen|dinner|lunch|barbecue|\bbbq\b/i,'🍽️'],
 [/party|hochzeit|feier(?!tag|abend)|wedding/i,'🎉']
];
const tag0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const hhmm=d=>zwoelf?(d.getHours()+11)%12+1+':'+two(d.getMinutes())+(d.getHours()<12?' am':' pm'):two(d.getHours())+':'+two(d.getMinutes());
// "2026-12-27" ist ein ganzer Tag in Ortszeit, mit Uhrzeit ein fester Zeitpunkt
const zeit=s=>/^\d{4}-\d\d-\d\d$/.test(s)?new Date(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8)):new Date(s);
const PLUGINS=()=>Array.isArray(window.hardHatClockPlugins)?window.hardHatClockPlugins:[];
// Google liefert Beschreibungen manchmal als HTML. Daraus wird reiner Text, nichts davon landet als HTML auf der Seite
const klartext=x=>{const t=String(x||'').replace(/\r/g,'');return (/<[a-z][^>]*>|&#?\w+;/i.test(t)?new DOMParser().parseFromString(t.replace(/<br\s*\/?>|<\/(p|div|li)>/gi,'\n'),'text/html').body.textContent:t).replace(/\n{3,}/g,'\n\n').trim()};
function termin(e,kal){
  const a=e.start.dateTime||e.start.date||e.start,b=(e.end&&(e.end.dateTime||e.end.date))||e.end||a;
  const name=String(e.summary||TX.termin).trim(),icon=/geburtstag|birthday/i.test(kal.entity||'')?'🎂':(ICONS.find(r=>r[0].test(name))||[])[1]||'';
  const t={name,icon,leute:[kal.name],von:zeit(a),bis:zeit(b),ganz:/^\d{4}-\d\d-\d\d$/.test(a),location:klartext(e.location),description:klartext(e.description)};
  PLUGINS().forEach(p=>{if(p.event)p.event(t,e,kal)});
  return t;
}
const farbeVon=x=>FARBEN[x]||GRUND;
let termine=[],kalInfo='',geladen=false,bisTag=0; // bisTag: so weit reichen die geladenen Termine
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function tippbar(e,f){ // mit Finger, Maus und Tastatur
  e.setAttribute('role','button');e.tabIndex=0;e.onclick=f;
  e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();f()}};
}
// Blättern: seite zählt die Tage ab heute. Eine Minute ohne Tippen, dann steht wieder heute da
let seite=0,weit=31,proSeite=7,ruhig=0; // weit: so viele Tage sind geladen
function heim(){const neu=seite;seite=0;weit=31;fensterZu();if(neu)blaettern(0)}
function blaettern(n){
  seite=Math.max(0,Math.min(366,seite+n));
  if(seite+proSeite>weit){weit=seite+proSeite+31;ladeKalender()}
  zeigeKalender();$('kal').scrollTop=0;wach();
}
function wach(){clearTimeout(ruhig);if(seite||!$('mehr').hidden)ruhig=setTimeout(heim,60000)}
$('vor').onclick=()=>blaettern(-proSeite);$('nach').onclick=()=>blaettern(proSeite);
['pointerdown','wheel','touchmove','keydown'].forEach(k=>root.addEventListener(k,wach,{passive:true}));
// Kleines Fenster für Termine und Wetterwarnungen
let vorher=null;
function fensterAuf(titel,wann,ort,leute,text){
  const m=$('mehr'),k=el('div','karte'),zu=el('button','zu','✕');
  m.textContent='';k.setAttribute('role','dialog');k.setAttribute('aria-modal','true');k.setAttribute('aria-label',titel);
  zu.type='button';zu.setAttribute('aria-label',TX.schliessen);zu.onclick=fensterZu;
  k.appendChild(zu);k.appendChild(el('strong','titel',titel));k.appendChild(el('p','wann',wann));
  if(ort)k.appendChild(el('p','ort','📍 '+ort));
  if(leute&&leute.length){const p=el('p','leute');leute.forEach(x=>{const s=el('span','',x),i=el('i');i.style.background=farbeVon(x);s.insertBefore(i,s.firstChild);p.appendChild(s)});k.appendChild(p)}
  if(text)k.appendChild(el('p','text',text));
  m.appendChild(k);vorher=root.activeElement;m.hidden=false;zu.focus({preventScroll:true});wach();
}
function fensterZu(){const m=$('mehr');if(m.hidden)return;m.hidden=true;m.textContent='';if(vorher&&vorher.isConnected)vorher.focus({preventScroll:true});vorher=null}
$('mehr').addEventListener('click',e=>{if(e.target===$('mehr'))fensterZu()});
$('mehr').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();fensterZu()}else if(e.key==='Tab')e.preventDefault()}); // nur ein Knopf
const langerTag=d=>d.toLocaleDateString(LG,{weekday:'long',day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'});
function zeitraum(von,bis,ganz){
  if(ganz){const e=plus(bis,-1);return langerTag(von)+(e>von?' – '+langerTag(e):'')}
  return langerTag(von)+', '+hhmm(von)+(+bis>+von?+tag0(von)===+tag0(bis)?'\u2060–\u2060'+hhmm(bis):' – '+langerTag(bis)+', '+hhmm(bis):'')+(zwoelf?'':TX.uhr);
}
const zeigeTermin=e=>fensterAuf((e.icon?e.icon+' ':'')+e.name,zeitraum(e.von,e.bis,e.ganz),e.location,e.leute,e.description);
function zeigeWarnText(){const w=D.warnung;if(w)fensterAuf('⚠️ '+w.titel,zeitraum(w.von,w.bis,false),'',[],w.text)}
function zeigeKalender(){
  const box=$('tage'),blatt=$('blatt');blatt.hidden=$('kal').hidden;if(blatt.hidden)return;
  const w=VW,heute=tag0(new Date()),jetzt=new Date(),kal=$('kal'),flach=w>=600&&VH<430,spalten=w<600?1:Math.max(3,Math.min(7,Math.floor(w/(flach?195:185)))),rolle=kal.scrollTop;
  kal.className=w<600?'schmal':flach?'flach':''; // schmal und Handy quer: der ganze Kalender scrollt
  const reihen=spalten<5&&(flach||w>=600&&kal.clientHeight>400)?2:1,n=w<600?7:Math.min(8,spalten*reihen),ab=plus(heute,seite); // hochkant zwei Reihen
  proSeite=n;
  // Pfeile: am Handy hochkant unter den Tagen, sonst links und rechts am Rand
  const platz=w<600?kal:kal.parentNode;if(blatt.parentNode!==platz)platz.appendChild(blatt);
  blatt.className=w<600?'':'breit';blatt.style.top=w<600?'':kal.style.top;
  $('vor').disabled=!seite;$('vor').setAttribute('aria-label',TX.zurueck);$('nach').setAttribute('aria-label',TX.weiter);
  box.style.gridTemplateColumns='repeat('+spalten+',minmax(0,1fr))';box.style.gridAutoRows=w<600||flach?'auto':'minmax(0,1fr)';
  box.textContent='';
  const an=(e,von,bis)=>e.von<bis&&(e.bis>von||(+e.bis===+e.von&&e.von>=von));
  const punkte=e=>{const p=el('span','wer');e.leute.forEach(x=>{const b=el('b','',x[0]);b.style.background=farbeVon(x);b.title=x;p.appendChild(b)});return p};
  const mehr=e=>w>=600&&e.ganz&&e.bis>plus(e.von,1); // mehrtägig: durchgehender Balken
  for(let z=0;z<n;z+=spalten){
    // Balken einer Kalenderzeile auf Spuren verteilen
    const spuren=[],anfang=plus(ab,z),schluss=plus(ab,z+spalten);
    termine.filter(e=>mehr(e)&&an(e,anfang,schluss)).sort((a,b)=>(a.von-b.von)||(b.bis-a.bis)).forEach(e=>{
      let k=0;while(spuren[k]&&spuren[k].some(x=>x.von<e.bis&&e.von<x.bis))k++;
      (spuren[k]=spuren[k]||[]).push(e);
    });
    for(let i=z;i<Math.min(n,z+spalten);i++){
      const tag=plus(ab,i),next=plus(ab,i+1),k=el('section',i+seite?'tag':'tag heute');
      // Kopf: links Wochentag und Datum, rechts das Wetter. Heute ist an der Farbe zu erkennen
      const kopf=el('h2'),links=el('div'),breite=w<600?w:(w-84-10*(spalten-1))/spalten;
      links.appendChild(el('strong','',tag.toLocaleDateString(LG,{weekday:'long'})));
      links.appendChild(el('span','',tag.toLocaleDateString(LG,{day:'numeric',month:breite<260?'short':'long'})));
      kopf.appendChild(links);if(D.tage[+tag])kopf.appendChild(el('b','',D.tage[+tag]));
      if(breite<240)kopf.className='eng'; // Wochentag über die ganze Breite, Wetter neben dem Datum
      k.appendChild(kopf);
      const da=termine.filter(e=>an(e,tag,next)).sort((a,b)=>(b.ganz-a.ganz)||(a.von-b.von)),kurz=da.filter(e=>!mehr(e));
      if(spuren.length){
        const bk=el('div','balken');
        let letzte=-1;spuren.forEach((sp,y)=>{if(sp.some(e=>an(e,tag,next)))letzte=y});
        spuren.slice(0,letzte+1).forEach(sp=>{
          const e=sp.find(x=>an(x,tag,next)),b=el('div');
          if(e){
            const start=e.von>=tag,ende=e.bis<=next,f=farbeVon(e.leute[0]),hell=[1,3,5].reduce((q,p,m)=>q+parseInt(f.substr(p,2),16)*[.3,.59,.11][m],0)>135;
            tippbar(b,()=>zeigeTermin(e));b.setAttribute('aria-label',e.name);
            b.className='an'+(start?' start':'')+(ende?' ende':'');b.style.background=f;b.style.color=hell?'#101828':'#fff';
            if(i===z&&!start)b.style.paddingLeft='12px';
            if(!ende&&i===Math.min(n,z+spalten)-1)b.style.marginRight='0';
            if(start||i===z){b.appendChild(el('span','',(e.icon?e.icon+' ':'')+e.name));b.appendChild(punkte(e))}
          }
          bk.appendChild(b);
        });
        if(letzte>=0)k.appendChild(bk);
      }
      const liste=el('ul',w<600?'':da.length<3?'wenig':'viel');
      kurz.forEach(e=>{
        const li=el('li',e.ganz?'':e.bis<jetzt?'vorbei':e.von<=jetzt?'jetzt':''),t=el('span','was');
        t.appendChild(el('strong','',(e.icon?e.icon+' ':'')+e.name));
        if(!e.ganz)t.appendChild(el('small','',(li.className==='jetzt'?TX.jetzt+', ':'')+(e.von<tag?TX.bis+' '+hhmm(e.bis):hhmm(e.von)+(+e.bis>+e.von&&e.bis<=next?'–'+hhmm(e.bis):''))));
        tippbar(li,()=>zeigeTermin(e));li.appendChild(t);li.appendChild(punkte(e));liste.appendChild(li);
      });
      if(!da.length)liste.appendChild(el('li','frei',geladen&&(probe||next<=plus(heute,bisTag))?TX.nichts:TX.leer));
      k.appendChild(liste);box.appendChild(k);
    }
  }
  $('info').textContent=kalInfo;$('info').hidden=!kalInfo;
  if(rolle)kal.scrollTop=rolle;
}

// ---------- Werte aus Home Assistant ----------
const UNKLAR=['unavailable','unknown','',undefined,null];
const einheit=s=>String(s.attributes.unit_of_measurement||'');
const zoll=(h,id)=>h.states[id]&&einheit(h.states[id])==='in'?25.4:1;
const messwert=(h,id)=>{const s=h.states[id],v=s?parseFloat(/^weather\./.test(id)?s.attributes.wind_speed:s.state):NaN;return isNaN(v)?null:v};
const inC=(v,u)=>u==='°F'?(v-32)/1.8:v,ausC=v=>fahrenheit?v*1.8+32:v;
const heuteAb=()=>tag0(new Date());
let lager={}; // zwischengespeicherte Verläufe, je Zweck {id,zeit,wert}
function nachladen(h,zweck,id,lade){ // höchstens alle zehn Minuten, liefert den letzten bekannten Wert
  let l=lager[zweck];
  if(!l||l.id!==id||l.tag!==+heuteAb())l=lager[zweck]={id,tag:+heuteAb(),zeit:0,wert:null};
  if(Date.now()-l.zeit>600000){l.zeit=Date.now();lade(h,id).then(w=>{if(lager[zweck]===l){l.wert=w;leseWerte()}}).catch(()=>{})}
  return l.wert;
}
const verlauf=(h,id)=>h.callWS({type:'history/history_during_period',start_time:heuteAb().toISOString(),end_time:new Date().toISOString(),entity_ids:[id],significant_changes_only:false,minimal_response:true,no_attributes:true}).then(v=>(v&&v[id])||[]);
// Sonnenstunden: Zeit seit Mitternacht, in der mindestens ein Drittel dessen ankommt, was die Sonne bei klarem Himmel in dieser Höhe liefert.
// So zählt auch die flache Wintersonne. Unter 40 W/m² zählt nichts
const klar=ms=>{const h=sun(ms).el;return h>0?1080*Math.pow(Math.sin(h*RAD),1.25):0};
const sonnenzeit=(h,id)=>verlauf(h,id).then(l=>{
  const u=einheit(h.states[id]),mal=u==='lx'?1/125:u==='klx'?8:u==='kW/m²'?1000:1,von=heuteAb()/1000;let n=0;
  l.forEach((z,i)=>{if(parseFloat(z.s)*mal>=Math.max(40,klar(z.lu*1000)/3))n+=Math.max(0,(i+1<l.length?l[i+1].lu:Date.now()/1000)-Math.max(von,z.lu))});
  return n/3600;
});
const spanne=(h,id)=>verlauf(h,id).then(l=>{const v=l.map(z=>parseFloat(z.s)).filter(x=>!isNaN(x));return v.length?[Math.min.apply(0,v),Math.max.apply(0,v)]:null});
// Regen: Die Tonne ist ein Regenmesser für heute, voll bei 20 mm, um Mitternacht wieder leer
const VOLL=20;
const regenHeute=(h,id)=>h.callWS({type:'recorder/statistics_during_period',start_time:heuteAb().toISOString(),end_time:new Date().toISOString(),statistic_ids:[id],period:'day',types:['change']})
  .then(a=>((a&&a[id])||[]).reduce((n,z)=>n+Math.max(0,z.change||0),0)*zoll(h,id));
function leseRegen(h){
  const id=C.rain_entity,s=h.states[id];if(!s)return null;
  const tagesWert=/daily|today|heute|tag|24h/i.test(id+(s.attributes.friendly_name||'')),v=messwert(h,id);
  const heute=tagesWert?v==null?null:v*zoll(h,id):nachladen(h,'regen',id,regenHeute);
  return heute==null?null:{stand:Math.min(1,heute/VOLL),heute};
}
const TEMPO={'m/s':3.6,mph:1.609,kn:1.852,'ft/s':1.097};
function leseWind(h){
  const id=C.wind_entity||(D.wetter&&C.weather_entity&&h.states[C.weather_entity].attributes.wind_speed!=null?C.weather_entity:''),s=h.states[id],v=s?messwert(h,id):null;D.windQuelle=id;
  return v==null?null:v*(TEMPO[/^weather\./.test(id)?s.attributes.wind_speed_unit:einheit(s)]||1);
}
const LEISTUNG={W:1,kW:1000,MW:1e6,mW:.001},ENERGIE={Wh:.001,kWh:1,MWh:1000};
// Höchste Leistung der letzten 30 Tage, danach richtet sich die Helligkeit der Zellen
const spitze=(h,id)=>h.callWS({type:'recorder/statistics_during_period',start_time:plus(heuteAb(),-30).toISOString(),statistic_ids:[id],period:'day',types:['max']}).then(a=>Math.max.apply(0,((a&&a[id])||[]).map(z=>z.max||0).concat(0))*(LEISTUNG[einheit(h.states[id])]||1));
function leseSonne(h){ // die Einheit entscheidet: Leistung, Ertrag, Sonnenstunden oder Strahlung
  const id=C.solar_entity,s=h.states[id],e=h.states[C.solar_yield_entity],u=s?einheit(s):'',v=s?messwert(h,id):null;
  const kwh=(t,i)=>{const w=t&&ENERGIE[einheit(t)]?messwert(h,i):null;return w==null?null:w*ENERGIE[einheit(t)]};
  const ertrag=e?kwh(e,C.solar_yield_entity):kwh(s,id);
  if(LEISTUNG[u]){const w=v==null?null:Math.max(0,v*LEISTUNG[u]);return w==null&&ertrag==null?null:{watt:w,ertrag,spitze:Math.max(100,nachladen(h,'spitze',id,spitze)||800,w||0)}}
  if(!s||ENERGIE[u])return ertrag==null?null:{watt:null,ertrag};
  const n=u==='h'?v:u==='min'?v==null?null:v/60:nachladen(h,'sonne',id,sonnenzeit);
  return n==null?null:{stunden:n};
}
function leseTemp(h){
  const id=C.temperature_entity,s=h.states[id],v=s?messwert(h,id):null;if(v==null)return null;
  const m=nachladen(h,'temp',id,spanne)||[v,v],u=einheit(s);
  return {jetzt:inC(v,u),min:inC(Math.min(m[0],v),u),max:inC(Math.max(m[1],v),u)};
}
// Tonnen
const TONNENFARBE={yellow:['#5a6470','#ffd21f'],black:['#4a525d','#2c323b'],brown:['#7a5230','#5d3d22'],blue:['#2f6fc0','#1f4f90'],green:['#3f7f4a','#2b5c34'],red:['#b0392f','#7f2620'],orange:['#4a525d','#ff8a3c']};
function tageBis(s){ // versteht „in 3 days“, „morgen“, Zahlen und Datumsangaben
  const a=s.attributes,t=String(s.state),n=a.daysTo!=null?a.daysTo:a.days_to!=null?a.days_to:null;if(n!=null&&!isNaN(n))return +n;
  let m=/^(\d{4}-\d\d-\d\d)/.exec(t);if(m)return Math.round((tag0(/T\d/.test(t)?new Date(t):zeit(m[1]))-heuteAb())/86400000);
  m=/(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);if(m)return Math.round((new Date(+m[3],m[2]-1,+m[1])-heuteAb())/86400000);
  m=/(\d+)\s*(day|tag)/i.exec(t)||/^(\d+)$/.exec(t);if(m)return +m[1];
  return /today|heute/i.test(t)?0:/tomorrow|morgen/i.test(t)?1:999;
}
const vorlauf=()=>{const n=parseInt(C.bin_days,10);return n>=0?Math.min(14,n):5};
function setzeTonnen(l){ // l: [{name,color,tage}]. Ab bin_days Tage vorher bis mittags am Abholtag, die nächste Abholung zuerst
  const h=new Date().getHours(),da=l.filter(t=>t.tage>0&&t.tage<=vorlauf()||t.tage===0&&h<12),jetzt=da.map((t,i)=>[t,i]).sort((a,b)=>a[0].tage-b[0].tage||a[1]-b[1]).map(x=>x[0]);
  D.tonnen=jetzt.map(t=>{const f=TONNENFARBE[t.color]||TONNENFARBE.black;return {farbe:f[0],deckel:f[1],id:t.id,name:t.name,tage:t.tage}});
  D.tonnenTage=jetzt.length?jetzt[0].tage:-1;
}
// Mülltermine aus Kalendern, zum Beispiel von Waste Collection Schedule oder aus einer ICS-Datei.
// Mit Stichwort je Tonne, ohne eigene Tonnen werden die üblichen Bezeichnungen erkannt
const MUELL=[
  [/bio|organi[cq]|kompost|food(?! and bev)|garden|compost|lebensmittelabf|speiserest|küchenabf|grün(schnitt|gut|abf)|gartenabf|gft|groente|etensrest|voedselrest|keukenafval|tuinafval|déchets (verts|alimentaires)/i,'brown','bio'],
  [/papier|pappe|paper|cardboard|kartonage|blaue tonne/i,'blue','papier'],
  [/gelb|wertstoff|leichtverpack|verpackung|recycl|plasti[ckq]|packaging|kartons\b|cartons\b|emballage|briques|bac jaune|\bpmd\b/i,'yellow','gelb'],
  [/rest(müll|muell|abfall|tonne|afval)|hausmüll|(schwarze|graue) tonne|residual|general|refuse|rubbish|trash|garbage|ordures|déchets résiduels/i,'black','rest'],
  [/glas|\bverre\b/i,'green','glas']];
let muell=[],muellLauf=0; // Termine [{name,tag}]
function ladeMuell(h){
  const l=[].concat(C.bin_calendars||[]).filter(Boolean),lauf=++muellLauf;if(!l.length){muell=[];return}
  const von=heuteAb(),q='?start='+encodeURIComponent(von.toISOString())+'&end='+encodeURIComponent(plus(von,15).toISOString());
  Promise.all(l.map(id=>h.callApi('GET','calendars/'+id+q).then(x=>x.map(e=>({name:String(e.summary||''),tag:tag0(zeit(e.start.dateTime||e.start.date||e.start)),id})),()=>null))).then(x=>{
    if(lauf!==muellLauf||x.every(z=>!z))return; // nicht erreichbar: letzten Stand behalten
    muell=[].concat.apply([],x.filter(Boolean));leseWerte();
  });
}
function leseTonnen(h){
  const heute=heuteAb(),ab=new Date().getHours()<12?0:1,l=[]; // ab mittags zählt die nächste Abholung
  const naechste=passt=>muell.filter(e=>passt(e.name)).map(e=>({tage:Math.round((e.tag-heute)/86400000),id:e.id})).filter(e=>e.tage>=ab).sort((a,b)=>a.tage-b.tage)[0];
  const eigene=(C.bins||[]).filter(b=>b&&(b.entity||b.keyword||b.name));
  eigene.forEach(b=>{
    if(b.entity){if(h.states[b.entity])l.push({name:b.name||nameVon(h,b.entity),color:b.color,tage:tageBis(h.states[b.entity]),id:b.entity});return}
    const w=String(b.keyword||b.name).toLowerCase().split(',').map(x=>x.trim()).filter(Boolean),n=naechste(t=>w.some(x=>t.toLowerCase().indexOf(x)>=0));
    if(n)l.push({name:b.name||b.keyword,color:b.color,...n});
  });
  if(!eigene.length)MUELL.forEach(m=>{const n=naechste(t=>m[0].test(t));if(n)l.push({name:TX.tonnen[m[2]],color:m[1],...n})});
  return l;
}
// Wetterwarnungen: Sensoren der Integrationen DWD und Meteoalarm, auf Wunsch der DWD online über Bright Sky
let netz=[],netzZeit=0;
const STUFE={minor:1,moderate:2,severe:3,extreme:4};
function ladeWarnungen(h){
  if(Date.now()-netzZeit<600000)return;
  netzZeit=Date.now();
  fetch('https://api.brightsky.dev/alerts?lat='+h.config.latitude.toFixed(2)+'&lon='+h.config.longitude.toFixed(2)).then(r=>r.ok?r.json():Promise.reject()).then(j=>{
    netz=(j.alerts||[]).filter(a=>a.status!=='test'&&a.response_type!=='allclear')
      .map(a=>({name:(deutsch?a.event_de||a.headline_de:a.event_en||a.headline_en)||'',stufe:STUFE[a.severity]||1,von:new Date(a.onset||a.effective),bis:a.expires?new Date(a.expires):plus(new Date(),1),text:(deutsch?[a.description_de,a.instruction_de]:[a.description_en,a.instruction_en]).filter(Boolean).join('\n\n')}));
    leseWerte();
  }).catch(()=>{});
}
function leseWarnung(h){
  const alle=[];
  [].concat(C.warning_entities||[]).forEach(id=>{
    const s=h.states[id];if(!s||UNKLAR.indexOf(s.state)>=0)return;
    const a=s.attributes;
    for(let i=1;i<=(a.warning_count||0);i++)if(a['warning_'+i+'_name'])alle.push({name:a['warning_'+i+'_name'],stufe:+a['warning_'+i+'_level']||1,von:new Date(a['warning_'+i+'_start']),bis:new Date(a['warning_'+i+'_end']),id});
    if(a.warning_count==null&&s.state==='on')alle.push({name:a.event||a.headline||a.friendly_name||id,stufe:Math.max(1,(parseInt(a.awareness_level)||2)-1),von:new Date(a.onset||a.effective||s.last_changed),bis:a.expires?new Date(a.expires):plus(new Date(),1),id});
  });
  if(C.dwd_online){ladeWarnungen(h);alle.push.apply(alle,netz)}
  zeigeWarnung(alle);
}
function zeigeWarnung(alle){
  const now=new Date(),gesehen={};
  alle=alle.filter(w=>{const k=w.name.toLowerCase()+ +w.von;if(!(w.bis>now)||gesehen[k])return false;gesehen[k]=1;return true}).sort((a,b)=>(b.stufe-a.stufe)||(a.von-b.von));
  const w=alle[0];if(!w){D.warnung=null;return}
  const heute=tag0(now),tag=d=>+tag0(d)===+heute?'':d.toLocaleDateString(LG,{weekday:'short'}).replace('.','')+' ';
  D.warnung={stufe:w.stufe,id:w.id,von:w.von,bis:w.bis,text:w.text,titel:w.name.toLowerCase().replace(/(^|[\s-])([a-zäöü])/g,(m,a,b)=>a+b.toUpperCase()),
    wann:(w.von<=now?TX.bis+' '+tag(w.bis)+hhmm(w.bis):+tag0(w.von)===+tag0(w.bis)?tag(w.von)+hhmm(w.von)+'–'+hhmm(w.bis):TX.ab+' '+tag(w.von)+hhmm(w.von))+(alle.length>1?' (+'+(alle.length-1)+')':'')};
}
// ---------- Vorhersage für die Kalenderköpfe ----------
const BILD={'clear-night':'🌙',sunny:'☀️',partlycloudy:'⛅',cloudy:'☁️',fog:'🌫️',rainy:'🌧️',pouring:'🌧️',lightning:'🌩️','lightning-rainy':'⛈️',snowy:'🌨️','snowy-rainy':'🌨️',hail:'🌨️',windy:'💨','windy-variant':'💨',exceptional:'⚠️'};
function setzeVorhersage(liste){
  D.tage={};
  liste.forEach(f=>{
    const t=f.temperature,u=f.templow;if(t==null)return;
    D.tage[+tag0(new Date(f.datetime))]=(BILD[f.condition]||'')+' '+Math.round(t)+'°'+(u!=null?'/'+Math.round(u)+'°':'');
  });
}
function tageAusStunden(l){ // Dienste ohne Tageswerte: je Tag Höchst- und Tiefstwert und die Lage am Mittag
  const t={};l.forEach(f=>{const d=new Date(f.datetime),k=+tag0(d),x=t[k]||(t[k]={datetime:d,temperature:-999,templow:999,nah:99});
    if(f.temperature==null)return;x.temperature=Math.max(x.temperature,f.temperature);x.templow=Math.min(x.templow,f.templow!=null?f.templow:f.temperature);
    const n=abs(d.getHours()-13);if(n<x.nah){x.nah=n;x.condition=f.condition}});
  return Object.keys(t).map(k=>t[k]).filter(x=>x.temperature>-999);
}
function ladeVorhersage(h){
  const id=C.weather_entity,s=h.states[id];if(!s){D.tage={};return}
  const kann=s.attributes.supported_features,art=kann==null||kann&1?'daily':kann&2?'hourly':'twice_daily';
  h.callWS({type:'call_service',domain:'weather',service:'get_forecasts',service_data:{type:art},target:{entity_id:id},return_response:true}).then(a=>{
    const v=a&&a.response&&a.response[id];if(id!==C.weather_entity||!v||!v.forecast)return;
    setzeVorhersage(art==='daily'?v.forecast:tageAusStunden(v.forecast));zeigeKalender();
  }).catch(()=>{});
}
// ---------- Schilder ----------
const zustand=(h,id)=>{
  const s=h.states[id];if(!s||UNKLAR.indexOf(s.state)>=0)return '–';
  const t=h.formatEntityState?h.formatEntityState(s):s.state+(einheit(s)?' '+einheit(s):'');
  return isNaN(s.state)?t:t.replace(/[.,]0{1,2}(?!\d)/,''); // 100 % statt 100,0 %
};
// Ausblenden bei: Zustände mit Komma getrennt, so wie angezeigt oder wie in HA gespeichert, bei Zahlen auch < 5 oder > 80
function versteckt(h,s){
  const e=h.states[s.entity],roh=e.state,z=[roh,zustand(h,s.entity)].map(x=>String(x).trim().toLowerCase());
  return String(s.hide_when==null?'':s.hide_when).split(/,(?!\d)/).map(x=>x.trim().toLowerCase()).filter(Boolean).some(x=>{
    const m=/^([<>])\s*(-?\d+(?:[.,]\d+)?)$/.exec(x),n=x.replace(',','.');
    if(m){const v=parseFloat(m[2].replace(',','.'));return roh!==''&&!isNaN(roh)&&(m[1]==='<'?+roh<v:+roh>v)}
    return z.indexOf(x)>=0||roh!==''&&!isNaN(roh)&&!isNaN(n)&&+roh===+n;
  });
}
const nameVon=(h,id)=>{const s=h.states[id];return (s&&s.attributes.friendly_name)||id};
function tafel(o){ // allgemeines Schild: Symbol, Wert groß, Name klein
  return (X,Y,u)=>{
    const links=o.icon?26:6;
    if(o.icon){g.font=14*u+'px '+FONT;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=INK;g.fillText(o.icon,X+14*u,Y+18*u)}
    label(o.gross,X+links*u,Y+12.8*u,10*u,INK,'left',800,(90-links)*u,1.15);label(o.klein,X+links*u,Y+21.3*u,7.4*u,GRAU,'left',600,(90-links)*u,1);
  };
}
const API={get g(){return g},get calm(){return calm},label:(...a)=>label(...a),redraw(){dirty=true},hhmm,tag0,plus,two,INK,GRAU,box,disc,tap:zielE,
  image(b,x,y,w,h){g.imageSmoothingEnabled=false;g.drawImage(b,ox+x*S,oy+y*S,w*S,h*S)},
  get view(){return {left:-extra,right:320+extra,ground:224,craneX:craneX(),craneY:craneY(),landscape:wide(),phone:schmal(),night:pal.win,snow:D.schnee&&!lapse,time:skyTime(),binSignRight:tonnenRechts}}};
function erweiterungen(){ // eigene Zeichnungen hinter Schildern und Tonnen
  if(probe||!H)return;
  PLUGINS().forEach(p=>{if(p.draw){g.save();p.draw(H,API,C);g.restore()}});
}
function leseTafeln(h){
  const l=[];
  PLUGINS().forEach(p=>{if(p.boards)(p.boards(h,API,C)||[]).forEach(b=>l.push([b.height,b.color,b.draw,b.entity]))});
  (C.signs||[]).forEach(s=>{if(s&&h.states[s.entity]&&!versteckt(h,s))l.push([25,s.color||'#59c8ff',tafel({icon:s.icon,gross:zustand(h,s.entity),klein:s.name||nameVon(h,s.entity)}),s.entity])});
  D.tafeln=l.slice(0,MEHR);
}
const grenze=x=>{const n=parseFloat(String(x==null?'':x).replace(',','.'));return isNaN(n)?null:n};
function leseAmpel(h){ // liegt Rot unter Gelb, sind kleine Werte schlecht, zum Beispiel bei einem Akku
  const id=C.traffic_light_entity,s=h.states[id];if(!s)return null;
  const v=parseFloat(s.state),y=grenze(C.traffic_light_yellow),r=grenze(C.traffic_light_red),runter=y!=null&&r!=null&&r<y,ab=x=>x!=null&&(runter?v<=x:v>=x);
  return {id,text:zustand(h,id),stufe:isNaN(v)||y==null&&r==null?-1:ab(r)?0:ab(y)?1:2};
}
function leseWerte(){
  const h=H;if(!h||probe)return;
  const w=h.states[C.weather_entity],alt=JSON.stringify([D.wetter,D.schild,!!D.regen]);
  if(w&&UNKLAR.indexOf(w.state)<0){
    const a=w.attributes;fahrenheit=a.temperature_unit?a.temperature_unit==='°F':h.config.unit_system.temperature==='°F';
    D.wetter={lage:w.state,temp:a.temperature!=null?Math.round(a.temperature)+' '+(fahrenheit?'°F':'°C'):'',name:TX.lagen[w.state]||w.state,grad:a.temperature==null?null:inC(a.temperature,fahrenheit?'°F':'')};
  }else{D.wetter=null;fahrenheit=h.config.unit_system.temperature==='°F'}
  merkeSchnee();
  D.regen=leseRegen(h);D.windkmh=leseWind(h);D.sonne=leseSonne(h);D.temp=leseTemp(h);
  leseWarnung(h);leseTafeln(h);
  setzeTonnen(leseTonnen(h));
  D.ampel=leseAmpel(h);
  D.schild=C.sign_content==='entity'&&h.states[C.sign_entity]?[zustand(h,C.sign_entity),nameVon(h,C.sign_entity)]:null;
  if(JSON.stringify([D.wetter,D.schild,!!D.regen])!==alt)skyKey='';
  dirty=true;
}
let kalLauf=0;
function ladeKalender(){
  const h=H;if(!h||probe)return;
  ladeVorhersage(h);ladeMuell(h);
  const l=(C.calendars||[]).filter(k=>k&&k.entity),lauf=++kalLauf;if(!l.length){termine=[];return}
  const von=heuteAb(),tage=weit,q='?start='+encodeURIComponent(von.toISOString())+'&end='+encodeURIComponent(plus(von,tage).toISOString());let fehler=0;
  Promise.all(l.map(k=>h.callApi('GET','calendars/'+k.entity+q).then(x=>x.map(e=>termin(e,{entity:k.entity,name:k.name||nameVon(h,k.entity)}))).catch(()=>{fehler++;return []}))).then(x=>{
    if(lauf!==kalLauf)return;
    if(fehler===l.length){kalInfo=TX.kalWeg;zeigeKalender();return}
    const da={};termine=[].concat.apply([],x).filter(e=>{ // derselbe Termin aus zwei Kalendern erscheint einmal, mit beiden Namen
      if(e.hide)return false;
      const k=e.name+'|'+ +e.von+'|'+ +e.bis,d=da[k];if(d){e.leute.forEach(n=>{if(d.leute.indexOf(n)<0)d.leute.push(n)});['location','description'].forEach(n=>{if(!d[n])d[n]=e[n]});return false}
      da[k]=e;return true});
    geladen=true;bisTag=tage;kalInfo=fehler?TX.kalTeil:'';zeigeKalender();
  });
}
// ---------- Beispielwerte für Vorschau und demo: true ----------
function beispiel(){
  const h=heuteAb();
  D.wetter={lage:'partlycloudy',temp:'12 °C',name:TX.lagen.partlycloudy,grad:12};D.regen={stand:.42,heute:8.4};D.windkmh=22;D.sonne={watt:420,ertrag:2.1,spitze:800};D.temp={jetzt:12,min:6,max:14};D.schild=null;D.windQuelle=null;D.ampel={id:null,text:'640 ppm',stufe:2};
  D.tafeln=[[25,'#3ddc6b',tafel({icon:'🔋',gross:'78 %',klein:TX.akku})],[25,'#59c8ff',tafel({icon:'🏠',gross:'21,5 °C'.replace(',',deutsch?',':'.'),klein:TX.wohnen})]];D.warnung=null;
  setzeTonnen([{name:TX.papier,color:'blue',tage:Math.max(1,Math.min(2,vorlauf()))}]);
  setzeVorhersage(['partlycloudy','sunny','cloudy','rainy','sunny','fog','cloudy','rainy'].map((c,k)=>({datetime:plus(h,k),condition:c,temperature:14-k,templow:6-k})));
  const T=(d,a,b,s,wer,location,description)=>({name:s,location,description,icon:(ICONS.find(r=>r[0].test(s))||[])[1]||'',leute:[wer],von:new Date(+plus(h,d)+a*36e5),bis:new Date(+plus(h,d)+b*36e5),ganz:b-a>=24});
  FARBEN={Anna:'#ff6c92',Ben:'#1e88e5',Mia:'#8bc34a'};
  termine=TX.beispiele.map(b=>T.apply(0,b));geladen=true;kalInfo=TX.demo;
  if(!C.banner_text&&!E.banner.text){const d=plus(h,12);E.banner={text:TX.urlaub,datum:d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}}
  merkeSchnee();skyKey='';dirty=true;zeigeKalender();
}

// ---------- Schnittstelle zur Karte ----------
let takt=0,kalTakt=0,uhr=0,laeuft=false;
// Namen der Überraschungen in der Konfiguration (hide)
const ARTEN={lunch:'mittag',ufo:'ufo',bike:'fahrrad',fighters:'jagd',balloon:'ballon',clock_out:'feierabend',cat:'katze',plane:'flugzeug',helicopter:'hubschrauber',biplane:'doppeldecker',
  sparrows:'spatzen',pigeons:'tauben',birds:'voegel',shooting_star:'schnuppe',meteor_shower:'regen',fireworks:'feuerwerk',windows:'fenster',holidays:'feste',tree:'baumauf',bats:'fledermaus',owl:'eule',squirrel:'eichhorn',raccoon:'waschbaer',fox:'fuchs'};
const MITTEN={hourly:'wechsel',wall:'mauer',mixer:'mischer',jackhammer:'hammer',traffic_light:'ampel',hourglass:'sanduhr',dots:'punkte'};
function sprache(){
  const l=(H&&H.locale)||{},s=(C.language&&C.language!=='auto'?C.language:l.language||(H&&H.language)||navigator.language||'en');
  deutsch=/^de/.test(s);LG=s;TX=deutsch?TEXTE.de:TEXTE.en;
  try{new Date().toLocaleDateString(LG)}catch(e){LG='en'}
  if(!deutsch&&!/^en/.test(LG))LG='en';
  zwoelf=C.time_format==='12'||C.time_format!=='24'&&(l.time_format==='12'||l.time_format!=='24'&&l.time_format!=='system'&&/^en-US|^en$/.test(l.language||'')&&!!H);
}
function einstellen(){
  const deko=C.seasonal_decoration; // ein Schalter für alle Feste. Ohne ihn gelten die älteren Einträge christmas_tree und hide: holidays
  E={mitte:C.mode==='minimal_plus'?'punkte':MITTEN[C.center]||'wechsel',takt:{rare:'selten',often:'oft'}[C.frequency]||'normal',deko:deko!==false,baum:deko!=null?deko!==false:C.christmas_tree!==false,aus:[].concat(...(C.hide||[]).map(k=>k==='animals'?WILD:k==='holidays'&&deko!=null?[]:ARTEN[k]||[]),deko===false?['feste']:[]),banner:{text:C.banner_text||'',datum:C.banner_date||''}};
  // Betriebsart: „minimal“ ohne Überraschungen, „minimal_plus“ zusätzlich ohne jede Bewegung. Saisonale Deko bleibt, sie hat ihren eigenen Schalter
  const art=String(C.mode||'').replace('-','_'),wenig=art==='minimal'||art==='minimal_plus';
  if(wenig)E.aus=E.aus.concat(Object.keys(EVENTS));
  still=art==='minimal_plus';calm=sparsam||still;cache={};merk={};if(wenig)schar.spatzen=schar.tauben=null;
  mitte=E.mitte;
  FARBEN={};(C.calendars||[]).forEach(k=>{if(k&&k.entity)FARBEN[k.name||(H?nameVon(H,k.entity):k.entity)]=k.color||GRUND});
  PLUGINS().forEach(p=>Object.assign(FARBEN,p.colors||{}));
}
// ---------- Vorführmodus: Knöpfe zum Ausprobieren, siehe showcase.js ----------
function himmel(m){force=null;mode=m;lapse=0;skyKey='';dirty=true}
function umbau(min){ // springt kurz vor die Minute min und danach zurück zur echten Zeit
  const p=planFor(min);offset=min-BOUND+p.first-Date.now();back=min-BOUND+p.finish+2500;
  if(min%3600000===0&&mitte==='wechsel')back=Math.max(back,min+33000);
  dirty=true;
}
const naechste=()=>(Math.floor(Date.now()/60000)+1)*60000;
const FESTTAGE={halloween:j=>new Date(j,9,31,12),easter:j=>+ostern(j)+432e5,maypole:j=>new Date(j,4,10,12),christmas:j=>new Date(j,11,24,12)};
const vorfuehrung={
  minute(){umbau(naechste())},
  rebuild(){const d=new Date();d.setHours(20,0,0,0);umbau(+d)},
  center(k){mitte=MITTEN[k]||E.mitte;dirty=true},
  sky(m){himmel(+m||0)},
  lapse(){himmel(0);lapse=Date.now()},
  picture(){fensterTest++;schau=null;const v=force;force={kind:'fenster',at:Date.now(),sky:!!(v&&v.sky),zurueck:v?v.zurueck:0}},
  surprise(k){
    festBis=0;
    if(FESTTAGE[k]){himmel(force&&force.sky?force.zurueck:mode);festTest=+FESTTAGE[k](new Date().getFullYear());festBis=Date.now()+20000;return}
    const kind=ARTEN[k];if(!EVENTS[kind])return;
    lapse=0;
    const el=sun(skyTime()).el,need=EVENTS[kind][3],soll=need==='tag'&&el<2?1:need==='nacht'&&el>-9?3:need==='abend'&&(el<-9||el>4)?2:0;
    const vorher=!!(force&&force.sky),zurueck=vorher?force.zurueck:mode;
    if(soll)himmel(soll);
    fensterTest=-1;schau=null;skyKey='';
    force={kind,at:Date.now()+(kind==='schnuppe'?700:0),sky:!!soll||vorher,zurueck};schar.spatzen=schar.tauben=null;
    if(WILD.indexOf(kind)>=0){ // braucht eine fertige Uhr: Wird gleich umgebaut, zeigt sie solange die ruhige Zeit dieser Minute
      merk={};offset=back=0;const n=Date.now(),m=Math.floor(n/60000),r=ruhe(m),A=m*60000+r[0],E1=m*60000+r[1],dauer=EVENTS[kind][2];
      if(n<A||n+dauer>E1){offset=A+100-n;back=A+dauer+200}
    }
    if(kind==='spatzen'){umbau(naechste());offset-=9000} // sie fliegen auf, wenn die Arbeiter kommen
  },
  end(){himmel(0);festBis=offset=back=0;fensterTest=-1;schau=null;mitte=E.mitte}
};
function alles(){sprache();einstellen();size();if(probe)beispiel();else{kalInfo='';leseWerte();ladeKalender();zeigeKalender()}}
let plugins=0;
const oft=()=>{
  if(PLUGINS().length!==plugins){plugins=PLUGINS().length;kalTakt=Date.now();alles()} // eine Erweiterung wurde erst nach der Karte geladen
  if(probe)return;leseWerte();if(Date.now()-kalTakt>300000){kalTakt=Date.now();ladeKalender()}};
return {
  config(c,demo){C=c||{};probe=!!demo;lager={};muell=[];netz=[];netzZeit=0;termine=[];geladen=false;kalTakt=Date.now();if(H||probe)alles()},
  hass(h){
    const neu=!H,l=H&&H.locale,alt=H;H=h;
    if(h.config){LAT=h.config.latitude*RAD;LON=h.config.longitude;sued=h.config.latitude<0}
    if(neu||l!==h.locale)alles();
    else if(!probe&&Object.keys(C).length&&[C.weather_entity,C.wind_entity,C.sign_entity,C.traffic_light_entity].concat((C.signs||[]).map(s=>s&&s.entity)).some(id=>id&&alt.states[id]!==h.states[id]))leseWerte();
  },
  resize(w,h){if(w<2||h<2||w===VW&&h===VH)return;VW=w;VH=h;size();zeigeKalender()},
  start(){if(laeuft)return;laeuft=true;last=0;lastSec=-1;dirty=true;bild=requestAnimationFrame(loop);uhr=setInterval(oft,5000);takt=setInterval(zeigeKalender,60000);if(H&&!probe){kalTakt=0;oft()}else plugins=PLUGINS().length},
  stop(){laeuft=false;clearTimeout(ruhig);heim();cancelAnimationFrame(bild);clearInterval(uhr);clearInterval(takt)},
  show(kind,sky){if(!EVENTS[ARTEN[kind]||kind])return;if(sky){mode=sky;skyKey=''}force={kind:ARTEN[kind]||kind,at:Date.now(),sky:!!sky};schar.spatzen=schar.tauben=null},
  minute:vorfuehrung.minute,
  showcase:vorfuehrung,
  german:()=>deutsch
};
}
