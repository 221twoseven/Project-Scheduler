/* v1.65.4 — item 107: People's availability colours easy to read (style guide: 4.5:1 for text).
   R1 "Available" (teal) reads at 4.5:1 or better on the list, a hovered row and the selected row
   R2 "Away until …" (amber) does too
   R3 "Not available" (grey) does too
   R4 the driver ✓ in the list is the same teal
   Run: node tests/test-v1654.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {ok,done}=require('./harness').suite();
const css=fs.readFileSync(path.join(__dirname,'..','people','index.html'),'utf8');
const core=fs.readFileSync(path.join(__dirname,'..','common','common.css'),'utf8');

const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const rule=sel=>{const m=new RegExp('^'+sel.replace(/\./g,'\\.')+'\\{[^}]*color:([^;}]+)','m').exec(css);return m&&m[1].trim();};
const tok=v=>{const m=/^var\((--[\w-]+)\)$/.exec(v||'');if(!m)return v;const t=new RegExp(m[1]+':(#[0-9A-Fa-f]{6})').exec(core);return t&&t[1];};
const bg=sel=>{const m=new RegExp('^'+sel.replace(/\./g,'\\.')+'\\{background:(#[0-9A-Fa-f]{6})','m').exec(css);return m&&m[1];};
const backs={list:tok('var(--ts-panel)'),hover:bg('.cd-row:hover'),selected:bg('.cd-row.sel')};

for(const [r,name,sel] of [['R1','Available','.cd-avail'],['R2','Away until','.cd-avail.away'],['R3','Not available','.cd-avail.off']]){
  const fg=tok(rule(sel));
  const worst=Object.entries(backs).map(([k,b])=>[k,b&&fg?cr(fg,b):0]).sort((a,b)=>a[1]-b[1])[0];
  ok(r+' "'+name+'" ('+fg+') reads at 4.5:1 or better, worst on the '+worst[0]+' row', worst[1]>=4.5, worst[1].toFixed(2));
}
ok('R4 the driver ✓ in the list is the same teal', rule('.cd-row .cd-drv')===rule('.cd-avail'), rule('.cd-row .cd-drv'));
done();
