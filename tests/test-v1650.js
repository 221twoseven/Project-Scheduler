/* v1.65.0 — item 119, the Departments view shows one bar per project per person (owner, 2026-12-01:
   "homepage gantt with all people visible does not need subtasks, only overall project
   assignments … A single row per project for each person is enough, but different projects
   should never share rows").
   R1 a lane holds one line per project and no phase bars
   R2 a project's bar runs from the lane's first phase on it to its last; overlapping phases add no line
   R3 current and upcoming work first, by its earliest phase; ended projects sink to the bottom
   R4 the sidebar lists one entry per line, level with its bar: cost code and dates
   R5 the bar reads the project's name (no repeated cost code); a click opens the project
   R6 a crew member's lane carries the crew's project too
   R7 My Dashboard still shows phases (item 106 unchanged)
   R8 a click on a line's empty space presets that line's project
   R9 the print draws the same bars
   Run: node tests/test-v1650.js timeline/index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,src,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const D=n=>{const d=new Date();d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};

const P=(id,name,client,code,i)=>({appId:id,Title:name,client,jobCode:code,deadline:D(60),
  status:'in-fabrication',projectManager:'Theo',drafter:'Oscar',leadFab:'Milo',
  activeDepartments:JSON.stringify(['pm','fab']),createdAt:D(-90),sortIndex:i});
const T=(id,pid,who,s,e,label)=>({appId:id,projectId:pid,department:'fab',assignee:who,startDate:D(s),endDate:D(e),
  estimatedDays:e-s+1,ticketNodes:'[]',notes:'',pinned:false,label:label||''});
const projects=[
  P('p1','AB100 – Lobby Wall','Acme','AB100',0),
  P('p2','Window Bays','Bravo','CD200',1),
  P('p3','Old Kiosk','Acme','EF300',2),
  P('p4','Mezzanine','Echo','',3)];
const tasks=[
  T('t1','p1','Milo',2,6,'Shop Drawings'),
  T('t2','p1','Milo',10,14,''),
  {...T('t3','p1','Milo',4,8,'Mock-up'),assignee:'Milo, Ines'}, /* overlaps t1; a crew of two */
  T('t4','p2','Milo',-1,3,'Frames'),
  T('t5','p3','Milo',-30,-20,'Base'),
  T('t6','p2','Ines',5,9,'Glazing'),
  T('t7','p4','Milo',20,22,'Deck')];
const staff=[
  {appId:'s1',Title:'Milo',depts:JSON.stringify(['fab']),ooo:'[]',email:'',role:''},
  {appId:'s2',Title:'Ines',depts:JSON.stringify(['fab']),ooo:'[]',email:'',role:''}];

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document;
const E=s=>win.eval(s);
const q=s=>doc.querySelector(s);
const qa=s=>[...doc.querySelectorAll(s)];

setTimeout(()=>{
  E("SHOW_STATUS=doneStatuses('all');LENS='dept';render()");
  E("LANE_OPEN=new Set(ROWS.filter(r=>r.more).map(r=>r.key));render()"); /* v1.65.1 (item 120): every lane opened, so the whole layout is in view */
  const lane=who=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.assignee==='"+who+"'&&r.dept==='fab');return r&&{key:r.key,top:r.top,lanes:r.lanes,spans:r.spans.map(s=>({pid:s.pid,s:s.s,e:s.e}))};})()");
  const milo=lane('Milo');

  sec('R1 — one line per project, no phase bars');
  ok('R1 Milo\'s lane has one line per project', milo&&milo.lanes===4&&milo.spans.length===4, JSON.stringify(milo));
  ok('R1 no phase bar is drawn on the Departments view', !q('#gantt-canvas .job-bar[data-tid]'), qa('#gantt-canvas .job-bar[data-tid]').length);
  const bars=qa('#gantt-canvas .job-bar.proj-span');
  ok('R1 one project bar per line', bars.length===E("ROWS.filter(r=>r.spans).reduce((a,r)=>a+r.spans.length,0)"), bars.length);
  ok('R1 a department\'s count is the bars it shows', E("ROWS.find(r=>r.kind==='deptHead'&&r.secId===ROWS.find(x=>x.assignee==='Milo').secId).count")===milo.spans.length+lane('Ines').spans.length,
     E("ROWS.filter(r=>r.kind==='deptHead').map(r=>r.label+':'+r.count).join(',')"));

  sec('R2 — the span');
  const s1=milo.spans.find(s=>s.pid==='p1');
  ok('R2 the bar runs from the first phase to the last', s1.s===D(2)&&s1.e===D(14), JSON.stringify(s1));
  const tops=bars.filter(b=>b.dataset.pid&&+b.style.top.replace('px','')>=milo.top&&+b.style.top.replace('px','')<milo.top+E("rowH(4)")).map(b=>b.style.top);
  ok('R2 two projects never share a line', new Set(tops).size===tops.length&&tops.length===4, tops.join(','));

  sec('R3 — order');
  ok('R3 running work first, upcoming next, ended last', milo.spans.map(s=>s.pid).join(',')==='p2,p1,p4,p3', milo.spans.map(s=>s.pid).join(','));

  sec('R4 — the sidebar');
  const sb=q('#side-rows .sb-row[data-key="'+milo.key+'"]');
  const items=sb?[...sb.querySelectorAll('.sb-asns.lined .sb-asn')]:[];
  ok('R4 one sidebar entry per line, in line order', items.map(a=>a.querySelector('.n').textContent).join(',')==='CD200,AB100,Echo · Mezzanine,EF300',
     items.map(a=>a.textContent).join(' | '));
  ok('R4 …each with the project\'s dates in the lane', items[1]&&items[1].querySelector('.d').textContent===E("fmtNice('"+D(2)+"')+'–'+fmtNice('"+D(14)+"')"), items[1]&&items[1].textContent);
  ok('R4 …each as tall as a line, so it sits level with its bar', items.every(a=>a.style.height===E("BAR_H")+'px'&&a.style.marginBottom===E("LANE_G")+'px'));
  ok('R4 no "+N more"', !items.some(a=>/more/.test(a.textContent)));

  sec('R5 — the bar');
  const b1=bars.find(b=>b.dataset.pid==='p1'),b2=bars.find(b=>b.dataset.pid==='p2');
  const lb=b=>{const l=b&&b.querySelector('.bar-lbl');return l?l.textContent:'(none)';};
  ok('R5 the bar reads the project name, its code not repeated', lb(b1)==='AB100 – Lobby Wall', lb(b1));
  ok('R5 …a code the name doesn\'t carry follows it when the bar is wide enough',
     lb(b2)==='Window Bays'||lb(b2)==='Window Bays · CD200', lb(b2));
  b1.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));
  ok('R5 a click opens the project', /project\/p1/.test(win.location.hash), win.location.hash);

  sec('R6 — a crew');
  E("location.hash='';LENS='dept';render()");
  const ines=lane('Ines');
  ok('R6 Ines\'s lane carries the crew\'s project and her own', ines&&ines.spans.map(s=>s.pid).sort().join(',')==='p1,p2', JSON.stringify(ines));

  sec('R8 — row click');
  E("try{closeProjModal&&closeProjModal()}catch(e){};render()");
  const m2=lane('Milo');
  const g=q('#gantt-canvas .g-row[data-key="'+m2.key+'"]');
  const y=m2.top+E("BAR_PAD+1*(BAR_H+LANE_G)+4"); /* the second line: p1 */
  g.dispatchEvent(new win.MouseEvent('click',{bubbles:true,clientX:400,clientY:y}));
  ok('R8 a click on the second line opens New Phase on its project, for that person',
     !q('#task-overlay').classList.contains('hidden')&&q('#tm-project').value==='p1', q('#tm-project').value);
  E("closeTaskModal(true)");

  sec('R9 — print');
  const pb=E("(()=>{const b=document.createElement('div');const prow=ROWS.map(r=>({...r,h:prRowH(r)}));let y=0;for(const r of prow){r.top=y;y+=r.h;}prGanttInto(b,prow,200,800);return b.querySelectorAll('.job-bar.proj-span').length+'/'+b.querySelectorAll('.job-bar[data-tid]').length;})()");
  ok('R9 the print draws project bars, not phases', /^[1-9]\d*\/0$/.test(pb), pb);

  sec('R7 — My Dashboard');
  E("enterDash('Milo')");
  ok('R7 My Dashboard still shows Milo\'s phases', !!q('#gantt-canvas .job-bar[data-tid="t1"]')&&!q('#gantt-canvas .job-bar.proj-span'));
  done();
},1300);
