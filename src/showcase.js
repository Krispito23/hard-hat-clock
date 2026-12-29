// Showcase mode: a small bar of buttons to try out what the site can do. Values stay real, the clock returns to the real time.
import {SURPRISES} from './editor.js';

const FESTE=[['halloween','Halloween','Halloween'],['easter','Ostern','Easter'],['maypole','Maibaum','Maypole'],['christmas','Heiligabend','Christmas Eve'],['tree','Weihnachtsbaum aufstellen','Putting up the Christmas tree']];
const TIERE=[['squirrel','Eichhörnchen','Squirrel'],['bats','Fledermäuse','Bats'],['owl','Eule','Owl'],['fox','Fuchs','Fox'],['raccoon','Waschbär','Raccoon']];
const CENTER=[['wall','Mauer','Brick wall'],['mixer','Betonmischer','Concrete mixer'],['jackhammer','Presslufthammer','Jackhammer'],['traffic_light','Ampel','Traffic light'],['hourglass','Sanduhr','Hourglass'],['dots','Punkte','Dots']];
const SKY=[['4','Morgen','Morning'],['1','Tag','Day'],['2','Abend','Evening'],['3','Nacht','Night']];
const FOLD=20000,RESET=300000; // folds up after 20 seconds, back to normal after 5 minutes without a tap

export function createShowcase(root,scene){
  const bar=document.createElement('div');bar.id='demo';bar.hidden=true;
  let on=false,de=null,fold=0,reset=0,center,sky;
  const t=(d,e)=>de?d:e;
  const open=(o,ms)=>{bar.className=o?'':'zu';clearTimeout(fold);if(o)fold=setTimeout(()=>open(false),ms||FOLD)};
  const touch=done=>{
    open(true,done&&bar.offsetHeight>60?4000:FOLD); // several rows would cover the show
    clearTimeout(reset);reset=setTimeout(end,RESET)};
  const end=()=>{clearTimeout(reset);scene.showcase.end();if(center)center.value=sky.value=''};
  const button=(text,f,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls||'';b.onclick=()=>{touch(!cls);f()};bar.appendChild(b);return b};
  const select=(first,list,f)=>{
    const s=document.createElement('select');s.setAttribute('aria-label',first);
    [['',first,first]].concat(list).forEach(([v,d,e])=>{const o=document.createElement('option');o.value=v;o.textContent=t(d,e);s.appendChild(o)});
    s.onchange=()=>{touch(true);f(s.value,s)};s.onfocus=()=>touch();bar.appendChild(s);return s;
  };
  function build(){
    const c=scene.showcase;bar.textContent='';
    button(t('Nächste Minute','Next minute'),()=>c.minute());
    button(t('Großer Umbau','Big rebuild'),()=>c.rebuild());
    select(t('Überraschung …','Surprise …'),SURPRISES.filter(s=>s[0]!=='holidays'&&s[0]!=='animals'&&s[0]!=='windows').concat(TIERE,FESTE),(v,s)=>{if(v)c.surprise(v);s.value=''});
    button(t('Hochhaus-Bild','Tower picture'),()=>c.picture());
    center=select(t('Mitte: normal','Center: normal'),CENTER.map(([v,d,e])=>[v,'Mitte: '+d,'Center: '+e]),v=>c.center(v));
    sky=select(t('Himmel: echt','Sky: real'),SKY.map(([v,d,e])=>[v,'Himmel: '+d,'Sky: '+e]),v=>c.sky(v));
    button(t('Zeitraffer','Time lapse'),()=>{sky.value='';c.lapse()});
    button(t('Zurück zu echt','Back to real'),()=>{end();open(false)});
    const b=button('🎬',()=>{},'auf');b.setAttribute('aria-label',t('Vorführmodus öffnen','Open showcase mode'));
  }
  return {
    bar,
    update(show){
      if(!show){if(on){on=false;bar.hidden=true;clearTimeout(fold);end()}return}
      const d=scene.german();
      if(de!==d){de=d;build()}
      if(!on){on=true;bar.hidden=false;open(true)}
    },
    stop(){clearTimeout(fold);if(on){end();open(false)}}
  };
}
