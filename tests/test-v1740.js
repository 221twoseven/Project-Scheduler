/* v1.74.0 — the v2 build, 7 of 12: items 104 and 128, Office's Reports and Administration pages
   and the rest of a project's Financials tab (owner, 2026-12-04). Every dollar figure is a locked
   field; the counts are live; neither page writes.
   F1 the rail has both pages, and their addresses open them
   F2 Reports: the count, the pipeline by stage, the closeout list, the active projects' table
   F3 Reports shows no figure: every value is the locked field
   F4 Administration: the registry counts and the next code per alias, as an opening counts them
   F5 Administration: an alias inside another alias, a shared alias, a client with none
   F6 Administration: the integrations and the roles; before the cost codes list exists
   F7 Financials tab: the billing state is live once closeout's columns exist, and absent before
   F8 neither page writes anything.
   Run: node tests/test-v1740.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD',status:''},{__id:'8',Title:'Allen Works',field_2:'AL',status:''},
  {__id:'9',Title:'Birch Gallery',field_2:'',status:''},{__id:'10',Title:'Fieldwork Museum',field_2:'FW',status:''},{__id:'11',Title:'Fairway Shops',field_2:'fw',status:''}];
const P=(id,sp,name,x)=>({__id:sp,appId:id,Title:name,client:'Alder Studio',jobCode:'ALD0'+sp,status:'auto',activeDepartments:'[]',projectManager:'Sam',...x});
const projects=[P('p1','31','Opened and finished',{leadId:'L1'}),P('p2','32','Old finished job'),P('p3','33','Still running',{leadId:'L3'}),
  P('p4','34','Submitted job',{leadId:'L4',closeoutStatus:'submitted',closeoutChecks:'1,2,3,4'}),
  P('p5','35','Ready job',{leadId:'L5',closeoutStatus:'ready',closeoutChecks:'1,2,3,4'}),
  P('p6','36','Closed job',{leadId:'L6',closeoutStatus:'closed',billingStatus:'invoiced'})];
const T=(id,p,s,e)=>({appId:id,projectId:p,department:'install',startDate:s,endDate:e,assignee:'',estimatedDays:1});
const tasks=[T('t1','p1','2026-11-10','2026-11-13'),T('t2','p2','2026-10-01','2026-10-03'),T('t3','p3','2026-12-01','2026-12-20'),
  T('t4','p4','2026-11-20','2026-11-24'),T('t5','p5','2026-11-01','2026-11-06'),T('t6','p6','2026-09-01','2026-09-04')];
const leads=[...['L1','L3','L4','L5','L6'].map((id,i)=>({__id:String(41+i),Title:'lead '+id,appId:id,clientId:7,outcome:'won',projectId:'p'+id.slice(1)})),
  {__id:'48',Title:'New inquiry',appId:'L8',clientId:8,outcome:''},{__id:'49',Title:'Quoted job',appId:'L9',clientId:8,outcome:''}];
const estimates=[{__id:'61',Title:'EST-001',appId:'e1',leadId:'L9',revision:1,state:'draft'}];
const codes=[{__id:'71',Title:'ALD050'},{__id:'72',Title:'ALD-051'},{__id:'75',Title:'ALD-031'},{__id:'73',Title:'AL007'},{__id:'74',Title:'FW003'}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const COLS=['Title','refs','leadId','closeoutStatus','billingStatus','closeoutChecks','closeoutBy','closeoutAt','closeoutNote','folderPath','docLinks'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:o.codes!==false,activityList:true,now:'2026-12-04',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:o.part===false?['Title','leadId']:COLS},
    data:{clients,projects:copy(projects),tasks,staff:[SAM],leads:copy(leads),estimates:copy(estimates),codes:copy(codes),activity:[]}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const panel=t=>qa('#main .panel').find(p=>txt(p.querySelector('h3'))===t);
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>[txt(dt),txt(dt.nextElementSibling)]));
  await wait(1500);
  return {W,d,q,qa,txt,go,panel,props};
}
const LOCK='Available with the Systems database';

async function run(){
  sec('F1 the rail and the addresses');
  let a=await office();
  ok('F1 the rail lists the wireframe\'s five pages',a.qa('#rail a').map(a.txt).join('|')==='Overview|Projects|Clients|Reports|Administration');
  await a.go('#/reports');
  ok('F1 #/reports opens Reports, marked in the rail',a.txt(a.q('#main h1'))==='Reports'&&a.txt(a.q('#rail [aria-current="page"]'))==='Reports');
  await a.go('#/administration');
  ok('F1 #/administration opens Administration',a.txt(a.q('#main h1'))==='Administration'&&a.txt(a.q('#rail [aria-current="page"]'))==='Administration');

  sec('F2 Reports: the live counts');
  await a.go('#/reports');
  const m=a.qa('#main .metric');
  ok('F2 four counts, the wireframe\'s names',m.map(x=>a.txt(x.querySelector('.k'))).join('|')==='Pipeline value|Active contract value|Closed known revenue|Needs closeout');
  ok('F2 Needs closeout counts the three finished jobs still in closeout',a.txt(m[3].querySelector('b'))==='3');
  const bars=a.qa('.barline').map(b=>[a.txt(b.children[0]),b.querySelector('progress').value,a.txt(b.querySelector('.n'))].join(':'));
  ok('F2 the pipeline: a lead, a lead with an estimate, none ready ('+bars.join(' ')+')',bars.join(' ')==='Leads:1:1 project Estimates:1:1 project Ready to open:0:0 projects');
  ok('F2 each bar is named for a screen reader',a.qa('.barline progress').every(p=>p.getAttribute('aria-label')));
  const ex=a.qa('.qline',a.panel('Closeout Exceptions')).length,lines=[...a.panel('Closeout Exceptions').querySelectorAll('.qline')].map(l=>a.txt(l.querySelector('a'))+'='+a.txt(l.querySelector('.chip')));
  ok('F2 the closeout list: each job with its status ('+lines.join(', ')+')',lines.sort().join(',')==='Opened and finished=Needs submission,Ready job=Ready,Submitted job=Submitted'&&ex>=3);
  ok('F2 a closeout line says who and how long ago',/Sam · Work ended Nov 13 · 21 days ago/.test(a.txt(a.panel('Closeout Exceptions'))));
  ok('F2 a closeout line opens the job\'s Closeout tab',a.panel('Closeout Exceptions').querySelector('a').getAttribute('href').endsWith('/Closeout'));
  const rows=a.qa('#main table.reg tbody tr');
  ok('F2 Active Project Financials: the one active job, the wireframe\'s columns',rows.length===1&&a.txt(rows[0].querySelector('.nm'))==='Still running'
    &&a.qa('#main table.reg th').map(a.txt).join('|')==='Project|Approved value|Budget|Actual cost|Forecast cost|Forecast margin');

  sec('F3 no figure anywhere on Reports');
  ok('F3 the three values and the five columns are locked fields',m.slice(0,3).every(x=>a.txt(x).endsWith(LOCK))&&[...rows[0].children].slice(1).every(td=>a.txt(td)===LOCK));
  ok('F3 each pipeline stage\'s value is locked',a.qa('.barline').every(b=>a.txt(b).endsWith(LOCK)));
  ok('F3 no dollar sign and no percentage on the page',!/[$%]/.test(a.txt(a.q('#main'))));
  ok('F3 the page says where the figures are',/Dollar figures are kept in the Systems database/.test(a.txt(a.q('#main'))));

  sec('F4 Administration: the registry');
  await a.go('#/administration');
  const reg=()=>Object.fromEntries([...a.panel('Cost Code Registry').querySelectorAll('tbody tr')].map(tr=>[a.txt(tr.children[1]),[...tr.children].map(a.txt)]));
  let r=reg();
  ok('F4 the wireframe\'s panel, with a row per client',Object.keys(r).length===5&&[...a.panel('Cost Code Registry').querySelectorAll('th')].map(a.txt).join('|')==='Alias|Client|Codes issued|Next code');
  ok('F4 ALD: six projects\' codes and two issued (one written twice counts once), next after the highest ('+r['Alder Studio']+')',r['Alder Studio'].join('|')==='ALD|Alder Studio|8|ALD052');

  sec('F5 aliases that could be confused');
  ok('F5 AL does not count ALD\'s codes ('+r['Allen Works']+')',r['Allen Works'].join('|')==='AL|Allen Works|1|AL008');
  ok('F5 two clients on one alias are marked, and share its numbers',/^FW\|Fieldwork Museum Shared alias\|1\|FW004$/.test(r['Fieldwork Museum Shared alias'].join('|'))&&r['Fairway Shops Shared alias'][3]==='FW004');
  ok('F5 a client with no alias says so, and has no next code',r['Birch Gallery'].join('|')==='No alias|Birch Gallery|0|—');

  sec('F6 integrations, roles, and no cost codes list');
  const integ=a.txt(a.panel('Integrations'));
  ok('F6 the integrations say what is true today',/QuickBooks\s*Not connected · setup is recorded by hand/.test(integ)&&/Timeline\s*Connected · the shared project list/.test(integ)&&/Systems database\s*Not built/.test(integ));
  ok('F6 nothing is sent anywhere',/Nothing is sent to QuickBooks or TimeClock\+/.test(integ));
  const acc=a.txt(a.panel('Access & Responsibilities'));
  ok('F6 the wireframe\'s five roles, marked as not enforced',/Estimating/.test(acc)&&/Purchasing\s*Commitments and outstanding costs/.test(acc)&&/Not enforced yet/.test(acc));
  const b=await office({codes:false,hash:'#/administration'});
  ok('F6 before the list exists the registry says so, and counts the projects\' codes',/The cost codes list isn't set up in SharePoint yet/.test(b.txt(b.panel('Cost Code Registry')))
    &&/ALD\s*Alder Studio\s*6\s*ALD037/.test(b.txt(b.panel('Cost Code Registry'))));

  sec('F7 the Financials tab');
  await a.go('#/project/p6/Financials');
  let p=a.props();
  ok('F7 a closed, invoiced job: Billing state "Invoice sent"; the figures locked',p['Billing state']==='Invoice sent'&&p['Invoiced']===LOCK&&p['Forecast margin']===LOCK);
  ok('F7 the tab says where each figure will come from',/Sources, once connected: budget from Office · actuals from QuickBooks and TimeClock\+ · commitments from purchasing\./.test(a.txt(a.q('#tabpanel'))));
  await a.go('#/project/p5/Financials');
  ok('F7 a job not yet invoiced says so',a.props()['Billing state']==='Not invoiced');
  const c=await office({part:false,hash:'#/project/p6/Financials'});
  ok('F7 before closeout\'s columns exist there is no billing state',!('Billing state' in c.props())&&c.props()['Invoiced']===LOCK);

  sec('F8 nothing is written');
  ok('F8 Reports, Administration and Financials sent no write',[a,b,c].every(z=>!z.W.__spCalls.some(k=>k.method!=='GET')));
}
