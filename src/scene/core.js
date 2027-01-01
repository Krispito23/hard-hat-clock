// Grundlagen: Zugriff auf die Seite, Anzeigewerte, Erweiterungen

export const PLUGINS=()=>Array.isArray(window.hardHatClockPlugins)?window.hardHatClockPlugins:[];

export function addCore(app,root){
  const $=id=>root.getElementById(id);
  const mitKalender=()=>app.probe||(app.C.calendars||[]).some(k=>k&&k.entity);
  // D enthält die Anzeigewerte. In Home Assistant kommen sie von dort, sonst sind es Beispiele.
  const D={schnee:false,wetter:null,warnung:null,ampel:null,regen:null,sonne:null,windkmh:null,temp:null,schild:null,tafeln:[],tonnen:[],tonnenTage:-1,tage:{}};
  const wert=id=>app.probe?null:id; // Beispieldaten haben keine Entität
  let zahl=null,zahlLG='';
  const komma=n=>{if(zahlLG!==app.LG){zahlLG=app.LG;zahl=new Intl.NumberFormat(app.LG,{maximumFractionDigits:1})}return zahl.format(n)};
  Object.assign(app,{root,$,mitKalender,D,wert,komma});
}
