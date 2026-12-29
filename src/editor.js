// Settings form. Home Assistant draws it from this description.
const DE={
  weather_entity:'Wetter',calendars:'Kalender',entity:'Entität',name:'Name',color:'Farbe',icon:'Symbol (Emoji)',
  _site:'Auf der Baustelle',rain_entity:'Regentonne: Regensensor',solar_entity:'Solarpanel: Sonnenstrahlung oder Sonnenstunden',wind_entity:'Windhose: Windsensor',temperature_entity:'Thermometer am Kran: Außentemperatur',temperature_minmax:'Höchst- und Tiefstwert anzeigen',
  _boards:'Schilder und Mülltonnen',signs:'Schilder',bin_calendars:'Müllkalender',keyword:'Stichwort im Müllkalender',bins:'Mülltonnen',warning_entities:'Wetterwarnungen',dwd_online:'Warnungen des DWD aus dem Internet holen',
  _tower:'Leuchtschild am Hochhaus',sign_content:'Inhalt',sign_entity:'Entität für das Leuchtschild',sign_text:'Eigener Text',sign_name:'Untere Zeile',sign_icon:'Symbol (Emoji)',sign_color:'Farbe',
  _banner:'Banner am Doppeldecker',banner_text:'Text oder Anlass',banner_date:'Countdown bis',
  _fun:'Uhr und Überraschungen',center:'Mitte der Uhr',frequency:'Überraschungen',hide:'Nicht zeigen',christmas_tree:'Weihnachtsbaum (1. Advent bis 6. Januar)',
  _more:'Darstellung',language:'Sprache',time_format:'Uhrzeit',height:'Höhe in Pixeln (leer: automatisch)',demo:'Beispieldaten zeigen'
};
const EN={
  weather_entity:'Weather',calendars:'Calendars',entity:'Entity',name:'Name',color:'Color',icon:'Icon (emoji)',
  _site:'On the site',rain_entity:'Rain barrel: rain sensor',solar_entity:'Solar panel: irradiance or sunshine hours',wind_entity:'Windsock: wind sensor',temperature_entity:'Thermometer on the crane: outdoor temperature',temperature_minmax:'Show high and low of the day',
  _boards:'Signs and bins',signs:'Signs',bin_calendars:'Waste calendars',keyword:'Keyword in the waste calendar',bins:'Waste bins',warning_entities:'Weather warnings',dwd_online:'Fetch German weather service (DWD) warnings online',
  _tower:'Neon sign on the tower',sign_content:'Content',sign_entity:'Entity for the neon sign',sign_text:'Your text',sign_name:'Second line',sign_icon:'Icon (emoji)',sign_color:'Color',
  _banner:'Banner behind the biplane',banner_text:'Text or occasion',banner_date:'Countdown to',
  _fun:'Clock and surprises',center:'Center of the clock',frequency:'Surprises',hide:'Do not show',christmas_tree:'Christmas tree (first Advent to January 6)',
  _more:'Appearance',language:'Language',time_format:'Time format',height:'Height in pixels (empty: automatic)',demo:'Show example data'
};
const HELP_DE={calendars:'Jeder Kalender bekommt einen Namen und eine Farbe.',rain_entity:'Zeigt den Regen von heute, voll bei 20 mm. Leer: keine Tonne.',solar_entity:'W/m², Lux oder fertige Sonnenstunden. Leer: kein Panel.',wind_entity:'Leer: Wind aus der Wetter-Entität, falls vorhanden.',temperature_entity:'Leer: kein Thermometer.',
  warning_entities:'Sensoren der Integrationen DWD-Wetterwarnungen oder Meteoalarm.',dwd_online:'Schickt dafür den gerundeten Standort von Home Assistant an api.brightsky.dev.',bin_calendars:'Zum Beispiel von Waste Collection Schedule, aus einer ICS-Datei oder dein Familienkalender. Bio, Papier, Gelbe Tonne, Restmüll und Glas werden erkannt.',bins:'Nur nötig für eigene Namen und Farben. Je Tonne entweder ein Stichwort aus dem Müllkalender oder ein Sensor.',banner_date:'Mit Datum: „Noch 12 Tage bis …“, ohne Datum nur der Text.'};
const HELP_EN={calendars:'Give every calendar a name and a color.',rain_entity:'Shows the rain of today, full at 20 mm. Empty: no barrel.',solar_entity:'W/m², lux or sunshine hours. Empty: no panel.',wind_entity:'Empty: wind from the weather entity, if it has one.',temperature_entity:'Empty: no thermometer.',
  warning_entities:'Sensors of the DWD Weather Warnings or Meteoalarm integrations.',dwd_online:'Sends the rounded location of Home Assistant to api.brightsky.dev.',bin_calendars:'For example from Waste Collection Schedule, an ICS file or your family calendar. Organic, paper, recycling, trash and glass are recognized.',bins:'Only needed for your own names and colors. Each bin uses either a keyword from the waste calendar or a sensor.',banner_date:'With a date: "12 days until …", without one just the text.'};

const german=()=>{
  const ha=document.querySelector('home-assistant'),l=(ha&&ha.hass&&(ha.hass.locale&&ha.hass.locale.language||ha.hass.language))||navigator.language||'en';
  return /^de/.test(l);
};
const list=(de,...o)=>({select:{mode:'dropdown',options:o.map(([value,d,e])=>({value,label:de?d:e}))}});
const COLORS=[['#2e7d32','Grün','Green'],['#8bc34a','Hellgrün','Light green'],['#1e88e5','Blau','Blue'],['#59c8ff','Hellblau','Light blue'],['#ab47bc','Lila','Purple'],['#ff6c92','Rosa','Pink'],['#e53935','Rot','Red'],['#ff9800','Orange','Orange'],['#ffd23f','Gelb','Yellow'],['#90a4ae','Grau','Gray']];
const NEON=[['#ffd23f','Gelb','Yellow'],['#5dff8a','Grün','Green'],['#59e6ff','Blau','Blue'],['#ff6a5a','Rot','Red'],['#ff8af0','Rosa','Pink'],['#ffffff','Weiß','White']];
const SURPRISES=[['balloon','Heißluftballon','Balloon'],['bike','Fahrrad vor dem Mond','Bike in front of the moon'],['biplane','Doppeldecker','Biplane'],['birds','Vogelschwarm','Flock of birds'],['cat','Katze','Cat'],['clock_out','Feierabend an der Stechuhr','Clocking out'],['fighters','Raumjäger','Space fighters'],['fireworks','Feuerwerk','Fireworks'],['helicopter','Hubschrauber','Helicopter'],['holidays','Halloween, Ostern, Maibaum','Halloween, Easter, maypole'],['lunch','Mittagspause','Lunch break'],['meteor_shower','Sternschnuppenregen','Meteor shower'],['pigeons','Tauben auf dem Kran','Pigeons on the crane'],['plane','Flugzeug','Plane'],['shooting_star','Sternschnuppe','Shooting star'],['spaceship','Raumschiff','Spaceship'],['sparrows','Spatzen auf der Plattform','Sparrows on the platform'],['ufo','Ufo','UFO'],['windows','Bilder im Hochhaus','Pictures in the tower windows']];

export function configForm(){
  const de=german(),L=de?DE:EN,HELP=de?HELP_DE:HELP_EN,text={text:{}};
  const f=(entity,extra)=>({name:entity,selector:{entity:extra||{}}});
  const group=(name,icon,schema)=>({type:'expandable',name,title:L[name],icon,flatten:true,schema});
  const objects=(name,label_field,fields)=>({name,selector:{object:{multiple:true,label_field,description_field:'entity',fields}}});
  const field=(name,selector,required)=>({[name]:{label:L[name],selector,...(required?{required:true}:{})}});
  return {
    schema:[
      f('weather_entity',{filter:{domain:'weather'}}),
      objects('calendars','name',{...field('entity',{entity:{filter:{domain:'calendar'}}},true),...field('name',text),...field('color',list(de,...COLORS))}),
      group('_site','mdi:crane',[
        f('rain_entity',{filter:{domain:'sensor',device_class:'precipitation'}}),
        f('solar_entity',{filter:[{domain:'sensor',device_class:['irradiance','illuminance','duration']}]}),
        f('wind_entity',{filter:[{domain:'sensor',device_class:'wind_speed'},{domain:'weather'}]}),
        f('temperature_entity',{filter:{domain:'sensor',device_class:'temperature'}}),
        {name:'temperature_minmax',default:true,selector:{boolean:{}}}]),
      group('_boards','mdi:sign-text',[
        objects('signs','name',{...field('entity',{entity:{}},true),...field('name',text),...field('icon',text),...field('color',list(de,...COLORS))}),
        f('bin_calendars',{multiple:true,filter:{domain:'calendar'}}),
        objects('bins','name',{...field('name',text,true),...field('keyword',text),...field('entity',{entity:{filter:{domain:'sensor'}}}),...field('color',list(de,['black','Schwarz','Black'],['yellow','Gelb','Yellow'],['brown','Braun','Brown'],['blue','Blau','Blue'],['green','Grün','Green'],['red','Rot','Red'],['orange','Orange','Orange']))}),
        f('warning_entities',{multiple:true,filter:[{integration:'dwd_weather_warnings'},{integration:'meteoalarm'}]}),
        {name:'dwd_online',selector:{boolean:{}}}]),
      group('_tower','mdi:office-building',[
        {name:'sign_content',selector:list(de,['weather','Wetter','Weather'],['entity','Entität','Entity'],['countdown','Countdown vom Banner','Countdown from the banner'],['text','Eigener Text','Your text'],['none','Kein Hochhaus','No tower'])},
        f('sign_entity'),
        {type:'grid',name:'',flatten:true,schema:[{name:'sign_text',selector:text},{name:'sign_name',selector:text},{name:'sign_icon',selector:text},{name:'sign_color',selector:list(de,...NEON)}]}]),
      group('_banner','mdi:airplane',[{name:'banner_text',selector:text},{name:'banner_date',selector:{date:{}}}]),
      group('_fun','mdi:party-popper',[
        {name:'center',selector:list(de,['hourly','Stündlich neu','Changes every hour'],['wall','Mauer','Brick wall'],['mixer','Betonmischer','Concrete mixer'],['jackhammer','Presslufthammer','Jackhammer'],['traffic_light','Ampel','Traffic light'],['hourglass','Sanduhr','Hourglass'],['dots','Punkte','Dots'])},
        {name:'frequency',selector:list(de,['rare','Selten','Rare'],['normal','Normal','Normal'],['often','Oft','Often'])},
        {name:'hide',selector:{select:{multiple:true,options:SURPRISES.map(([value,d,e])=>({value,label:de?d:e}))}}},
        {name:'christmas_tree',default:true,selector:{boolean:{}}}]),
      group('_more','mdi:palette',[
        {name:'language',selector:list(de,['auto','Wie Home Assistant','Like Home Assistant'],['de','Deutsch','German'],['en','Englisch','English'])},
        {name:'time_format',selector:list(de,['auto','Wie Home Assistant','Like Home Assistant'],['24','24 Stunden','24 hours'],['12','12 Stunden','12 hours'])},
        {name:'height',selector:{number:{min:200,max:3000,mode:'box',unit_of_measurement:'px'}}},
        {name:'demo',selector:{boolean:{}}}])
    ],
    computeLabel:s=>L[s.name]||s.title||s.name,
    computeHelper:s=>HELP[s.name]
  };
}

// First configuration when the card is added: picks what is obviously there
export function stubConfig(hass){
  const s=(hass&&hass.states)||{},ids=Object.keys(s),a=id=>s[id].attributes||{},find=(cls,prefer,not)=>{
    const l=ids.filter(id=>/^sensor\./.test(id)&&a(id).device_class===cls&&!(not&&not.test(id)));return l.find(id=>prefer.test(id))||'';
  };
  const c={weather_entity:ids.find(id=>/^weather\./.test(id))||'',calendars:ids.filter(id=>/^calendar\./.test(id)).slice(0,4).map((entity,i)=>({entity,name:a(entity).friendly_name||entity,color:COLORS[[2,0,5,7][i]][0]})),
    rain_entity:find('precipitation',/daily|today|heute|tag/i),solar_entity:find('irradiance',/./),wind_entity:find('wind_speed',/wind/i,/gust|böe|max/i),temperature_entity:find('temperature',/outdoor|outside|aussen|au_en|garten/i)};
  Object.keys(c).forEach(k=>{if(!c[k]||Array.isArray(c[k])&&!c[k].length)delete c[k]});
  return c;
}
