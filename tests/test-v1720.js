/* v1.72.0 — the v2 build, 5 of 12: items 42 and 43, cost codes and opening a project in Office
   (owner, 2026-12-04), on SystemsTemp_CostCodes, SystemsTemp_Handoffs and Projects' new columns
   (the lists spec, Part C); and Timeline's New Project scheduling a job Office opened.
   O1 before Part C exists: the Project open tab says so; Timeline's New Project is unchanged
   O2 the opening checklist: three lines worked out, two ticked, what each still needs
   O3 Open project: the code is the client's alias and the next number, nobody types it; the
      project is created in Timeline's list from the lead; the lead is linked to it
   O4 a two-letter alias; a code taken a moment before; a client with no alias
   O5 an opening that stopped halfway keeps its code, and the retry finishes it once
   O6 after opening: the record, and the QuickBooks and TimeClock+ handoffs marked by hand
   O7 Timeline: New Project lists the jobs Office opened; picking one fills and locks Office's
      fields; creating gives that project its phases and makes no second project
   O8 Timeline: a job Office opened keeps Office's fields locked on its page; no dollar field
      is ever written.
   Run: node tests/test-v1720.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD',status:''},{__id:'8',Title:'Common Ground',field_2:'CG',status:''},{__id:'9',Title:'No Alias Co',field_2:'',status:''}];
const projects=[{appId:'p1',Title:'Holiday windows',client:'Alder Studio',jobCode:'ALD041',status:'in-fabrication',activeDepartments:'[]'},
  {appId:'p2',Title:'Older job',client:'Alder Studio',jobCode:'ALD-038',status:'complete',activeDepartments:'[]'}];
const contacts=[{__id:'21',Title:'Robin Chen',clientId:7,primary:true},{__id:'22',Title:'Lee Wong',clientId:8,primary:true}];
const L=(id,sp,name,client,x)=>({__id:sp,Title:name,appId:id,clientId:client,contactId:client===7?21:22,pm:'Sam',pmId:'s1',targetDate:'2027-02-10T12:00:00Z',location:'New York',scope:'Three pieces.',outcome:'won',...x});
const leads=[L('L1','41','Lobby installation',7),L('L2','42','Pop-up kiosk',8),L('L3','43','Bare lead',7,{contactId:null,scope:'',targetDate:null}),
  L('L4','44','No alias job',9,{contactId:null}),L('L5','45','Not approved yet',7,{outcome:'open'})];
const E=(sp,lead,state)=>({__id:sp,Title:'EST-0'+sp,appId:'E'+sp,leadId:lead,revision:1,state});
const estimates=[E('61','L1','approved'),E('62','L2','approved'),E('63','L3','approved'),E('64','L4','approved'),E('65','L5','sent')];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const PCOLS=['Title','refs','leadId','location','scope','contactId','dateCertainty'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const data={clients,projects:copy(projects),tasks:[],staff:[SAM],contacts,leads:copy(leads),estimates:copy(estimates),codes:o.codes||[],handoffs:[]};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,contactsList:true,leadsList:true,estimatesList:true,
    openingLists:o.part!==false,codeTaken:o.codeTaken,projectFails:o.projectFails,now:'2026-12-04',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:o.part===false?['Title']:PCOLS,...(o.codeCols?{SystemsTemp_CostCodes:o.codeCols}:{})},data}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const pick=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const tick=el=>{el.checked=true;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const writes=re=>W.__spCalls.filter(c=>c.method!=='GET'&&re.test(c.url)).map(c=>({m:c.method,url:c.url,f:(c.body&&c.body.fields)||c.body}));
  const checks=()=>qa('#tabpanel .oline').map(c=>txt(c));
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>[txt(dt),txt(dt.nextElementSibling)]));
  const toasts=()=>qa('#toasts .toast').map(t=>txt(t));
  const ready=async()=>{pick(q('#op-cert'),'confirmed');tick(q('#op-acct'));tick(q('#op-tcp'));};
  await wait(1500);
  return {W,d,q,qa,txt,click,pick,tick,go,writes,checks,props,toasts,ready,data};
}

async function run(){
  sec('O1: before Part C exists');
  {
    const B=await office({part:false,hash:'#/project/lead-L1/Project%20open'});
    ok('the Project open tab says opening isn\'t set up', B.txt(B.q('#tabpanel'))==='Opening a project isn\'t set up in SharePoint yet.', B.txt(B.q('#tabpanel')));
    ok('no error is shown for the missing lists', !B.q('#toasts .toast'));
  }

  sec('O2: the opening checklist');
  const P=await office({hash:'#/project/lead-L3/Project%20open'}),{q,qa,txt,click,go}=P;
  let c=P.checks();
  ok('five lines, the wireframe\'s', c.length===5&&/Approved estimate and scope confirmed/.test(c[0])&&/TimeClock\+ handoff prepared/.test(c[4]), c.join(' | '));
  ok('a line says what it still needs', /Needs: a scope$/.test(c[0])&&/Needs: a client contact$/.test(c[1])&&/Needs: a target end date, the date's certainty/.test(c[2]), c.slice(0,3).join(' | '));
  ok('"Open project" waits for all five', q('#op-go').disabled&&/0\/5/.test(txt(q('#tabpanel'))));
  await go('#/project/lead-L5/Project%20open');
  ok('a lead with no approved estimate: awaiting approval, nothing to tick', !q('#op-go')&&/Awaiting approval/.test(txt(q('#tabpanel')))&&q('#op-acct').disabled&&!q('#op-cert'));
  await go('#/project/lead-L1/Project%20open');
  ok('a complete lead: two lines met, the certainty and two ticks to go', /2\/5/.test(txt(q('#tabpanel')))&&q('#op-go').disabled, txt(q('#tabpanel')).slice(0,80));
  P.pick(q('#op-cert'),'tentative');P.tick(q('#op-acct'));
  ok('four of five: still waiting', /4\/5/.test(txt(q('#tabpanel')))&&q('#op-go').disabled);
  P.tick(q('#op-tcp'));
  ok('five of five: "Open project" is offered', /5\/5/.test(txt(q('#tabpanel')))&&!q('#op-go').disabled);
  ok('before opening: the code is "Allocated at opening"; Timeline "Not yet available"', P.props()['Cost code']==='Allocated at opening'&&P.props().Timeline==='Not yet available'&&P.props().QuickBooks==='Pending', JSON.stringify(P.props()));
  ok('the budget is the locked field', P.props()['Original budget']==='Available with the Systems database');

  sec('O3: Open project');
  click(q('#op-go'));await wait(400);
  const cw=P.writes(/CostCodes/),pw=P.writes(/ShopTimeline_Projects/),lw=P.writes(/SystemsTemp_Leads/);
  ok('the code is the alias and the next number after the highest in use (ALD041, ALD-038 → ALD042)', cw.length===1&&cw[0].m==='POST'&&cw[0].f.Title==='ALD042'&&cw[0].f.alias==='ALD'&&cw[0].f.sequence===42, JSON.stringify(cw));
  ok('the code\'s row names the client, the lead, the project and who opened it', cw[0].f.clientId===7&&cw[0].f.leadId==='L1'&&!!cw[0].f.projectId&&cw[0].f.issuedBy==='Sam'&&/^2026-12-04T/.test(cw[0].f.issuedAt), JSON.stringify(cw[0].f));
  const pf=pw[0]&&pw[0].f;
  ok('one project is created in Timeline\'s list, from the lead', pw.length===1&&pw[0].m==='POST'&&pf.Title==='Lobby installation'&&pf.client==='Alder Studio'&&pf.jobCode==='ALD042'&&pf.projectManager==='Sam'&&pf.deadline==='2027-02-10'&&pf.status==='auto'&&pf.appId===cw[0].f.projectId, JSON.stringify(pf));
  ok('…with the lead, its location, scope and contact, and the date\'s certainty', pf.leadId==='L1'&&pf.location==='New York'&&pf.scope==='Three pieces.'&&pf.contactId===21&&pf.dateCertainty==='tentative', JSON.stringify(pf));
  ok('the lead is linked to the project', lw.length===1&&lw[0].m==='PATCH'&&/items\/41/.test(lw[0].url)&&lw[0].f.projectId===pf.appId, JSON.stringify(lw));
  ok('the page moves to the project\'s record, on Project open', P.W.location.hash==='#/project/'+pf.appId+'/Project%20open'&&txt(q('#main h1'))==='Lobby installation', P.W.location.hash);
  ok('the toast names the code', P.toasts().some(t=>/^ALD042 opened/.test(t)), P.toasts().join(' | '));

  sec('O6: after opening');
  let p=P.props();
  ok('the record: the estimate, the code, available for scheduling', p['Approved estimate']==='EST-061 R01'&&p['Cost code']==='ALD042'&&p.Timeline==='Available for scheduling', JSON.stringify(p));
  ok('the checklist reads done, "Project already opened"', /5\/5/.test(txt(q('#tabpanel')))&&/Project already opened/.test(txt(q('#tabpanel')))&&!q('#op-go'));
  ok('both handoffs are pending, each with its step', qa('[data-hand]').map(b=>b.dataset.hand).join('|')==='QuickBooks|TimeClock+'&&/^Pending/.test(p.QuickBooks));
  click(q('[data-hand="QuickBooks"]'));await wait(200);
  let hw=P.writes(/Handoffs/);
  ok('marking one creates its row: the system, the project, recorded, by whom', hw.length===1&&hw[0].m==='POST'&&hw[0].f.Title==='QuickBooks'&&hw[0].f.projectId===pf.appId&&hw[0].f.state==='recorded'&&hw[0].f.recordedBy==='Sam', JSON.stringify(hw));
  ok('the record and the toast follow', P.props().QuickBooks==='Setup recorded · Sam'&&P.toasts().some(t=>/^QuickBooks setup recorded/.test(t))&&qa('[data-hand]').length===1, P.props().QuickBooks);
  click([...qa('#toasts .toast')].pop().querySelector('.undo'));await wait(200);
  hw=P.writes(/Handoffs/);
  ok('Undo takes the row off: pending again', hw.length===2&&hw[1].m==='DELETE'&&/^Pending/.test(P.props().QuickBooks), JSON.stringify(hw.slice(1)));
  await go('#/projects');
  ok('the register lists the job once, Active, under its code', qa('#regtable .nm').filter(a=>txt(a)==='Lobby installation').length===1&&/ALD042/.test(txt(qa('#regtable tbody tr').find(tr=>/Lobby installation/.test(txt(tr))))));

  sec('O3b: the list names a column with other capitals (the pilot, 2026-12-08; v1.83.1)');
  {
    const C=await office({hash:'#/project/lead-L1/Project%20open',codeCols:['Title','clientId','alias','sequence','projectId','leadId','issuedBy','IssuedAt']});
    await C.ready();C.click(C.q('#op-go'));await wait(400);
    const f=(C.writes(/CostCodes/)[0]||{}).f||{};
    ok('the code\'s row is written under the list\'s own name, "IssuedAt"', /^2026-12-04T/.test(f.IssuedAt)&&!('issuedAt' in f)&&f.issuedBy==='Sam'&&f.Title==='ALD042', JSON.stringify(f));
    ok('and the project opens', C.writes(/ShopTimeline_Projects/).length===1&&C.toasts().some(t=>/ALD042 opened/.test(t)), C.toasts().join(' | '));
  }

  sec('O4: aliases and a code taken a moment before');
  await go('#/project/lead-L2/Project%20open');await P.ready();click(q('#op-go'));await wait(400);
  ok('a two-letter alias: CG001', P.writes(/CostCodes/)[1].f.Title==='CG001', JSON.stringify(P.writes(/CostCodes/)[1]));
  await go('#/project/lead-L4/Project%20open');await P.ready();
  const n=P.writes(/CostCodes|ShopTimeline_Projects/).length;click(q('#op-go'));await wait(300);
  ok('a client with no alias: refused, nothing written', P.writes(/CostCodes|ShopTimeline_Projects/).length===n&&P.toasts().some(t=>/^Give the client an alias first: the cost code starts with it\./.test(t)), P.toasts().join(' | '));
  {
    const T=await office({hash:'#/project/lead-L1/Project%20open',codeTaken:true});
    await T.ready();T.click(T.q('#op-go'));await wait(500);
    const w=T.writes(/CostCodes/).map(x=>x.f.Title),pj=T.writes(/ShopTimeline_Projects/);
    ok('the code was issued to someone else a moment before: the next one is taken', w.join('|')==='ALD042|ALD043'&&pj.length===1&&pj[0].f.jobCode==='ALD043', w.join('|'));
  }

  sec('O5: an opening that stopped halfway');
  {
    const T=await office({hash:'#/project/lead-L1/Project%20open',projectFails:true});
    await T.ready();T.click(T.q('#op-go'));await wait(500);
    ok('the project wasn\'t created: the message says the code is held', T.toasts().some(t=>/^Couldn't open the project: .* The cost code ALD042 is held for it; try again\./.test(t)), T.toasts().join(' | '));
    ok('the lead is still a lead, ready to open', T.W.location.hash==='#/project/lead-L1/Project%20open'&&!!T.q('#op-go')&&T.writes(/SystemsTemp_Leads/).length===0);
    T.click(T.q('#op-go'));await wait(500);
    const w=T.writes(/CostCodes/),pj=T.writes(/ShopTimeline_Projects/);
    ok('the retry issues no second code, and creates the project under the held one', w.length===1&&pj.length===2&&pj[1].f.jobCode==='ALD042'&&pj[1].f.appId===w[0].f.projectId, JSON.stringify(pj.map(x=>x.f.jobCode)));
  }

  sec('O1, O7, O8: Timeline');
  const J1={appId:'j1',Title:'Lobby installation',client:'Alder Studio',jobCode:'ALD042',status:'auto',projectManager:'Sam',deadline:'2027-02-10',activeDepartments:'[]',leadId:'L1',createdAt:'2026-12-04'};
  const tl=async(cols,projs)=>{const W=boot(FILE,{clientsList:true,now:'2026-12-04',columns:{ShopTimeline_Projects:cols,ShopTimeline_Clients:['Title','field_2','status']},
      data:{projects:projs,tasks:[{appId:'t1',projectId:'p1',department:'fab',startDate:'2026-12-01',endDate:'2026-12-05',assignee:'',estimatedDays:5}],staff:[SAM],clients}}).window;
    await wait(1500);const d=W.document;
    return {W,d,q:s=>d.querySelector(s),txt:el=>el?el.textContent.replace(/\s+/g,' ').trim():'',
      projWrites:()=>W.__spCalls.filter(c=>c.method!=='GET'&&/ShopTimeline_Projects/.test(c.url)),taskWrites:()=>W.__spCalls.filter(c=>c.method==='POST'&&/ShopTimeline_Tasks\//.test(c.url))};};
  {
    const T=await tl(['Title','refs'],copy(projects));
    T.q('#btn-new-proj').click();await wait(300);
    ok('without the column, New Project is unchanged: no job picker, a name to type', !T.q('#pp-job')&&!!T.q('#pp-name')&&!T.q('#pp-name').disabled);
  }
  const T=await tl(PCOLS,[...copy(projects),J1]);
  T.q('#btn-new-proj').click();await wait(300);
  const job=T.q('#pp-job');
  ok('New Project asks for a job opened in Office', !!job&&T.txt(T.d.querySelector('label[for="pp-job"]'))==='Job opened in Office'&&T.txt(job.options[0])==='Pick a job to schedule');
  ok('it lists the opened jobs with no schedule yet, and only those', [...job.options].slice(1).map(o=>T.txt(o)).join('|')==='Lobby installation · ALD042', [...job.options].map(o=>T.txt(o)).join('|'));
  ok('Office\'s fields can\'t be typed', ['#pp-name','#pp-client','#pp-code','#pp-deadline'].every(s=>T.q(s).disabled)&&T.txt(T.q('.pp-setin'))==='Set in Office');
  ok('nothing can be created until a job is picked', /Job opened in Office/.test(T.txt(T.q('#pp-needs'))), T.txt(T.q('#pp-needs')));
  job.value='j1';job.dispatchEvent(new T.W.Event('change',{bubbles:true}));await wait(300);
  ok('picking one fills its name, client, code and date', T.q('#pp-name').value==='Lobby installation'&&T.q('#pp-client').value==='Alder Studio'&&T.q('#pp-code').value==='ALD042'&&T.q('#pp-deadline').value==='2027-02-10',
    [T.q('#pp-name').value,T.q('#pp-client').value,T.q('#pp-code').value,T.q('#pp-deadline').value].join('|'));
  ok('…and they stay locked', T.q('#pp-name').disabled&&T.q('#pp-code').disabled&&/Ready to create/.test(T.txt(T.q('#pp-needs'))), T.txt(T.q('#pp-needs')));
  T.W.eval('savePageProject()');await wait(1200);
  const tpw=T.projWrites(),tw=T.taskWrites();
  ok("creating makes no second project", !tpw.some(c=>c.method==="POST"), tpw.map(c=>c.method).join());
  ok('the job gets its phases', tw.length>0&&tw.every(c=>c.body.fields.projectId==='j1'), String(tw.length));
  ok('the project keeps Office\'s name, client, code and PM', T.W.eval('ST.projects.filter(p=>p.name==="Lobby installation").length')===1
    &&T.W.eval('(p=>p.jobCode+"|"+p.client+"|"+p.projectManager+"|"+p.leadId)(ST.projects.find(p=>p.id==="j1"))')==='ALD042|Alder Studio|Sam|L1');
  ok('a change Timeline saves to the project never clears the lead', tpw.every(c=>!c.body||!c.body.fields||!('leadId' in c.body.fields)));
  await wait(300);
  ok('on the job\'s own page Office\'s fields stay locked', !!T.q('#pp-name')&&T.q('#pp-name').disabled&&T.q('#pp-code').disabled&&!T.q('#pp-job'), String(T.q('#pp-name')&&T.q('#pp-name').disabled));
  T.q('#btn-new-proj').click();await wait(300);
  ok('once scheduled, the job leaves the picker', T.q('#pp-job').options.length===1);
  const keys=[...new Set([...P.writes(/CostCodes|Handoffs|ShopTimeline_Projects/)].flatMap(c=>Object.keys(c.f||{})))];
  ok('no field written by the opening is a money field', keys.length>0&&!keys.some(k=>/price|cost(?!$)|value|amount|budget|total/i.test(k)), keys.join());
}
