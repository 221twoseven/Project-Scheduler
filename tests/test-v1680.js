/* v1.68.0 — the v2 build, 1 of 12: items 126 and 103 (owner, 2026-12-03).
   Item 126, a locked field drawn one way everywhere. Wording approved 2026-12-03: "Available
   with the Systems database", and under a panel "… are kept in the Systems database, which is
   waiting on approval."
   Item 103, Office's rail, Projects register and project record, to the Office wireframe
   (design/wireframes/TwoSeven-Office-Wireframe.html).
   L1 one helper draws a locked field, and no page words its own · L2 a locked field shows no
   figure · L3 no save from Office sends a dollar value to SharePoint
   R1 the rail: Projects and Clients, the page you're on marked · R2 Office still opens on
   Clients, and non-admins get no rail · R3 the register lists every project once, Timeline's
   and the ones from before it · R4 the stage is worked out: a forecast is a lead, a finished
   job closed, the rest active; the stage buttons count and filter · R5 search, client and PM
   filters, the count, and Clear · R6 the Value column is locked · R7 the register writes
   nothing · R8 a row opens the project's record, with the wireframe's eight tabs as real tabs
   (tab panel, arrow keys) · R9 Overview, Schedule and Financials · R10 a tab that isn't built
   says so; a project from before Timeline says what was never recorded · R11 the address
   reopens a record and its tab · R12 a client's record opens the register on its projects, and
   the register and the record agree on counts.
   Run: node tests/test-v1680.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,suite}=require('./harness');
const {ok,done}=suite();
const ROOT=path.join(__dirname,'..');
const APP=path.join(ROOT,'office','index.html');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\r\n/g,'\n');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const LOCKED='Available with the Systems database';

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD'},{__id:'8',Title:'Common Ground',field_2:'CG'}];
const P=(id,name,client,code,status,extra)=>({appId:id,Title:name,client,jobCode:code,status,activeDepartments:'[]',...(extra||{})});
const projects=[
  P('p1','Holiday windows','Alder Studio','ALD-040','auto',{projectManager:'Jamie Park',leadFab:'Sam Roe',drafter:'Ann Lee'}),
  P('p2','Traveling display','Alder Studio','','forecast'),
  P('p3','Winter display','Alder Studio','ALD-020','complete',{projectManager:'Jamie Park'}),
  P('p4','Lobby sign','Common Ground','CG-012','auto',{projectManager:'Taylor Brooks'}),
  P('p5','Walk-in job','Nobody Inc','','auto')];
const T=(id,p,dept,s,e)=>({appId:id,projectId:p,department:dept,startDate:s,endDate:e,assignee:'',estimatedDays:1});
const tasks=[T('t1','p1','cnc','2026-11-10','2026-12-20'),T('t2','p1','install','2027-01-10','2027-01-12'),
  T('t3','p3','install','2026-01-15','2026-01-16'),T('t4','p4','td','2026-11-20','2026-12-30')];
const PAST0=[{__id:'3',Title:'Old storefront',clientId:7,jobCode:'ALD-005',startDate:'2019-04-01T05:00:00Z',endDate:'2019-06-14T05:00:00Z',team:'PM Jo Day',
  description:'Storefront build-out',venue:'12 Main St',folderPath:'\\\\server\\Projects\\Old storefront'}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'[]',ooo:'[]',admin:'1'};
const PAT={appId:'s2',Title:'Pat',email:'pat@example.com',depts:'[]',ooo:'[]',admin:'1'};
const COLS=['Title','clientId','jobCode','team','startDate','endDate','description','venue','folderPath'];

sec('L1: one helper draws a locked field');
const common=read('common/common.js');
ok('common.js holds the approved wording', common.includes("const LOCKED_TEXT='"+LOCKED+"'"));
ok('…and the panel line', common.includes("' are kept in the Systems database, which is waiting on approval.'"));
for(const f of ['office/index.html','people/index.html','timeline/index.html','index.html']){
  const s=read(f).replace(/RELEASE_NOTES:BEGIN[^]*RELEASE_NOTES:END/,''); /* the release notes quote the wording */
  ok(f+' words no locked field of its own', !s.includes(LOCKED)&&!/kept in the Systems database/.test(s));
  ok(f+' draws none by hand', !/class="ts-locked/.test(s));}

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function page(hash,staff,morePast){
  const past=[...PAST0,...(morePast||[])];
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/office/'+(hash||''),clientsList:true,pastList:true,now:'2026-12-03',
    columns:{ShopTimeline_PastProjects:COLS},data:{clients,projects,tasks,staff:staff||[SAM],past}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const pick=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const names=()=>qa('#regtable tbody .nm').map(txt);
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET');
  await wait(1500);
  return {W,d,q,qa,txt,click,type,pick,go,names,writes};
}

async function run(){
  sec('R2: the Clients page (Office\'s home is Overview since v1.70.0; the harness opens #/clients)');
  const A=await page(''),{W,q,qa,txt,click,type,pick,go,names,writes}=A;
  ok('with no address, the client list shows', !!q('#list')&&txt(q('#main h1'))==='Clients');

  sec('R1: the rail');
  ok('the rail lists Overview (v1.70.0), Projects, then Clients', qa('#rail a').map(txt).join('|')==='Overview|Projects|Clients', qa('#rail a').map(txt).join('|'));
  ok('…and marks Clients as the page you\'re on', txt(q('#rail a[aria-current="page"]'))==='Clients');
  ok('it is a labelled navigation landmark', q('#rail').tagName==='NAV'&&q('#rail').getAttribute('aria-label')==='Office');
  await go('#/projects');
  ok('Projects opens the register', txt(q('#main h1'))==='Projects'&&!!q('#regtable table'));
  ok('…and the rail marks Projects', txt(q('#rail a[aria-current="page"]'))==='Projects');

  sec('R3: every project once');
  ok('five Timeline projects and one from before Timeline: six rows', names().length===6, names().join(' | '));
  ok('no project is listed twice', new Set(names()).size===6);
  ok('a project whose client isn\'t on the list is still there, under the name it carries',
    txt(qa('#regtable tbody tr').find(r=>/Walk-in job/.test(txt(r))).querySelector('.mut'))==='Nobody Inc');
  ok('the columns are the wireframe\'s', qa('#regtable th').map(txt).join('|')==='Project / client|Cost code|Lifecycle|PM|Delivery / finish|Next action|Value', qa('#regtable th').map(txt).join('|'));

  sec('R4: the stage is worked out');
  const stageOf=n=>txt(qa('#regtable tbody tr').find(r=>txt(r.querySelector('.nm'))===n).querySelector('.chip'));
  ok('a forecast is a lead', stageOf('Traveling display')==='Leads');
  ok('a finished job is closed', stageOf('Winter display')==='Closed');
  ok('a project from before Timeline is closed', stageOf('Old storefront')==='Closed');
  ok('a running job is active', stageOf('Holiday windows')==='Active'&&stageOf('Lobby sign')==='Active');
  const bar=()=>qa('#stagebar button').map(b=>txt(b));
  ok('the stage buttons are the wireframe\'s seven, each with its count',
    bar().join('|')==='All projects6|Leads1|Estimates0|Ready to open0|Active3|Closing out0|Closed2', bar().join('|'));
  click(qa('#stagebar button').find(b=>b.dataset.stage==='Leads'));
  ok('a stage button filters the list', names().join('|')==='Traveling display', names().join('|'));
  ok('…and reads as pressed', q('#stagebar button[data-stage="Leads"]').getAttribute('aria-pressed')==='true');
  ok('no project carries a stored stage: Office read no such column', !W.__spCalls.some(c=>/stage/i.test(c.url)));
  click(qa('#stagebar button').find(b=>b.dataset.stage==='All projects'));
  ok('the order is the order a job moves: leads, active, closed', names()[0]==='Traveling display'&&names().slice(-2).join('|')==='Winter display|Old storefront', names().join(' | '));

  sec('R5: search and filters');
  type(q('#rq'),'cg-012');
  ok('search finds a cost code', names().join('|')==='Lobby sign', names().join('|'));
  ok('the count follows', txt(q('#rcount'))==='1 record', txt(q('#rcount')));
  type(q('#rq'),'zzz');
  ok('nothing found says so, with Clear', /No projects match/.test(txt(q('#regtable')))&&!!q('#rclear'));
  click(q('#rclear'));
  ok('Clear brings every project back', names().length===6&&q('#rq').value==='');
  pick(q('#rclient'),'8');
  ok('the client filter keeps that client\'s projects', names().join('|')==='Lobby sign', names().join('|'));
  pick(q('#rclient'),'');pick(q('#rpm'),'Jamie Park');
  ok('the PM filter keeps that PM\'s projects', names().sort().join('|')==='Holiday windows|Winter display', names().join('|'));
  ok('the PM picker offers only PMs the register holds', qa('#rpm option').map(txt).join('|')==='All PMs|Jamie Park|Taylor Brooks', qa('#rpm option').map(txt).join('|'));
  pick(q('#rpm'),'');

  sec('R6: the Value column is locked');
  const vals=qa('#regtable tbody td.val');
  ok('every row\'s value is a locked field', vals.length===6&&vals.every(v=>v.querySelector('.ts-locked')&&txt(v)===LOCKED), vals.map(txt).join('|'));
  ok('the line under the table explains it', txt(q('#regtable .ts-locked-note'))==='Dollar figures are kept in the Systems database, which is waiting on approval. Nothing is missing from these projects.', txt(q('#regtable .ts-locked-note')));

  sec('L2: a locked field shows no figure');
  ok('no digit and no dollar sign in any locked field', qa('.ts-locked').every(e=>!/[$\d]/.test(txt(e))));
  ok('its lock icon is decoration, and the words are plain text', qa('.ts-locked svg').every(s=>s.getAttribute('aria-hidden')==='true'));

  sec('R8: a row opens the project\'s record');
  ok('a row links to the record, not into Timeline', q('#regtable tbody .nm').getAttribute('href').startsWith('#/project/'));
  await go('#/project/p1');
  ok('the record names the project', txt(q('#main h1'))==='Holiday windows');
  ok('…its cost code and client above, its PM below', /ALD-040 · Alder Studio/.test(txt(q('.rechead')))&&/PM: Jamie Park/.test(txt(q('.rechead'))), txt(q('.rechead')));
  ok('the trail leads back to Projects', q('.trail a').getAttribute('href')==='#/projects');
  ok('the rail still marks Projects', txt(q('#rail a[aria-current="page"]'))==='Projects');
  ok('Open in Timeline goes to the project', /\.\.\/timeline\/#\/project\/p1$/.test(q('.rechead a.btn').getAttribute('href')));
  const tabs=()=>qa('.tabs [role="tab"]');
  ok('the eight tabs are the wireframe\'s', tabs().map(txt).join('|')==='Overview|Estimate|Project open|Schedule|Financials|Closeout|Documents|Activity', tabs().map(txt).join('|'));
  ok('they are real tabs: a tablist, one selected, one in the tab order', q('.tabs').getAttribute('role')==='tablist'
    &&tabs().filter(t=>t.getAttribute('aria-selected')==='true').length===1&&tabs().filter(t=>t.tabIndex===0).length===1);
  ok('…with a tab panel named by the selected tab', q('#tabpanel').getAttribute('role')==='tabpanel'&&q('#tabpanel').getAttribute('aria-labelledby')===q('.tabs [aria-selected="true"]').id);
  const key=(el,k)=>el.dispatchEvent(new W.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
  key(q('.tabs [aria-selected="true"]'),'ArrowRight');
  ok('the right arrow moves to the next tab', txt(q('.tabs [aria-selected="true"]'))==='Estimate');
  key(q('.tabs [aria-selected="true"]'),'ArrowLeft');key(q('.tabs [aria-selected="true"]'),'ArrowLeft');
  ok('the left arrow wraps to the last', txt(q('.tabs [aria-selected="true"]'))==='Activity');
  key(q('.tabs [aria-selected="true"]'),'Home');
  ok('Home goes to the first', txt(q('.tabs [aria-selected="true"]'))==='Overview');
  const tab=n=>click(tabs().find(t=>txt(t)===n));
  const heads=()=>qa('#tabpanel .panelhead h3').map(txt).join('|');

  sec('R9: Overview, Schedule, Financials');
  ok('Overview: Project Details, Lifecycle & Handoffs, Commercial Summary', heads()==='Project Details|Lifecycle & Handoffs|Commercial Summary', heads());
  const dl=()=>qa('#tabpanel dl.props dt').map(dt=>txt(dt)+'='+txt(dt.nextElementSibling));
  ok('…its details come from the project', dl().includes('Client=Alder Studio')&&dl().includes('Cost code=ALD-040')&&dl().includes('Project manager=Jamie Park')&&dl().includes('Delivery / finish=Jan 12, 2027'), dl().join(' | '));
  ok('…the client opens its record', q('#tabpanel dl.props a').getAttribute('href')==='#/client/7');
  ok('…its stage and production status', dl().includes('Commercial stage=Active')&&dl().includes('Production status=Fabrication'), dl().join(' | '));
  const three=qa('#tabpanel .three > div');
  ok('…the Commercial Summary\'s three figures are locked', three.map(e=>txt(e.querySelector('.k'))).join('|')==='Approved / quoted value|Cost budget|Actual cost'&&three.every(e=>txt(e.querySelector('.ts-locked'))===LOCKED));
  ok('…with the line that explains it', /^Dollar figures are kept in the Systems database, which is waiting on approval\. Nothing is missing from this project\.$/.test(txt(q('#tabpanel .ts-locked-note'))));
  tab('Schedule');
  ok('Schedule: Production Summary and Ownership', heads()==='Production Summary|Ownership', heads());
  ok('…read from Timeline', dl().includes('Status=Fabrication')&&dl().includes('Technical designer=Ann Lee')&&dl().includes('Project lead=Sam Roe')&&dl().some(x=>/^Now and next=Now: /.test(x)), dl().join(' | '));
  ok('…with the way into Timeline, where it is edited', /\/timeline\/#\/project\/p1$/.test(q('#tabpanel a.btn').getAttribute('href'))&&/editing remains in Timeline/.test(txt(q('#tabpanel'))));
  tab('Financials');
  ok('Financials: Budget & Actuals and Billing', heads()==='Budget & Actuals|Billing', heads());
  ok('…thirteen figures, every one locked', dl().length===13&&dl().every(x=>x.endsWith('='+LOCKED)), dl().join(' | '));

  sec('R10: a tab that isn\'t built says so');
  for(const [t,re] of [['Estimate',/^Not built yet\. The estimate record is part of the v2 build\.$/],['Project open',/^Not built yet\. Opening a project in Office, with its cost code, is part of the v2 build\.$/],
    ['Closeout',/^Not built yet\. Closeout is part of the v2 build\.$/],['Documents',/^Not built yet\./],['Activity',/^Not built yet\./]]){
    tab(t);ok(t+' says it isn\'t built yet', re.test(txt(q('#tabpanel'))), txt(q('#tabpanel')));}
  await go('#/project/past-3');
  ok('a project from before Timeline opens the same record', txt(q('#main h1'))==='Old storefront'&&tabs().length===8);
  ok('…with its venue, team and description', dl().includes('Venue=12 Main St')&&dl().includes('Team=PM Jo Day')&&dl().includes('Description=Storefront build-out'), dl().join(' | '));
  ok('…and no way into Timeline, but one to where it is edited', q('.rechead a.btn').getAttribute('href')==='#/client/7/past/3');
  tab('Estimate');ok('its Estimate says none was recorded', txt(q('#tabpanel'))==='Historical record. No estimate was recorded.');
  tab('Project open');ok('its Project open says the checklist is unavailable', txt(q('#tabpanel'))==='Historical record; opening checklist unavailable.');
  tab('Closeout');ok('its Closeout says the evidence wasn\'t imported', txt(q('#tabpanel'))==='Historical record. Closeout evidence was not imported.');
  tab('Schedule');ok('its Schedule says there is none', /^No Timeline schedule for this record\./.test(txt(q('#tabpanel'))));
  tab('Documents');ok('its Documents show the project folder, with Copy', txt(q('#pv-path'))==='\\\\server\\Projects\\Old storefront'&&!!q('#pv-copy'));

  sec('R11: the address reopens a record and its tab');
  ok('picking a tab puts it in the address', /#\/project\/past-3\/Documents$/.test(W.location.hash), W.location.hash);
  const B=await page('#/project/p4/Financials');
  ok('a link opens the record on that tab', B.txt(B.q('#main h1'))==='Lobby sign'&&B.txt(B.q('.tabs [aria-selected="true"]'))==='Financials');
  await B.go('#/project/nope');
  ok('an unknown project says so, with the way back', /isn.t in the register/.test(B.txt(B.q('#main')))&&B.q('#main a.btn').getAttribute('href')==='#/projects');

  sec('R12: a client\'s record and the register agree');
  await go('#/clients');
  click(qa('#list .row').find(r=>txt(r.querySelector('b'))==='Alder Studio'));
  const inAll=parseInt(txt(qa('#rec .sec-h .mut')[0]),10);
  click(q('#to-reg'));await wait(50);W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);
  ok('"Open project register" shows the register on that client', txt(q('#main h1'))==='Projects'&&q('#rclient').value==='7');
  ok('the client\'s record counts its Timeline projects; the register adds the ones from before Timeline', inAll===3&&names().length===4, inAll+' vs '+names().join('|'));

  sec('R7 and L3: nothing written, and no dollar value');
  ok('the register and the records wrote nothing to SharePoint', writes().length===0, JSON.stringify(writes().map(c=>c.method+' '+c.url)));
  await go('#/clients');
  click(qa('#list .row').find(r=>txt(r.querySelector('b'))==='Alder Studio'));
  click(q('#add-past'));type(q('#pe-name'),'Kiosk');click(q('#pe-save'));await wait(200);
  click(q('#add'));type(q('#ce-name'),'Northline');type(q('#ce-alias'),'nlr');click(q('#ce-save'));await wait(200);
  const sent=writes().flatMap(c=>Object.keys((c.body&&c.body.fields)||{}));
  ok('Office\'s saves still go through', sent.length>0, String(writes().length));
  ok('no field Office saves is a price, cost, budget, value or amount', !sent.some(k=>/price|cost(?!.?code)|budget|value|amount|invoice|margin|paid|billed/i.test(k)), [...new Set(sent)].join(', '));

  sec('From the code review');
  click(qa('#list .row').find(r=>txt(r.querySelector('b'))==='Northline'));
  click(q('#to-reg'));await wait(50);W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);
  ok('a client with no projects: the register shows the filter that is on, never "All clients" over an empty list',
    txt(q('#rclient').selectedOptions[0])==='Northline'&&/No projects match/.test(txt(q('#regtable'))), txt(q('#rclient').selectedOptions[0])+' / '+txt(q('#regtable')));
  ok('opening a page puts focus on its title, for a keyboard or a screen reader', A.d.activeElement===q('#main h1'));
  await go('#/project/%E0%A4%A');
  ok('a link with a broken %-sequence doesn\'t throw: the project just isn\'t in the register', /isn.t in the register/.test(txt(q('#main'))), txt(q('#main')));
  ok('the tab panel keeps the page\'s focus ring', !/#tabpanel:focus\{outline:none\}/.test(read('office/index.html')));
  const D=await page('#/project/past-4',null,[{__id:'4',Title:'Mural',clientId:8}]);
  const ddl=D.qa('#tabpanel dl.props dt').map(dt=>D.txt(dt)+'='+D.txt(dt.nextElementSibling));
  ok('a past project with no description shows no empty Description row', D.txt(D.q('#main h1'))==='Mural'&&!ddl.some(x=>/^Description=/.test(x)), ddl.join(' | '));
  ok('…and its missing cost code is a dash, not "Not allocated"', ddl.includes('Cost code=—'), ddl.join(' | '));

  sec('R2: someone who isn\'t an admin');
  const C=await page('#/projects',[{...SAM,admin:''},PAT]);
  ok('gets "Office is for admins", no rail and no register', /Office is for admins/.test(C.txt(C.q('#main')))&&C.q('#rail').classList.contains('hidden')&&!C.q('#regtable'));
}
