/* v1.82.0 — the v2 build, the fifteenth (owner, 2026-12-07): the rest of item 135. The Sample
   client's opened projects take a made-up budget, costs and invoices, kept one row per project in
   SystemsTemp_ProjectMoney (the lists spec, Part G). Every figure in this file is made up.
   B1 a sample project's Financials tab: the note, the approved value from its estimate, the fields
   B2 a typed figure: worked out in place, and what the save sends (a new row, then changes to it)
   B3 invoices: add, fill in, remove, Undo; what Billing works out
   B4 the same figures on Overview, Project open and Closeout (the final invoice is the latest)
   B5 every other client's project stays locked, and writes nothing
   B6 Reports: the Sample client's figures, and the line that says whose they are
   B7 before the list exists: the sample's fields say so, and stay locked
   Run: node tests/test-v1820.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const copy=x=>JSON.parse(JSON.stringify(x));
const LOCK='Available with the Systems database';

const FIG=h=>JSON.stringify({v:1,set:{globalMarkup:0,discount:0,roundTo:0,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3}},
  groups:[{id:'A',name:'Front',taxRate:0,taxExempt:false}],items:[{id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1},labor:[{id:'L',name:'Build',dept:'Shop',hours:h,flat:false,rate:80,markup:null}],materials:[],installs:[]}]});
const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const P=(id,sp,name,client,x)=>({__id:sp,appId:id,Title:name,client,jobCode:'X0'+sp,status:'auto',activeDepartments:'[]',projectManager:'Sam',...x});
const projects=[P('p1','31','Sample showroom','Sample Co',{leadId:'L1'}),P('p2','32','Real job','Alder Studio',{leadId:'L2'}),
  P('p3','33','Sample closed','Sample Co',{leadId:'L3',closeoutStatus:'closed',billingStatus:'invoiced'})];
const T=(id,p,s,e)=>({appId:id,projectId:p,department:'install',startDate:s,endDate:e,assignee:'',estimatedDays:1});
const tasks=[T('t1','p1','2026-12-01','2026-12-20'),T('t2','p2','2026-12-01','2026-12-20'),T('t3','p3','2026-09-01','2026-09-04')];
const leads=[{__id:'41',Title:'Sample showroom',appId:'L1',clientId:7,outcome:'won',projectId:'p1'},{__id:'42',Title:'Real job',appId:'L2',clientId:8,outcome:'won',projectId:'p2'},
  {__id:'43',Title:'Sample closed',appId:'L3',clientId:7,outcome:'won',projectId:'p3'},{__id:'44',Title:'Sample next',appId:'L4',clientId:7,outcome:'open'}];
const E=(sp,id,lead,state,fig)=>({__id:sp,Title:'EST-0'+sp,appId:id,leadId:lead,revision:1,state,...(fig?{figures:fig}:{})});
const estimates=[E('61','E1','L1','approved',FIG(10)),E('62','E2','L2','approved'),E('63','E3','L3','approved',FIG(10)),E('64','E4','L4','draft',FIG(20))];
const money=[{__id:'71',Title:'p3',figures:JSON.stringify({v:1,budget:700,actual:650,commitments:0,toFinish:0,
  invoices:[{id:'i2',number:'INV-002',date:'2026-09-20',amount:460,paid:400},{id:'i1',number:'INV-001',date:'2026-09-10',amount:500,paid:500}]})}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:true,activityList:true,moneyList:o.list!==false,now:'2026-12-07',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:['Title','refs','leadId','closeoutStatus','billingStatus','closeoutChecks','closeoutBy','closeoutAt','closeoutNote'],
      SystemsTemp_Estimates:['Title','appId','leadId','revision','state','figures']},
    data:{clients,projects:copy(projects),tasks,staff:[SAM],leads:copy(leads),estimates:copy(estimates),money:copy(money),activity:[]}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(60);};
  const f=p=>qa('#tabpanel [data-m]').find(x=>x.dataset.m===p);
  const set=async(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));await wait(40);};
  /* a panel's label → value pairs; an input reads as its value in brackets */
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>{const dd=dt.nextElementSibling,i=dd.querySelector('input');return [txt(dt),i?'['+i.value+']':txt(dd)];}));
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_ProjectMoney/.test(c.url)).map(c=>({m:c.method,u:c.url,f:(c.body&&c.body.fields)||c.body}));
  const saved=()=>{const w=writes().pop();return w&&w.f.figures?JSON.parse(w.f.figures):null;};
  await wait(1500);
  return {W,d,q,qa,txt,click,go,f,set,props,writes,saved};
}

async function run(){
  let a=await office({hash:'#/project/p1/Financials'});

  sec('B1 a sample project\'s Financials tab');
  let p=a.props();
  ok('B1 it says the figures are made up',a.txt(a.q('#tabpanel .est>p.mut'))==='Sample client: made-up figures only.');
  ok('B1 Budget & Actuals: the approved value is its approved estimate\'s price; four fields to fill ('+JSON.stringify(p)+')',p['Approved value']==='$960.00'&&p['Original cost budget']==='[0]'&&p['Actual cost']==='[0]'
    &&p['Open commitments']==='[0]'&&p['Uncommitted cost to finish']==='[0]'&&p['Forecast final cost']==='$0.00'&&p['Forecast variance']==='$0.00'&&p['Forecast margin']==='100.0%');
  ok('B1 Billing: nothing invoiced yet',p['Contract value']==='$960.00'&&p.Invoiced==='$0.00'&&p['Payments received']==='$0.00'&&p['Unbilled balance']==='$960.00'&&p['Outstanding receivables']==='$0.00');
  ok('B1 no invoices yet, and a button to add one',/Nothing yet\./.test(a.txt(a.qa('#tabpanel .panel').pop()))&&a.txt(a.q('[data-madd]'))==='Add invoice'&&!a.qa('#tabpanel').some(x=>a.txt(x).includes(LOCK)));
  ok('B1 every field is named for a screen reader',a.qa('#tabpanel [data-m]').every(i=>i.getAttribute('aria-label')));

  sec('B2 a typed figure');
  const b0=a.f('budget');await a.set(b0,'$700');await wait(200);
  let w=a.writes();
  ok('B2 the first figure makes the project\'s row ('+JSON.stringify(w[0]&&w[0].f).slice(0,90)+')',w.length===1&&w[0].m==='POST'&&w[0].f.Title==='p1'&&a.saved().budget===700);
  ok('B2 the field is the same field, showing what was understood',a.f('budget')===b0&&b0.value==='700');
  await a.set(a.f('actual'),'300');await a.set(a.f('commitments'),'100');await a.set(a.f('toFinish'),'250');await wait(300);
  w=a.writes();p=a.props();
  ok('B2 later figures change that row ('+w.map(x=>x.m).join()+')',w.length===4&&w.slice(1).every(x=>x.m==='PATCH')&&JSON.stringify([a.saved().actual,a.saved().commitments,a.saved().toFinish])==='[300,100,250]');
  ok('B2 worked out in place: forecast, variance, margin ('+[p['Forecast final cost'],p['Forecast variance'],p['Forecast margin']].join(' ')+')',p['Forecast final cost']==='$650.00'&&p['Forecast variance']==='$50.00'&&p['Forecast margin']==='32.3%');
  await a.set(a.f('actual'),'abc');
  ok('B2 something that isn\'t a number is kept as 0',a.f('actual').value==='0'&&a.saved().actual===0);
  await a.set(a.f('actual'),'300');

  sec('B3 invoices');
  a.click(a.q('[data-madd]'));await wait(200);
  let inv=a.saved().invoices;
  ok('B3 Add invoice: numbered, dated today, the focus on its number ('+JSON.stringify(inv)+')',inv.length===1&&inv[0].number==='INV-001'&&inv[0].date==='2026-12-07'&&a.d.activeElement===a.f('invoices.'+inv[0].id+'.number'));
  await a.set(a.f('invoices.'+inv[0].id+'.amount'),'480');await a.set(a.f('invoices.'+inv[0].id+'.paid'),'200');await wait(200);p=a.props();
  ok('B3 Billing works out from it ('+[p.Invoiced,p['Payments received'],p['Unbilled balance'],p['Outstanding receivables']].join(' ')+')',p.Invoiced==='$480.00'&&p['Payments received']==='$200.00'&&p['Unbilled balance']==='$480.00'&&p['Outstanding receivables']==='$280.00');
  ok('B3 its Remove button says which invoice',a.q('[data-mrm]').getAttribute('aria-label')==='Remove INV-001');
  a.click(a.q('[data-mrm]'));await wait(200);
  ok('B3 Remove takes it off, and off the totals',a.saved().invoices.length===0&&a.props().Invoiced==='$0.00'&&!a.q('[data-mrm]'));
  a.click([...a.qa('#toasts .toast')].pop().querySelector('.undo'));await wait(200);
  ok('B3 Undo brings it back, amount and all',a.saved().invoices.length===1&&a.saved().invoices[0].amount===480&&a.props().Invoiced==='$480.00');

  sec('B4 the same figures elsewhere');
  await a.go('#/project/p1/Overview');
  ok('B4 Overview\'s Commercial Summary ('+a.qa('#tabpanel .three>div').map(a.txt).join(' | ')+')',a.qa('#tabpanel .three>div').map(a.txt).join('|')==='Approved / quoted value$960.00|Cost budget$700.00|Actual cost$300.00'
    &&a.qa('#tabpanel p.mut').some(x=>a.txt(x)==='Sample client: made-up figures only.'));
  await a.go('#/project/p1/Open%20project');
  ok('B4 Open project\'s Original budget',a.props()['Original budget']==='$700.00');
  await a.go('#/project/p3/Closeout');
  ok('B4 Closeout\'s final invoice is the latest one dated ('+a.props()['Final invoice amount']+')',a.props()['Final invoice amount']==='$460.00');
  await a.go('#/project/p3/Financials');p=a.props();
  ok('B4 a project with saved figures opens with them ('+[p['Original cost budget'],p.Invoiced,p['Outstanding receivables']].join(' ')+')',p['Original cost budget']==='[700]'&&p.Invoiced==='$960.00'&&p['Outstanding receivables']==='$60.00'&&a.qa('#tabpanel table.reg tbody tr').length===2);

  sec('B5 every other client');
  const n=a.writes().length;
  await a.go('#/project/p2/Financials');p=a.props();
  ok('B5 another client\'s Financials stay locked, with no field to type in',p['Approved value']===LOCK&&p.Invoiced===LOCK&&!a.q('#tabpanel [data-m]')&&!a.q('[data-madd]'));
  await a.go('#/project/p2/Overview');
  ok('B5 …and so does its Commercial Summary; nothing was written for it',a.qa('#tabpanel .three>div').every(x=>a.txt(x).endsWith(LOCK))&&a.writes().length===n&&!a.writes().some(x=>x.f&&x.f.Title==='p2'));
  await a.go('#/project/lead-L4/Financials');
  ok('B5 a sample lead not yet opened has no budget to fill',!a.q('#tabpanel [data-m]'));

  sec('B6 Reports');
  await a.go('#/reports');
  const m=Object.fromEntries(a.qa('#main .metric').map(x=>[a.txt(x.querySelector('.k')),a.txt(x).replace(a.txt(x.querySelector('.k')),'').trim()]));
  ok('B6 the line under the title says whose figures these are',a.txt(a.q('#main .sub'))==='Portfolio review · counts are live. Dollar figures shown are the Sample client\'s, made up. Every other client\'s wait on the Systems database.');
  ok('B6 the three totals are the Sample client\'s ('+JSON.stringify(m)+')',m['Pipeline value']==='$1,920.00'&&m['Active contract value']==='$960.00'&&m['Closed known revenue']==='$960.00');
  {const row=n=>{const tr=a.qa('#main table.reg tbody tr').find(tr=>a.txt(tr.querySelector('.nm'))===n);return tr?[...tr.children].slice(1).map(a.txt).join('|'):null;};
   ok('B6 Active Project Financials: the sample project\'s figures; another client\'s row locked ('+row('Sample showroom')+')',row('Sample showroom')==='$960.00|$700.00|$300.00|$650.00|32.3%'&&row('Real job')===Array(5).fill(LOCK).join('|'));}

  sec('B7 before the list exists');
  {const b=await office({list:false,hash:'#/project/p1/Financials'}),bp=b.props();
   ok('B7 the sample\'s Financials say so and stay locked',b.qa('#tabpanel p.mut').some(x=>b.txt(x)==='The sample\'s budget and invoices aren\'t set up in SharePoint yet.')&&bp['Original cost budget']===LOCK&&!b.q('#tabpanel [data-m]'));
   await b.go('#/project/p2/Financials');
   ok('B7 …another client\'s don\'t mention it; no error is shown',!b.qa('#tabpanel p.mut').some(x=>/aren't set up/.test(b.txt(x)))&&!b.q('#toasts .toast.err'));}
  {const b=await office({hash:'#/reports'});const src=require('fs').readFileSync(OFFICE,'utf8');
   ok('B7 only a sample project\'s figures are ever written: the save sits behind the Sample check',/if\(!box\|\|!moneyOn\(r\)\)return;/.test(src)&&/const moneyOn=r=>!!\(r&&r\.x&&MONEY_OK&&sampleRec\(r\)\);/.test(src)&&!!b.q('#main'));}
}
