/* v1.64.0 — item 106, My Dashboard grouped by project (owner, 2026-11-30: "My Dashboard is
   noisy and doesn't really make sense"; wording OK'd "Yes, build it").
   R1 one row per project inside each department section, not one stacked row per person
   R2 a project's phases share lines and stack only where they overlap
   R3 current and upcoming work first, by its earliest phase; ended projects sink to the bottom
   R4 the sidebar row: the project's name, "client · cost code" under it, no per-phase list
   R5 a dashboard bar is labelled by its phase name (an unnamed phase by its department)
   R6 a bar's " · cost code" is dropped when the project's name already carries it as a word
   R7 another person's Summary groups the same way
   R8 a click on a dashboard row's empty space presets that project and the row's own department
      (never Install from an install ghost); dragging a bar between rows never reassigns it
   Run: node tests/test-v1640.js timeline/index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,src,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const D=n=>{const d=new Date();d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};

const P=(id,name,client,code,lead,i)=>({appId:id,Title:name,client,jobCode:code,deadline:D(60),
  status:'in-fabrication',projectManager:'Theo',drafter:'Oscar',leadFab:lead,
  activeDepartments:JSON.stringify(['pm','fab']),createdAt:D(-90),sortIndex:i});
const T=(id,pid,who,s,e,label)=>({appId:id,projectId:pid,department:'fab',assignee:who,startDate:D(s),endDate:D(e),
  estimatedDays:e-s+1,ticketNodes:'[]',notes:'',pinned:false,label:label||''});
const projects=[
  P('p1','AB100 – Lobby Wall','Acme','AB100','Milo',0),   /* the name carries its code */
  P('p2','Window Bays','Bravo','CD200','Milo',1),
  P('p3','Old Kiosk','Acme','EF300','Milo',2),
  P('p4','GH10 Mezzanine','Echo','GH1','Milo',3)];        /* GH1 is not the word GH10 */
const tasks=[
  T('t1','p1','Milo',2,6,'Shop Drawings'),
  T('t2','p1','Milo',10,14,''),          /* after t1: shares its line */
  {...T('t3','p1','Milo',4,8,'Mock-up'),assignee:'Milo, Ines'}, /* overlaps t1: a second line; a crew of two */
  T('t4','p2','Milo',-1,3,'Frames'),     /* running now: leads */
  T('t5','p3','Milo',-30,-20,'Base'),    /* all ended: sinks */
  T('t6','p2','Ines',5,9,'Glazing'),
  {...T('t7','p4','Milo',20,22,''),department:'install'}]; /* only an install ghost in Milo's Fab section */
const staff=[
  {appId:'s1',Title:'Milo',depts:JSON.stringify(['fab']),ooo:'[]',email:'',role:''},
  {appId:'s2',Title:'Ines',depts:JSON.stringify(['fab']),ooo:'[]',email:'',role:''}];

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document;
const E=s=>win.eval(s);
const q=s=>doc.querySelector(s);
const qa=s=>[...doc.querySelectorAll(s)];
const lbl=tid=>{const b=q('#gantt-canvas .job-bar[data-tid="'+tid+'"] .bar-lbl');return b?b.textContent:'(none)';};

setTimeout(()=>{
  E("SHOW_STATUS=doneStatuses('all');enterDash('Milo')");
  const lanes=E("ROWS.filter(r=>r.kind==='deptLane').map(r=>({pid:r.projectId,sec:r.secId,lanes:r.lanes,n:r.tasks.length}))");
  const fabSec=E("ROWS.find(r=>r.projectId==='p1').secId");
  const fab=lanes.filter(l=>l.sec===fabSec);

  sec('R1 — one row per project');
  ok('R1 every dashboard lane is a project row', lanes.length>0&&lanes.every(l=>l.pid), JSON.stringify(lanes));
  ok('R1 each project appears once in its department section',
     new Set(lanes.map(l=>l.sec+'|'+l.pid)).size===lanes.length&&fab.length===3, /* v1.65.1 (item 120): the ended project p3 leaves */ lanes.map(l=>l.sec+'|'+l.pid).join(','));
  ok('R1 Ines\'s phase on a shared project stays off Milo\'s dashboard', !q('#gantt-canvas .job-bar[data-tid="t6"]'));

  sec('R2 — lines only where phases overlap');
  const l1=fab.find(l=>l.pid==='p1');
  ok('R2 three phases on one project, two overlapping: two lines', l1&&l1.n===3&&l1.lanes===2, JSON.stringify(l1));
  ok('R2 a project with one phase is one line', fab.find(l=>l.pid==='p2').lanes===1);

  sec('R3 — order');
  ok('R3 running work first, upcoming next; an ended project leaves the dashboard (v1.65.1, item 120)', fab.map(l=>l.pid).join(',')==='p2,p1,p4', fab.map(l=>l.pid).join(','));

  sec('R4 — the sidebar row');
  const rows=qa('#side-rows .sb-row.dash-proj');
  ok('R4 one sidebar row per project row', rows.length===lanes.length, rows.length+' vs '+lanes.length);
  const r1=rows.find(r=>r.querySelector('.sb-name').textContent==='AB100 – Lobby Wall');
  ok('R4 the row names the project', !!r1);
  ok('R4 …with client and cost code under it', !!r1&&r1.querySelector('.sb-l2 .sb-cl').textContent==='Acme'&&r1.querySelector('.sb-l2 .sb-sub').textContent==='AB100');
  ok('R4 no per-phase list and no "+N more" on the dashboard', !q('#side-rows .sb-asns'), qa('#side-rows .sb-asns').length);
  ok('R4 the sidebar rows line up with the chart rows',
     rows.every(r=>{const g=q('#gantt-canvas .g-row[data-key="'+r.dataset.key+'"]');return g&&g.style.height===r.style.height;}));

  sec('R5 — bar labels on the dashboard');
  ok('R5 a named phase reads its name only', lbl('t1')==='Shop Drawings', lbl('t1'));
  ok('R5 an unnamed phase reads its department', lbl('t2')===E("deptById('fab').name"), lbl('t2'));

  sec('R8 — row click and drag');
  const g=q('#gantt-canvas .g-row[data-key="L'+fabSec+'|Pp1"]');
  g.dispatchEvent(new win.MouseEvent('click',{bubbles:true,clientX:400}));
  ok('R8 a click on a project row\'s empty space opens New Phase on that project',
     !q('#task-overlay').classList.contains('hidden')&&q('#tm-project').value==='p1', q('#tm-project').value);
  E("closeTaskModal(true)");
  ok('R8 a row holding only an install ghost keeps its section\'s department, not Install',
     E("ROWS.find(r=>r.projectId==='p4'&&r.secId==='"+fabSec+"').dept")==='fab',
     E("ROWS.find(r=>r.projectId==='p4'&&r.secId==='"+fabSec+"').dept"));

  /* a real drag: t3 (crew Milo, Ines) from the p1 row onto the p2 row, dates locked */
  E("DATE_LOCK=true");
  const top=pid=>E("ROWS.find(r=>r.projectId==='"+pid+"'&&r.secId==='"+fabSec+"').top");
  const bar=q('#gantt-canvas .job-bar[data-tid="t3"]');
  const M=(type,y,el)=>(el||doc).dispatchEvent(new win.MouseEvent(type,{bubbles:true,button:0,clientX:300,clientY:y}));
  M('mousedown',top('p1')+8,bar);
  setTimeout(()=>{
    M('mousemove',top('p2')+8);M('mouseup',top('p2')+8);
    ok('R8 dragging a bar onto another project row leaves its crew alone', E("taskById('t3').assignee")==='Milo, Ines', E("taskById('t3').assignee"));
    ok('R8 …and its department', E("taskById('t3').department")==='fab');
    E("DATE_LOCK=false");
    rest();
  },300);
},1300);

function rest(){
  sec('R7 — another person\'s Summary');
  E("exitDash();enterDash('Ines')");
  const il=E("ROWS.filter(r=>r.kind==='deptLane').map(r=>r.projectId)");
  ok('R7 Ines\'s Summary is one row per project she\'s on', il.join(',')==='p1,p2', JSON.stringify(il));

  sec('R6 — no repeated cost code, everywhere');
  E("exitDash();LENS='dept';render();LANE_OPEN=new Set(ROWS.filter(r=>r.more).map(r=>r.key));render()"); /* item 120: lanes opened */
  const pl=pid=>{const b=q('#gantt-canvas .job-bar.proj-span[data-pid="'+pid+'"] .bar-lbl');return b?b.textContent:'(none)';}; /* v1.65.0 (item 119): the Departments view draws project bars */
  ok('R6 a Departments-view bar drops a code its name carries', pl('p1')==='AB100 – Lobby Wall', pl('p1'));
  ok('R6 …and keeps a code its name doesn\'t carry', E("makeSpanBar({pid:'p2',s:'2026-01-01',e:'2026-03-01',ts:[taskById('t4')]},{top:0},0).textContent")==='Window Bays · CD200', pl('p2'));
  E("LENS='project';render()");
  const sum=qa('#gantt-canvas .job-bar').map(b=>b.textContent).join(' | ');
  ok('R6 the Projects-view summary bar never reads "AB100 – Lobby Wall · AB100"', sum.indexOf('Lobby Wall · AB100')<0&&sum.indexOf('Lobby Wall')>=0, sum);
  ok('R6 a code is dropped only as a whole word: GH1 still follows "GH10 Mezzanine"', E("codeAfter(projById('p4'))")==='GH1');
  ok('R6 …and the match ignores case', E("codeAfter({name:'ab100 – Lobby',jobCode:'AB100'})")==='');
  done();
}
