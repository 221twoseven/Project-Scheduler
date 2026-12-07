/* v1.80.0 — the v2 build, 11 of 12: items 131, 138 and the first part of 130. Wording approved by
   the owner, 2026-12-07. Every address and phone in this file is made up.
   S1 the Systems page: its line, the reworded tiles, the signed-in footer
   S2 Recently opened: the last four records opened in this browser, under this copy of the suite
   S3 each product notes the record it shows (People, Office, Timeline)
   S4 Company Settings (#/settings, admins): the three company fields, and what Save sends
   S5 "Ask everyone to reload" lives there now, not in Timeline; it refuses on the preview
   S6 Timeline no longer pushes a browser's saved roster up to an empty staff list (item 130)
   Run: node tests/test-v1800.js timeline/index.html  (or via tests/run.js) */
const path=require('path'),fs=require('fs');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const ROOT=path.join(__dirname,'..'),PAGE=path.join(ROOT,'index.html');
const URL='https://example.github.io/Project-Scheduler/';
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const S=(id,name,email,admin)=>({__id:'9'+id,appId:id,Title:name,email,admin,depts:'[]',ooo:'[]'});
const ADMIN=[S('s1','Sam','user@example.com','1'),S('s2','Pat Doe','pat@example.com','')],VIEWER=[S('s1','Sam','user@example.com',''),S('s2','Pat Doe','pat@example.com','1')];
const CFG=[{__id:'5',Title:'company.address',value:'1 Example St, Sampletown'},{__id:'6',Title:'company.phone',value:'555-555-0100'}];
const REC=(app,kind,name,href,root)=>({app,kind,name,href,root:root||'/Project-Scheduler/'});

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function sys(o){
  o=o||{};
  const W=boot(PAGE,{url:(o.url||URL)+(o.hash||''),data:{staff:o.staff||ADMIN,config:o.config||CFG},localStorage:o.ls}).window;
  W.confirm=()=>o.confirm!==false;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(60);};
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/ShopTimeline_Config/.test(c.url)).map(c=>({m:c.method,u:c.url,f:(c.body&&c.body.fields)||c.body}));
  const toasts=()=>qa('#toasts .toast').map(txt).join(' | ');
  await wait(400);
  return {W,d,q,qa,txt,click,go,writes,toasts};
}

async function run(){
  sec('S1 the Systems page');
  let a=await sys();
  ok('S1 the line under the title',a.txt(a.q('.intro p'))==='Open an app to get started, or return to recent work.');
  ok('S1 Office and People say what they are for now',a.txt(a.q('#tile-office .app-description'))==='Leads, estimates, job setup and closeout, with every client\'s contacts and project history.'
    &&a.qa('.app-description').map(a.txt)[2]==='Find colleagues, their roles, availability and who reports to whom.'&&a.qa('.app-description').map(a.txt)[0]==='Plan schedules, assignments and production.');
  ok('S1 the footer: signed in, help, and Company Settings for an admin ('+a.txt(a.q('.help'))+')',!a.q('#signed').hidden&&a.txt(a.q('#signed'))==='Signed in with your company account'
    &&a.qa('.help a').filter(x=>!x.hidden).map(a.txt).join('|')==='Get help or request access|Company Settings'&&a.q('#to-settings').getAttribute('href')==='#/settings');
  {const b=await sys({staff:VIEWER});
   ok('S1 someone who is not an admin has no Company Settings link',b.q('#to-settings').hidden&&!b.q('#signed').hidden);}

  sec('S2 Recently opened');
  ok('S2 nothing opened yet: it says so',a.txt(a.q('#recent-box h2'))==='Recently opened'&&a.txt(a.q('#recent-box .micro'))==='For you'&&a.txt(a.q('#recent'))==='Nothing opened yet.');
  {const list=[REC('Office','Project','Sample showroom','/Project-Scheduler/office/#/project/lead-L8'),REC('People','Person','Casey Kim','/Project-Scheduler/people/#/person/s5'),
     REC('Timeline','Project','On the preview','/Project-Scheduler/preview/timeline/#/project/p9','/Project-Scheduler/preview/'),
     REC('Timeline','Project','Autumn window','/Project-Scheduler/timeline/#/project/p1'),REC('Office','Client','Alder <b>Studio</b>','/Project-Scheduler/office/#/client/Alder'),
     REC('Office','Lead','Fifth','/Project-Scheduler/office/#/project/lead-L1')];
   const b=await sys({ls:{systemsRecent_v1:JSON.stringify(list)}}),rows=b.qa('#recent li');
   ok('S2 the last four, newest first, each with its app and kind ('+rows.map(b.txt).join(' / ')+')',rows.map(r=>b.txt(r.querySelector('b'))+' · '+b.txt(r.querySelector('small'))).join(' / ')
     ==='Sample showroom · Office · Project / Casey Kim · People · Person / Autumn window · Timeline · Project / Alder <b>Studio</b> · Office · Client');
   ok('S2 each opens its record',rows.map(r=>r.querySelector('a').getAttribute('href')).join()==='/Project-Scheduler/office/#/project/lead-L8,/Project-Scheduler/people/#/person/s5,/Project-Scheduler/timeline/#/project/p1,/Project-Scheduler/office/#/client/Alder');
   ok('S2 a record opened on the preview is not listed on the live page; a name is shown as text',!rows.some(r=>/On the preview/.test(b.txt(r)))&&!b.q('#recent b b'));
   const p=await sys({url:URL+'preview/',ls:{systemsRecent_v1:JSON.stringify(list)}});
   ok('S2 …and the preview lists only its own',p.qa('#recent li').map(r=>p.txt(r.querySelector('b'))).join()==='On the preview');}

  sec('S3 the products note what they show');
  {const W=boot(path.join(ROOT,'people','index.html'),{url:URL+'people/#/person/s2',todosList:true,columns:{ShopTimeline_Staff:['Title','appId','depts','ooo','email','admin']},data:{staff:ADMIN,projects:[],tasks:[],todos:[]}}).window;
   await wait(1500);const l=JSON.parse(W.localStorage.getItem('systemsRecent_v1')||'[]');
   ok('S3 People: the person shown ('+JSON.stringify(l[0])+')',l.length===1&&l[0].app==='People'&&l[0].kind==='Person'&&l[0].name==='Pat Doe'&&l[0].href==='/Project-Scheduler/people/#/person/s2'&&l[0].root==='/Project-Scheduler/');
   W.eval("CD_SEL='s1';cdPaintDetail();cdPaintDetail();CD_SEL='s2';cdPaintDetail();");
   const m=JSON.parse(W.localStorage.getItem('systemsRecent_v1'));
   ok('S3 opening another puts it first; coming back moves it up, never twice',m.map(r=>r.name).join()==='Pat Doe,Sam');}
  {const W=boot(path.join(ROOT,'office','index.html'),{url:URL+'office/#/project/lead-L1',officeHome:true,clientsList:true,leadsList:true,estimatesList:true,
     data:{clients:[{__id:'7',Title:'Alder Studio',field_2:'ALD'}],projects:[],tasks:[],staff:ADMIN,leads:[{__id:'41',Title:'Lobby piece',appId:'L1',clientId:7,outcome:'open'}],estimates:[]}}).window;
   await wait(1500);let l=JSON.parse(W.localStorage.getItem('systemsRecent_v1')||'[]');
   ok('S3 Office: a lead ('+JSON.stringify(l[0])+')',l.length===1&&l[0].app==='Office'&&l[0].kind==='Lead'&&l[0].name==='Lobby piece'&&l[0].root==='/Project-Scheduler/');
   W.location.hash='#/client/'+encodeURIComponent('Alder Studio');W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(80);
   l=JSON.parse(W.localStorage.getItem('systemsRecent_v1'));
   ok('S3 Office: a client ('+l.map(r=>r.kind+' '+r.name).join(', ')+')',l[0].kind==='Client'&&l[0].name==='Alder Studio'&&l.length===2);}
  {const projects=[{appId:'p1',Title:'Window Job',client:'',jobCode:'',deadline:'2026-12-20',status:'in-fabrication',projectManager:'',drafter:'',leadFab:'',fabricators:'',activeDepartments:'["fab"]',createdAt:'2026-11-01',sortIndex:0}];
   const W=boot(FILE,{url:URL+'timeline/#/project/p1',data:{projects,tasks:[],staff:[],todos:[]}}).window;
   await wait(2200);let l=JSON.parse(W.localStorage.getItem('systemsRecent_v1')||'[]');
   ok('S3 Timeline: a project ('+JSON.stringify(l[0])+')',l.length===1&&l[0].app==='Timeline'&&l[0].kind==='Project'&&l[0].name==='Window Job'&&l[0].href==='/Project-Scheduler/timeline/#/project/p1');
   W.location.hash='#/project/new';await wait(300);
   ok('S3 …but not a project still being created',JSON.parse(W.localStorage.getItem('systemsRecent_v1')).length===1);}

  sec('S4 Company Settings');
  await a.go('#/settings');
  ok('S4 the page replaces the tiles, with a way back',a.q('#home').hidden&&!a.q('#settings').hidden&&a.txt(a.q('#settings h1'))==='Company Settings'&&a.txt(a.q('#settings .back'))==='← Back to your workspace'&&a.d.activeElement===a.q('#settings h1'));
  ok('S4 its line, and the three fields with what is saved ('+a.qa('#co label').map(l=>a.txt(l)+'='+l.querySelector('input').value).join(' | ')+')',a.txt(a.q('#settings h1+p'))==='Settings every Systems app shares. Admins only.'
    &&a.qa('#co label').map(l=>a.txt(l)+'='+l.querySelector('input').value).join('|')==='Address=1 Example St, Sampletown|Website=|Phone number=555-555-0100'&&a.txt(a.q('#co p'))==='Shown on an estimate\'s reports.');
  a.q('#co-website').value=' www.example.com ';a.q('#co-phone').value='555-555-0199';
  a.q('#co').dispatchEvent(new a.W.Event('submit',{bubbles:true,cancelable:true}));await wait(200);
  let w=a.writes();
  ok('S4 Save: a new row for the field that had none, a change to the one that changed, nothing for the one that didn\'t ('+w.map(x=>x.m+' '+JSON.stringify(x.f)).join(' / ')+')',
    w.length===2&&w[0].m==='POST'&&w[0].f.Title==='company.website'&&w[0].f.value==='www.example.com'&&w[1].m==='PATCH'&&/\/items\/6\/fields$/.test(w[1].u)&&w[1].f.value==='555-555-0199');
  ok('S4 …and says Saved.',/Saved\./.test(a.toasts()));
  a.click(a.q('#settings .back'));await a.go('');
  ok('S4 Back shows the tiles again',!a.q('#home').hidden&&a.q('#settings').hidden);
  {const b=await sys({staff:VIEWER,hash:'#/settings'});
   ok('S4 someone who is not an admin is told so, and sees no field',b.txt(b.q('#settings p'))==='Company Settings is for admins.'&&!b.q('#settings input')&&!b.writes().length);}
  {const b=await sys({hash:'#/settings'});
   ok('S4 the page\'s own address opens it; it is not sent on to Timeline',!b.q('#settings').hidden&&b.W.location.pathname==='/Project-Scheduler/');
   const c=boot(PAGE,{url:URL+'#/project/p1',data:{staff:[]}}).window;await wait(200);
   ok('S4 …while an old #/… link still is',!c.__spCalls.length);}

  sec('S5 Ask everyone to reload');
  await a.go('#/settings');
  const ver=(fs.readFileSync(PAGE,'utf8').match(/common\/common\.js\?v=([\d.]+)/)||[])[1];
  ok('S5 it says which version, and what is set now ('+a.txt(a.q('#reload-all').closest('div').previousElementSibling)+')',new RegExp('any tab older than v'+ver.replace(/\./g,'\\.')+' reloads once its user isn\'t editing or saving\\. Currently: not set\\.$').test(a.txt(a.q('#reload-all').closest('div').previousElementSibling)));
  a.click(a.q('#reload-all'));await wait(200);w=a.writes();
  ok('S5 on the live page it writes this version as the oldest allowed ('+JSON.stringify(w[w.length-1])+')',w.length===3&&w[2].m==='POST'&&w[2].f.Title==='update.minVersion'&&w[2].f.value===ver&&/Currently: v/.test(a.txt(a.q('#settings'))));
  {const b=await sys({url:URL+'preview/',hash:'#/settings'});b.click(b.q('#reload-all'));await wait(100);
   ok('S5 on the preview it refuses and writes nothing',!b.writes().length&&/Press this from the live Systems page, not the preview/.test(b.toasts()));}
  {const b=await sys({hash:'#/settings',confirm:false});b.click(b.q('#reload-all'));await wait(100);
   ok('S5 answering no writes nothing',!b.writes().length);}
  ok('S5 Timeline\'s developer page no longer has it',!/as-reload-all/.test(fs.readFileSync(FILE,'utf8')));

  sec('S6 Timeline and the staff list');
  {const W=boot(FILE,{url:URL+'timeline/',data:{projects:[],tasks:[],staff:[],todos:[]},localStorage:{shopTimelinePeople_v1:JSON.stringify([{id:'x1',name:'Old Local',email:'old@example.com',depts:[],ooo:[]}])}}).window;
   await wait(2500);
   ok('S6 an empty staff list and a roster saved in the browser: nothing is pushed up',!W.__spCalls.some(c=>c.method!=='GET'&&/ShopTimeline_Staff/.test(c.url)));
   ok('S6 …and the list\'s answer, nobody, is the roster',W.eval('PEOPLE.length')===0);}
}
