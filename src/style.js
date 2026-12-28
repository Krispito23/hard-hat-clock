export const CSS=`:host{display:block;position:relative;min-height:0}
ha-card{display:block;position:relative;height:100%;overflow:hidden;background:#0a1730;color:#f3f6fb;color-scheme:dark}
*{box-sizing:border-box}
canvas{position:absolute;top:0;left:0;width:100%;height:100%;display:block;border-radius:inherit}
#kal{position:absolute;left:0;right:0;bottom:0;padding:0 12px 12px;font:16px/1.3 "Trebuchet MS","Avenir Next",system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}
#tage{display:grid;grid-gap:0 10px;height:100%}
.tag{position:relative;margin-top:12px;background:rgba(9,18,38,.86);border-radius:6px;display:flex;flex-direction:column;min-height:0}
.tag h2{margin:0;padding:4px 12px;height:52px;font-size:18px;line-height:1.2;background:#22395c;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}
.tag h2 span{font-size:15px;line-height:1.2;font-weight:400;margin-left:8px;text-align:right}.tag h2 b{display:block;font-weight:700}
.heute h2{background:#ffd23f;color:#101828;display:block;overflow:hidden}.heute h2 em{float:left;font-style:normal;font-size:16px;line-height:22px}.heute h2 strong{display:block;white-space:nowrap;line-height:22px}.heute h2 span{display:block;font-size:19px;line-height:22px}.tag h2.eng{font-size:16px}.tag h2.eng span{font-size:14px;margin-left:4px}.heute h2.eng{font-size:15px}.heute h2.eng em{font-size:13px}.heute h2.eng span{font-size:16px;margin-left:0}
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
.flach #tage{height:auto}.flach .tag{min-height:118px;margin-top:8px}.flach .tag ul{overflow:visible}.flach .tag h2{height:46px;padding:1px 12px}.flach .tag li{padding:5px 0}
.schmal #tage{height:auto}.schmal .tag ul{overflow:visible}.schmal .tag h2{flex:none}.schmal .tag{min-height:auto}
[hidden]{display:none!important}
`;
