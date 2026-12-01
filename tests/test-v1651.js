/* v1.65.1 — item 120 (owner, 2026-12-01): "each person's row should be collapsed by default to
   show only the current projects (projects whose dates include 'today'). expanding could work per
   person with a carat at the bottom of each persons row" · "dashboard also includes projects in
   the past, and it should not."
   R1 a Departments lane shows only the projects running today, by default
   R2 a caret under the lane reads "N more" for the rest
   R3 a lane with nothing hidden has no caret
   R4 a person with nothing running today keeps one empty line and the caret
   R5 the caret opens that person's lane only, and reads "Show less"
   R6 …and closes it again
   R7 the caret's click never starts a New Phase
   R8 the department count follows what is shown
   R9 My Dashboard leaves out a project whose phases have all ended, except under Completed
   Run: node tests/test-v1651.js timeline/index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const D=n=>{const d=new Date();d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const P=(id,name,code,i)=>({appId:id,Title:name,client:'Acme',jobCode:code,deadline:D(60),
  status:'in-fabrication',projectManager:'Theo',drafter:'Oscar',leadFab:'Milo',
  activeDepartments:JSON.stringify(['pm','fab']),createdAt:D(-90),sortIndex:i});
const T=(id,pid,who,s,e)=>({appId:id,projectId:pid,department:'fab',assignee:who,startDate:D(s),endDate:D(e),
  estimatedDays:e-s+1,ticketNodes:'[]',notes:'',pinned:false,label:''});
const projects=[P('p1','Lobby Wall','AB100',0),P('p2','Window Bays','CD200',1),P('p3','Old Kiosk','EF300',2),P('p4','Mezzanine','GH400',3)];
const tasks=[
  T('t1','p1','Milo',-2,3),    /* running today */
  T('t2','p2','Milo',5,9),     /* upcoming */
  T('t3','p3','Milo',-20,-10), /* ended */
  T('t4','p4','Milo',-1,1),    /* running today */
  T('t5','p2','Ines',5,9),     /* Ines: nothing running today */
  T('t6','p1','Oscar',0,4)];   /* Oscar: only running work */
const staff=['Milo','Ines','Oscar'].map((n,i)=>({appId:'s'+i,Title:n,depts:JSON.stringify(['fab']),ooo:'[]',email:'',role:''}));

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document;
const E=s=>win.eval(s);
const q=s=>doc.querySelector(s);
const lane=who=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.assignee==='"+who+"'&&r.dept==='fab');return r&&{key:r.key,lanes:r.lanes,more:r.more,pids:r.spans.map(s=>s.pid)};})()");
const caret=who=>{const r=q('#side-rows .sb-row[data-key="'+lane(who).key+'"]');return r&&r.querySelector('.sb-more');};

setTimeout(()=>{
  E("SHOW_STATUS=doneStatuses('all');LENS='dept';render()");

  sec('R1–R4 — collapsed by default');
  const m=lane('Milo');
  ok('R1 Milo\'s lane shows only the two projects running today', m.pids.join(',')==='p1,p4'&&m.lanes===2, JSON.stringify(m));
  ok('R1 …and no bar for the upcoming or the ended one', !q('#gantt-canvas .job-bar[data-pid="p2"]')&&!q('#gantt-canvas .job-bar[data-pid="p3"]')&&!!q('#gantt-canvas .job-bar[data-pid="p4"]'));
  const c=caret('Milo');
  ok('R2 a caret under Milo\'s lane reads "2 more"', !!c&&c.textContent==='2 more'&&c.getAttribute('aria-expanded')==='false', c&&c.textContent);
  ok('R2 the sidebar lists only the shown projects', q('#side-rows .sb-row[data-key="'+m.key+'"]').querySelectorAll('.sb-asn').length===2);
  ok('R3 Oscar, with nothing hidden, has no caret', !caret('Oscar')&&lane('Oscar').pids.join(',')==='p1');
  const i=lane('Ines');
  ok('R4 Ines, with nothing running today, keeps one empty line', i.pids.length===0&&i.lanes===1, JSON.stringify(i));
  ok('R4 …and her caret reads "1 more"', !!caret('Ines')&&caret('Ines').textContent==='1 more');
  const cnt=()=>E("ROWS.find(r=>r.kind==='deptHead'&&r.secId===ROWS.find(x=>x.assignee==='Milo').secId).count");
  ok('R8 the department count is the bars shown', cnt()===3, cnt());

  sec('R5–R7 — the caret');
  caret('Milo').dispatchEvent(new win.MouseEvent('click',{bubbles:true}));
  const m2=lane('Milo');
  ok('R5 the caret opens Milo\'s lane: all four projects, running first, ended last', m2.pids.join(',')==='p1,p4,p2,p3'&&m2.lanes===4, JSON.stringify(m2));
  ok('R5 …the caret reads "Show less"', caret('Milo').textContent==='Show less'&&caret('Milo').getAttribute('aria-expanded')==='true');
  ok('R5 …and Ines\'s lane stays collapsed', lane('Ines').pids.length===0&&caret('Ines').textContent==='1 more');
  ok('R8 the count follows', cnt()===5, cnt());
  ok('R7 the caret\'s click started no New Phase', q('#task-overlay').classList.contains('hidden'));
  caret('Milo').dispatchEvent(new win.MouseEvent('click',{bubbles:true}));
  ok('R6 a second click closes it again', lane('Milo').pids.join(',')==='p1,p4'&&caret('Milo').textContent==='2 more');

  sec('R9 — My Dashboard');
  E("enterDash('Milo')");
  const d=E("ROWS.filter(r=>r.kind==='deptLane').map(r=>r.projectId).join(',')");
  ok('R9 My Dashboard leaves out the project whose phases have all ended', d==='p1,p4,p2', d);
  ok('R9 …and keeps the upcoming one', d.indexOf('p2')>=0);
  E("saveState({projects:ST.projects.map(p=>p.id==='p3'?{...p,status:'complete'}:p),tasks:ST.tasks});SHOW_STATUS=doneStatuses('completed');render()");
  const dc=E("ROWS.filter(r=>r.kind==='deptLane').map(r=>r.projectId).join(',')");
  ok('R9 …but the Completed switch still shows a finished project', dc==='p3', dc);
  done();
},1300);
