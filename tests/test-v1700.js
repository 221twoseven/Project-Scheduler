/* v1.70.0 — the v2 build, 3 of 12: item 45, job leads and Office's Overview page (owner,
   2026-12-03), on the temporary list SystemsTemp_Leads (the lists spec, Part B).
   L1 Office opens on its Overview page; the rail lists it first; Clients has its own address
   L2 before the owner creates the leads list: the page works from Timeline's projects alone,
      and offers no "+ New lead"
   L3 the four counts, and each opens the register on its stage
   L4 Needs Attention: leads, forecasts and jobs ready to open, each lead with who is following
      up and what it lacks; Current Projects; the Project Open and Project Close queues
   L5 + New lead: the form, what it refuses, what a save sends, Undo
   L6 a lead's record, Edit details, its outcome moving it through the register
   L7 the client's contacts follow the client picked
   L8 a form with changes asks before it closes, and holds off a reload
   L9 no lead field is a money field; a lead opened as a project isn't listed twice.
   Run: node tests/test-v1700.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const APP=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD',status:''},{__id:'8',Title:'Common Ground',field_2:'CG',status:'prospect'},
  {__id:'9',Title:'Old Mill',field_2:'OM',status:'inactive'}];
const projects=[{appId:'p1',Title:'Holiday windows',client:'Alder Studio',jobCode:'ALD-040',status:'in-fabrication',activeDepartments:'[]',projectManager:'Sam'},
  {appId:'p2',Title:'Spring concept',client:'Common Ground',jobCode:'',status:'forecast',activeDepartments:'[]'},
  {appId:'p3',Title:'Winter display',client:'Alder Studio',jobCode:'ALD-020',status:'complete',activeDepartments:'[]'},
  {appId:'p5',Title:'Opened from a lead',client:'Alder Studio',jobCode:'ALD-041',status:'in-design',activeDepartments:'[]'}];
const contacts=[{__id:'21',Title:'Robin Chen',clientId:7,role:'',email:'robin@alder.example',phone:'',primary:true},
  {__id:'22',Title:'Ana Ruiz',clientId:7,role:'',email:'',phone:'',primary:false},{__id:'23',Title:'Lee Wong',clientId:8,role:'',email:'',phone:'',primary:true}];
const leads=[
  {__id:'41',Title:'Lobby installation',appId:'L1',clientId:7,contactId:21,pm:'Sam',pmId:'s1',targetDate:'2027-02-10T12:00:00Z',location:'New York',scope:'Three lobby pieces.',outcome:'open',followUp:'Kim Ng',followUpId:'s2'},
  {__id:'42',Title:'Pop-up kiosk',appId:'L2',clientId:8,outcome:''},
  {__id:'43',Title:'Trade show booth',appId:'L3',clientId:7,pm:'Sam',pmId:'s1',targetDate:'2027-01-15T12:00:00Z',scope:'Booth.',outcome:'won'},
  {__id:'44',Title:'Atrium mobile',appId:'L4',clientId:8,outcome:'lost'},
  {__id:'45',Title:'Summer float',appId:'L5',clientId:8,outcome:'postponed',scope:'A float.'},
  {__id:'46',Title:'Opened from a lead',appId:'L6',clientId:7,outcome:'won',projectId:'p5'}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const KIM={appId:'s2',Title:'Kim Ng',email:'kim@example.com',depts:'[]',ooo:'[]'};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function page(o){
  o=o||{};
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,contactsList:true,leadsList:o.leads!==false,now:'2026-12-03',
    columns:{ShopTimeline_Clients:['Title','field_2','status']},
    data:{clients,projects,tasks:[],staff:[SAM,KIM,{appId:'s3',Title:'Lee Ito',email:'lee@example.com',depts:'[]',ooo:'[]',role:'Senior Project Manager'}],contacts,leads:JSON.parse(JSON.stringify(leads))}}).window;
  if(o.confirm)W.confirm=o.confirm;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const pick=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const tables=()=>qa('#main table.reg').map(t=>[...t.querySelectorAll('tbody tr')].map(tr=>txt(tr.querySelector('.nm')||tr.querySelector('td'))));
  const tiles=()=>qa('.metric').map(b=>txt(b.querySelector('.k'))+'='+txt(b.querySelector('b')));
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_Leads/.test(c.url)).map(c=>({m:c.method,url:c.url,f:(c.body&&c.body.fields)||c.body}));
  const row=n=>qa('#main table.reg tbody tr').find(tr=>txt(tr.querySelector('.nm'))===n);
  const undo=()=>click([...qa('#toasts .toast')].pop().querySelector('.undo'));
  await wait(1500);
  return {W,d,q,qa,txt,click,type,pick,go,tables,tiles,writes,row,undo};
}

async function run(){
  sec('L2: before the leads list exists');
  {const B=await page({leads:false});
    ok('the Overview page shows, with its counts from Timeline\'s projects', B.tiles().join('|')==='Ready to open=0|Active projects=2|Needs closeout=0|Leads & estimates=1', B.tiles().join('|'));
    ok('…and no "+ New lead"', !B.q('#new-lead'));
    ok('nothing complains about the missing list', !B.q('#toasts .toast.err'));}

  const A=await page(),{W,q,qa,txt,click,type,pick,go,tables,tiles,writes,row,undo}=A;

  sec('L1: Office opens on Overview');
  ok('with no address, the page is Overview', txt(q('#main h1'))==='Overview');
  ok('the rail lists Overview first, and marks it', qa('#rail a').map(txt).join('|').startsWith('Overview|Projects|Clients')&&txt(q('#rail [aria-current="page"]'))==='Overview');
  await go('#/clients');
  ok('#/clients opens the Clients page', txt(q('#main h1'))==='Clients');
  click(qa('#list .row')[0]);click(q('#back'));
  await go('#/clients');
  ok('…whose address with no client picked is #/clients, so a reload stays there', W.location.hash==='#/clients', W.location.hash);
  click(qa('#list .row')[0]);click(q('#edit'));
  await go('#/overview');
  ok('the rail\'s Overview link comes back', txt(q('#main h1'))==='Overview');
  ok('an unchanged client editor left behind is over, so refreshes aren\'t held off', W.eval('EDIT')===null&&!W.eval('updBusy()'));

  sec('L3: the four counts');
  ok('ready to open, active, needs closeout, leads and estimates', tiles().join('|')==='Ready to open=1|Active projects=2|Needs closeout=0|Leads & estimates=4', tiles().join('|'));
  click(qa('.metric')[0]);await wait(50);
  ok('a count opens the register on its stage', txt(q('#main h1'))==='Projects'&&txt(q('#stagebar [aria-pressed="true"]')).startsWith('Ready to open')&&tables()[0].join('|')==='Trade show booth', tables()[0]&&tables()[0].join('|'));
  await go('#/overview');

  sec('L4: the queues');
  const [att,cur]=tables();
  ok('Needs Attention: leads and forecasts (the dated one first), then what is ready to open', att.join('|')==='Lobby installation|Pop-up kiosk|Spring concept|Summer float|Trade show booth', att.join('|'));
  ok('Current Projects: the active ones', cur.join('|')==='Holiday windows|Opened from a lead', cur.join('|'));
  ok('a lead names who is following up', /Qualify inquiry\s*Follows up: Kim Ng$/.test(txt(row('Lobby installation').children[5])), txt(row('Lobby installation').children[5]));
  ok('…or that no one is, and what it lacks', /Qualify inquiry\s*No one is following up · Missing: PM, target end date, scope$/.test(txt(row('Pop-up kiosk').children[5])), txt(row('Pop-up kiosk').children[5]));
  ok('a postponed lead stays a lead, and says so', /^Postponed/.test(txt(row('Summer float').children[5]))&&txt(row('Summer float').children[2])==='Leads');
  ok('a won lead is ready to open', txt(row('Trade show booth').children[2])==='Approved'&&txt(row('Trade show booth').children[5])==='Complete setup');
  ok('every value is the locked field, never a figure', qa('#main table.reg tbody td.val').every(td=>!!td.querySelector('.ts-locked')));
  const panels=qa('#main .two .panel').map(txt);
  ok('Project Open lists the job awaiting setup', /^Project Open.*Trade show booth\s*Approved$/.test(panels[0]), panels[0]);
  ok('Project Close says none await closeout', /No jobs awaiting closeout\.$/.test(panels[1]), panels[1]);

  sec('L5: + New lead');
  click(q('#new-lead'));
  const dlg=q('#lead-dlg');
  ok('the form opens as a dialog, titled New lead', dlg.hasAttribute('open')&&txt(q('#lead-h'))==='New lead');
  ok('its fields, as the wireframe has them, with the contact and the follow-up', qa('#lead-dlg .field > span').map(txt).join('|')==='Project name|Client|Client contact|Project manager|Target end date|Location|Who follows up|Scope', qa('#lead-dlg .field > span').map(txt).join('|'));
  /* v1.83.1 (owner, 2026-12-08): project managers lead the Project manager list, by job title or the PM department */
  const groups=[...q('#ld-pm').querySelectorAll('optgroup')].map(g=>g.label+': '+[...g.querySelectorAll('option')].map(o=>o.text).join(', '));
  ok('Project manager: project managers first, then everyone else', groups.join(' | ')==='Project managers: Lee Ito, Sam | Everyone else: Kim Ng'&&q('#ld-pm').options[0].text==='Unassigned', groups.join(' | '));
  ok('Who follows up keeps one plain list', !q('#ld-follow optgroup')&&[...q('#ld-follow').options].map(o=>o.text).join('|')==='No one|Kim Ng|Lee Ito|Sam');
  ok('an inactive client isn\'t offered', [...q('#ld-client').options].map(o=>o.text).join('|')==='Pick a client|Alder Studio|Common Ground');
  ok('the follow-up starts as whoever is signed in', q('#ld-follow').value==='s1');
  click(q('#ld-save'));
  ok('no name: it says so in the form and saves nothing', txt(q('#ld-err'))==='Give the lead a project name first.'&&!writes().length);
  type(q('#ld-name'),'  Gallery plinths ');click(q('#ld-save'));
  ok('no client: it says so', txt(q('#ld-err'))==='Pick the lead\'s client first.'&&dlg.hasAttribute('open'));
  pick(q('#ld-client'),'7');pick(q('#ld-contact'),'22');pick(q('#ld-pm'),'s2');type(q('#ld-day'),'2027-03-01');type(q('#ld-loc'),'Brooklyn');type(q('#ld-scope'),'Six plinths.');
  click(q('#ld-save'));await wait(200);
  const w=writes()[0];
  ok('Save closes the form and adds the lead to Needs Attention', !dlg.hasAttribute('open')&&!!row('Gallery plinths'));
  ok('focus goes back to the button that opened the form (the page was repainted)', A.d.activeElement===q('#new-lead'));
  ok('one row is created', writes().length===1&&w.m==='POST');
  ok('…with the name, client, contact, PM, date, location, scope, follow-up and an open outcome',
    w.f.Title==='Gallery plinths'&&w.f.clientId===7&&w.f.contactId===22&&w.f.pm==='Kim Ng'&&w.f.pmId==='s2'&&w.f.targetDate==='2027-03-01T12:00:00Z'&&w.f.location==='Brooklyn'
    &&w.f.scope==='Six plinths.'&&w.f.outcome==='open'&&w.f.followUp==='Sam'&&w.f.followUpId==='s1'&&!!w.f.appId, JSON.stringify(w.f));
  ok('the count follows', tiles()[3]==='Leads & estimates=5', tiles()[3]);
  undo();await wait(200);
  ok('Undo takes the new lead off, in SharePoint too', !row('Gallery plinths')&&writes().length===2&&writes()[1].m==='DELETE', JSON.stringify(writes().map(x=>x.m)));

  sec('L6: a lead\'s record');
  click(row('Lobby installation').querySelector('.nm'));await wait(50);
  ok('it opens as a record, marked a lead', txt(q('.rechead .code'))==='Lead · Alder Studio'&&txt(q('#main h1'))==='Lobby installation'&&txt(q('.rechead p'))==='New York · PM: Sam', txt(q('.rechead')));
  const props=()=>qa('#tabpanel dt').map(dt=>txt(dt)+'='+txt(dt.nextElementSibling)).join('|');
  ok('its details', props().startsWith('Client=Alder Studio|Cost code=Not allocated|Project manager=Sam|Delivery / finish=Feb 10, 2027|Commercial stage=Leads'), props());
  ok('its stage and next action', /Commercial stage=Leads\|Production status=Not scheduled\|Next action=Qualify inquiry/.test(props()), props());
  { const at=W.location.hash;await go(at.replace(/(\/[A-Za-z%0-9 ]+)?$/,'').replace(/(lead-[^/]+).*/,'$1')+'/Lead');
    ok('its Lead tab: contact, location, scope, follow-up and outcome (item 146)', /Client contact=Robin Chen\|Project manager=Sam\|Target end date=Feb 10, 2027\|Location=New York\|Scope=Three lobby pieces\.\|Who follows up=Kim Ng\|Outcome=Open/.test(props()), props());
    await go(at); }
  click(qa('.tabs button').find(b=>txt(b)==='Schedule'));
  ok('its Schedule tab says it isn\'t in Timeline yet', txt(q('#tabpanel'))==='Not scheduled yet. A lead reaches Timeline once it\'s opened as a project.');
  click(q('#lead-edit'));
  ok('Edit details opens the form with the lead in it, and an Outcome', txt(q('#lead-h'))==='Edit project details'&&q('#ld-name').value==='Lobby installation'&&q('#ld-contact').value==='21'
    &&[...q('#ld-outcome').options].map(o=>o.text).join('|')==='Open|Won|Lost|Cancelled|Postponed');
  pick(q('#ld-outcome'),'won');click(q('#ld-save'));await wait(200);
  const e=writes()[2];
  ok('a change updates the lead\'s own row', !!e&&e.m==='PATCH'&&/items\/41/.test(e.url)&&e.f.outcome==='won'&&e.f.Title==='Lobby installation', e&&JSON.stringify(e));
  ok('won: the record reads Approved', txt(q('.rechead .chip'))==='Approved');
  undo();await wait(200);
  ok('Undo puts it back as it was', writes().length===4&&writes()[3].f.outcome==='open'&&txt(q('.rechead .chip'))==='Leads', JSON.stringify(writes()[3]));
  await go('#/projects');click(q('#stagebar button')); /* All projects: the count's stage filter is still on */
  const lost=row('Atrium mobile');
  ok('a lost lead is kept, under Closed', !!lost&&txt(lost.children[2])==='Closed'&&txt(lost.children[5])==='Lost');

  sec('L7: the client\'s contacts');
  await go('#/overview');click(q('#new-lead'));
  const cts=()=>[...q('#ld-contact').options].map(o=>o.text).join('|');
  ok('no client yet: no contact to pick', cts()==='None');
  pick(q('#ld-client'),'7');
  ok('the client\'s contacts are offered, the primary one first', cts()==='None|Robin Chen|Ana Ruiz', cts());
  pick(q('#ld-contact'),'21');pick(q('#ld-client'),'8');
  ok('another client: its own contacts, and the old pick is dropped', cts()==='None|Lee Wong'&&q('#ld-contact').value==='', cts());

  sec('L8: a form with changes');
  ok('it holds off a reload', /lead/.test(W.eval('updWhyNot()')), W.eval('updWhyNot()'));
  W.confirm=()=>false;click(q('#ld-cancel'));
  ok('Cancel asks first, and No keeps the form', q('#lead-dlg').hasAttribute('open'));
  await go('#/projects');
  ok('…as does leaving the page: the form and the page stay', q('#lead-dlg').hasAttribute('open')&&txt(q('#main h1'))==='Overview'&&W.location.hash==='#/overview', W.location.hash);
  W.confirm=()=>true;click(q('#ld-cancel'));
  ok('Yes closes it, and the edit is over', !q('#lead-dlg').hasAttribute('open')&&W.eval('EDIT')===null&&W.eval('updWhyNot()')==='');

  sec('L9: money, and a lead that became a project');
  const src=fs.readFileSync(APP,'utf8'),to=/const leadToFields=[^;]+;/.exec(src)[0];
  ok('no lead field is a money field', !/price|cost|value|amount|budget|invoice|\$/i.test(to), to);
  await go('#/projects');
  ok('a lead opened as a project shows once, as the project', qa('#regtable .nm').filter(a=>txt(a)==='Opened from a lead').length===1);
  /* v1.83.1 (owner, 2026-12-08): "+ New lead" is on the Projects page too */
  const nb=q('#main .head #new-lead');
  ok('the Projects page has "+ New lead" at its head', !!nb&&txt(nb)==='+ New lead'&&txt(q('#main h1'))==='Projects');
  click(nb);
  ok('…and it opens the New lead form', q('#lead-dlg').hasAttribute('open')&&txt(q('#lead-h'))==='New lead');
  click(q('#ld-cancel'));
  ok('the shared data layer knows the leads list', /const LIST_LEADS='SystemsTemp_Leads';/.test(fs.readFileSync(path.join(__dirname,'..','common','common.js'),'utf8')));
}
