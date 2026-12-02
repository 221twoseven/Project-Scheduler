/* The launch polish, first batch: item 107 shipped v1.65.4 (PR #257); items 108 to 110 shipped v1.65.5 (PR #258).
   Item 107, People's availability colours easy to read (style guide: 4.5:1 for text):
   R1 "Available" (teal) reads at 4.5:1 or better on the list, a hovered row and the selected row
   R2 "Away until …" (amber) does too
   R3 "Not available" (grey) does too
   R4 the driver ✓ in the list is the same teal
   Item 108, "No matches" says what you searched for, with a Clear button:
   R5 People: a search names itself; a filter-only miss says "these filters"; both say "with
      these filters"; Clear empties the search and the filters and brings everyone back
   R6 Office: a search names itself; Clear empties it and brings every client back
   Item 109, the people count follows the search and filters:
   R7 "N of M people · SharePoint" while filtered, "M people · SharePoint" when not
   Item 110, "Loading…" while the page loads:
   R8 Office and People show "Loading…" until the lists arrive, and it's gone after
   Run: node tests/test-v1654.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,bootPeople,suite}=require('./harness');
const {ok,done}=suite();
const ROOT=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(ROOT,'people','index.html'),'utf8');
const office=fs.readFileSync(path.join(ROOT,'office','index.html'),'utf8');
const core=fs.readFileSync(path.join(ROOT,'common','common.css'),'utf8');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

sec('Item 107: availability colours');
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

const S=(id,name,x)=>({appId:id,Title:name,depts:'[]',ooo:'[]',email:'',phone:'',role:'',admin:'',...(x||{})});
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1',depts:'["pm"]'}),S('s2','Pat Doe',{depts:'["fab"]'}),
  S('s3','Alex Reyes',{depts:'["td"]'}),S('s4','Robin Fox',{depts:'["fab"]'})];
const clients=[{Title:'Alder Studio',field_2:'ALD'},{Title:'Fieldwork Museum',field_2:'FWM'}];
const kit=W=>{const d=W.document;return {d,q:s=>d.querySelector(s),qa:s=>[...d.querySelectorAll(s)],txt:el=>el?el.textContent.trim():'',
  click:el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true})),
  type:(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));},
  pick:(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));}};};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function run(){
  sec('Item 110: Loading…');
  ok('R8 both pages open on "Loading…" in the main area',
    /<main id="main"><p class="empty" role="status">Loading…<\/p><\/main>/.test(office)
    &&/<main id="main"><p class="cd-empty" role="status">Loading…<\/p><\/main>/.test(css));

  const P=bootPeople({data:{staff,projects:[],tasks:[],todos:[]}}).window;await wait(1500);
  {const {q,qa,txt,click,type,pick}=kit(P);const rows=()=>qa('#cd-rows .cd-row');
    ok('R8 People: "Loading…" is gone once the roster is in', !/Loading…/.test(txt(q('#main')))&&rows().length===4);
    sec('Items 108, 109: People');
    ok('R7 unfiltered: "4 people · SharePoint"', txt(q('#cd-count'))==='4 people · SharePoint', txt(q('#cd-count')));
    pick(q('#cd-dept'),'fab');
    ok('R7 a department: "2 of 4 people · SharePoint"', txt(q('#cd-count'))==='2 of 4 people · SharePoint', txt(q('#cd-count')));
    type(q('#cd-q'),'zzz');
    ok('R5 a search with a filter: No one matches “zzz” with these filters.', /^No one matches “zzz” with these filters\.\s*Clear$/.test(txt(q('#cd-rows-in .cd-empty'))), txt(q('#cd-rows-in .cd-empty')));
    ok('R7 nothing shown: "0 of 4 people · SharePoint"', txt(q('#cd-count'))==='0 of 4 people · SharePoint', txt(q('#cd-count')));
    type(q('#cd-q'),'');pick(q('#cd-dept'),'install');
    ok('R5 a filter alone: No one matches these filters.', /^No one matches these filters\.\s*Clear$/.test(txt(q('#cd-rows-in .cd-empty'))), txt(q('#cd-rows-in .cd-empty')));
    type(q('#cd-q'),'<b>x');
    ok('R5 the search is shown as text, never markup', !q('#cd-rows-in .cd-empty b')&&/“<b>x”/.test(txt(q('#cd-rows-in .cd-empty'))));
    click(q('#cd-clear'));
    ok('R5 Clear empties the search and the filter, and everyone is back',
      q('#cd-q').value===''&&q('#cd-dept').value==='all'&&rows().length===4&&txt(q('#cd-count'))==='4 people · SharePoint');
    ok('R5 …and puts you back in the search box', P.document.activeElement===q('#cd-q'));
  }

  const O=boot(path.join(ROOT,'office','index.html'),{url:'https://example.github.io/Project-Scheduler/office/',clientsList:true,
    data:{clients,projects:[],tasks:[],staff:[staff[0]]}}).window;await wait(1500);
  {const {q,qa,txt,click,type}=kit(O);const rows=()=>qa('#list .row');
    sec('Items 108, 110: Office');
    ok('R8 Office: "Loading…" is gone once the clients are in', !/Loading…/.test(txt(q('#main')))&&rows().length===2);
    type(q('#q'),'zzz');
    ok('R6 a search: No clients match “zzz”.', /^No clients match “zzz”\.\s*Clear$/.test(txt(q('#list .empty'))), txt(q('#list .empty')));
    click(q('#clear'));
    ok('R6 Clear empties the search, every client is back, the search box has focus',
      q('#q').value===''&&rows().length===2&&O.document.activeElement===q('#q'));
  }
}
