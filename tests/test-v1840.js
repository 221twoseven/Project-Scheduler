/* v1.84.0 — item 141 (owner, 2026-12-08): a hands-on tour in Office, from a lead to a closed job, on
   the Sample client. The person does each step in the real pages; the card says what to do and
   ticks the step when the data shows it done. Every figure in this file is made up.
   T1 "Take the tour" on Overview, only with a Sample client
   T2 starting: the card, the ring, what is kept in this browser
   T3 step 1 is done by making a lead for the Sample client; Next goes to its record
   T4 a tour left open carries on after a reload, and each step reads the data
   T5 End tour
   T6 the last step
   T7 a kept tour whose job has gone is dropped
   T9 a form open over the tour: an arrow on the next field to fill in (v1.84.3)
   Run: node tests/test-v1840.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const copy=x=>JSON.parse(JSON.stringify(x));
const KEY='officeTour_v2';

const FIG=h=>JSON.stringify({v:1,set:{globalMarkup:0,discount:0,roundTo:0,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3}},
  groups:[{id:'A',name:'Front',taxRate:0,taxExempt:false}],items:[{id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1},labor:[{id:'L',name:'Build',dept:'Shop',hours:h,flat:false,rate:80,markup:null}],materials:[],installs:[]}]});
const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const P=(id,sp,name,client,x)=>({__id:sp,appId:id,Title:name,client,jobCode:'X0'+sp,status:'auto',activeDepartments:'[]',projectManager:'Sam',...x});
const projects=[P('p1','31','Sample showroom','Sample Co',{leadId:'L1'}),P('p3','33','Sample closed','Sample Co',{leadId:'L3',closeoutStatus:'closed',billingStatus:'invoiced'})];
const T=(id,p,s,e)=>({appId:id,projectId:p,department:'install',startDate:s,endDate:e,assignee:'',estimatedDays:1});
const tasks=[T('t1','p1','2026-12-01','2026-12-20'),T('t3','p3','2026-09-01','2026-09-04')];
const leads=[{__id:'41',Title:'Sample showroom',appId:'L1',clientId:7,outcome:'won',projectId:'p1'},{__id:'43',Title:'Sample closed',appId:'L3',clientId:7,outcome:'won',projectId:'p3'},
  {__id:'44',Title:'Sample next',appId:'L4',clientId:7,outcome:'open'},{__id:'45',Title:'Sample ready',appId:'L5',clientId:7,outcome:'won'}];
const E=(sp,id,lead,state,fig)=>({__id:sp,Title:'EST-0'+sp,appId:id,leadId:lead,revision:1,state,...(fig?{figures:fig}:{})});
const estimates=[E('61','E1','L1','approved',FIG(10)),E('63','E3','L3','approved',FIG(10)),E('64','E4','L4','draft',FIG(20)),E('65','E5','L5','approved',FIG(5))];
const money=[{__id:'71',Title:'p3',figures:JSON.stringify({v:1,budget:700,actual:650,commitments:0,toFinish:0,invoices:[{id:'i1',number:'INV-001',date:'2026-09-10',amount:500,paid:500}]})}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};

(async()=>{try{await run();await arrows();await follow();await reports();await closing();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:true,activityList:true,moneyList:true,now:'2026-12-08',
    localStorage:o.kept?{[KEY]:JSON.stringify(o.kept)}:undefined,
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:['Title','refs','leadId','closeoutStatus','billingStatus','closeoutChecks','closeoutBy','closeoutAt','closeoutNote'],
      SystemsTemp_Estimates:['Title','appId','leadId','revision','state','figures']},
    data:{clients:o.clients||clients,projects:copy(o.projects||projects),tasks,staff:[SAM],leads:copy(leads),estimates:copy(o.estimates||estimates),money:copy(o.money||money),activity:[]}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const set=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const card=()=>({shown:!q('#tour').hidden,step:txt(q('#tour-step')),title:txt(q('#tour-title')),act:txt(q('#tour-do')),state:txt(q('#tour-state')),next:txt(q('#tour-next')),nextOff:q('#tour-next').disabled,backOff:q('#tour-back').disabled});
  const kept=()=>JSON.parse(W.localStorage.getItem(KEY)||'null');
  await wait(1500);
  return {W,d,q,qa,txt,click,set,card,kept};
}

async function run(){
  sec('T1 Take the tour');
  let a=await office({hash:'#/overview'});
  ok('T1 Overview offers "Take the tour" beside "+ New lead"',a.txt(a.q('#main .head #tour-go'))==='Take the tour'&&!!a.q('#main .head #new-lead'));
  ok('T1 the card is hidden until it starts, and names itself',a.q('#tour').hidden&&a.q('#tour-card').getAttribute('role')==='region'&&a.q('#tour-card').getAttribute('aria-label')==='Tour');
  { const b=await office({hash:'#/overview',clients:[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:''},clients[1]]});
    ok('T1 with no Sample client there is no tour',!b.q('#tour-go')&&b.q('#tour').hidden); }

  sec('T2 starting');
  a.click(a.q('#tour-go'));await wait(100);
  let c=a.card();
  ok('T2 the first card: step 1 of 16, what a lead is',c.shown&&c.step==='STEP 1 OF 16'&&c.title==='A job starts as a lead',JSON.stringify(c));
  ok('T2 it says what to do, naming the Sample client',c.act==='Click + New lead, follow the arrow through the form and save. The client Sample Co is already picked.',c.act);
  ok('T2 To do: Next waits; there is no step to go back to',c.state==='To do'&&c.nextOff&&c.backOff&&a.q('#tour-state').dataset.k==='warn');
  ok('T2 "+ New lead" is ringed, and nothing covers the page',a.q('#new-lead').classList.contains('tour-at')&&a.qa('.tour-at').length===1&&!a.q('#tour[aria-modal]'));
  ok('T2 the offer is gone while the tour is on',!a.q('#tour-go'));
  ok('T2 where it stands is kept in this browser, with the leads already there',a.kept().i===0&&a.kept().lead===''&&a.kept().had.join()==='L1,L3,L4,L5');

  sec('T3 step 1: make a lead');
  a.click(a.q('#new-lead'));await wait(50);
  ok('T3 the lead form opens over the tour',a.q('#lead-dlg').hasAttribute('open'));
  ok('T3 the Sample client is already picked (v1.84.2)',a.q('#ld-client').value==='7');a.set(a.q('#ld-name'),'Tour job');a.click(a.q('#ld-save'));await wait(900);
  c=a.card();const made=a.kept().lead;
  ok('T3 a new lead for the Sample client marks the step Done',c.state==='Done'&&!c.nextOff&&!!made&&!['L1','L3','L4','L5'].includes(made)&&a.q('#tour-state').dataset.k==='good',JSON.stringify(c));
  { const n=a.W.__spCalls.filter(x=>x.method!=='GET').length;await wait(700);
    ok('T3 the tour itself writes nothing to SharePoint',a.W.__spCalls.filter(x=>x.method!=='GET').length===n); }
  a.click(a.q('#tour-next'));await wait(150);
  c=a.card();
  ok('T3 Next opens the new job\'s record',a.W.location.hash==='#/project/lead-'+made+'/Overview'&&c.step==='STEP 2 OF 16'&&c.title==='One record, lead to closeout',a.W.location.hash);
  ok('T3 a step that is only read has nothing to do, and Next is ready',c.act===''&&c.state===''&&!c.nextOff&&!c.backOff);
  a.click(a.q('#tour-next'));await wait(150);
  c=a.card();
  ok('T3 step 3 is on the Estimate tab, To do until the estimate has a price',/\/Estimate$/.test(a.W.location.hash)&&c.title==='Price the job'&&c.state==='To do'&&c.nextOff&&a.q('[data-est="create"]').classList.contains('tour-at')&&a.q('#tour-hole').classList.contains('do'),a.W.location.hash+' '+JSON.stringify(c)+' '+a.qa('.tour-at').length);
  a.click(a.q('#tour-back'));await wait(150);
  ok('T3 Back returns to the step before, and its page',a.card().step==='STEP 2 OF 16'&&/\/Overview$/.test(a.W.location.hash));

  sec('T4 carrying on after a reload');
  a=await office({hash:'#/clients',kept:{i:3,lead:'L4',had:[]}});
  c=a.card();
  ok('T4 the card is back at its step, and the page is left where it was opened',c.shown&&c.step==='STEP 4 OF 16'&&c.title==='Send it, then record the approval'&&a.W.location.hash==='#/clients',JSON.stringify(c));
  ok('T4 a draft estimate: To do',c.state==='To do'&&c.nextOff);
  a=await office({hash:'#/project/lead-L5/Project%20open',kept:{i:10,lead:'L5',had:[]}});
  c=a.card();
  ok('T4 step 6 on a job not yet opened: To do',c.title==='Open the project'&&c.state==='To do'&&a.q('#lead-edit').classList.contains('tour-at'));
  a=await office({hash:'#/project/p1/Schedule',kept:{i:11,lead:'L1',had:[]}});
  c=a.card();
  ok('T4 the Timeline step is read and passed: nothing to do, Next is lit, no link is pointed at (owner, 2026-12-09)',c.title==='Schedule it in Timeline'&&c.state===''&&c.act===''&&!c.nextOff&&a.q('#tabpanel').classList.contains('tour-at')&&!a.q('#tour-hole').classList.contains('do'),JSON.stringify(c));
  a=await office({hash:'#/project/p1/Financials',kept:{i:12,lead:'L1',had:[]}});
  ok('T4 step 8: To do with no budget',a.card().title==='Budget and costs'&&a.card().state==='To do');
  { const f=a.qa('#tabpanel [data-m]').find(x=>x.dataset.m==='budget');a.set(f,'500');await wait(900);
    ok('T4 typing a budget marks it Done, and the field is still the one typed in',a.card().state==='Done'&&a.d.contains(f)&&f.value==='500'); }
  a.click(a.q('#tour-next'));await wait(150);
  ok('T4 step 9 rings Add invoice: To do',a.card().title==='Invoices'&&a.card().state==='To do'&&a.txt(a.q('.tour-at'))==='Add invoice');
  a=await office({hash:'#/project/p3/Closeout',kept:{i:14,lead:'L3',had:[]}});
  ok('T4 step 10 on a closed job: Done',a.card().title==='Close it out'&&a.card().state==='Done'&&!a.card().nextOff);

  sec('T5 End tour');
  a.click(a.q('#tour-end'));await wait(100);
  ok('T5 the card and the ring go, and nothing is kept',a.q('#tour').hidden&&!a.q('.tour-at')&&a.kept()===null);
  await wait(700);
  ok('T5 it stays gone',a.q('#tour').hidden);

  sec('T6 the last step');
  a=await office({hash:'#/project/p3/Activity',kept:{i:15,lead:'L3',had:[]}});
  c=a.card();
  ok('T6 step 11 of 16 ends on Done',c.step==='STEP 16 OF 16'&&c.title==='Every step is recorded'&&c.next==='Done'&&!c.nextOff);
  a.click(a.q('#tour-next'));await wait(100);
  ok('T6 Done ends the tour and says so',a.q('#tour').hidden&&a.kept()===null&&a.qa('#toasts .toast').some(t=>/Tour finished/.test(a.txt(t))));

  sec('T7 a kept tour whose job has gone');
  a=await office({hash:'#/overview',kept:{i:4,lead:'gone',had:[]}});
  ok('T7 it is dropped without a word',a.q('#tour').hidden&&a.kept()===null&&!a.q('#toasts .toast')&&!!a.q('#tour-go'));

  sec('T8 it looks as Timeline’s coach marks do (owner, 2026-12-08; v1.84.1)');
  const fs=require('fs'),off=fs.readFileSync(OFFICE,'utf8'),tl=fs.readFileSync(path.join(__dirname,'..','timeline','index.html'),'utf8');
  const rule=(src,sel)=>{const i=src.indexOf('\n'+sel+'{');return i<0?'':src.slice(i+sel.length+2,src.indexOf('}',i));};
  const same=(a,b)=>a.replace(/var\(--acc\)/g,'var(--ts-action)')===b;
  ok('T8 the spotlight hole and its scrim are Timeline’s, value for value',!!rule(tl,'#coach-hole')&&same(rule(tl,'#coach-hole'),rule(off,'#tour-hole')),rule(off,'#tour-hole'));
  ok('T8 the card: Timeline’s width, border, shadow and movement',/width:360px;background:#fff;border:1\.5px solid #CBD5E1/.test(rule(off,'#tour-card'))&&/box-shadow:0 10px 30px rgba\(15,23,42,\.25\)/.test(rule(off,'#tour-card'))&&/transition:left \.18s ease-out,top \.18s ease-out/.test(rule(off,'#tour-card')));
  ok('T8 the pointer goes through the scrim to the page; the card takes it',/pointer-events:none/.test(rule(off,'#tour'))&&/pointer-events:auto/.test(rule(off,'#tour-card')));
  a.click(a.q('#tour-go'));await wait(100);
  ok('T8 the way out reads "Skip tour", left of Back and Next',a.txt(a.q('#tour-end'))==='Skip tour'&&a.qa('.tour-btns button').map(a.txt).join('|')==='Skip tour|Back|Next');
  ok('T8 a hole is drawn on the step’s target and the card is placed',a.q('#tour-hole').style.display===''&&/px$/.test(a.q('#tour-hole').style.width)&&/px$/.test(a.q('#tour-card').style.left)&&/px$/.test(a.q('#tour-card').style.top));
  a.W.location.hash='#/clients';a.W.dispatchEvent(new a.W.HashChangeEvent('hashchange'));await wait(700);
  ok('T8 away from the step’s page there is no hole, and the card waits',a.q('#tour-hole').style.display==='none'&&!a.q('#tour').hidden&&a.card().title==='A job starts as a lead');
  ok('T8 no key is taken from the person typing',!/tourStep\([^)]*\)[^\n]*key|key[^\n]*tourStep/.test(off));
}

/* v1.84.3 (owner, 2026-12-09): a form open over the tour shows an arrow on the next field to fill in */
async function arrows(){
  sec('T9 an arrow walks the open form');
  const a=await office({hash:'#/overview'}),at=()=>(a.q('.tour-next')||{}).id||'';
  a.click(a.q('#new-lead'));await wait(100);
  ok('T9 outside a tour the form has no arrow',!!a.q('#ld-name')&&!a.q('.tour-next'));
  a.click(a.q('#ld-cancel'));await wait(50);
  a.click(a.q('#tour-go'));await wait(100);a.click(a.q('#new-lead'));await wait(100);
  ok('T9 in the tour it starts on the project name',at()==='ld-name',at());
  a.set(a.q('#ld-name'),'Sample arrows');await wait(50);
  ok('T9 it stays on a field while the person is in it',at()==='ld-name',at());
  a.q('#ld-pm').focus();await wait(50);
  ok('T9 then the next empty field a job needs; the client is picked already',at()==='ld-pm'&&a.q('#ld-client').value==='7',at());
  a.set(a.q('#ld-pm'),a.q('#ld-pm').options[a.q('#ld-pm').options.length-1].value);await wait(50);
  ok('T9 a pick moves it on: the target end date',at()==='ld-day',at());
  a.set(a.q('#ld-day'),'2027-01-15');await wait(50);
  ok('T9 then the scope',at()==='ld-scope',at());
  a.set(a.q('#ld-scope'),'A made-up scope');await wait(50);
  ok('T9 with nothing left to fill in it points at Save',at()==='ld-save'&&a.qa('.tour-next').length===1,at());
  const off=require('fs').readFileSync(OFFICE,'utf8');
  ok('T9 the arrow is drawn inside the form, with the hole’s ring',/\.tour-next\{outline:2px solid var\(--ts-action\);outline-offset:2px\}/.test(off)&&/\.field:has\(>\.tour-next\)::before,\.btn\.tour-next::before\{/.test(off));
}

/* v1.84.4 (owner, 2026-12-09): the coach mark goes to each next control, with an arrow, through closeout */
async function follow(){
  sec('T10 the coach mark follows the next control');
  let a=await office({hash:'#/project/lead-L4/Estimate',kept:{i:2,lead:'L4',had:[]},estimates:estimates.filter(e=>e.leadId!=='L4')});
  const at=()=>a.q('.tour-at')||{dataset:{}},ds=()=>at().dataset,arrow=()=>a.q('#tour-hole').classList.contains('do');
  ok('T10 pricing starts on Create estimate, with an arrow',ds().est==='create'&&arrow(),JSON.stringify(ds()));
  a.click(at());await wait(900);
  ok('T10 then Add item',ds().estadd==='items'&&arrow(),JSON.stringify(ds()));
  a.click(at());await wait(300);
  ok('T10 the new item’s lines are open: then its labor line’s hours',/\.labor\.[^.]+\.hours$/.test(ds().f||''),JSON.stringify(ds()));
  a.set(at(),'5');await wait(300);
  if(a.card().state!=='Done'){ok('T10 hours in, no rate yet: the rate',/\.rate$/.test(ds().f||''),JSON.stringify(ds()));a.set(at(),'80');await wait(300);}
  ok('T10 priced: the step is Done, the ring is back on the tab and the arrow is gone',a.card().state==='Done'&&at().id==='tabpanel'&&!arrow(),a.card().state+' '+at().id);
  a=await office({hash:'#/project/p1/Financials',kept:{i:12,lead:'L1',had:[]}});
  ok('T10 budget: the cost budget field',ds().m==='budget'&&arrow(),JSON.stringify(ds()));
  a=await office({hash:'#/project/p1/Financials',kept:{i:13,lead:'L1',had:[]}});
  ok('T10 invoices: Add invoice',ds().madd==='1'&&arrow(),JSON.stringify(ds()));
  a.click(at());await wait(300);
  ok('T10 then the new invoice’s amount',/^invoices\.[^.]+\.amount$/.test(ds().m||''),JSON.stringify(ds()));
  const off=require('fs').readFileSync(OFFICE,'utf8');
  ok('T10 closeout: the first open tick, then the first step that can be taken',off.includes("next:()=>'[data-tick]:not(:checked):not(:disabled),[data-close]:not(:disabled)'"));
  ok('T10 the opening: the lead’s own form first, then certainty, the two ticks and Open project',off.includes("?'#lead-edit':!OPENING.cert?'#op-cert':!OPENING.acct?'#op-acct':!OPENING.tcp?'#op-tcp':'#op-go'"));
}

/* v1.85.0 (owner, 2026-12-09): each report has its own mark, with a small preview of the job's own */
async function reports(){
  sec('T11 one mark per report, with a preview');
  const names=['Invoice','Labor Review','Bill of Materials','Outsourcing','Hours Per Item','Material Cost Per Item'],keys=['invoice','labor','bom','out','hours','matcost'];
  for(const i of [0,5]){
    const a=await office({hash:'#/project/p1/Estimate',kept:{i:4+i,lead:'L1',had:[]}}),c=a.card(),at=a.q('.tour-at');
    ok('T11 step '+(5+i)+' is '+names[i]+', on its button, read and passed',c.step==='STEP '+(5+i)+' OF 16'&&c.title===names[i]&&!!at&&at.dataset.rep===keys[i]&&c.state===''&&!c.nextOff,JSON.stringify(c));
    ok('T11 it says what the report is for and how to open it',/Click it to open the full page, then Print or save as a PDF\.$/.test(a.txt(a.q('#tour-body')))&&a.txt(a.q('#tour-body')).length>80,a.txt(a.q('#tour-body')));
    ok('T11 its preview is the job’s own report, or a made-up sample that says so when the job has nothing on it; hidden from a screen reader',a.q('#tour-prev').getAttribute('aria-hidden')==='true'&&!!a.q('#tour-prev table')&&(i?/^Sample: this job has nothing on this report yet..*Birch plywood/.test(a.txt(a.q('#tour-prev'))):/Plinth/.test(a.txt(a.q('#tour-prev')))&&!/Sample:/.test(a.txt(a.q('#tour-prev')))),a.txt(a.q('#tour-prev')).slice(0,80));
  }
  const a=await office({hash:'#/project/p1/Financials',kept:{i:12,lead:'L1',had:[]}});
  ok('T11 a step that is not a report has no preview',a.q('#tour-prev').innerHTML==='');
}

/* v1.85.0: two things the pilot run found on Closeout (owner's choices, 2026-12-09) */
async function closing(){
  sec('T12 Closeout: "Submitted", and a close with money outstanding says so');
  const ready=projects.map(p=>p.appId==='p1'?{...p,status:'complete',closeoutStatus:'ready',billingStatus:'invoiced',closeoutChecks:'1,2,3,4'}:p);
  const owing=[{__id:'72',Title:'p1',figures:JSON.stringify({v:1,budget:700,actual:650,commitments:0,toFinish:0,invoices:[{id:'i1',number:'INV-001',date:'2026-12-01',amount:500,paid:300}]})}];
  let a=await office({hash:'#/project/p1/Closeout',projects:ready,money:owing});
  const line=k=>{const dt=a.qa('#tabpanel dt,#tabpanel .props>*').find(x=>a.txt(x)===k);return dt?a.txt(dt.nextElementSibling):'';};
  ok('T12 once submitted, "PM submission" reads Submitted',line('PM submission')==='Submitted',line('PM submission'));
  ok('T12 the unpaid $200.00 is named above "Confirm reconciliation & close"',a.txt(a.q('#cl-owed'))==='$200.00 is still outstanding on this job\'s invoices.'&&!!a.q('#cl-owed+.foot [data-close="finish"]'),a.txt(a.q('#cl-owed')));
  ok('T12 closing still works',!a.q('[data-close="finish"]').disabled);
  a=await office({hash:'#/project/p3/Closeout'});
  ok('T12 a closed job still reads Submitted, not Closed; paid in full, no warning',line('PM submission')==='Submitted'&&!a.q('#cl-owed'),line('PM submission'));
}

/* v1.85.1: a locked tick is drawn, since the browser's own is nearly blank */
(()=>{const off=require('fs').readFileSync(OFFICE,'utf8');ok('T13 a ticked, locked check has its own look',off.includes('.oline input[type=checkbox]:disabled:checked{appearance:none;'));})();
