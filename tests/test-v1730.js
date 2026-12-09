/* v1.73.0 — the v2 build, 6 of 12: items 11 and 10, closeout (owner, 2026-12-04), on the
   Projects list's closeout columns and SystemsTemp_Activity (the lists spec, Part D); a project's
   documents and its activity log; and the closeout line on Timeline's Meeting Sheet.
   C1 before Part D exists: the three tabs say so; a finished job is still Closed
   C2 which finished jobs need closeout: one Office opened, or one whose closeout was started;
      an earlier one stays Closed, with "Start closeout"
   C3 the register and the Overview page: Closing out, its next action, its age
   C4 the PM's checklist: a tick saves; "Submit for verification" waits for four
   C5 verify, or return with a reason; the PM resubmits
   C6 record the invoice, or an accounting exception with a reason, and resolve it
   C7 confirm and close; Undo puts a step back; only closeout's columns are ever written
   C8 Documents: the folder and links; Activity: a line per step
   C9 Timeline's Meeting Sheet shows a finished job's closeout; no amount is ever written.
   Run: node tests/test-v1730.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const OFFICE=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD',status:''}];
const P=(id,sp,name,x)=>({__id:sp,appId:id,Title:name,client:'Alder Studio',jobCode:'ALD0'+sp,status:'auto',activeDepartments:'[]',projectManager:'Sam',...x});
const projects=[P('p1','31','Opened and finished',{leadId:'L1'}),P('p2','32','Old finished job'),P('p3','33','Still running',{leadId:'L3'}),
  P('p4','34','Submitted job',{leadId:'L4',closeoutStatus:'submitted',closeoutChecks:'1,2,3,4'}),
  P('p5','35','Ready job',{leadId:'L5',closeoutStatus:'ready',closeoutChecks:'1,2,3,4',folderPath:'S:/Projects/ALD035',docLinks:'https://example.com/estimate.pdf\nDrawings, shelf 4'}),
  P('p6','36','Closed job',{leadId:'L6',closeoutStatus:'closed',billingStatus:'invoiced'}),
  P('p7','37','Finished early',{leadId:'L7',status:'complete'})]; /* marked complete before its last scheduled day (the pilot, v1.83.1) */
const T=(id,p,s,e)=>({appId:id,projectId:p,department:'install',startDate:s,endDate:e,assignee:'',estimatedDays:1});
const tasks=[T('t1','p1','2026-11-10','2026-11-13'),T('t2','p2','2026-10-01','2026-10-03'),T('t3','p3','2026-12-01','2026-12-20'),
  T('t4','p4','2026-11-20','2026-11-24'),T('t5','p5','2026-11-01','2026-11-06'),T('t6','p6','2026-09-01','2026-09-04'),T('t7','p7','2026-12-01','2026-12-20')];
const leads=['L1','L3','L4','L5','L6'].map((id,i)=>({__id:String(41+i),Title:'lead '+id,appId:id,clientId:7,outcome:'won',projectId:'p'+id.slice(1)}));
const activity=[{__id:'81',Title:'Project opened · ALD031',projectId:'p1',leadId:'L1',who:'Kim Ng',at:'2026-11-01T15:00:00.000Z',kind:'opening'}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const COLS=['Title','refs','leadId','closeoutStatus','billingStatus','closeoutChecks','closeoutBy','closeoutAt','closeoutNote','folderPath','docLinks'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function office(o){
  o=o||{};
  const W=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/'+(o.hash||''),officeHome:true,clientsList:true,leadsList:true,estimatesList:true,openingLists:true,activityList:o.part!==false,now:'2026-12-04',
    columns:{ShopTimeline_Clients:['Title','field_2','status'],ShopTimeline_Projects:o.part===false?['Title','leadId']:COLS},
    data:{clients,projects:copy(projects),tasks,staff:[SAM],leads:copy(leads),estimates:[],activity:copy(activity)}}).window;
  if(o.confirm)W.confirm=o.confirm;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const tick=(el,on)=>{el.checked=on!==false;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const go=async h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));await wait(50);};
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/ShopTimeline_Projects/.test(c.url)).map(c=>({m:c.method,url:c.url,f:(c.body&&c.body.fields)||c.body}));
  const acts=()=>W.__spCalls.filter(c=>c.method==='POST'&&/SystemsTemp_Activity/.test(c.url)).map(c=>c.body.fields);
  const cells=n=>{const tr=qa('#main table.reg tbody tr').find(tr=>txt(tr.querySelector('.nm'))===n);return tr?[...tr.children].map(txt):[];};
  const props=()=>Object.fromEntries(qa('#tabpanel .props dt').map(dt=>[txt(dt),txt(dt.nextElementSibling)]));
  const btns=()=>qa('#tabpanel [data-close]').map(txt).join('|');
  const toast=()=>txt([...qa('#toasts .toast')].pop()).replace(/\s*Undo.*$/,'');
  const undo=()=>click([...qa('#toasts .toast')].pop().querySelector('.undo'));
  const step=async k=>{click(q('[data-close="'+k+'"]'));await wait(150);};
  await wait(1500);
  return {W,d,q,qa,txt,click,type,tick,go,writes,acts,cells,props,btns,toast,undo,step};
}

async function run(){
  sec('C1: before Part D exists');
  {
    const B=await office({part:false,hash:'#/project/p1/Closeout'});
    ok('Closeout says it isn\'t set up', B.txt(B.q('#tabpanel'))==='Closeout isn\'t set up in SharePoint yet.', B.txt(B.q('#tabpanel')));
    await B.go('#/project/p1/Documents');ok('Documents says so', B.txt(B.q('#tabpanel'))==='Project documents aren\'t set up in SharePoint yet.');
    await B.go('#/project/p1/Activity');ok('Activity says so', B.txt(B.q('#tabpanel'))==='Activity isn\'t set up in SharePoint yet.');
    await B.go('#/projects');ok('a finished job is still Closed', B.cells('Opened and finished')[2]==='Closed'&&!B.q('#toasts .toast'));
  }

  sec('C2, C3: which jobs need closeout; the register and the Overview page');
  const A=await office({hash:'#/projects'}),{q,qa,txt,click,go}=A;
  ok('a finished job Office opened is Closing out; its next action is the PM\'s', A.cells('Opened and finished')[2]==='Closing out'&&/^PM closeout/.test(A.cells('Opened and finished')[5]), A.cells('Opened and finished').join(' | '));
  ok('it shows its age from the last work date', /Work ended Nov 13 · 21 days ago$/.test(A.cells('Opened and finished')[5]), A.cells('Opened and finished')[5]);
  ok('an earlier finished job stays Closed', A.cells('Old finished job')[2]==='Closed');
  ok('a running job is Active', A.cells('Still running')[2]==='Active');
  ok('each closeout status has its next action', /^Director review/.test(A.cells('Submitted job')[5])&&/^Issue balance invoice/.test(A.cells('Ready job')[5]), A.cells('Submitted job')[5]+' | '+A.cells('Ready job')[5]);
  ok('a closed job is Closed', A.cells('Closed job')[2]==='Closed');
  await go('#/overview');
  const tile=qa('.metric').map(b=>txt(b.querySelector('.k'))+'='+txt(b.querySelector('b')));
  ok('the Overview page counts them, and lists them in Project Close', tile[2]==='Needs closeout=4'&&/Opened and finished/.test(txt(qa('#main .two .panel')[1])), tile.join('|'));

  sec('C2: an earlier job, started by hand');
  await go('#/project/p2/Closeout');
  ok('it says it finished before closeout, and offers to start', /Finished before Office ran closeout\./.test(txt(q('#tabpanel')))&&A.btns()==='Start closeout'&&qa('[data-tick]').every(c=>c.disabled), A.btns());
  await A.step('start');
  let w=A.writes();
  ok('starting writes its status alone, with who and when', w.length===1&&w[0].m==='PATCH'&&/items\/32/.test(w[0].url)&&w[0].f.closeoutStatus==='open'&&w[0].f.closeoutBy==='Sam'&&/^2026-12-04T/.test(w[0].f.closeoutAt)&&Object.keys(w[0].f).length===3, JSON.stringify(w));
  ok('it is now Closing out, needing submission', txt(q('.rechead .chip'))==='Closing out'&&/Needs submission/.test(txt(q('#tabpanel')))&&!qa('[data-tick]')[0].disabled);

  sec('C4: the PM\'s checklist');
  await go('#/project/p1/Closeout');
  ok('four lines, the wireframe\'s; submit waits', qa('#tabpanel .oline').length===4&&/Scope delivered \/ client exceptions recorded/.test(txt(qa('#tabpanel .oline')[0]))&&q('[data-close="submit"]').disabled);
  ok('the panel shows production and the age', /Production complete/.test(txt(q('#tabpanel')))&&/Work ended Nov 13 · 21 days ago/.test(txt(q('#tabpanel'))));
  await go('#/project/p7/Closeout');
  ok('a job marked complete before its last day reads "Work ends", never a negative age', /Work ends Dec 20/.test(txt(q('#tabpanel')))&&!/ago|-\d/.test(txt(q('#tabpanel'))), txt(q('#tabpanel')).slice(0,120));
  await go('#/project/p1/Closeout');
  let n=A.writes().length;
  A.tick(q('#cl-1'));await wait(100);A.tick(q('#cl-3'));await wait(100);
  w=A.writes().slice(n);
  ok('a tick saves the ticked lines, and nothing else', w.length===2&&w[1].f.closeoutChecks==='1,3'&&Object.keys(w[1].f).join()==='closeoutChecks'&&/items\/31/.test(w[1].url), JSON.stringify(w));
  ok('two of four: still waiting', q('[data-close="submit"]').disabled);
  A.tick(q('#cl-2'));await wait(100);A.tick(q('#cl-4'));await wait(100);
  ok('four of four: submit is offered', !q('[data-close="submit"]').disabled);
  n=A.writes().length;await A.step('submit');w=A.writes().slice(n);
  ok('submitting writes the status', w.length===1&&w[0].f.closeoutStatus==='submitted'&&w[0].f.closeoutBy==='Sam', JSON.stringify(w));
  ok('the record, the toast and the next steps follow', A.props()['PM submission']==='Submitted'&&A.toast()==='Closeout submitted'&&A.btns()==='Verify closeout|Return to PM'&&qa('[data-tick]').every(c=>c.disabled), A.btns());

  sec('C5: verify, or return with a reason');
  click(q('[data-close="return"]'));
  ok('returning asks for a reason', q('#lead-dlg').hasAttribute('open')&&txt(q('#lead-h'))==='Return to PM');
  click(q('#rs-save'));
  ok('…and refuses without one', txt(q('#ld-err'))==='Give a reason first.'&&q('#lead-dlg').hasAttribute('open'));
  n=A.writes().length;A.type(q('#rs-text'),'Change order 2 not listed.');click(q('#rs-save'));await wait(150);w=A.writes().slice(n);
  ok('the return saves the status and the reason', w.length===1&&w[0].f.closeoutStatus==='returned'&&w[0].f.closeoutNote==='Change order 2 not listed.', JSON.stringify(w));
  ok('the PM sees the reason and can submit again', /Reason: Change order 2 not listed\./.test(txt(q('#tabpanel')))&&A.btns()==='Submit for verification'&&A.toast()==='Returned to the PM', A.btns());
  await A.step('submit');n=A.writes().length;await A.step('verify');w=A.writes().slice(n);
  ok('verifying makes it ready for the invoice', w[0].f.closeoutStatus==='ready'&&A.props()['Director verification']==='Verified'&&A.btns()==='Record invoice sent|Accounting exception'&&A.toast()==='Closeout verified', JSON.stringify(w));

  sec('C6: the invoice, or an exception');
  click(q('[data-close="exception"]'));A.type(q('#rs-text'),'Deposit never invoiced.');n=A.writes().length;click(q('#rs-save'));await wait(150);w=A.writes().slice(n);
  ok('an exception holds the job, with its reason', w[0].f.closeoutStatus==='hold'&&w[0].f.billingStatus==='exception'&&w[0].f.closeoutNote==='Deposit never invoiced.'&&A.props()['Final invoice']==='Exception'&&A.btns()==='Submit for verification|Resolve exception', JSON.stringify(w)+A.btns());
  n=A.writes().length;await A.step('resolve');w=A.writes().slice(n);
  ok('resolving it returns the job to ready', w[0].f.closeoutStatus==='ready'&&w[0].f.billingStatus===''&&A.toast()==='Exception resolved', JSON.stringify(w));
  n=A.writes().length;await A.step('invoice');w=A.writes().slice(n);
  ok('recording the invoice writes the billing status, not an amount', w.length===1&&w[0].f.billingStatus==='invoiced'&&A.props()['Final invoice']==='Invoiced'&&A.props()['Final invoice amount']==='Available with the Systems database'&&A.btns()==='Confirm reconciliation & close', JSON.stringify(w)+A.btns());
  await go('#/projects');ok('the register reads Invoiced\'s next action', /^Reconcile & close/.test(A.cells('Opened and finished')[5]), A.cells('Opened and finished')[5]);

  sec('C7: close, and Undo');
  await go('#/project/p1/Closeout');n=A.writes().length;await A.step('finish');w=A.writes().slice(n);
  ok('closing writes the status; the job reads Closed', w[0].f.closeoutStatus==='closed'&&txt(q('.rechead .chip'))==='Closed'&&A.props().Reconciliation==='Complete'&&/Administrative closeout complete\./.test(txt(q('#tabpanel')))&&A.btns()==='', JSON.stringify(w));
  A.undo();await wait(150);w=A.writes().slice(n);
  ok('Undo puts the step back', w.length===2&&w[1].f.closeoutStatus==='ready'&&txt(q('.rechead .chip'))==='Closing out', JSON.stringify(w.slice(1)));
  const keys=[...new Set(A.writes().flatMap(c=>Object.keys(c.f||{})))];
  ok('only closeout\'s columns were ever written to the project', keys.every(k=>['closeoutStatus','billingStatus','closeoutChecks','closeoutBy','closeoutAt','closeoutNote'].includes(k)), keys.join());
  ok('no field is a money field', !keys.some(k=>/price|amount|value|total|budget/i.test(k)));

  sec('C8: Documents and Activity');
  await go('#/project/p5/Documents');
  ok('the folder, with Copy; a web link is a link, other text is text', /S:\/Projects\/ALD035/.test(txt(q('#pv-path')))&&!!q('#dc-copy')
    &&qa('#tabpanel a.link').map(a=>a.getAttribute('href')).join()==='https://example.com/estimate.pdf'&&/Drawings, shelf 4/.test(txt(q('#tabpanel'))), txt(q('#tabpanel')));
  click(q('#dc-edit'));A.type(q('#dc-folder'),'S:/Projects/ALD035 Ready job');A.type(q('#dc-links'),'https://example.com/a.pdf\n\n  javascript:alert(1)  ');
  n=A.writes().length;click(q('#dc-save'));await wait(150);w=A.writes().slice(n);
  ok('saving writes the folder and the links, one per line', w.length===1&&w[0].f.folderPath==='S:/Projects/ALD035 Ready job'&&w[0].f.docLinks==='https://example.com/a.pdf\njavascript:alert(1)'&&Object.keys(w[0].f).length===2, JSON.stringify(w));
  ok('only a web address becomes a link', qa('#tabpanel a.link').map(a=>a.getAttribute('href')).join()==='https://example.com/a.pdf');
  await go('#/project/p1/Activity');
  const lines=qa('#tabpanel .oline').map(txt);
  ok('the activity lists each step, newest first, with who', lines.length>=8&&/^Undone: Project closed ?Sam/.test(lines[0])&&/^Project opened · ALD031 ?Kim Ng · Nov 1/.test(lines[lines.length-1]), lines.join(' || '));
  const a=A.acts();
  ok('each step wrote a row: what, who, when, the project', a.some(r=>r.Title==='Closeout submitted'&&r.who==='Sam'&&r.projectId==='p1'&&r.kind==='closeout'&&/^2026-12-04T/.test(r.at))&&a.some(r=>r.Title==='Documents saved'&&r.kind==='details'), JSON.stringify(a.slice(0,2)));
  ok('a tick is not logged', !a.some(r=>!r.Title));
  await go('#/project/p3/Closeout');
  /* item 143 (owner, 2026-12-09): a job is marked complete here, not in Timeline */
  ok('a running job: Closeout offers "Mark production complete"', /Mark the job complete when the work is done\. Closeout starts from there\./.test(txt(q('#tabpanel')))&&A.btns()==='Mark production complete', A.btns());
  click(q('[data-close="complete"]'));await wait(300);
  ok('marking it starts closeout: the PM\'s checks and Submit', A.btns()==='Submit for verification'&&qa('#tabpanel [data-tick]:not(:disabled)').length===4, A.btns());
  { const l=A.writes().slice(-1)[0];ok('it writes the project status alone', l.m==='PATCH'&&l.f.status==='complete'&&Object.keys(l.f).length===1, JSON.stringify(l)); }
  ok('it is logged', A.acts().some(r=>r.Title==='Production marked complete'&&r.projectId==='p3'&&r.kind==='closeout'));

  sec('C9: Timeline\'s Meeting Sheet');
  const W=boot(FILE,{clientsList:true,now:'2026-12-04',columns:{ShopTimeline_Projects:COLS},data:{projects:copy(projects),tasks,staff:[SAM],clients}}).window;
  await wait(1500);
  W.eval('SHOW_STATUS.add("complete")');
  const sheet=W.eval('buildMeetingSheet()'),rows=[...sheet.querySelectorAll('.meet-row')].map(tr=>tr.textContent.replace(/\s+/g,' '));
  const of=nm=>rows.find(r=>r.includes(nm))||'';
  ok('a finished job shows its closeout under its status', /Closeout: Needs submission/.test(of('Opened and finished'))&&/Closeout: Submitted/.test(of('Submitted job'))&&/Closeout: Closed/.test(of('Closed job')), of('Opened and finished'));
  ok('an earlier finished job and a running one show none', !!of('Old finished job')&&!/Closeout:/.test(of('Old finished job'))&&!/Closeout:/.test(of('Still running')), of('Old finished job'));
  ok('Timeline never writes the closeout columns', W.__spCalls.filter(c=>c.method!=='GET'&&c.body&&c.body.fields).every(c=>!('closeoutStatus' in c.body.fields)));
}
