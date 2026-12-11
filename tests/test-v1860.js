/* v1.86.0 — item 145 (owner, 2026-12-11): four things found using Office.
   U1 the tour moves on by itself once a step is done, but not while a field has the focus
   U2 a new lead's Overview has "Create estimate", and it lands on the Estimate tab
   U3 a real client's Estimate tab says where the estimator works today
   U4 a client's record lists its leads, so a lead moved to another client shows there
   U5 a report is a preview in a modal: Back and Close shut it and leave the app where it was
   U6 a lead is not a project (owner, 2026-12-11): a stage bar under every record's name, the tab
      renamed Open project, and the tour's step 2 says the lead stays a lead until it is opened
   Every figure and name in this file is made up.
   Run: node tests/test-v1860.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const copy=x=>JSON.parse(JSON.stringify(x));
const KEY='officeTour_v2';

const FIG=JSON.stringify({v:1,set:{globalMarkup:0,discount:0,roundTo:0,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3}},
  groups:[{id:'A',name:'Front',taxRate:0,taxExempt:false}],items:[{id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1},labor:[{id:'L',name:'Build',dept:'Shop',hours:10,flat:false,rate:80,markup:null}],materials:[],installs:[]}]});
const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const projects=[{__id:'31',appId:'p1',Title:'Sample showroom',client:'Sample Co',jobCode:'X031',status:'auto',activeDepartments:'[]',projectManager:'Sam',leadId:'L1'}];
const tasks=[{appId:'t1',projectId:'p1',department:'install',startDate:'2026-12-01',endDate:'2026-12-20',assignee:'',estimatedDays:1}];
const leads=[{__id:'41',Title:'Sample showroom',appId:'L1',clientId:7,outcome:'won',projectId:'p1'},
  {__id:'44',Title:'Sample next',appId:'L4',clientId:7,outcome:'open'},{__id:'46',Title:'Alder lobby',appId:'L6',clientId:8,outcome:'open'},
  {__id:'47',Title:'Alder kiosk',appId:'L7',clientId:8,outcome:'lost'}];
const estimates=[{__id:'61',Title:'EST-061',appId:'E1',leadId:'L1',revision:1,state:'approved',figures:FIG}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};

(async()=>{try{await tour();await estimate();await clientLeads();await report();await stages();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:true,activityList:true,moneyList:true,now:'2026-12-11',
    localStorage:o.kept?{[KEY]:JSON.stringify(o.kept)}:undefined,
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:['Title','refs','leadId','closeoutStatus','billingStatus','closeoutChecks'],
      SystemsTemp_Estimates:['Title','appId','leadId','revision','state','figures']},
    data:{clients,projects:copy(projects),tasks,staff:[SAM],leads:copy(leads),estimates:copy(estimates),money:[],activity:[]}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const set=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const card=()=>({step:txt(q('#tour-step')),title:txt(q('#tour-title')),state:txt(q('#tour-state'))});
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(300);};
  await wait(1500);
  return {W,d,q,qa,txt,click,set,card,go};
}

async function tour(){
  sec('U1 the tour moves on by itself');
  let a=await office({hash:'#/overview'});
  a.click(a.q('#tour-go'));await wait(100);a.click(a.q('#new-lead'));await wait(100);
  a.set(a.q('#ld-name'),'Tour job');a.click(a.q('#ld-save'));await wait(300);
  ok('U1 a new lead: step 1 shows Done first',a.card().step==='STEP 1 OF 16'&&a.card().state==='Done',JSON.stringify(a.card()));
  await wait(2000);
  ok('U1 …then the tour goes on to the job\'s record with no click on Next',a.card().step==='STEP 2 OF 16'&&/^#\/project\/lead-[^/]+\/Overview$/.test(a.W.location.hash),JSON.stringify(a.card())+' '+a.W.location.hash);
  await wait(1500);
  ok('U1 a step that is only read waits for Next',a.card().step==='STEP 2 OF 16');
  a.click(a.q('#tour-back'));await wait(1500);
  ok('U1 Back to a step already done stays there',a.card().step==='STEP 1 OF 16'&&a.card().state==='Done');

  a=await office({hash:'#/project/p1/Financials',kept:{i:12,lead:'L1',had:[]}});
  const f=a.qa('#tabpanel [data-m]').find(x=>x.dataset.m==='budget');
  f.focus();a.set(f,'500');await wait(1800);
  ok('U1 while the person is still in the field it waits, Done',a.card().title==='Budget and costs'&&a.card().state==='Done'&&a.d.activeElement===f,JSON.stringify(a.card()));
  f.blur();await wait(2500);
  ok('U1 once they leave it, it moves on',a.card().title==='Invoices'&&a.card().state==='To do',JSON.stringify(a.card()));
}

async function estimate(){
  sec('U2 Create estimate on a new lead\'s Overview');
  const a=await office({hash:'#/project/lead-L4'});
  const b=a.q('#tabpanel [data-est="create"]');
  ok('U2 a lead with no estimate offers "Create estimate" on its Overview',!!b&&a.txt(b)==='Create estimate'&&b.classList.contains('primary'));
  const n=a.W.__spCalls.length;a.click(b);await wait(900);
  ok('U2 it makes the estimate and shows it on the Estimate tab',/\/Estimate$/.test(a.W.location.hash)&&a.W.__spCalls.slice(n).some(c=>c.method==='POST'&&/Estimates/.test(c.url))&&!!a.q('[data-est="sent"]'),a.W.location.hash);
  await a.go('#/project/lead-L4');
  ok('U2 with an estimate, the Overview offers "Review estimate"',a.txt(a.q('#tabpanel a.btn.primary'))==='Review estimate'&&!a.q('#tabpanel [data-est="create"]'));

  sec('U3 a real client\'s Estimate tab');
  await a.go('#/project/lead-L6/Estimate');
  ok('U3 it says the estimator works on the Sample client today',/Until then, the estimator works on Sample Co's jobs: try it there\.$/.test(a.txt(a.q('#tabpanel .ts-locked-note'))),a.txt(a.q('#tabpanel .ts-locked-note')));
}

async function clientLeads(){
  sec('U4 a client\'s record lists its leads');
  const a=await office({hash:'#/client/8'});
  const leadsOn=()=>{const s=a.qa('#rec .sec').find(x=>a.txt(x.querySelector('h3'))==='Leads');return s?a.qa('#rec .sec').filter(x=>x===s).flatMap(x=>[...x.querySelectorAll('.nm')].map(a.txt)):[];};
  ok('U4 Alder Studio shows its open lead, linked to its record',leadsOn().join()==='Alder lobby'&&!!a.q('#rec a.proj[href="#/project/lead-L6"]'),leadsOn().join());
  await a.go('#/project/lead-L4');
  a.click(a.q('#lead-edit'));await wait(100);a.set(a.q('#ld-client'),'8');a.click(a.q('#ld-save'));await wait(300);
  await a.go('#/client/8');
  ok('U4 a lead moved from Sample Co to Alder Studio shows on Alder Studio\'s record',leadsOn().join()==='Alder lobby,Sample next',leadsOn().join());
  await a.go('#/client/7');
  ok('U4 …and no longer on Sample Co\'s; an opened lead is a project there, not a lead',leadsOn().join()==='',leadsOn().join());
}

async function report(){
  sec('U5 a report is a preview in a modal');
  const a=await office({hash:'#/project/p1/Estimate'});
  const btn=a.qa('[data-rep]').find(b=>a.txt(b)==='Invoice');
  btn.focus();a.click(btn);await wait(100);
  const box=a.q('#est-rep');
  ok('U5 it opens as a modal dialog, named, with the focus on Close',!!box&&box.tagName==='DIALOG'&&box.open&&box.classList.contains('modal')&&box.getAttribute('aria-label')==='Invoice'&&a.d.activeElement===a.q('#rep-close'));
  a.W.history.back();await wait(300);
  ok('U5 the browser\'s Back closes it and the app stays on the Estimate tab',!a.q('#est-rep')&&a.W.location.hash==='#/project/p1/Estimate'&&!!a.q('[data-rep]'),a.W.location.hash);
  a.click(a.qa('[data-rep]').find(b=>a.txt(b)==='Invoice'));await wait(100);
  a.click(a.q('#rep-close'));await wait(300);
  ok('U5 Close takes back the step it added: nothing is left in the history',!a.q('#est-rep')&&a.W.location.hash==='#/project/p1/Estimate'&&!(a.W.history.state&&a.W.history.state.rep));
  const off=require('fs').readFileSync(OFFICE,'utf8');
  ok('U5 printing prints the report alone, with no dimmed page',off.includes('#est-rep::backdrop{display:none}')&&/@media print\{body>\*:not\(#est-rep\)\{display:none!important\}dialog#est-rep\{position:static;/.test(off));
  ok('U5 the copy says preview, not page',off.includes('Each opens in a preview to print or save as a PDF.')&&!off.includes('open the full page'));
}

async function stages(){
  sec('U6 a lead is not a project');
  const a=await office({hash:'#/project/lead-L4'});
  const bar=()=>({all:a.qa('#main .rechead+.recsteps li').map(a.txt).join('|'),done:a.qa('#main .recsteps li.done').map(a.txt).join('|'),at:a.txt(a.q('#main .recsteps li[aria-current="step"]'))});
  ok('U6 the bar\'s steps, under the name',bar().all==='Lead|Estimate|Approved|Open project|Active|Closing out|Closed'&&a.q('#main .recsteps').getAttribute('aria-label')==='Stage',bar().all);
  ok('U6 a new lead is at Lead; Open project is marked as the step from lead to project',bar().at==='Lead'&&bar().done===''&&a.txt(a.q('.recsteps li[data-gate]'))==='Open project');
  a.click(a.q('#tabpanel [data-est="create"]'));await wait(900);
  ok('U6 with an estimate it is at Estimate',bar().at==='Estimate'&&bar().done==='Lead',JSON.stringify(bar()));
  await a.go('#/project/p1');
  { const b=await office({hash:'#/project/lead-L4'});
    b.W.eval("ESTS=ESTS.concat([{id:'E4',number:'EST-064',leadId:'L4',rev:1,state:'approved',sent:'',approved:'2026-12-10',by:'',evidence:'',note:''}]);paint()");await wait(200);
    ok('U6 an approved lead\'s chip says Approved, as its bar does',b.txt(b.q('.rechead .chip'))==='Approved'&&b.txt(b.q('.recsteps li[aria-current="step"]'))==='Approved',b.txt(b.q('.rechead .chip')));
    await b.go('#/projects');
    ok('U6 …and in the register; its filter keeps the stage\'s name',b.qa('.reg .chip').some(c=>b.txt(c)==='Approved')&&b.qa('#stagebar button').some(x=>/^Ready to open/.test(b.txt(x)))); }
  ok('U6 an opened project is at Active, past Open project',bar().at==='Active'&&bar().done==='Lead|Estimate|Approved|Open project',JSON.stringify(bar()));
  await a.go('#/project/lead-L7');
  ok('U6 a lost lead never became a project: no bar',!a.q('#main .recsteps')&&a.txt(a.q('#main h1'))==='Alder kiosk');
  ok('U6 the tab is named Open project',a.qa('.tabs [role="tab"]').map(a.txt).includes('Open project')&&!a.qa('.tabs [role="tab"]').map(a.txt).includes('Project open'));
  await a.go('#/project/lead-L4/Project%20open');
  ok('U6 a link made with the old name still opens the tab',a.txt(a.q('.tabs [aria-selected="true"]'))==='Open project',a.txt(a.q('.tabs [aria-selected="true"]')));
  const t=await office({hash:'#/project/lead-L4',kept:{i:1,lead:'L4',had:[]}});
  ok('U6 the tour\'s step 2 says the lead stays a lead until it is opened',/^This is the lead's record\. It stays a lead, with no cost code and nothing in Timeline, until you open it as a project, after the client approves the estimate\. The bar under its name shows where it is\./.test(t.txt(t.q('#tour-body'))),t.txt(t.q('#tour-body')));
}
