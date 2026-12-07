/* v1.67.0 — the Systems page signs in (item 124), and Office's tile is locked for someone
   who isn't an admin (item 118). Owner, 2026-12-02: "add sign in"; "Locked tile".
   R1 signed in: the tiles show, the "Signing in…" line goes, the header names who's signed in
   R2 an admin sees Office's tile as before: "Open Office · admins only", opening office/
   R3 someone who isn't an admin sees it locked: "Request access · admins only" and ↗, opening
      the Report a Bug or Request a Feature form (timeline/#/issues); the other tiles unchanged
   R4 signed out with the popup blocked: no tiles, a Sign in button; clicking it signs in and
      shows them
   R5 the staff list unreachable: nobody is an admin until it answers (v1.81.0, item 130)
   R6 the sign-in returns to the Systems page's own address; an old #/… link goes on to
      timeline/ without signing in here
   Run: node tests/test-v1670.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {ok,done}=suite();
const PAGE=path.join(__dirname,'..','index.html');
const URL='https://example.github.io/Project-Scheduler/';
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const S=(name,email,admin)=>({appId:name,Title:name,email,admin});
const sys=(staff,o)=>boot(PAGE,{url:URL,data:{staff},...(o||{})}).window;
const office=W=>{const a=W.document.getElementById('tile-office');
  return {href:a.getAttribute('href'),foot:a.querySelector('.app-foot').textContent,go:a.querySelector('.go').textContent,locked:a.classList.contains('locked')};};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function run(){
  sec('R1–R2: an admin, signed in');
  {const W=sys([S('Sam','user@example.com','1'),S('Pat Doe','pat@example.com','')]);await wait(300);const d=W.document;
    ok('R1 the tiles show and the "Signing in…" line goes', !d.querySelector('.app-grid').hidden&&d.getElementById('gate').hidden);
    ok('R1 the header names who\'s signed in', d.getElementById('who').textContent==='Sam', d.getElementById('who').textContent);
    ok('R1 it read the staff list to know', W.__spCalls.some(c=>/ShopTimeline_Staff/.test(c.url)));
    const o=office(W);
    ok('R2 an admin sees Office as before', o.href==='office/'&&o.foot==='Open Office · admins only'&&o.go==='→'&&!o.locked, JSON.stringify(o));
  }
  sec('R3: someone who isn\'t an admin');
  {const W=sys([S('Sam','user@example.com',''),S('Pat Doe','pat@example.com','1')]);await wait(300);const d=W.document;
    const o=office(W);
    ok('R3 Office\'s tile is locked: "Request access · admins only" and ↗', o.locked&&o.foot==='Request access · admins only'&&o.go==='↗', JSON.stringify(o));
    ok('R3 …and opens the Report a Bug or Request a Feature form', o.href==='timeline/#/issues');
    ok('R3 the tile keeps its name and sentence', /Office/.test(d.getElementById('tile-office').textContent)&&/Leads, estimates/.test(d.getElementById('tile-office').textContent));
    ok('R3 Timeline and People are unchanged', [...d.querySelectorAll('.app-link')].map(a=>a.getAttribute('href')).join()==='timeline/,timeline/#/issues,people/');
  }
  sec('R4: signed out, the popup blocked');
  {const W=sys([S('Sam','user@example.com','1')],{signedOut:true});await wait(300);const d=W.document;
    const b=d.getElementById('signin');
    ok('R4 no tiles; a Sign in button instead', d.querySelector('.app-grid').hidden&&!!b&&/Sign in with your company account/.test(d.getElementById('gate').textContent));
    ok('R4 nothing read from SharePoint while signed out', !W.__spCalls.length);
    /* the screenshot caught it: .app-grid's own display beat the hidden attribute */
    ok('R4 the hidden tiles really hide: [hidden] beats the grid\'s own display', /\[hidden\]\{display:none!important\}/.test(require('fs').readFileSync(PAGE,'utf8')));
    W.__msalBlockPopup=false;b.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));await wait(300);
    ok('R4 Sign in signs in and shows the tiles', !d.querySelector('.app-grid').hidden&&d.getElementById('gate').hidden);
    ok('R4 …and focus lands on the first tile, not lost with the button', d.activeElement===d.querySelector('.app-link'));
  }
  sec('R5: the staff list unreachable');
  {const W=sys(null,{localStorage:{shopTimelinePeople_v1:JSON.stringify([{name:'Sam',email:'user@example.com',admin:false},{name:'Pat Doe',email:'pat@example.com',admin:true}])}});
    W.eval("store.list=async()=>{throw new Error('SharePoint 503')};");
    /* the first boot already read the list; boot again with the list down */
    W.document.getElementById('tile-office').setAttribute('href','office/');
    await W.eval('systemsBoot()');
    ok('R5 nobody is an admin until the list answers: the tile is locked, the tiles still show', office(W).locked&&!W.document.querySelector('.app-grid').hidden);
  }
  {const W=sys(null,{localStorage:{shopTimelinePeople_v1:JSON.stringify([{name:'Sam',email:'user@example.com',admin:true}])}});
    W.eval("store.list=async()=>{throw new Error('SharePoint 503')};");W.document.getElementById('tile-office').setAttribute('href','office/');W.document.getElementById('tile-office').classList.remove('locked');
    await W.eval('systemsBoot()');
    ok('R5 a roster saved in the browser that says "admin" no longer unlocks it (v1.81.0, item 130)', office(W).locked&&W.document.getElementById('to-settings').hidden);
  }
  sec('R6: the sign-in address, and old links');
  {const W=sys([S('Sam','user@example.com','1')]);await wait(200);
    ok('R6 the sign-in returns to the Systems page\'s own address', W.eval('PCA.cfg.auth.redirectUri')===URL, W.eval('PCA.cfg.auth.redirectUri'));}
  {const W=boot(PAGE,{url:URL+'#/project/p1',data:{staff:[]}}).window;await wait(200);
    ok('R6 an old #/… link goes on to timeline/ without signing in here', !W.__spCalls.length&&W.document.getElementById('gate').textContent==='Signing in…');}
}
