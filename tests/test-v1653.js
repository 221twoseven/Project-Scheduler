/* v1.65.3 — item 122 (owner, 2026-12-01: "time off shouldn't be on it's own line, but should be
   where it was previously, only superimposed on top of displayed phases/project bars instead of
   behind" · 50% see-through, light stripes picked from the mockups).
   R1 time off takes no line of its own on the Departments view
   R2 it covers the person's row, but not the caret line under it
   R3 it is drawn over the project bars, and clicks go through to the bar
   R4 its stripes are half see-through
   R5 time off that has ended still draws nothing
   R6 My Dashboard draws it over the project rows too
   Run: node tests/test-v1653.js timeline/index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,src,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const D=n=>{const d=new Date();d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const P=(id,name,code,i)=>({appId:id,Title:name,client:'Acme',jobCode:code,deadline:D(60),
  status:'in-fabrication',projectManager:'Theo',drafter:'Oscar',leadFab:'Milo',
  activeDepartments:JSON.stringify(['pm','fab']),createdAt:D(-90),sortIndex:i});
const T=(id,pid,who,s,e)=>({appId:id,projectId:pid,department:'fab',assignee:who,startDate:D(s),endDate:D(e),
  estimatedDays:e-s+1,ticketNodes:'[]',notes:'',pinned:false,label:''});
const projects=[P('p1','Lobby Wall','AB100',0),P('p2','Window Bays','CD200',1),P('p3','Retail Kiosk','EF300',2)];
const tasks=[T('t1','p1','Ines',-1,6),T('t2','p2','Ines',-2,8),T('t3','p3','Ines',20,25),T('t4','p1','Oscar',-3,2)];
const S=(id,n,ooo)=>({appId:id,Title:n,depts:JSON.stringify(['fab']),ooo:JSON.stringify(ooo),email:'',role:''});
const staff=[S('s2','Ines',[{id:'o1',start:D(2),end:D(4),note:''}]),S('s3','Oscar',[{id:'o2',start:D(-30),end:D(-25),note:''}])];

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document;
const E=s=>win.eval(s);
const qa=s=>[...doc.querySelectorAll(s)];
const row=who=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.assignee==='"+who+"'&&r.dept==='fab');return r&&{top:r.top,height:r.height,lanes:r.lanes,spans:r.spans.length,ooo:r.ooo.length,more:r.more};})()");
const oooIn=r=>qa('#gantt-canvas .ooo-bar').filter(b=>{const t=parseFloat(b.style.top);return t>=r.top&&t<r.top+r.height;});
const rule=sel=>(src.match(new RegExp('\\n'+sel.replace('.','\\.')+'\\{[^}]*\\}'))||[''])[0];

setTimeout(()=>{
  E("SHOW_STATUS=doneStatuses('all');LENS='dept';render()");

  sec('R1–R2 — on the Departments view');
  const i=row('Ines');
  ok('R1 Ines\'s two projects running today take two lines; her time off adds none',
     i.spans===2&&i.ooo===1&&i.lanes===2&&i.more===1, JSON.stringify(i));
  const ib=oooIn(i);
  ok('R2 her time-off block covers both project lines',
     ib.length===1&&parseFloat(ib[0].style.top)===i.top+4, ib.map(b=>b.style.top).join(','));
  ok('R2 …and stops above the caret line',
     ib.length===1&&ib[0].style.height===(i.height-9-E('SB_MORE_H'))+'px', ib.map(b=>b.style.height).join(','));

  sec('R3–R4 — on top, see-through');
  const ooo=rule('.ooo-bar'),bar=rule('.job-bar'),hov=rule('.job-bar:hover');
  const z=s=>+((s.match(/z-index:(\d+)/)||[])[1]||0);
  ok('R3 time off sits above the bars, hovered ones included', z(ooo)>z(bar)&&z(ooo)>z(hov), [z(ooo),z(bar),z(hov)].join('/'));
  ok('R3 clicks go through it to the bar underneath', /pointer-events:none/.test(ooo), ooo);
  ok('R4 its stripes are half see-through', /rgba\(195,203,215,\.5\)[^,]*,rgba\(221,226,234,\.5\)/.test(ooo), ooo);

  sec('R5 — ended time off');
  const o=row('Oscar');
  ok('R5 Oscar\'s ended time off draws nothing', o.ooo===0&&oooIn(o).length===0, JSON.stringify(o));

  sec('R6 — My Dashboard');
  E("PERSON='Ines';render()");
  const dash=E("ROWS.filter(r=>r.kind==='deptLane'&&r.dept==='fab').map(r=>({top:r.top,height:r.height}))");
  const bars=qa('#gantt-canvas .ooo-bar');
  ok('R6 the dashboard draws Ines\'s time off across each project row', dash.length>=2&&bars.length===dash.length&&
     dash.every(r=>bars.some(b=>parseFloat(b.style.top)===r.top+4)), JSON.stringify(dash)+' / '+bars.length);
  done();
},1300);
