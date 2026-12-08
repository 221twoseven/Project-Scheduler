/* v1.75.0 — the v2 build, the thirteenth: items 134 and 135, the estimator in Office (owner,
   2026-12-04: "duplicate all math"; "all variables are editable by the user"). Figures are kept
   only on a client whose status is "sample", in the `figures` column of SystemsTemp_Estimates
   (the lists spec, Part F). Every figure in this file is made up.
   M1 a line: per item against flat rate, its markup, rounded up on its own
   M2 an item: its cost and price per unit, shared across its locations; tax per location
   M3 global markup and discount; rounding off
   M4 percentage fees: a project's (shared in proportion), a negative one, a location's
   M5 design fees: Design labor leaves its line and is billed through the fee
   M6 a line with no price; an item placed nowhere; a material priced by the square foot
   M7 the print formulas (2D and 3D)
   U1 the sample client's Estimate tab: the tiles, the settings, locations and items
   U2 a typed figure: worked out in place (the field is not replaced), and what the save sends
   U3 every variable is the estimate's own: a markup, a line's markup, the method, a rate
   U4 locations: a second one, a quantity there, its tax
   U5 fee items; removing an item, and Undo
   U6 the register shows the sample's price; every other client's stays locked and unsaved
   U7 before the column exists; a revision that was sent; a new revision starts from its figures
   U8 the client form: the Sample status and a four-letter alias.
   Run: node tests/test-v1750.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b)=>Math.abs(a-b)<1e-6;

const SET=()=>({globalMarkup:0,discount:0,roundTo:10,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3},
  printRates:{laborRate:100,printMachineRate:50,laminatorRate:40,dieCutterRate:30,dieCutSetupFee:120,dieCutTimeMinPerSqft:1,dieCutExtraWastePct:.2,rushFeePct:.25,orderMinimum2D:80,fdmScrapBufferPct:.2,fdmOrderMinimum:20}});
const GROUPS=()=>[{id:'A',name:'Front',taxRate:.08,taxExempt:false},{id:'B',name:'Back',taxRate:.1,taxExempt:true}];
const X=()=>({id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1,B:3},
  labor:[{id:'L1',name:'Fabrication',dept:'Shop',hours:3,flat:false,rate:80,markup:null},{id:'L2',name:'Setup',dept:'Shop',hours:3,flat:true,rate:80,markup:null},
    {id:'L3',name:'Drawings',dept:'Design',hours:2,flat:false,rate:90,markup:null}],
  materials:[{id:'M1',name:'Sheet',units:2,flat:false,cost:50,markup:null},{id:'M2',name:'Plating',units:1,flat:true,cost:200,markup:null,service:true},{id:'M3',name:'Unpriced',units:1,flat:false,cost:null,markup:null}],
  installs:[{id:'I1',name:'Delivery',units:1,flat:true,cost:300,markup:.1}]});
const FIG=(items,set)=>({v:1,set:{...SET(),...set},groups:GROUPS(),items});

const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const leads=[{__id:'41',Title:'Sample lobby',appId:'L1',clientId:7,outcome:'open'},{__id:'42',Title:'Real kiosk',appId:'L2',clientId:8,outcome:'open'},{__id:'43',Title:'Sample booth',appId:'L3',clientId:7,outcome:'open'}];
const SENT=FIG([{id:'S',name:'Counter',type:'CUSTOM',taxable:true,qty:{A:1},labor:[{id:'SL',name:'Build',dept:'Shop',hours:10,flat:false,rate:80,markup:null}],materials:[],installs:[]}]);
const estimates=[{__id:'61',Title:'EST-001',appId:'E1',leadId:'L1',revision:1,state:'draft'},{__id:'62',Title:'EST-002',appId:'E2',leadId:'L2',revision:1,state:'draft'},
  {__id:'63',Title:'EST-003',appId:'E3',leadId:'L3',revision:1,state:'sent',sentDate:'2026-12-01T12:00:00Z',figures:JSON.stringify(SENT)}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const ECOLS=['Title','appId','leadId','revision','state','sentDate','approvedDate','approvedBy','approvalEvidence','note'];

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,now:'2026-12-04',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],SystemsTemp_Estimates:o.col===false?ECOLS:[...ECOLS,'figures']},
    data:{clients,projects:[],tasks:[],staff:[SAM],leads:JSON.parse(JSON.stringify(leads)),estimates:JSON.parse(JSON.stringify(estimates))}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const f=p=>qa('#tabpanel [data-f]').find(x=>x.dataset.f===p),fs=re=>qa('#tabpanel [data-f]').filter(x=>re.test(x.dataset.f));
  const set=async(el,v)=>{if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));await wait(20);};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const tiles=()=>qa('#tabpanel .metric b').map(txt).join(' | ');
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_Estimates/.test(c.url)).map(c=>({m:c.method,f:(c.body&&c.body.fields)||c.body}));
  const saved=()=>{const w=writes().pop();return w&&w.f.figures?JSON.parse(w.f.figures):null;};
  const panel=t=>qa('#tabpanel .panel').find(p=>txt(p.querySelector('h3'))===t);
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>[txt(dt),txt(dt.nextElementSibling)]));
  await wait(1500);
  return {W,d,q,qa,txt,click,f,fs,set,go,tiles,writes,saved,panel,props};
}
const LOCK='Available with the Systems database';

async function run(){
  let a=await office({hash:'#/project/lead-L1/Estimate'});
  const price=a.W.priceEstimate;

  sec('M1 a line');
  let p=price(FIG([X()])),l=p.items.X.lines;
  ok('M1 per item: 3 h × 4 units × $80 = $960, +20% = $1,152, rounded up to $1,160',l.L1.units===12&&near(l.L1.cost,960)&&near(l.L1.invoiced,1160));
  ok('M1 flat rate: 3 h once = $240, +20% = $288, rounded up to $290',l.L2.units===3&&near(l.L2.cost,240)&&near(l.L2.invoiced,290));
  ok('M1 a figure already on the step is not pushed up: $400 +25% = $500',near(l.M1.invoiced,500));
  ok('M1 a service takes the outsourced markup; a line\'s own markup wins',near(l.M2.invoiced,230)&&near(l.I1.invoiced,330));

  sec('M2 an item, its locations and tax');
  ok('M2 cost $2,820; $705 a unit; price $845 a unit',near(p.items.X.cost,2820)&&near(p.items.X.costPerUnit,705)&&near(p.items.X.invoicedPerUnit,845));
  ok('M2 one unit at Front, three at Back',near(p.items.X.perGroup.A,845)&&near(p.items.X.perGroup.B,2535)&&near(p.invoiced,3380));
  ok('M2 tax is per location, and none where it is exempt',near(p.byGroup.A.tax,67.6)&&p.byGroup.B.tax===0&&near(p.total,3447.6));
  ok('M2 profit and margin',near(p.profit,560)&&near(p.margin,560/3380));
  const nt=X();nt.taxable=false;ok('M2 an item not marked taxable is not taxed',price(FIG([nt])).tax===0);

  sec('M3 global markup, discount, rounding');
  const one=s=>price(FIG([{id:'X',name:'x',type:'CUSTOM',taxable:true,qty:{A:2},labor:[{id:'L1',dept:'Shop',hours:3,flat:false,rate:80,markup:null}]}],s));
  ok('M3 $576, +10% global, −5% discount = $601.92, rounded up to $610',near(one({globalMarkup:.1,discount:.05}).invoiced,610));
  ok('M3 with no rounding the figure stands',near(one({roundTo:0}).invoiced,576));
  ok('M3 a different step',near(one({roundTo:25}).invoiced,600));

  sec('M4 percentage fees');
  const fee=(id,type,pct,taxable)=>({id,name:id,type,pct,taxable:!!taxable});
  p=price(FIG([X(),fee('PM','PROJECT_PCT_FEE',.1,true),fee('DISC','PROJECT_PCT_FEE',-.1,true),fee('GF','GROUP_PCT_FEE',.07,false)]));
  ok('M4 a project fee: 10% of $3,380 = $338, rounded up to $340, shared 1 to 3',near(p.items.PM.invoiced,340)&&near(p.items.PM.perGroup.A,85)&&near(p.items.PM.perGroup.B,255));
  ok('M4 a negative fee is a discount line: −$338 rounds to −$330',near(p.items.DISC.invoiced,-330));
  ok('M4 a location fee is rounded per location: $59.15 → $60, $177.45 → $180',near(p.items.GF.perGroup.A,60)&&near(p.items.GF.perGroup.B,180)&&near(p.items.GF.invoiced,240));
  ok('M4 each fee is worked out from the items, not from another fee',near(p.invoiced,3630)&&near(p.cost,2820));
  ok('M4 a taxable fee is taxed, an untaxed one is not',near(p.byGroup.A.taxable,847.5)&&near(p.byGroup.A.tax,67.8));
  ok('M4 a fee follows the global markup and discount: $61 × 1.1 × 0.95 = $63.75 → $70',near(price(FIG([{id:'X',type:'CUSTOM',taxable:true,qty:{A:2},labor:[{id:'L1',dept:'Shop',hours:3,flat:false,rate:80,markup:null}]},fee('PM','PROJECT_PCT_FEE',.1)],{globalMarkup:.1,discount:.05})).items.PM.invoiced,70));

  sec('M5 design fees');
  p=price(FIG([X(),fee('DF','PROJECT_DESIGN_FEE',null,true)]));
  ok('M5 Design labor leaves its line',p.items.X.lines.L3.excluded===true&&near(p.items.X.invoicedPerUnit,627.5));
  ok('M5 the fee: $720 of design, + the labor markup = $864, rounded up to $870',near(p.items.DF.invoiced,870)&&near(p.items.DF.cost,720));
  ok('M5 shared by where the design was spent',near(p.items.DF.perGroup.A,217.5)&&near(p.items.DF.perGroup.B,652.5)&&near(p.invoiced,3380)&&near(p.cost,2820));
  p=price(FIG([X(),fee('DF','GROUP_DESIGN_FEE',.5)]));
  ok('M5 a location design fee, with its own percentage',near(p.items.DF.perGroup.A,270)&&near(p.items.DF.perGroup.B,810));
  ok('M5 with no design fee, Design labor is priced on its line',near(price(FIG([X()])).items.X.lines.L3.invoiced,870));

  sec('M6 the edges');
  p=price(FIG([X()]));
  ok('M6 a line with no price is counted, and costs nothing',p.items.X.missing===1&&p.items.X.lines.M3.known===false&&p.items.X.lines.M3.invoiced===0);
  const no=X();no.qty={};p=price(FIG([no]));
  ok('M6 an item placed nowhere invoices nothing and is left out of the cost',p.invoiced===0&&p.cost===0&&near(p.items.X.costPerUnit,p.items.X.cost));
  ok('M6 a material priced by the square foot: $64 a sheet of 32 sq ft = $2 a sq ft',near(price(FIG([{id:'X',type:'CUSTOM',qty:{A:1},materials:[{id:'M',units:10,flat:false,cost:64,costUnit:'SQFT',sqftPerUnit:32,markup:0}]}])).items.X.cost,20));

  sec('M7 the print formulas');
  const mat={costPerSqft:2,wastePct:.1,machineTimeMinPerSqft:3,laborTimeMinPerSqft:6},pl=(x)=>price(FIG([{id:'X',type:'CUSTOM',qty:{A:1},...x}])).items.X.lines.P;
  ok('M7 2D: $14.70 a sq ft × 10 = $147, +30% = $191.10 → $200',near(pl({print2D:[{id:'P',sqft:10,material:mat}]}).cost,147)&&near(pl({print2D:[{id:'P',sqft:10,material:mat}]}).invoiced,200));
  ok('M7 2D rush adds 25%: $238.88 → $240',near(pl({print2D:[{id:'P',sqft:10,material:mat,rush:true}]}).invoiced,240));
  ok('M7 2D order minimum: $19.11 → $80',near(pl({print2D:[{id:'P',sqft:1,material:mat}]}).invoiced,80));
  ok('M7 2D die cut: time, extra waste and the setup fee: $323.32 → $330',near(pl({print2D:[{id:'P',sqft:10,material:mat,dieCut:true}]}).invoiced,330));
  ok('M7 2D overlaminate: $22.70 a sq ft → $295.10 → $300',near(pl({print2D:[{id:'P',sqft:10,material:mat,overlam:{costPerSqft:1,wastePct:0,laminatorTimeMinPerSqft:3,laborTimeMinPerSqft:3}}]}).invoiced,300));
  ok('M7 2D with no material is missing a price',pl({print2D:[{id:'P',sqft:10}]}).known===false);
  ok('M7 3D: $6 a part × 4 = $24, +30% = $31.20 → $40',near(pl({print3D:[{id:'P',qty:4,costPerCubicIn:.5,cubicIn:10}]}).cost,24)&&near(pl({print3D:[{id:'P',qty:4,costPerCubicIn:.5,cubicIn:10}]}).invoiced,40));

  sec('U1 the sample client\'s Estimate tab');
  ok('U1 the tab says the figures are made up',/Sample client: made-up figures only\. New estimates start from sample rates\. Change any of them on this estimate\./.test(a.txt(a.q('#tabpanel'))));
  ok('U1 three tiles, at zero',a.qa('#tabpanel .metric .k').map(a.txt).join('|')==='Total cost|Invoiced|Total to client'&&a.tiles()==='$0.00 | $0.00 | $0.00');
  ok('U1 the settings: global markup, discount, rounding and six markups (the print rates follow, v1.83.0)',[...a.panel('Estimate Settings').querySelectorAll('label')].map(a.txt).slice(0,9).join('|')
    ==='Global markup %|Global discount %|Round up to $|Labor markup %|Materials markup %|Outsourced services markup %|Install markup %|Install services markup %|Print markup %');
  ok('U1 one location to start, and no items',a.fs(/^groups\.[^.]+\.name$/).length===1&&/Nothing yet\./.test(a.txt(a.panel('Items'))));
  ok('U1 the record\'s price and cost are figures, not locked',a.props()['Client price']==='$0.00'&&a.props()['Estimated cost']==='$0.00');
  ok('U1 every field has a name for a screen reader',a.qa('#tabpanel .est input,#tabpanel .est select').every(x=>x.getAttribute('aria-label')));
  ok('U1 nothing is saved by looking',a.writes().length===0);

  sec('U2 a typed figure');
  a.click(a.q('[data-estadd="items"]'));await wait(30);
  const item=a.saved().items[0],I='items.'+item.id,G1=a.saved().groups[0].id;
  ok('U2 Add item saves the estimate\'s figures as one document, in the figures column',a.writes().pop().m==='PATCH'&&item.type==='CUSTOM'&&item.qty[G1]===1&&a.saved().set.roundTo===10);
  ok('U2 a new item opens on nine labor lines at the sample rates, and the focus is on its name',item.labor.length===9&&a.fs(/\.labor\.[^.]+\.hours$/).length===9&&a.d.activeElement===a.f(I+'.name'));
  await a.set(a.f(I+'.name'),'Plinth');
  const shop=item.labor.find(x=>x.name==='General Fabrication'),H=I+'.labor.'+shop.id,hours=a.f(H+'.hours'),n0=a.writes().length;
  await a.set(hours,'10');
  ok('U2 10 h of fabrication at $80: cost $800, +20% = $960 ('+a.tiles()+')',a.tiles()==='$800.00 | $960.00 | $1,036.80');
  ok('U2 the field typed in is still the same field',a.f(H+'.hours')===hours&&hours.value==='10');
  ok('U2 the line, the item and the record show it',a.txt(hours.closest('tr')).includes('$800.00')&&a.txt(a.f(I+'.name').closest('tr')).includes('$960.00')&&a.props()['Client price']==='$960.00');
  ok('U2 one save, carrying the hours',a.writes().length===n0+1&&a.saved().items[0].labor.find(x=>x.id===shop.id).hours===10&&a.saved().items[0].name==='Plinth');
  ok('U2 no total is stored: they are worked out',!/invoiced|total/i.test(a.writes().pop().f.figures));
  await a.set(hours,'abc');
  ok('U2 something that is not a number is kept as 0, and shown so',hours.value==='0'&&a.tiles().startsWith('$0.00'));
  await a.set(hours,'10');

  sec('U3 every variable is the estimate\'s own');
  await a.set(a.f('set.markups.labor'),'50');
  ok('U3 the labor markup, changed on this estimate: $800 + 50% = $1,200',a.tiles().split(' | ')[1]==='$1,200.00'&&near(a.saved().set.markups.labor,.5));
  ok('U3 a line with no markup of its own shows the estimate\'s',a.f(H+'.markup').placeholder==='50'&&a.f(H+'.markup').value==='');
  await a.set(a.f(H+'.markup'),'10');
  ok('U3 a line\'s own markup wins: $880',a.tiles().split(' | ')[1]==='$880.00'&&near(a.saved().items[0].labor.find(x=>x.id===shop.id).markup,.1));
  await a.set(a.f(H+'.rate'),'$100');
  ok('U3 a line\'s rate: $1,000 + 10% = $1,100',a.tiles().split(' | ')[1]==='$1,100.00');
  await a.set(a.f(H+'.rate'),'');
  ok('U3 a line with no rate is missing a price',/Missing a price/.test(a.txt(a.f(H+'.rate').closest('tr')))&&a.saved().items[0].labor.find(x=>x.id===shop.id).rate===null);
  await a.set(a.f(H+'.rate'),'100');await a.set(a.f(H+'.markup'),'');await a.set(a.f('set.markups.labor'),'20');
  await a.set(a.f('set.globalMarkup'),'10');await a.set(a.f('set.discount'),'5');
  ok('U3 global markup and discount: $1,200 × 1.1 × 0.95 = $1,254 → $1,260',a.tiles().split(' | ')[1]==='$1,260.00');
  await a.set(a.f('set.roundTo'),'0');
  ok('U3 rounding off',a.tiles().split(' | ')[1]==='$1,254.00');
  await a.set(a.f('set.globalMarkup'),'0');await a.set(a.f('set.discount'),'0');await a.set(a.f('set.roundTo'),'10');
  await a.set(a.f(I+'.qty.'+G1),'2');
  ok('U3 two of the item: per item, the hours double ($2,400)',a.tiles().split(' | ')[1]==='$2,400.00');
  await a.set(a.f(H+'.flat'),'1');
  ok('U3 the method, flat rate: the hours are charged once ($1,200)',a.tiles().split(' | ')[1]==='$1,200.00'&&a.saved().items[0].labor.find(x=>x.id===shop.id).flat===true);
  a.click(a.q('[data-estadd="'+I+'.materials"]'));await wait(30);
  const M=I+'.materials.'+a.saved().items[0].materials[0].id;
  await a.set(a.f(M+'.cost'),'40');
  ok('U3 a material: 1 × 2 items × $40 + 25% = $100',a.txt(a.f(M+'.cost').closest('tr')).includes('$100.00')&&a.f(M+'.markup').placeholder==='25');
  await a.set(a.f(M+'.service'),true);
  ok('U3 marked a service, it takes the outsourced markup: $92 → $100; the field says 15',a.f(M+'.markup').placeholder==='15'&&a.d.activeElement===a.f(M+'.service'));

  sec('U4 locations');
  a.click(a.q('[data-estadd="groups"]'));await wait(30);
  const G2=a.saved().groups[1].id;
  ok('U4 a second location, with a quantity column of its own',a.saved().groups.length===2&&!!a.f(I+'.qty.'+G2)&&a.d.activeElement===a.f('groups.'+G2+'.name'));
  await a.set(a.f('groups.'+G2+'.name'),'Annex');
  ok('U4 its name heads its quantity column',a.qa('#tabpanel .panel th').some(th=>a.txt(th)==='Qty · Annex'));
  await a.set(a.f(I+'.qty.'+G2),'2');await a.set(a.f('groups.'+G2+'.taxRate'),'10');
  const row=id=>a.txt(a.f('groups.'+id+'.name').closest('tr'));
  ok('U4 four of the item now: the material is $160 + 15% = $184 → $190, with the flat $1,200; shared by quantity; each location has its tax ('+row(G2)+')',row(G1).includes('$695.00$55.60$750.60')&&row(G2).includes('$695.00$69.50$764.50'));
  await a.set(a.f('groups.'+G2+'.taxExempt'),true);
  ok('U4 a tax-exempt location pays none',row(G2).includes('$695.00$0.00$695.00')&&a.tiles()==='$1,160.00 | $1,390.00 | $1,445.60');

  sec('U5 fees, removing, Undo');
  a.click(a.q('[data-estadd="items"]'));await wait(30);
  const F='items.'+a.saved().items[1].id;
  await a.set(a.f(F+'.type'),'PROJECT_PCT_FEE');
  ok('U5 a fee item takes a percentage, not quantities or lines',!!a.f(F+'.pct')&&!a.f(F+'.qty.'+G1)&&!a.f(F+'.name').closest('tr').querySelector('[data-estopen]'));
  await a.set(a.f(F+'.pct'),'10');
  ok('U5 10% of $1,390 = $139, rounded up to $140',a.txt(a.f(F+'.name').closest('tr')).includes('$140.00')&&a.tiles().split(' | ')[1]==='$1,530.00');
  a.click(a.f(F+'.name').closest('tr').querySelector('[data-estrm]'));await wait(30);
  ok('U5 Remove takes it off',a.saved().items.length===1&&a.tiles().split(' | ')[1]==='$1,390.00');
  a.click([...a.qa('#toasts .toast')].pop().querySelector('.undo'));await wait(30);
  ok('U5 Undo puts it back, saved',a.saved().items.length===2&&a.tiles().split(' | ')[1]==='$1,530.00');
  a.click(a.q('[data-estopen]'));await wait(30);
  ok('U5 Lines opens an item\'s lines, and the focus stays on the button',a.fs(/\.labor\.[^.]+\.hours$/).length===9&&a.q('[data-estopen]').getAttribute('aria-expanded')==='true'&&a.d.activeElement===a.q('[data-estopen]'));
  a.click(a.q('[data-estopen]'));await wait(30);
  ok('U5 and closes them',!a.fs(/\.labor\./).length&&a.q('[data-estopen]').getAttribute('aria-expanded')==='false');

  sec('U6 the register, and every other client');
  await a.go('#/projects');
  const val=n=>a.txt(a.qa('#main table.reg tbody tr').find(tr=>a.txt(tr.querySelector('.nm'))===n).querySelector('.val'));
  ok('U6 the sample lead shows its price; another client\'s is locked',val('Sample lobby')==='$1,530.00'&&val('Real kiosk')===LOCK);
  await a.go('#/project/lead-L2/Estimate');
  ok('U6 another client\'s Estimate tab: locked, with no fields',a.props()['Client price']===LOCK&&!a.q('#tabpanel .est')&&!a.q('#tabpanel [data-f]'));
  const n1=a.writes().length;a.click(a.q('[data-est="sent"]'));await wait(30);a.click(a.q('#es-save'));await wait(60);
  ok('U6 saving its estimate sends no figures',a.writes().length===n1+1&&!('figures' in a.writes().pop().f));

  sec('U7 no column; a sent revision; a new revision');
  const b=await office({col:false,hash:'#/project/lead-L1/Estimate'});
  ok('U7 before the column exists the tab says so, and takes no figures',/Estimate figures aren't set up in SharePoint yet\./.test(b.txt(b.q('#tabpanel')))&&!b.q('#tabpanel [data-f]')&&b.props()['Client price']===LOCK);
  await a.go('#/project/lead-L3/Estimate');
  ok('U7 a sent revision shows its figures ('+a.tiles()+')',a.tiles()==='$800.00 | $960.00 | $1,036.80');
  ok('U7 and none of them can be changed',a.qa('#tabpanel .est input,#tabpanel .est select').every(x=>x.disabled)&&!a.q('[data-estadd],[data-estrm]')
    &&/This revision is kept as it was\. Create a revision to change its figures\./.test(a.txt(a.q('#tabpanel'))));
  a.click(a.q('[data-estopen]'));await wait(30);
  ok('U7 its lines can still be read',a.fs(/\.labor\./).length>0);
  a.click(a.q('[data-est="revise"]'));await wait(30);
  ok('U7 the revision form has no locked price fields',!a.q('#lead-dlg .ts-locked'));
  a.d.getElementById('es-text').value='Second pass';a.d.getElementById('es-text').dispatchEvent(new a.W.Event('input',{bubbles:true}));
  a.click(a.q('#es-save'));await wait(80);
  const made=a.writes().filter(w=>w.m==='POST').pop();
  ok('U7 a new revision starts from the figures before it',made&&made.f.revision===2&&JSON.parse(made.f.figures).items[0].labor[0].hours===10);
  ok('U7 and can be changed; the one before keeps its price',a.qa('#tabpanel .est input').some(x=>!x.disabled)&&/R01\s*Superseded\s*\$960\.00/.test(a.txt(a.panel('Revision History'))));

  sec('U8 the client form');
  await a.go('#/clients');await wait(50);
  a.click(a.q('#add')||a.qa('button').find(x=>/New client/.test(a.txt(x))));await wait(50);
  ok('U8 Status offers Sample, and says what it is for',[...a.q('#ce-status').options].map(o=>o.textContent).join('|')==='Active|Prospect|Inactive|Sample'
    &&/A sample client is for demonstration\. Its estimates take made-up dollar figures\. Never enter a real job's money\./.test(a.txt(a.q('#ce-status').closest('label'))));
  ok('U8 an alias may be four letters',a.q('#ce-alias').placeholder==='2–4 letter cost-code prefix'&&a.q('#ce-alias').maxLength>=4);
}
