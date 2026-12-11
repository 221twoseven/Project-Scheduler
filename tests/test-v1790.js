/* v1.79.0 — the v2 build, the fourteenth (owner, 2026-12-07): item 137, the estimating workbook's
   six outputs from Office's estimator: Invoice, Labor Review, Bill of Materials, Outsourcing,
   Hours Per Item, Material Cost Per Item. Column names are the workbook's. Every figure in this
   file is made up, and so are the company's address, website and phone.
   P1 the Reports panel on the sample client's Estimate tab; none where figures are locked
   P2 a report opens as a page: its head, Print, Close, Escape, the focus back
   P3 Invoice: each location's items, quantity, rate and amount; fees; totals; tax
   P4 Labor Review: by department, with the Time Clock columns empty
   P5 Bill of Materials and Outsourcing: quantity, average unit cost, cost, invoiced
   P6 Hours Per Item and Material Cost Per Item: the two cross tables
   P7 a design fee; a line with no price; an item placed nowhere; an estimate with nothing on it
   P8 a sent revision still reports; printing prints the page alone
   Run: node tests/test-v1790.js timeline/index.html  (or via tests/run.js) */
const path=require('path'),fs=require('fs');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const L=(id,name,dept,hours,flat,rate)=>({id,name,dept,hours,flat,rate,markup:null});
const M=(id,name,units,flat,cost,x)=>({id,name,units,flat,cost,markup:null,...(x||{})});
const FIG=extra=>({v:1,set:{globalMarkup:0,discount:0,roundTo:0,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3}},
  groups:[{id:'A',name:'Front',taxRate:.08,taxExempt:false},{id:'B',name:'Back',taxRate:.1,taxExempt:true}],
  items:[{id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1,B:3},
      labor:[L('L1','Fabrication','Shop',3,false,80),L('L2','Setup','Shop',3,true,80),L('L3','Drawings','Design',2,false,90),L('L0','Idle','Metal',0,false,85)],
      materials:[M('M1','Sheet',2,false,50),M('M2','Plating',1,true,200,{service:true}),M('M3','Unpriced',1,false,null)],
      installs:[M('I1','Delivery',1,true,300,{markup:.1}),M('I2','Crating',2,true,100,{service:true})]},
    {id:'Y',name:'Shelf',type:'CUSTOM',taxable:true,qty:{A:2},labor:[L('L4','Paint','Finishing',1.5,false,70)],materials:[M('M4','Sheet',1,false,50)],installs:[]},
    {id:'Z',name:'Spare',type:'CUSTOM',taxable:true,qty:{},labor:[L('L5','Never','Shop',9,false,80)],materials:[M('M5','Nothing',9,false,9)],installs:[]},
    {id:'F',name:'Management',type:'PROJECT_PCT_FEE',taxable:false,pct:.1,qty:{}},...(extra||[])]});

const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const leads=[{__id:'41',Title:'Sample lobby',appId:'L1',clientId:7,outcome:'open',pm:'Sam',pmId:'s1'},{__id:'42',Title:'Real kiosk',appId:'L2',clientId:8,outcome:'open'},
  {__id:'43',Title:'Sample booth',appId:'L3',clientId:7,outcome:'open'},{__id:'44',Title:'Sample empty',appId:'L4',clientId:7,outcome:'open'}];
const EMPTY={v:1,set:FIG().set,groups:FIG().groups,items:[]};
const estimates=[{__id:'61',Title:'EST-001',appId:'E1',leadId:'L1',revision:2,state:'draft',figures:JSON.stringify(FIG())},{__id:'62',Title:'EST-002',appId:'E2',leadId:'L2',revision:1,state:'draft'},
  {__id:'63',Title:'EST-003',appId:'E3',leadId:'L3',revision:1,state:'sent',sentDate:'2026-12-01T12:00:00Z',figures:JSON.stringify(FIG([{id:'D',name:'Design',type:'PROJECT_DESIGN_FEE',taxable:false,pct:null,qty:{}}]))},
  {__id:'64',Title:'EST-004',appId:'E4',leadId:'L4',revision:1,state:'draft',figures:JSON.stringify(EMPTY)}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const ECOLS=['Title','appId','leadId','revision','state','sentDate','approvedDate','approvedBy','approvalEvidence','note','figures'];

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,now:'2026-12-07',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],SystemsTemp_Estimates:ECOLS},
    data:{clients,projects:[],tasks:[],staff:[SAM],leads:JSON.parse(JSON.stringify(leads)),estimates:JSON.parse(JSON.stringify(estimates)),
      config:(o.company||[['address','1 Example St, Sampletown'],['website','www.example.com'],['phone','555-555-0100']]).map(([k,v],i)=>({__id:String(5+i),Title:'company.'+k,value:v}))}}).window;
  let printed=0;W.print=()=>{printed++;};
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const panel=t=>qa('#tabpanel .panel').find(p=>txt(p.querySelector('h3'))===t);
  const btn=t=>qa('#tabpanel [data-rep]').find(b=>txt(b)===t);
  /* open a report; its table as rows of cells joined by | */
  const open=t=>{const b=q('#est-rep');if(b)click(q('#rep-close'));click(btn(t));return q('#est-rep');};
  const rows=()=>qa('#est-rep tbody tr').map(r=>[...r.children].map(txt).join('|'));
  const heads=()=>qa('#est-rep thead th').map(txt).join('|');
  const tops=()=>qa('#est-rep .metric').map(m=>txt(m.querySelector('.k'))+' '+txt(m.querySelector('b'))).join(' | ');
  await wait(1500);
  return {W,d,q,qa,txt,click,go,panel,btn,open,rows,heads,tops,printed:()=>printed};
}

async function run(){
  let a=await office({hash:'#/project/lead-L1/Estimate'});

  sec('P1 the Reports panel');
  ok('P1 the sample client\'s Estimate tab has a Reports panel with the six, in the workbook\'s order',!!a.panel('Reports')
    &&a.qa('#tabpanel [data-rep]').map(a.txt).join('|')==='Invoice|Labor Review|Bill of Materials|Outsourcing|Hours Per Item|Material Cost Per Item');
  ok('P1 …and says what they do',a.txt(a.panel('Reports').querySelector('p'))==='Each opens in a preview to print or save as a PDF.');
  await a.go('#/project/lead-L2/Estimate');
  ok('P1 a client whose figures are locked has no Reports panel',!a.panel('Reports')&&!a.q('[data-rep]'));
  await a.go('#/project/lead-L1/Estimate');

  sec('P2 a report is a page');
  const b0=a.btn('Invoice');b0.focus();a.click(b0);
  const box=a.q('#est-rep');
  ok('P2 it opens over the app as a named dialog, with the focus on Close',!!box&&box.getAttribute('role')==='dialog'&&box.getAttribute('aria-modal')==='true'&&box.getAttribute('aria-label')==='Invoice'&&a.d.activeElement===a.q('#rep-close'));
  ok('P2 the head: the company, then its address, website and phone, each from its own setting, and the report\'s name ('+a.qa('#est-rep .rep-co>span').map(a.txt).join(' / ')+')',
    a.txt(a.q('#est-rep .rep-brand'))==='TWOSEVEN INC.'&&a.qa('#est-rep .rep-co>span').map(a.txt).join('|')==='1 Example St, Sampletown|www.example.com|555-555-0100'&&a.txt(a.q('#est-rep h1'))==='INVOICE');
  {const p=Object.fromEntries(a.qa('#est-rep .props dt').map(dt=>[a.txt(dt),a.txt(dt.nextElementSibling)]));
   ok('P2 the job: client, job name, estimate and revision, date, estimated by ('+JSON.stringify(p)+')',p.Client==='Sample Co'&&p['Job Name']==='Sample lobby'&&p.Estimate==='EST-001 R02'&&p.Date==='Dec 7, 2026'&&p['Estimated By']==='Sam');}
  a.click(a.q('#rep-print'));
  ok('P2 Print asks the browser to print',a.printed()===1);
  a.click(a.q('#rep-close'));
  ok('P2 Close removes it and gives the focus back',!a.q('#est-rep')&&a.d.activeElement===a.btn('Invoice'));
  a.click(a.btn('Invoice'));a.q('#est-rep').dispatchEvent(new a.W.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  ok('P2 Escape closes it too',!a.q('#est-rep'));
  {const c=await office({hash:'#/project/lead-L1/Estimate',company:[]});c.open('Invoice');
   ok('P2 with none of the three set, the head has the company alone',c.txt(c.q('#est-rep .rep-brand'))==='TWOSEVEN INC.'&&!c.q('#est-rep .rep-co>span'));}
  {const c=await office({hash:'#/project/lead-L1/Estimate',company:[['phone','555-555-0100'],['address',' ']]});c.open('Invoice');
   ok('P2 with one set, that one shows',c.qa('#est-rep .rep-co>span').map(c.txt).join('|')==='555-555-0100');}

  sec('P3 Invoice');
  a.open('Invoice');let r=a.rows();
  ok('P3 the workbook\'s four columns',a.heads()==='ITEM|HRS/QTY|RATE|AMOUNT');
  ok('P3 a location, its items with quantity, rate and amount, its fee share and its total\n       '+r.slice(0,5).join('\n       '),
    r[0]==='Front'&&r[1]==='Plinth|1|$898.50|$898.50'&&r[2]==='Shelf|2|$188.50|$377.00'&&r[3]==='Management|—|—|$127.55'&&r[4]==='Front total|||$1,403.05');
  ok('P3 the next location; an item with none there is not listed ('+r.slice(5,9).join(' / ')+')',r[5]==='Back'&&r[6]==='Plinth|3|$898.50|$2,695.50'&&r[7]==='Management|—|—|$269.55'&&r[8]==='Back total|||$2,965.05');
  ok('P3 Grand Total, Tax and Total ('+r.slice(9).join(' / ')+')',r[9]==='Grand Total|||$4,368.10'&&r[10]==='Tax|||$102.04'&&r[11]==='Total|||$4,470.14'&&r.length===12);
  ok('P3 an item placed nowhere is on no report',!r.some(x=>/Spare/.test(x)));

  sec('P4 Labor Review');
  a.open('Labor Review');r=a.rows();
  ok('P4 the totals above ('+a.tops()+')',a.tops()==='Total Cost $2,130.00 | Total Invoiced $2,556.00 | Projected Profit $426.00');
  ok('P4 the workbook\'s columns',a.heads()==='Department|Estimated Hours|Time Clock Hours|Avg Estimated Labor Rate|Total Estimated Rate|Total Invoiced|Time Clock Rate');
  ok('P4 every department, in the workbook\'s order ('+r.map(x=>x.split('|')[0]).join()+')',r.map(x=>x.split('|')[0]).join()==='Design,Machine,Shop,Metal,Electrical,Plastic,Soft Goods,Finishing');
  ok('P4 hours, average rate, cost and invoiced; the Time Clock columns read — ('+r[2]+')',r[0]==='Design|8|—|$90.00|$720.00|$864.00|—'&&r[2]==='Shop|15|—|$80.00|$1,200.00|$1,440.00|—'&&r[7]==='Finishing|3|—|$70.00|$210.00|$252.00|—'&&r[1]==='Machine|0|—|$0.00|$0.00|$0.00|—');
  ok('P4 …and it says why',/Time Clock columns read —: TimeClock\+ is not connected\.$/.test(a.txt(a.q('#est-rep article>p.mut'))));

  sec('P5 Bill of Materials and Outsourcing');
  a.open('Bill of Materials');r=a.rows();
  ok('P5 Bill of Materials: columns and totals ('+a.tops()+')',a.heads()==='Material|Quantity|Unit Cost (Average)|Total Cost|Total Invoiced'&&a.tops()==='Total Cost $500.00 | Total Invoiced $625.00 | Projected Profit $125.00');
  ok('P5 one row per material across the items; services are not materials ('+r.join(' / ')+')',r.join(' / ')==='Sheet|10|$50.00|$500.00|$625.00 / Unpriced|4|$0.00|$0.00|$0.00');
  ok('P5 a line with no price is said so',a.qa('#est-rep p.mut').some(p=>a.txt(p)==='1 line is missing a price and counts as $0.00.'));
  a.open('Outsourcing');r=a.rows();
  ok('P5 Outsourcing: what it includes, its columns and totals ('+a.tops()+')',a.txt(a.q('#est-rep article>p.mut'))==='Includes: Outsourced Services, Crates, Shipping'&&a.heads()==='Service|Quantity|Unit Cost (Average)|Total Cost|Total Invoiced'
    &&a.tops()==='Total Cost $400.00 | Total Invoiced $460.00 | Projected Profit $60.00');
  ok('P5 a material service and an install service; an install that is no service is left out ('+r.join(' / ')+')',r.join(' / ')==='Crating|2|$100.00|$200.00|$230.00 / Plating|1|$200.00|$200.00|$230.00');

  sec('P6 the cross tables');
  a.open('Hours Per Item');r=a.rows();
  ok('P6 Hours Per Item: only the departments with hours across ('+a.heads()+')',a.heads()==='Item|Design|Shop|Finishing|Grand Total');
  ok('P6 an item, then its labor lines; a line with no hours is left out\n       '+r.join('\n       '),
    r.join(' / ')==='Plinth|8|15||23 / Fabrication||12||12 / Setup||3||3 / Drawings|8|||8 / Shelf|||3|3 / Paint|||3|3 / Grand Total|8|15|3|26');
  a.open('Material Cost Per Item');r=a.rows();
  ok('P6 Material Cost Per Item: the items across ('+a.heads()+')',a.heads()==='Material / Service|Plinth|Shelf|Grand Total');
  ok('P6 each material\'s cost under each item ('+r.join(' / ')+')',r.join(' / ')==='Plating|$200.00||$200.00 / Sheet|$400.00|$100.00|$500.00 / Unpriced|$0.00||$0.00 / Grand Total|$600.00|$100.00|$700.00');

  sec('P7 the edges');
  await a.go('#/project/lead-L3/Estimate');
  a.open('Labor Review');r=a.rows();
  ok('P7 with a design fee, Design labor invoices nothing on its line, and the report says where it went ('+r[0]+')',r[0]==='Design|8|—|$90.00|$720.00|$0.00|—'&&/Design labor is invoiced through the design fee\.$/.test(a.txt(a.q('#est-rep article>p.mut'))));
  a.open('Invoice');
  ok('P7 …and the fee is a line of the Invoice',a.rows().some(x=>/^Design\|—\|—\|\$/.test(x)));
  ok('P8 a revision that was sent still reports',a.txt(a.q('#est-rep .props'))!==''&&/EST-003 R01/.test(a.txt(a.q('#est-rep .props'))));
  await a.go('#/project/lead-L4/Estimate');
  a.open('Invoice');
  ok('P7 an estimate with nothing on it: an Invoice of zeros ('+a.rows().join(' / ')+')',a.rows().join(' / ')==='Grand Total|||$0.00 / Tax|||$0.00 / Total|||$0.00');
  a.open('Bill of Materials');const none1=a.txt(a.q('#est-rep article>p.mut'));
  a.open('Hours Per Item');const none2=a.txt(a.q('#est-rep article>p.mut'));
  a.open('Material Cost Per Item');
  ok('P7 …and the others say there is nothing',none1==='Nothing on this estimate.'&&none2==='No labor hours on this estimate.'&&a.txt(a.q('#est-rep article>p.mut'))==='No materials on this estimate.');

  {const f=FIG([{id:'N',name:'Courtesy discount',type:'PROJECT_PCT_FEE',taxable:false,pct:-.05,qty:{}}]),rep=a.W.estReport('invoice',f),p=a.W.priceEstimate(f);
   const box=a.d.createElement('div');box.innerHTML=rep;const rs=[...box.querySelectorAll('tbody tr')].map(r=>[...r.children].map(a.txt));
   const amt=s=>Number(s.replace('−','-').replace(/[$,]/g,'')),front=rs.slice(1,rs.findIndex(r=>r[0]==='Front total'));
   ok('P7 a negative fee (a discount) is a line of the Invoice ('+front.map(r=>r.join(' ')).join(' / ')+')',front.some(r=>r[0]==='Courtesy discount'&&r[3]==='−$63.78'));
   ok('P7 a location\'s lines add up to its total, and the totals to the Grand Total',Math.abs(front.reduce((n,r)=>n+amt(r[3]),0)-p.byGroup.A.invoiced)<.02
     &&Math.abs(rs.filter(r=>/ total$/.test(r[0])).reduce((n,r)=>n+amt(r[3]),0)-p.invoiced)<.02);}

  sec('P8 printing');
  const src=fs.readFileSync(OFFICE,'utf8');
  ok('P8 printing prints the report alone, without its buttons',src.includes('@media print{body>*:not(#est-rep){display:none!important}')&&src.includes('#est-rep .rep-bar{display:none}#est-rep article{max-width:none;margin:0}}'));
  ok('P8 no address or phone is in the page\'s code: the letterhead is read from the company settings',src.includes("CFG_RAW['company.'+k]")&&!/Brooklyn|McKibbin|Mckibbin|\(718\)/.test(src));
}
