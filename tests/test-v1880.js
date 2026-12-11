/* v1.88.0 (hotfix v1.55.8 on main) — tracker #44 (item 139; owner "Proceed with fix." 2026-12-11, spec 2026-12-08):
   R1 changing a project's drafter moves the job to the new drafter's row, every phase and subtask
      of it: a bar whose crew includes an old holder hands over (not only an exact match), and the
      "Hand over from today" note also finds Technical Design and PM subtasks
   R2 drag a job between people on the Departments view to reassign it: the role swaps the dragged
      person for the target, and that department's phases and subtasks they're crewed on follow
      from today, in one save with one Undo
   R3 stretch or shorten a job there: the ends move the person's first and last phase on the
      project, the middle shifts them all; a pin and Protect dates hold
   Every name and figure in this file is made up.
   Run: node tests/test-v1880.js index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,src,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const D=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};

const S=(id,name,depts)=>({appId:id,Title:name,depts:JSON.stringify(depts),ooo:'[]',email:'',role:''});
const staff=[S('s1','Ines',['pm']),S('s2','Leo',['td']),S('s3','Teresa',['td']),S('s4','Sam',['td']),S('s5','Ann',['fab'])];
const proj=(id,drafter,i)=>({appId:id,Title:'Job '+id,client:'C',jobCode:id.toUpperCase(),deadline:D(40),status:'in-fabrication',
  projectManager:'Ines',drafter,leadFab:'',fabricators:'',activeDepartments:JSON.stringify(['pm','td']),createdAt:D(-40),sortIndex:i});
const projects=[proj('p1','',0),proj('p2','Leo, Sam',1),proj('p3','Leo',2),proj('p4','Sam',3),proj('p5','Leo',4)];
const T=(id,p,who,s,e,extra)=>Object.assign({appId:id,projectId:p,department:'td',assignee:who,
  startDate:D(s),endDate:D(e),estimatedDays:5,ticketNodes:'[]',notes:'',pinned:false,label:''},extra||{});
const tasks=[
  /* p1: the report — nobody in the Drafter field, the bars crewed by Leo by hand */
  T('a1','p1','Leo',-5,10),T('a2','p1','Leo',-2,6,{label:'Sheets'}),T('a3','p1','Sam',0,3,{label:'Help'}),
  /* p5: Leo drafts it and shares a subtask with Sam; the drafter changes by two checkbox clicks */
  T('e1','p5','',-5,10),T('e2','p5','Leo, Sam',-2,6,{label:'Shared'}),
  /* p2: two drafters; Leo's own subtask and one he shares with Sam */
  T('b1','p2','',-5,10),T('b2','p2','Leo',-2,6,{label:'Details'}),T('b3','p2','Leo, Sam',1,4,{label:'Pair'}),
  /* p3: Leo drafts it; a helper's subtask */
  T('c1','p3','',-3,8),T('c2','p3','Leo',-1,4,{label:'Shop drawings'}),T('c3','p3','Sam',2,6,{label:'Helper'}),
  /* p4: Sam's, for the dates */
  T('d1','p4','',2,6),T('d2','p4','',8,12,{label:'Late'}),T('d3','p4','',4,5,{label:'Pinned',pinned:true})];

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document,E=s=>win.eval(s);
const qa=s=>[...doc.querySelectorAll(s)];
const go=h=>{win.location.hash=h;win.dispatchEvent(new win.Event('hashchange'));};
const change=el=>el.dispatchEvent(new win.Event('change',{bubbles:true}));
const pick=(id,v,on)=>{const r=qa('#'+id+' input').find(i=>i.value===v);if(!r)return null;r.checked=on!==false;change(r);return r;};
const J=s=>JSON.parse(E('JSON.stringify('+s+')'));
const byId=id=>J('ST.tasks.find(t=>t.id==='+JSON.stringify(id)+')||null');
const of=(pid)=>J('ST.tasks.filter(t=>t.projectId==='+JSON.stringify(pid)+')');
const crew=t=>J('barCrew('+JSON.stringify(t)+')');
const role=pid=>E('ST.projects.find(p=>p.id==='+JSON.stringify(pid)+').drafter');
/* who holds the project's Technical Design from today, the way lanes and My Dashboard see it */
const now=pid=>[...new Set(of(pid).filter(t=>t.endDate>=D(0)).flatMap(crew))].sort().join(',');
/* a person's Technical Design lane on the Departments view: the projects it shows running from today */
const laneHas=(who,pid)=>E("(laneRowsForSection({kind:'group',id:'g',depts:['td']}).find(l=>l.assignee==="+JSON.stringify(who)+")||{tasks:[]}).tasks.some(t=>t.projectId==="+JSON.stringify(pid)+"&&t.endDate>='"+D(0)+"')");

setTimeout(()=>{go('#/project/p2');setTimeout(subset,800);},1300);

function subset(){
  sec('R1 — a crew that includes the old drafter hands over, not only an exact match');
  ok('setup: Leo and Sam are the drafters', role('p2')==='Leo, Sam');
  pick('pp-r-dr','Leo',false);
  ok('the project now names Sam alone', role('p2')==='Sam', role('p2'));
  const b2=byId('b2'),b2n=of('p2').find(t=>t.label==='Details'&&t.id!=='b2');
  ok('R1 Leo\'s own subtask keeps Leo up to yesterday', b2.endDate===D(-1)&&b2.assignee==='Leo', b2.endDate+' '+b2.assignee);
  ok('R1 …and from today it follows the role (Sam), still a subtask', !!b2n&&b2n.startDate===D(0)&&b2n.endDate===D(6)&&crew(b2n).join()==='Sam'&&!b2n.range,
     b2n&&JSON.stringify(b2n));
  ok('R1 the subtask Leo shared with Sam is Sam\'s now (it starts later, so no split)', byId('b3').assignee==='Sam', byId('b3').assignee);
  ok('R1 nobody on Job p2 reads Leo from today', now('p2')==='Sam', now('p2'));
  ok('R1 Leo\'s Departments row no longer shows Job p2; Sam\'s does', !laneHas('Leo','p2')&&laneHas('Sam','p2'));
  setTimeout(()=>{
    const pat=win.__spCalls.filter(c=>c.method==='PATCH'&&/ShopTimeline_Tasks\/items/.test(c.url)&&c.body);
    ok('R1 SharePoint gets the shared subtask as Sam\'s', pat.some(c=>c.body.assignee==='Sam'), pat.map(c=>JSON.stringify(c.body)).join(' '));
    ok('R1 …and Leo\'s part ending yesterday', pat.some(c=>c.body.endDate===D(-1)&&c.body.assignee==='Leo'));
    go('#/project/p1');setTimeout(stale,800);
  },600);
}

function stale(){
  sec('R1 — the reported case: the bars crewed by Leo by hand, the Drafter set afterwards');
  pick('pp-r-dr','Teresa');
  ok('the project names Teresa', role('p1')==='Teresa');
  ok('Q3: bars nobody handed over keep Leo until someone says so', byId('a1').assignee==='Leo'&&byId('a2').assignee==='Leo');
  E('ppInspector()');
  const notes=qa('#pp-depts .dhand'),leo=notes.find(n=>/held by Leo /.test(n.textContent));
  ok('R1 the Project Schedule says the bars are held by Leo while Teresa is the Technical Designer (once for both)',
     !!leo&&/Technical Designer is Teresa/.test(leo.textContent)&&notes.filter(n=>/held by Leo /.test(n.textContent)).length===1, notes.map(n=>n.textContent).join(' | '));
  ok('Q3: a helper\'s subtask (Sam) gets its own note', notes.some(n=>/held by Sam /.test(n.textContent)), notes.map(n=>n.textContent).join(' | '));
  const btn=leo&&leo.querySelector('button.hand');
  if(btn)btn.click();
  const a2=byId('a2'),a2n=of('p1').find(t=>t.label==='Sheets'&&t.id!=='a2');
  ok('R1 the hand-over reaches the subtask: Leo up to yesterday', a2.endDate===D(-1)&&a2.assignee==='Leo');
  ok('R1 …Teresa from today, still a subtask', !!a2n&&a2n.startDate===D(0)&&a2n.assignee==='Teresa'&&!a2n.range, a2n&&JSON.stringify(a2n));
  ok('R1 the main line hands over too', !now('p1').split(',').includes('Leo')&&now('p1').split(',').includes('Teresa'), now('p1'));
  ok('Leo\'s hand-over leaves the helper\'s subtask alone', byId('a3').assignee==='Sam'&&byId('a3').startDate===D(0));
  ok('R1 Leo\'s row no longer shows Job p1; Teresa\'s does', !laneHas('Leo','p1')&&laneHas('Teresa','p1'));
  ok('only the helper\'s note is left afterwards', qa('#pp-depts .dhand').length===1&&/held by Sam /.test(qa('#pp-depts .dhand')[0].textContent));
  go('#/project/p5');setTimeout(twoStep,800);
}

function twoStep(){
  sec('R1 — the drafter swapped by two checkbox clicks (add Teresa, then remove Leo)');
  pick('pp-r-dr','Teresa');pick('pp-r-dr','Leo',false);
  ok('the project names Teresa alone', role('p5')==='Teresa', role('p5'));
  const e2=byId('e2'),e2n=of('p5').find(t=>t.label==='Shared'&&t.id!=='e2');
  ok('R1 the shared subtask keeps Leo and Sam up to yesterday', e2.endDate===D(-1)&&e2.assignee==='Leo, Sam', e2.assignee);
  ok('R1 …and from today it is Sam and Teresa: Leo leaves, the new drafter joins', !!e2n&&crew(e2n).sort().join()==='Sam,Teresa', e2n&&e2n.assignee);
  ok('R1 Leo\'s row no longer shows Job p5', !laneHas('Leo','p5'));
  go('#/project/new');setTimeout(draft,800);
}

function draft(){
  sec('Draft page — nothing to hand over before the project exists');
  pick('pp-r-dr','Leo');
  E('ppInspector()');
  ok('the draft page shows no hand-over note', !qa('#pp-depts .dhand').length);
  go('');setTimeout(drag,800);
}

function drag(){
  sec('R2 — drag Job p3 from Leo\'s row to Teresa\'s on the Departments view');
  E("SHOW_STATUS=doneStatuses('all');LENS='dept';render()");
  E("LANE_OPEN=new Set(ROWS.filter(r=>r.more).map(r=>r.key));render()");
  const lane=who=>J("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.dept==='td'&&r.assignee==="+JSON.stringify(who)+");return r&&{key:r.key,top:r.top,h:rowH(r.lanes),pids:(r.spans||[]).map(s=>s.pid)};})()");
  const L=lane('Leo'),Tz=lane('Teresa');
  ok('setup: Leo\'s row shows Job p3; Teresa has a row', !!L&&L.pids.includes('p3')&&!!Tz, JSON.stringify(L)+' '+JSON.stringify(Tz));
  const bar=qa('#gantt-canvas .job-bar.proj-span[data-pid="p3"]').find(b=>{const y=parseFloat(b.style.top);return y>=L.top&&y<L.top+L.h;});
  ok('R2 the project bar has handles to grab', !!bar&&!!bar.querySelector('.bh-l')&&!!bar.querySelector('.bh-r'));
  const undoN=E('UNDO_STACK.length');
  bar.getBoundingClientRect=()=>({left:100,top:L.top,width:200,height:20,right:300,bottom:L.top+20}); /* jsdom has no layout */
  bar.dispatchEvent(new win.MouseEvent('mousedown',{bubbles:true,button:0,clientX:200,clientY:L.top+5}));
  setTimeout(()=>{
    doc.dispatchEvent(new win.MouseEvent('mousemove',{bubbles:true,clientX:200,clientY:Tz.top+5}));
    doc.dispatchEvent(new win.MouseEvent('mouseup',{bubbles:true,clientX:200,clientY:Tz.top+5}));
    ok('R2 the role swaps Leo for Teresa', role('p3')==='Teresa', role('p3'));
    const c2=byId('c2'),c2n=of('p3').find(t=>t.label==='Shop drawings'&&t.id!=='c2');
    ok('R2 Leo\'s subtask: Leo up to yesterday, Teresa from today', c2.endDate===D(-1)&&c2.assignee==='Leo'&&!!c2n&&c2n.startDate===D(0)&&c2n.assignee==='Teresa',
       JSON.stringify(c2)+' / '+JSON.stringify(c2n));
    const c1=byId('c1');
    ok('R2 the main line: the days worked stay Leo\'s, from today it follows Teresa', c1.endDate===D(-1)&&c1.assignee==='Leo'&&now('p3').split(',').includes('Teresa'), c1.assignee+' '+now('p3'));
    ok('R2 the helper\'s subtask is left alone', byId('c3').assignee==='Sam'&&byId('c3').startDate===D(2));
    ok('R2 the dates did not move (a straight drop)', byId('c3').endDate===D(6)&&c2.startDate===D(-1));
    ok('R2 Leo\'s row no longer shows Job p3; Teresa\'s does', !laneHas('Leo','p3')&&laneHas('Teresa','p3'));
    ok('R2 one save, one Undo entry', E('UNDO_STACK.length')===undoN+1, undoN+' → '+E('UNDO_STACK.length'));
    E('undo()');
    ok('R2 one Undo puts it all back', role('p3')==='Leo'&&byId('c2').endDate===D(4)&&byId('c2').assignee==='Leo'&&of('p3').length===3, role('p3')+' '+of('p3').length);
    setTimeout(edges,300);
  },260);
}

function edges(){
  sec('R2 — what a drop never does');
  E("render()");
  const spDrop=(who,pid,toWho,toDept,type,dd)=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.dept==='td'&&r.assignee==="+JSON.stringify(who)+");"
    +"const to=ROWS.find(r=>r.kind==='deptLane'&&r.dept==="+JSON.stringify(toDept)+"&&r.assignee==="+JSON.stringify(toWho)+")||r;"
    +"spanDrop(r.spans.find(s=>s.pid==="+JSON.stringify(pid)+"),r,to,"+JSON.stringify(type)+","+dd+");})()");
  const before=JSON.stringify(of('p3'));
  spDrop('Leo','p3','Ann','fab','move',0);
  ok('R2 a drop on another department\'s row changes nothing', JSON.stringify(of('p3'))===before&&role('p3')==='Leo');
  E("const __a=isAdmin,__c=CFG['viewer.project'],__p=CFG['viewer.phases'];isAdmin=()=>false;CFG['viewer.phases']=true;CFG['viewer.project']=false;window.__restore=()=>{isAdmin=__a;CFG['viewer.project']=__c;CFG['viewer.phases']=__p;}");
  spDrop('Leo','p3','Teresa','td','move',0);
  ok('R2 someone without Project settings can\'t reassign by dragging', role('p3')==='Leo'&&byId('c2').assignee==='Leo');
  E('__restore()');
  const p1=JSON.stringify(of('p1'));
  E("LANE_OPEN=new Set(ROWS.filter(r=>r.more).map(r=>r.key));render()");
  spDrop('Leo','p1','Teresa','td','move',0); /* p1 was handed to Teresa above: Leo only has the days up to yesterday there */
  ok('R2 a drop never rewrites days already worked', JSON.stringify(of('p1'))===p1&&role('p1')==='Teresa');
  dates();
}

function dates(){
  sec('R3 — stretch, shorten and shift Job p4 on Sam\'s row');
  const spDrop=(type,dd)=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.dept==='td'&&r.assignee==='Sam');spanDrop(r.spans.find(s=>s.pid==='p4'),r,r,"+JSON.stringify(type)+","+dd+");})()");
  E("LANE_OPEN=new Set(ROWS.filter(r=>r.more).map(r=>r.key));render()");
  spDrop('resize-r',2);
  ok('R3 the right end moves the last phase\'s end', byId('d2').endDate===D(14)&&byId('d1').endDate===D(6), byId('d2').endDate);
  spDrop('resize-l',-1);
  ok('R3 the left end moves the first phase\'s start', byId('d1').startDate===D(1)&&byId('d2').startDate===D(8), byId('d1').startDate);
  spDrop('move',3);
  ok('R3 the middle shifts every phase by the same days', byId('d1').startDate===D(4)&&byId('d1').endDate===D(9)&&byId('d2').startDate===D(11)&&byId('d2').endDate===D(17),
     JSON.stringify([byId('d1').startDate,byId('d2').endDate]));
  ok('R3 a pinned phase holds', byId('d3').startDate===D(4)&&byId('d3').endDate===D(5));
  ok('R3 dates never change the crew', role('p4')==='Sam'&&byId('d1').assignee==='');
  E("DATE_LOCK=true");
  spDrop('move',5);
  ok('R3 Protect dates holds every phase', byId('d1').startDate===D(4)&&byId('d2').endDate===D(17));
  E("DATE_LOCK=false");
  ok('source: the span bar drags through startDrag with its span', /startDrag\(ev,null,bar,row,sp\)/.test(src));
  ok('source: a bar on Print\'s preview never starts a drag', /!bar\.closest\('#gantt-canvas'\)\)return; \/\* never on Print's preview/.test(src));
  ok('source: without Project settings the bar never snaps to another person\'s row', /DRAG\.row\.assignee!=='—'&&tr\.assignee!=='—'&&vcan\('project'\)/.test(src));
  done();
}
