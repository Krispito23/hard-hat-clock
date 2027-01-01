export const CSS = `:host{display:block;position:relative;min-height:0}
ha-card{display:block;position:relative;height:100%;overflow:hidden;background:#0a1730;color:#f3f6fb;color-scheme:dark}
*{box-sizing:border-box}
canvas{position:absolute;top:0;left:0;width:100%;height:100%;display:block;border-radius:inherit}
#kal{position:absolute;display:flex;flex-direction:column;left:0;right:0;bottom:0;padding:0 42px 12px;font:16px/1.3 "Trebuchet MS","Avenir Next",system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}
#tage{display:grid;grid-gap:0 10px;flex:1 1 0;min-height:0}
.tag{position:relative;margin-top:12px;background:rgba(9,18,38,.86);border-radius:6px;display:flex;flex-direction:column;min-height:0}
.tag h2{margin:0;padding:4px 12px;height:52px;font-size:18px;line-height:1.2;background:#22395c;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}
.tag h2 div{min-width:0}.tag h2 strong{display:block;overflow:hidden;text-overflow:ellipsis}.tag h2 span{display:block;font-size:15px;font-weight:400}.tag h2 b{font-size:18px;margin-left:8px}
.tag h2.eng{display:grid;grid-template-columns:auto 1fr;align-content:center;align-items:baseline;padding:2px 10px}.tag h2.eng div{display:contents}
.tag h2.eng strong{grid-column:1/3}.tag h2.eng span{font-size:14px}.tag h2.eng b{font-size:17px;text-align:right;margin-left:4px}
.heute h2{background:#ffd23f;color:#101828}.heute h2 span{font-weight:600}
.tag ul{list-style:none;margin:0;padding:4px 12px 8px;overflow-y:auto;flex:1;-webkit-overflow-scrolling:touch}
.tag li{display:flex;align-items:flex-start;padding:7px 0;border-top:1px solid rgba(255,255,255,.13)}
.tag li:first-child{border-top:0}
.was{flex:1;min-width:0}.was strong{display:block;font-weight:600;overflow-wrap:break-word}.was small{font-size:15px;color:#c3d0e4}
.wer{display:flex;margin-left:8px}
.wer b{width:24px;height:24px;border-radius:50%;color:#fff;font-size:14px;line-height:24px;text-align:center;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.wer b+b{margin-left:-5px}
.viel .was strong{font-size:16px}.wenig .was strong{font-size:19px;line-height:1.25}.wenig .was small{font-size:17px}
.jetzt{margin:0 -12px;padding-left:8px!important;padding-right:12px!important;border-left:4px solid #ffd23f;background:rgba(255,210,63,.16)}
.jetzt small{color:#ffe28a!important}
.balken{padding-top:6px}.balken div{height:30px;margin-bottom:4px}
.balken .an{position:relative;z-index:1;margin-right:-11px;padding:0 6px 0 10px;display:flex;align-items:center;font-weight:600}
.balken .an.start{margin-left:6px;border-radius:15px 0 0 15px}.balken .an.ende{margin-right:6px;border-radius:0 15px 15px 0}.balken .an.start.ende{border-radius:15px}
.balken .an span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.balken .an .wer{flex:none;overflow:visible;margin-left:6px}.balken .wer b{box-shadow:0 0 0 2px #fff;height:20px;width:20px;line-height:20px;font-size:13px}
.vorbei{opacity:.45}.frei{color:#a9b8cf}
#info{position:sticky;bottom:0;margin:6px 0 0;padding:4px 10px;font-size:14px;text-align:center;background:rgba(9,18,38,.86);border-radius:6px;z-index:2}
#kal.flach,#kal.schmal{display:block}#kal.schmal{padding:0 12px 12px}.flach .tag{min-height:118px;margin-top:8px}.flach .tag ul{overflow:visible}.flach .tag h2{height:46px;padding:1px 12px}.flach .tag li{padding:5px 0}
.schmal .tag ul{overflow:visible}.schmal .tag h2{flex:none}.schmal .tag{min-height:auto}
[role=button]{cursor:pointer;-webkit-tap-highlight-color:rgba(255,210,63,.25)}
#blatt button{font:700 26px/1 "Trebuchet MS","Avenir Next",system-ui,sans-serif;color:#ffd23f;background:#22395c;border:0;border-radius:6px;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#blatt button:active{background:#35558a}#blatt button:disabled{opacity:.35;cursor:default}
#blatt{display:flex;margin-top:12px}#blatt button{flex:1;height:44px}#blatt button+button{margin-left:10px}
#blatt.breit{position:absolute;left:0;right:0;bottom:0;margin:0;pointer-events:none;z-index:1}
#blatt.breit button{pointer-events:auto;position:absolute;top:12px;bottom:12px;width:26px;height:auto;margin:0}#blatt.breit #vor{left:8px}#blatt.breit #nach{right:8px}#blatt.breit button:disabled{visibility:hidden}
#mehr{position:absolute;top:0;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,9,20,.6);font:18px/1.35 "Trebuchet MS","Avenir Next",system-ui,sans-serif}
.karte{position:relative;width:100%;max-width:520px;max-height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#14223d;border-top:6px solid #ffd23f;border-radius:8px;padding:16px 20px 18px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
.karte .titel{display:block;font-size:22px;line-height:1.25;margin-right:44px;overflow-wrap:anywhere}.karte p{margin:8px 0 0;overflow-wrap:anywhere}
.karte .wann{color:#ffe28a}.karte .text{white-space:pre-wrap;color:#c3d0e4;border-top:1px solid rgba(255,255,255,.13);padding-top:10px;margin-top:12px}
.karte .leute span{display:inline-block;margin-right:14px}.karte .leute i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px}
.karte .zu{position:absolute;top:8px;right:8px;width:44px;height:44px;font:inherit;color:#f3f6fb;background:none;border:0;border-radius:50%;cursor:pointer}
#demo{position:absolute;top:8px;left:8px;right:8px;z-index:3;display:flex;flex-wrap:wrap;justify-content:center;font:16px/1.2 "Trebuchet MS","Avenir Next",system-ui,sans-serif;pointer-events:none}
#demo button{pointer-events:auto;margin:3px;height:40px;padding:0 12px;font:inherit;color:#f3f6fb;background:rgba(9,18,38,.88);border:1px solid rgba(255,255,255,.28);border-radius:20px;cursor:pointer;max-width:100%}
#demo .wahl{pointer-events:auto;position:absolute;left:50%;transform:translateX(-50%);width:100%;max-width:680px;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:4px;padding:8px;box-sizing:border-box;overflow-y:auto;-webkit-overflow-scrolling:touch;background:rgba(9,18,38,.96);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.5)}
#demo .wahl button{margin:0;min-height:42px;height:auto;padding:6px 10px;text-align:left;overflow-wrap:anywhere;background:none;border:0;border-radius:10px}#demo .wahl [aria-selected=true]{background:#ffd23f;color:#101828}
@media(max-width:480px){#demo .wahl{grid-template-columns:1fr 1fr;font-size:15px}}
@media(hover:hover){#demo .wahl button:hover{background:rgba(255,255,255,.12)}#demo .wahl [aria-selected=true]:hover{background:#ffd23f}}
#demo button:active,#demo .wahl button:active{background:#ffd23f;color:#101828}
#demo .auf,#demo.zu *{display:none}#demo.zu{justify-content:flex-end}#demo.zu .auf{display:block;width:44px;padding:0;opacity:.6}
[hidden]{display:none!important}
`;
