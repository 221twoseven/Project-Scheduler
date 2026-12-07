/* v1.66.0 — the launch polish, third batch: items 113 to 117.
   Item 113, a person's projects, listed (owner, 2026-12-01: projects only, no phases):
   R1 a person's record lists the unfinished projects they're on, A–Z, each linking to Timeline
      with its code; a finished one and a project they're not on are left out; no phases listed
   Item 114, Undo in Office:
   R2 saving a changed client offers Undo, which puts the old name back (a PATCH)
   R3 a new client's Undo takes it off the list (a DELETE once it has its ID)
   R4 a removed client's Undo adds it back (a POST) and points its past projects at the new row
   R5 a past project's save and removal offer Undo too
   Item 115, People and Office on a phone:
   R6 Office: picking a client opens the record view; "Back to clients" returns to the list,
      keeping the selection and the search; the phone rules hide the list or the record
   R7 People: below 650px the list keeps Name, Title and Status, and the grips go
   Item 117, the Systems page's help link:
   R8 "Get help or request access" opens Timeline's Report a Bug or Request a Feature form
   Item 116, the tile sentences:
   R9 each Systems page tile says in a sentence what its product is for, as the owner approved
   Run: node tests/test-v1660.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,bootPeople,suite}=require('./harness');
const {ok,done}=suite();
const ROOT=path.join(__dirname,'..');
const peopleSrc=fs.readFileSync(path.join(ROOT,'people','index.html'),'utf8');
const officeSrc=fs.readFileSync(path.join(ROOT,'office','index.html'),'utf8');
const sysSrc=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const kit=W=>{const d=W.document;return {d,q:s=>d.querySelector(s),qa:s=>[...d.querySelectorAll(s)],txt:el=>el?el.textContent.trim():'',
  click:el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true})),
  type:(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));}};};

const S=(id,name,x)=>({appId:id,Title:name,depts:'[]',ooo:'[]',email:'',phone:'',role:'',admin:'',...(x||{})});
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1'}),S('s2','Pat Doe')];
const P=(id,name,code,status)=>({appId:id,Title:name,client:'Alder Studio',jobCode:code,status,projectManager:'',activeDepartments:'[]'});
const projects=[P('p1','Window Job','ALD-026','in-fabrication'),P('p2','Case Job','ALD-031','in-design'),P('p3','Old Job','ALD-001','complete'),P('p4','Other Job','FWM-002','in-design')];
const T=(id,pid,who)=>({appId:id,projectId:pid,department:'fab',startDate:'2026-11-01',endDate:'2026-12-20',assignee:who,estimatedDays:5});
const tasks=[T('t1','p1','Pat Doe'),T('t2','p1','Pat Doe'),T('t3','p2','Pat Doe'),T('t4','p3','Pat Doe'),T('t5','p4','Sam')];
const clients=[{Title:'Alder Studio',field_2:'ALD'},{Title:'Fieldwork Museum',field_2:'FWM'}];
const OURL='https://example.github.io/Project-Scheduler/office/';
const office=data=>boot(path.join(ROOT,'office','index.html'),{url:OURL,clientsList:true,
  data:{clients,projects:[],tasks:[],staff:[staff[0]],...(data||{})}}).window;

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function run(){
  sec('Item 113: a person\'s projects');
  {const W=bootPeople({data:{staff,projects,tasks,todos:[]},url:'https://example.github.io/Project-Scheduler/people/#/person/s2'}).window;
    await wait(1500);const {q,qa,txt}=kit(W);
    q('#cd-detail [data-tab="Assignments"]').click(); /* v1.76.0: the list is under the record's Assignments tab */
    const li=qa('#cd-detail .cdd-projs li');
    ok('R1 lists the unfinished projects Pat is on, A–Z, with their codes', li.map(txt).join('|')==='Case JobALD-031|Window JobALD-026', li.map(txt).join('|'));
    ok('R1 each links to the project in Timeline', li.map(l=>l.querySelector('a').getAttribute('href')).join()==='../timeline/#/project/p2,../timeline/#/project/p1');
    ok('R1 the finished one and the one Pat isn\'t on are left out; the count line stays', !/Old Job|Other Job/.test(txt(q('#cd-detail')))
      &&/On 4 phases across 3 projects/.test(txt(q('#cd-detail'))));
    ok('R1 projects only: no phases or departments in the list', !qa('#cd-detail .cdd-projs li').some(l=>/fab|Main Shop/i.test(txt(l))));
  }

  sec('Item 114: Undo in Office');
  {const W=office();await wait(1500);const {q,qa,txt,click,type}=kit(W);
    const calls=()=>W.__spCalls,n0=()=>calls().length;
    /* SharePoint answers a create with the new row's ID; the harness doesn't for clients */
    W.eval("{const c=store.create;let n=0;store.create=async(k,f)=>{const r=await c(k,f);return r&&r.id?r:{...(r||{}),id:'n'+(++n)};};}");
    const undo=()=>{const b=qa('#toasts .toast .undo').pop();click(b);};
    const pick=name=>click(qa('#list .row').find(r=>new RegExp(name).test(txt(r))));
    pick('Fieldwork');click(q('#edit'));type(q('#ce-name'),'Fieldwork Gallery');click(q('#ce-save'));await wait(200);
    ok('R2 saving shows "Fieldwork Gallery saved" with Undo', !!qa('#toasts .toast').find(t=>/Fieldwork Gallery saved/.test(t.textContent)&&t.querySelector('.undo')));
    let k=n0();undo();await wait(300);
    ok('R2 Undo puts the old name back, on screen and in a PATCH', /Fieldwork Museum/.test(txt(q('#list')))&&!/Gallery/.test(txt(q('#list')))
      &&calls().slice(k).some(c=>c.method==='PATCH'&&/ShopTimeline_Clients/.test(c.url)&&c.body&&c.body.Title==='Fieldwork Museum'));
    click(q('#add'));type(q('#ce-name'),'Northline Retail');click(q('#ce-save'));await wait(300);
    k=n0();undo();await wait(400);
    ok('R3 a new client\'s Undo takes it off the list, with a DELETE', !/Northline/.test(txt(q('#list')))
      &&calls().slice(k).some(c=>c.method==='DELETE'&&/ShopTimeline_Clients/.test(c.url)));
    const alder=W.eval('String(CLIENTS.find(c=>c.name==="Alder Studio").spId)');
    W.eval('PAST=[{spId:"y1",name:"Old Fair Stand",clientId:"'+alder+'",code:"",start:"",end:"2019-05-01",team:"",desc:"",venue:"",folder:""}];paint();');
    pick('Alder');click(q('#edit'));W.confirm=()=>true;click(q('#ce-del'));await wait(300);
    ok('R4 removing a client offers Undo', !/Alder/.test(txt(q('#list')))&&!!qa('#toasts .toast').find(t=>/Alder Studio removed/.test(t.textContent)&&t.querySelector('.undo')));
    k=n0();undo();await wait(500);
    const fresh=W.eval('String((CLIENTS.find(c=>c.name==="Alder Studio")||{}).spId)');
    ok('R4 Undo adds it back with a POST', /Alder Studio/.test(txt(q('#list')))&&calls().slice(k).some(c=>c.method==='POST'&&/ShopTimeline_Clients/.test(c.url)&&c.body&&(c.body.fields||c.body).Title==='Alder Studio'));
    ok('R4 …and its past projects point at the new row (a PATCH)', W.eval('PAST[0].clientId')===fresh&&fresh!==alder
      &&calls().slice(k).some(c=>c.method==='PATCH'&&/ShopTimeline_PastProjects/.test(c.url)));
    ok('R5 a past project\'s save and removal offer Undo', /undoToast\(name\+' saved',\(\)=>whenSaved\(row,/.test(officeSrc)
      &&/undoToast\(r\._orig\+' removed',\(\)=>\{if\(!gone/.test(officeSrc));
    pick('Fieldwork');click(q('#edit'));click(q('#ce-save'));await wait(200);
    pick('Fieldwork');click(q('#edit'));W.confirm=()=>true;click(q('#ce-del'));await wait(300);
    const ts=qa('#toasts .toast').filter(t=>t.querySelector('.undo')).map(t=>t.firstChild.nodeValue);
    ok('R2 a second save replaces the first Undo toast, never "2 changes"', ts.length===1&&ts[0]==='Fieldwork Museum removed', ts.join('|'));
  }
  {const W=office();await wait(1500);const {q,qa,txt,click}=kit(W);
    const id=W.eval('CLIENTS.find(c=>c.name==="Fieldwork Museum").spId');
    W.eval("store.remove=async()=>{throw new Error('SharePoint 503')};");
    click(qa('#list .row').find(r=>/Fieldwork/.test(txt(r))));click(q('#edit'));W.confirm=()=>true;click(q('#ce-del'));await wait(300);
    const n=W.__spCalls.length;click(qa('#toasts .toast .undo').pop());await wait(400);
    ok('R4 a removal that never reached SharePoint: Undo puts the same row back, no copy made',
      W.eval('CLIENTS.filter(c=>c.name==="Fieldwork Museum").length')===1&&W.eval('CLIENTS.find(c=>c.name==="Fieldwork Museum").spId')===id
      &&!W.__spCalls.slice(n).some(c=>c.method==='POST'));
  }

  sec('Item 115: on a phone');
  {const W=office();await wait(1500);const {q,qa,txt,click,type}=kit(W);const main=q('#main');
    ok('R6 the list first: no record open', !main.classList.contains('rec-open'));
    type(q('#q'),'fwm');click(qa('#list .row')[0]);
    ok('R6 picking a client opens the record view', main.classList.contains('rec-open')&&/Fieldwork/.test(txt(q('#rec'))));
    click(q('#back'));
    ok('R6 "Back to clients" returns to the list, keeping the selection and the search',
      !main.classList.contains('rec-open')&&q('#q').value==='fwm'&&!!q('#list .row[aria-current="true"]')&&W.document.activeElement===q('#list .row[aria-current="true"]'));
    ok('R6 the phone rules: at 650px the open record hides the list, and the list hides the record; Back shows only there',
      /@media \(max-width:650px\)\{[\s\S]*?main\.rec-open #q,main\.rec-open \.list\{display:none\}main\.rec-open #back\{display:inline-flex\}main:not\(\.rec-open\) \.rec\{display:none\}\}/.test(officeSrc)
      &&/#back\{display:none/.test(officeSrc)&&txt(q('#back'))==='Back to clients');
  }
  ok('R7 People below 650px: Name, Title and Status; the other columns and the grips hide',
    /@media\(max-width:650px\)\{[\s\S]*?\.cd-cols>span:nth-child\(n\+3\):not\(:nth-child\(10\)\),\.cd-row\.pp7>:nth-child\(n\+3\):not\(:nth-child\(10\)\),\.cd-grip\{display:none\}/.test(peopleSrc));

  sec('Item 117: the help link');
  {const m=/<a href="([^"]+)">Get help or request access<\/a>/.exec(sysSrc);
    ok('R8 the Systems page links "Get help or request access" to Timeline\'s feedback form', !!m&&m[1]==='timeline/#/issues', m&&m[1]);}

  sec('Item 116: the tile sentences');
  {const d=[...sysSrc.matchAll(/<span class="app-name">([^<]+)<\/span>[\s\S]*?<span class="app-description">([^<]+)<\/span>/g)].map(m=>m[1]+': '+m[2]).join('|');
    ok('R9 each tile says in a sentence what its product is for, in the approved wording',
      d==='Timeline: Plan schedules, assignments and production.|Office: Leads, estimates, job setup and closeout, with every client\'s contacts and project history.|People: Find colleagues, their roles, availability and who reports to whom.', d);}
}
