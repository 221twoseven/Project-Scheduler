/* v1.71.0 — the v2 build, 4 of 12: item 44, the estimate record (owner, 2026-12-04), on the
   temporary list SystemsTemp_Estimates (the lists spec, Part B). One row per revision.
   E1 before the owner creates the list: the Estimate tab says so, and a won lead is still
      ready to open
   E2 with it: a lead with an estimate sits under Estimates; its number shows in the register
      and on its record; the next action follows the revision's state
   E3 Create estimate: Office issues the next number; what the save sends; Undo
   E4 Mark as sent: the form, the date, what it sends
   E5 Create revision: the one before is kept, superseded; the history
   E6 Record client approval: refuses with no evidence; who recorded it is the person signed
      in; the lead is marked Won in the same step and is ready to open; Undo puts both back
   E7 an approved estimate and a closed lead offer no step; a project opened from a lead keeps
      its estimate, read-only; a project opened in Timeline says it has none
   E8 a form with changes asks before it closes
   E9 every price is the locked field, and no estimate field is a money field.
   Run: node tests/test-v1710.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const APP=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD',status:''},{__id:'8',Title:'Common Ground',field_2:'CG',status:''}];
const projects=[{appId:'p1',Title:'Holiday windows',client:'Alder Studio',jobCode:'ALD-040',status:'in-fabrication',activeDepartments:'[]'},
  {appId:'p5',Title:'Opened from a lead',client:'Alder Studio',jobCode:'ALD-041',status:'in-design',activeDepartments:'[]'}];
const leads=[
  {__id:'41',Title:'Lobby installation',appId:'L1',clientId:7,scope:'Three lobby pieces.',outcome:'open'},
  {__id:'42',Title:'Pop-up kiosk',appId:'L2',clientId:8,outcome:''},
  {__id:'43',Title:'Trade show booth',appId:'L3',clientId:7,outcome:'won'},
  {__id:'44',Title:'Atrium mobile',appId:'L4',clientId:8,outcome:'lost'},
  {__id:'45',Title:'Summer float',appId:'L5',clientId:8,outcome:'postponed'},
  {__id:'46',Title:'Opened from a lead',appId:'L6',clientId:7,outcome:'won',projectId:'p5'}];
const estimates=[
  {__id:'61',Title:'EST-044',appId:'E1',leadId:'L1',revision:1,state:'superseded',sentDate:'2026-11-10T12:00:00Z',note:''},
  {__id:'62',Title:'EST-044',appId:'E2',leadId:'L1',revision:2,state:'sent',sentDate:'2026-11-23T12:00:00Z',note:'Two pieces dropped.'},
  {__id:'63',Title:'EST-040',appId:'E3',leadId:'L5',revision:1,state:'draft'},
  {__id:'64',Title:'EST-038',appId:'E4',leadId:'L6',revision:1,state:'approved',sentDate:'2026-10-01T12:00:00Z',approvedDate:'2026-10-05T12:00:00Z',approvedBy:'Kim Ng',approvalEvidence:'PO 5512'},
  {__id:'65',Title:'EST-041',appId:'E5',leadId:'L4',revision:1,state:'sent',sentDate:'2026-11-01T12:00:00Z'}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function page(o){
  o=o||{};
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:o.ests!==false,now:'2026-12-04',
    columns:{ShopTimeline_Clients:['Title','field_2','status']},
    data:{clients,projects,tasks:[],staff:[SAM],leads:JSON.parse(JSON.stringify(leads)),estimates:JSON.parse(JSON.stringify(estimates))}}).window;
  if(o.confirm)W.confirm=o.confirm;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_(Leads|Estimates)/.test(c.url)).map(c=>({m:c.method,url:c.url,f:(c.body&&c.body.fields)||c.body}));
  const row=n=>qa('#main table.reg tbody tr').find(tr=>txt(tr.querySelector('.nm'))===n);
  const cells=n=>[...row(n).children].map(txt);
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>[txt(dt),txt(dt.nextElementSibling)]));
  const acts=()=>qa('#tabpanel [data-est]').map(txt).join('|');
  const hist=()=>qa('#tabpanel table.reg tbody tr').map(tr=>[...tr.children].map(txt).join(' / '));
  const undo=()=>click([...qa('#toasts .toast')].pop().querySelector('.undo'));
  const toast=()=>txt([...qa('#toasts .toast')].pop()).replace(/\s*Undo.*$/,'');
  await wait(1500);
  return {W,d,q,qa,txt,click,type,go,writes,row,cells,props,acts,hist,undo,toast};
}

async function run(){
  const LOCKED='Available with the Systems database';
  sec('E1: before the estimates list exists');
  {
    const B=await page({ests:false,hash:'#/project/lead-L1/Estimate'});
    ok('the Estimate tab says estimates aren\'t set up', B.txt(B.q('#tabpanel'))==='Estimates aren\'t set up in SharePoint yet.', B.txt(B.q('#tabpanel')));
    ok('no error is shown for the missing list', !B.q('#toasts .toast'));
    await B.go('#/project/lead-L1');
    ok('the record offers no "Review estimate"', !/Review estimate/.test(B.txt(B.q('#tabpanel'))));
    await B.go('#/projects');
    ok('a won lead is still ready to open', B.cells('Trade show booth')[2]==='Approved'&&B.cells('Trade show booth')[5]==='Complete setup', B.cells('Trade show booth').join(' | '));
  }

  sec('E2: a lead with an estimate');
  const P=await page({hash:'#/projects'}),{q,qa,txt,click,type,go}=P;
  ok('the column is the wireframe\'s', txt(q('#regtable th:nth-child(2)'))==='Cost code / estimate');
  ok('a sent estimate: under Estimates, with its number, awaiting approval',
    P.cells('Lobby installation').slice(1,3).join('|')==='EST-044|Estimates'&&/^Await client approval/.test(P.cells('Lobby installation')[5]), P.cells('Lobby installation').join(' | '));
  ok('a draft on a postponed lead stays postponed, under Estimates', P.cells('Summer float')[2]==='Estimates'&&/^Postponed/.test(P.cells('Summer float')[5]), P.cells('Summer float').join(' | '));
  ok('no estimate: a lead, to qualify', P.cells('Pop-up kiosk').slice(1,3).join('|')==='—|Leads'&&/^Qualify inquiry/.test(P.cells('Pop-up kiosk')[5]));
  ok('won by hand with no approved estimate: not ready to open; the approval is the next action',
    P.cells('Trade show booth')[2]==='Leads'&&/^Record client approval/.test(P.cells('Trade show booth')[5]), P.cells('Trade show booth').join(' | '));
  ok('a lost lead is closed whatever its estimate', P.cells('Atrium mobile')[2]==='Closed');
  await go('#/overview');click(qa('.metric')[3]);await wait(50);
  ok('the "Leads & estimates" count opens the register on both stages', txt(q('#main h1'))==='Projects'&&qa('#regtable tbody tr .chip').map(txt).sort().join('|')==='Estimates|Estimates|Leads|Leads', qa('#regtable tbody tr .chip').map(txt).join('|'));
  click(qa('#stagebar button')[0]);
  type(q('#rq'),'est-044');
  ok('the register finds a lead by its estimate\'s number', qa('#regtable tbody tr').length===1&&!!P.row('Lobby installation'));
  type(q('#rq'),'');
  await go('#/project/lead-L1');
  ok('the record is headed by the number and the client', txt(q('.rechead .code'))==='EST-044 · Alder Studio', txt(q('.rechead .code')));
  const rev=qa('#tabpanel a').find(a=>txt(a)==='Review estimate');
  ok('"Review estimate" opens the Estimate tab', !!rev&&/#\/project\/lead-L1\/Estimate$/.test(rev.getAttribute('href')));
  await go('#/project/lead-L1/Estimate');
  let p=P.props();
  ok('the estimate record: number, revision, state, sent', p.Estimate==='EST-044'&&p.Revision==='R02'&&p.State==='Sent'&&p.Sent==='Nov 23, 2026'&&p.Scope==='Three lobby pieces.', JSON.stringify(p));
  ok('the history lists both revisions, the current one first', P.hist().join(' || ')==='R02 / Sent / '+LOCKED+' / Two pieces dropped. || R01 / Superseded / '+LOCKED+' / ', P.hist().join(' || '));
  ok('a sent estimate offers a revision; the approval is on Open project (item 146)', P.acts()==='Create revision', P.acts());

  sec('E3: Create estimate');
  await go('#/project/lead-L2/Estimate');
  ok('with none: "Not created", and one step', P.props().Estimate==='Not created'&&P.acts()==='Create estimate'&&/No estimate yet\./.test(txt(q('#tabpanel'))), P.acts());
  click(q('[data-est="create"]'));P.W.eval('paint()');click(q('[data-est="create"]'));await wait(200); /* a second click on a repainted button makes nothing more */
  let w=P.writes();
  ok('Office issues the next number after the highest in use', P.props().Estimate==='EST-045'&&P.props().Revision==='R01'&&P.props().State==='Draft', JSON.stringify(P.props()));
  ok('one row is created: the number, the lead, revision 1, a draft', w.length===1&&w[0].m==='POST'&&w[0].f.Title==='EST-045'&&w[0].f.leadId==='L2'&&w[0].f.revision===1&&w[0].f.state==='draft'&&!!w[0].f.appId, JSON.stringify(w));
  ok('the toast names it', P.toast()==='EST-045 R01 created', P.toast());
  ok('a draft offers "Mark as sent"', P.acts()==='Mark as sent');
  P.undo();await wait(200);
  w=P.writes();
  ok('Undo takes the row off again', w.length===2&&w[1].m==='DELETE'&&P.props().Estimate==='Not created', JSON.stringify(w.slice(1)));

  sec('E4: Mark as sent');
  await go('#/project/lead-L5/Estimate');
  click(q('[data-est="sent"]'));
  ok('the form opens with today\'s date', q('#lead-dlg').hasAttribute('open')&&txt(q('#lead-h'))==='Mark estimate as sent'&&q('#es-day').value==='2026-12-04', q('#es-day')&&q('#es-day').value);
  type(q('#es-day'),'2026-12-01');click(q('#es-save'));await wait(200);
  w=P.writes().slice(2);
  ok('the row is updated: sent, on that date', w.length===1&&w[0].m==='PATCH'&&/items\/63/.test(w[0].url)&&w[0].f.state==='sent'&&w[0].f.sentDate==='2026-12-01T12:00:00Z', JSON.stringify(w));
  ok('the record and the toast follow', P.props().State==='Sent'&&P.props().Sent==='Dec 1, 2026'&&P.toast()==='EST-040 R01 marked sent', P.toast());

  sec('E5: Create revision');
  await go('#/project/lead-L1/Estimate');
  click(q('[data-est="revise"]'));
  ok('the form shows the prices locked', txt(q('#lead-h'))==='Create estimate revision'&&qa('#lead-dlg .ts-locked').length===2);
  type(q('#es-text'),'Client added lighting.');click(q('#es-save'));await wait(200);
  w=P.writes().slice(3);
  ok('the revision before is kept, superseded', w.some(c=>c.m==='PATCH'&&/items\/62/.test(c.url)&&c.f.state==='superseded'), JSON.stringify(w));
  const nw=w.find(c=>c.m==='POST');
  ok('a new row: the same number, the next revision, a draft, its note', w.length===2&&!!nw&&nw.f.Title==='EST-044'&&nw.f.revision===3&&nw.f.state==='draft'&&nw.f.note==='Client added lighting.'&&nw.f.leadId==='L1', JSON.stringify(nw));
  ok('the history has three', P.hist().length===3&&/^R03 \/ Draft .* Client added lighting\.$/.test(P.hist()[0])&&/^R02 \/ Superseded/.test(P.hist()[1]), P.hist().join(' || '));
  P.undo();await wait(200);
  ok('Undo: R02 is the sent one again, R03 gone', P.props().Revision==='R02'&&P.props().State==='Sent'&&P.hist().length===2, JSON.stringify(P.props()));

  sec('E6: Record client approval');
  const before=P.writes().length,estAt=P.W.location.hash;
  await go(estAt.replace(/\/Estimate$/,'/Open%20project'));
  click(q('[data-est="approve"]'));
  click(q('#es-save'));
  ok('refused with no evidence', q('#lead-dlg').hasAttribute('open')&&txt(q('#ld-err'))==='Say what shows the client\'s approval first.'&&P.writes().length===before, txt(q('#ld-err')));
  type(q('#es-text'),'Email from the client, Dec 3.');click(q('#es-save'));await wait(200);
  await go(estAt);
  w=P.writes().slice(before);
  const ew=w.find(c=>/Estimates/.test(c.url)),lw=w.find(c=>/Leads/.test(c.url));
  ok('the estimate: approved today, by the person signed in, with the evidence',
    !!ew&&ew.m==='PATCH'&&ew.f.state==='approved'&&ew.f.approvedDate==='2026-12-04T12:00:00Z'&&ew.f.approvedBy==='Sam'&&ew.f.approvalEvidence==='Email from the client, Dec 3.', JSON.stringify(ew));
  ok('the lead is marked Won in the same step', w.length===2&&!!lw&&lw.m==='PATCH'&&/items\/41/.test(lw.url)&&lw.f.outcome==='won', JSON.stringify(lw));
  p=P.props();
  ok('the record shows it', p.State==='Approved'&&p.Approved==='Dec 4, 2026'&&p['Approval recorded by']==='Sam'&&p['Approval evidence']==='Email from the client, Dec 3.'&&P.toast()==='Client approval recorded', JSON.stringify(p));
  ok('an approved estimate offers no further step', P.acts()==='');
  ok('the lead is ready to open', txt(q('.rechead .chip'))==='Approved', txt(q('.rechead .chip')));
  P.undo();await wait(200);
  w=P.writes().slice(before+2);
  ok('Undo puts both back', w.length===2&&w.some(c=>/Estimates/.test(c.url)&&c.f.state==='sent')&&w.some(c=>/Leads/.test(c.url)&&c.f.outcome==='open')&&txt(q('.rechead .chip'))==='Estimates', JSON.stringify(w));

  sec('E7: where no step is offered');
  await go('#/project/lead-L4/Estimate');
  ok('a lost lead keeps its estimate, with no step', P.props().Estimate==='EST-041'&&P.acts()==='');
  await go('#/project/p5/Estimate');
  p=P.props();
  ok('a project opened from a lead keeps its estimate, read-only', p.Estimate==='EST-038'&&p.State==='Approved'&&p['Approval recorded by']==='Kim Ng'&&p['Approval evidence']==='PO 5512'&&P.acts()==='', JSON.stringify(p));
  await go('#/project/p1/Estimate');
  ok('a project opened in Timeline says it has none', txt(q('#tabpanel'))==='No estimate on record. This project was opened in Timeline, before Office kept estimates.', txt(q('#tabpanel')));

  sec('E8: a form with changes asks first');
  {
    let asked=0,answer=false;
    const C=await page({hash:'#/project/lead-L1/Open%20project',confirm:()=>{asked++;return answer;}});
    C.click(C.q('[data-est="approve"]'));C.type(C.q('#es-text'),'x');
    C.click(C.q('#ld-cancel'));
    ok('Cancel asks, and stays when declined', asked===1&&C.q('#lead-dlg').hasAttribute('open'));
    ok('…and a reload waits for it', C.W.eval('updBusy()')===true);
    answer=true;C.click(C.q('#ld-cancel'));
    ok('accepted: it closes, nothing saved', !C.q('#lead-dlg').hasAttribute('open')&&C.writes().length===0&&C.W.eval('updBusy()')===false);
  }

  sec('E9: prices are locked; nothing saved is money');
  await go('#/project/lead-L1/Estimate');
  p=P.props();
  ok('Client price and Estimated cost are the locked field', p['Client price']===LOCKED&&p['Estimated cost']===LOCKED, JSON.stringify(p));
  ok('Estimate Structure waits on the Systems database', /Work packages and prices are kept in the Systems database, which is waiting on approval\./.test(txt(q('#tabpanel'))));
  const keys=[...new Set(P.writes().filter(c=>/Estimates/.test(c.url)&&c.f).flatMap(c=>Object.keys(c.f)))];
  ok('no estimate field is a money field', keys.length>0&&!keys.some(k=>/price|cost|value|amount|budget|total/i.test(k)), keys.join());
}
