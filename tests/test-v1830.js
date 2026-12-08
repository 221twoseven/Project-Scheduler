/* v1.83.0 — the v2 build, the sixteenth (owner, 2026-12-08): item 136. Print lines and a catalog
   to pick from, in the estimator, on the Sample client. Every rate and price in this file and in
   the catalog is made up.
   P1 Estimate Settings: the print rates, on an estimate saved before they existed too
   P2 an item's Lines: 2D Print and 3D Print, empty
   P3 a 2D print line: material, overlaminate, die cut, rush; what is saved
   P4 a 3D print line, and a changed rate
   P5 Add from catalog: a material line with the catalog's name and price
   P6 a revision that is kept: nothing to pick or add
   P7 another client's estimate stays locked
   Run: node tests/test-v1830.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const copy=x=>JSON.parse(JSON.stringify(x));

/* saved before v1.83.0: no print rates, no print lines */
const FIG=JSON.stringify({v:1,set:{globalMarkup:0,discount:0,roundTo:0,markups:{labor:.2,material:.25,outsourcedService:.15,install:.2,installService:.15,print:.3}},
  groups:[{id:'A',name:'Front',taxRate:0,taxExempt:false}],items:[{id:'X',name:'Plinth',type:'CUSTOM',taxable:true,qty:{A:1},labor:[],materials:[],installs:[]}]});
const clients=[{__id:'7',Title:'Sample Co',field_2:'SMPL',status:'sample'},{__id:'8',Title:'Alder Studio',field_2:'ALD',status:''}];
const leads=[{__id:'41',Title:'Sample kept',appId:'L1',clientId:7,outcome:'open'},{__id:'42',Title:'Real job',appId:'L2',clientId:8,outcome:'open'},{__id:'44',Title:'Sample next',appId:'L4',clientId:7,outcome:'open'}];
const E=(sp,id,lead,state,fig)=>({__id:sp,Title:'EST-0'+sp,appId:id,leadId:lead,revision:1,state,...(fig?{figures:fig}:{})});
/* a line picked from a catalog entry that has since gone */
const OLD=(()=>{const f=JSON.parse(FIG);f.items[0].print2D=[{id:'Q',name:'Old',material:{name:'Retired film',costPerSqft:2,wastePct:0,machineTimeMinPerSqft:0,laborTimeMinPerSqft:0},overlam:null,sqft:10,flat:false,dieCut:false,rush:false}];return JSON.stringify(f);})();
const estimates=[E('61','E1','L1','sent',OLD),E('62','E2','L2','draft'),E('64','E4','L4','draft',FIG)];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(hash){
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+hash,officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:true,activityList:true,moneyList:true,now:'2026-12-08',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],SystemsTemp_Estimates:['Title','appId','leadId','revision','state','figures']},
    data:{clients,projects:[],tasks:[],staff:[SAM],leads:copy(leads),estimates:copy(estimates),money:[],activity:[]}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const f=p=>qa('#tabpanel [data-f]').find(x=>x.dataset.f===p);
  const set=async(el,v)=>{if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));await wait(40);};
  const o=k=>txt(qa('#tabpanel [data-o]').find(x=>x.dataset.o===k));
  const add=async at=>{click(qa('#tabpanel [data-estadd]').find(b=>b.dataset.estadd===at));await wait(40);};
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_Estimates/.test(c.url)).map(c=>(c.body&&c.body.fields)||c.body);
  const saved=()=>{const w=writes().filter(x=>x.figures).pop();return w?JSON.parse(w.figures):null;};
  await wait(1500);
  return {W,d,q,qa,txt,click,f,set,o,add,writes,saved};
}

async function run(){
  let a=await office('#/project/lead-L4/Estimate');
  const I='items.X';

  sec('P1 the print rates');
  const R=k=>a.f('set.printRates.'+k);
  ok('P1 eleven print rates, each labelled',['printMachineRate','laminatorRate','laborRate','dieCutterRate','dieCutTimeMinPerSqft','dieCutExtraWastePct','dieCutSetupFee','rushFeePct','orderMinimum2D','fdmScrapBufferPct','fdmOrderMinimum'].every(k=>R(k)&&R(k).getAttribute('aria-label')));
  ok('P1 an estimate saved without them shows the sample rates',R('printMachineRate').value==='60'&&R('rushFeePct').value==='25'&&R('fdmOrderMinimum').value==='50');
  ok('P1 their labels as shown to the owner',a.txt(R('laborRate').closest('label'))==='Print labor $/hr'&&a.txt(R('orderMinimum2D').closest('label'))==='2D order minimum $'&&a.txt(R('fdmScrapBufferPct').closest('label'))==='3D scrap %');

  sec('P2 an item’s lines');
  a.click(a.q('[data-estopen]'));await wait(40);
  const heads=()=>a.qa('#tabpanel .sub h4').map(a.txt);
  ok('P2 2D Print and 3D Print follow Install & Shipping',heads().join('|')==='Labor|Materials & Services|Install & Shipping|2D Print|3D Print');
  ok('P2 their buttons',!!a.qa('[data-estadd]').find(b=>a.txt(b)==='Add 2D print')&&!!a.qa('[data-estadd]').find(b=>a.txt(b)==='Add 3D print'));

  sec('P3 a 2D print line');
  await a.add(I+'.print2D');
  let P=a.saved().items[0].print2D[0],p=I+'.print2D.'+P.id+'.';
  ok('P3 Add 2D print makes a line and puts the focus on its name',a.d.activeElement===a.f(p+'name')&&P.material===null&&P.sqft===0);
  ok('P3 with no material it is missing a price',a.o('l.'+P.id+'.cost')==='Missing a price');
  ok('P3 overlaminate starts at None; the fields are named',a.f(p+'overlam').options[0].text==='None'&&a.f(p+'material').getAttribute('aria-label')==='Material of this line'&&a.f(p+'dieCut').getAttribute('aria-label')==='this line is die cut');
  await a.set(a.f(p+'name'),'Wall graphic');
  await a.set(a.f(p+'material'),'Cast vinyl');
  await a.set(a.f(p+'sqft'),'100');
  ok('P3 cast vinyl, 100 sq ft: $279.33 cost, $363.13 invoiced',a.o('l.'+P.id+'.cost')==='$279.33'&&a.o('l.'+P.id+'.inv')==='$363.13'&&a.o('l.'+P.id+'.units')==='100');
  ok('P3 the item and the estimate take it',a.o('i.X.inv')==='$363.13'&&a.o('t.inv')==='$363.13');
  ok('P3 the picked field was not replaced',a.f(p+'material').value==='Cast vinyl'&&a.d.contains(a.f(p+'sqft')));
  await a.set(a.f(p+'overlam'),'Gloss overlaminate');
  ok('P3 with gloss overlaminate: $405.50, $527.15',a.o('l.'+P.id+'.cost')==='$405.50'&&a.o('l.'+P.id+'.inv')==='$527.15');
  await a.set(a.f(p+'dieCut'),true);
  ok('P3 die cut adds its time, waste and setup fee: $457.38, $644.60',a.o('l.'+P.id+'.cost')==='$457.38'&&a.o('l.'+P.id+'.inv')==='$644.60');
  await a.set(a.f(p+'rush'),true);
  ok('P3 a rush adds 25%: $805.75',a.o('l.'+P.id+'.inv')==='$805.75');
  P=a.saved().items[0].print2D[0];
  ok('P3 the catalog entry is copied onto the line',P.name==='Wall graphic'&&P.material.name==='Cast vinyl'&&P.material.costPerSqft===1.1&&P.overlam.name==='Gloss overlaminate'&&P.dieCut===true&&P.rush===true&&P.sqft===100);
  await a.set(a.f(p+'overlam'),'');
  ok('P3 None takes the overlaminate off',a.saved().items[0].print2D[0].overlam===null);
  await a.set(a.f(p+'material'),'');
  ok('P3 no material: missing a price again, and nothing invoiced',a.o('l.'+P.id+'.cost')==='Missing a price'&&a.o('t.inv')==='$0.00');
  a.click(a.qa('[data-estrm]').find(b=>b.dataset.estrm===I+'.print2D.'+P.id));await wait(40);
  ok('P3 Remove, with Undo',a.saved().items[0].print2D.length===0&&/Line removed/.test(a.txt(a.q('#toasts')))&&/Undo/.test(a.txt(a.q('#toasts'))));

  sec('P4 a 3D print line');
  await a.add(I+'.print3D');
  let D=a.saved().items[0].print3D[0],dp=I+'.print3D.'+D.id+'.';
  ok('P4 Add 3D print: a line, missing a price',D.qty===1&&D.costPerCubicIn===null&&a.o('l.'+D.id+'.cost')==='Missing a price');
  await a.set(a.f(dp+'filament'),'PLA');
  await a.set(a.f(dp+'cubicIn'),'10');
  await a.set(a.f(dp+'qty'),'2');
  ok('P4 PLA, 10 cubic in, 2 of them: $26.40 cost, the $50 order minimum invoiced',a.o('l.'+D.id+'.cost')==='$26.40'&&a.o('l.'+D.id+'.inv')==='$50.00');
  await a.set(R('fdmOrderMinimum'),'20');
  ok('P4 a changed rate reprices it: $34.32',a.o('l.'+D.id+'.inv')==='$34.32');
  const S=a.saved();
  ok('P4 the rate is saved on this estimate, with the rest',S.set.printRates.fdmOrderMinimum===20&&S.items[0].print3D[0].filament==='PLA'&&S.items[0].print3D[0].costPerCubicIn===1.2);
  await a.set(R('rushFeePct'),'50');
  ok('P4 a percent is kept as a fraction',a.saved().set.printRates.rushFeePct===.5&&R('rushFeePct').value==='50');

  sec('P5 Add from catalog');
  const cat=a.q('#tabpanel select[data-estcat]');
  ok('P5 the picker sits by Add material / service, and is named',cat.dataset.estcat===I+'.materials'&&cat.getAttribute('aria-label')==='Add a material from the catalog'&&cat.options[0].text==='Add from catalog'&&cat.options.length===7);
  await a.set(cat,cat.options[1].text);
  const M=a.saved().items[0].materials[0];
  ok('P5 a material line with the catalog’s name and price',M.name===cat.options[1].text&&M.cost===78&&M.units===1&&M.service===false);
  ok('P5 the focus is on its quantity, and the picker is back to its prompt',a.d.activeElement===a.f(I+'.materials.'+M.id+'.units')&&a.q('#tabpanel select[data-estcat]').value==='');
  ok('P5 priced like any material: $78 + 25%',a.o('l.'+M.id+'.inv')==='$97.50');
  await a.set(a.f(I+'.materials.'+M.id+'.cost'),'80');
  ok('P5 its price can be changed on the line',a.saved().items[0].materials[0].cost===80);

  sec('P6 a revision that is kept');
  a=await office('#/project/lead-L1/Estimate');
  a.click(a.q('[data-estopen]'));await wait(40);
  ok('P6 the print rates are shown, and can’t be changed',a.f('set.printRates.laborRate').disabled);
  ok('P6 a material no longer in the catalog still shows on its line, at its copied price',a.f('items.X.print2D.Q.material').value==='Retired film'&&a.o('l.Q.cost')==='$20.00');
  ok('P6 no Add 2D print, Add 3D print or Add from catalog',!a.qa('[data-estadd]').length&&!a.q('select[data-estcat]')&&a.qa('#tabpanel .sub h4').length===5);

  sec('P7 another client');
  a=await office('#/project/lead-L2/Estimate');
  ok('P7 no estimator, no catalog, nothing written',!a.q('#tabpanel [data-f]')&&!a.q('select[data-estcat]')&&!a.writes().length);

  sec('P8 the catalog is made up, and says so');
  const src=require('fs').readFileSync(OFFICE,'utf8');
  ok('P8 the catalog is marked as made up in the page',/const EST_PRINT=/.test(src)&&/All of it made up, for the sample client/.test(src));
}
