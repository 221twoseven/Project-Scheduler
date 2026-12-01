/* v1.65.2 — item 121 (owner, 2026-12-01: "the expand button is overlapping other text" · "time off
   bars are also conflicting").
   R1 the caret is a line of its own under the name and department, inside the name column
   R2 a row with a caret is taller by that line; a row without one isn't
   R3 a person's current or coming time off takes its own line, under the projects
   R4 time off that has ended takes no line and draws nothing
   R5 a person with no time off gets no extra line
   Run: node tests/test-v1652.js timeline/index.html  (or via tests/run.js) */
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
const projects=[P('p1','Lobby Wall','AB100',0),P('p2','Window Bays','CD200',1)];
const tasks=[T('t1','p1','Milo',-2,3),T('t2','p2','Milo',5,9),T('t3','p1','Ines',-1,6),T('t4','p2','Oscar',-3,2)];
const S=(id,n,ooo)=>({appId:id,Title:n,depts:JSON.stringify(['fab']),ooo:JSON.stringify(ooo),email:'',role:''});
const staff=[S('s1','Milo',[]),S('s2','Ines',[{id:'o1',start:D(2),end:D(4),note:''}]),S('s3','Oscar',[{id:'o2',start:D(-30),end:D(-25),note:''}])];

const dom=boot(FILE,{data:{projects,tasks,staff,todos:[]}});
const win=dom.window,doc=win.document;
const E=s=>win.eval(s);
const q=s=>doc.querySelector(s),qa=s=>[...doc.querySelectorAll(s)];
const row=who=>E("(()=>{const r=ROWS.find(r=>r.kind==='deptLane'&&r.assignee==='"+who+"'&&r.dept==='fab');return r&&{key:r.key,top:r.top,height:r.height,lanes:r.lanes,spans:r.spans.length,ooo:r.ooo.length,more:r.more};})()");
const oooIn=r=>qa('#gantt-canvas .ooo-bar').filter(b=>{const t=parseFloat(b.style.top);return t>=r.top&&t<r.top+r.height;});

setTimeout(()=>{
  E("SHOW_STATUS=doneStatuses('all');LENS='dept';render()");
  const H=k=>E(k);

  sec('R1–R2 — the caret');
  const m=row('Milo');
  const sb=q('#side-rows .sb-row[data-key="'+m.key+'"]');
  const c=sb&&sb.querySelector('.sb-more');
  ok('R1 Milo\'s caret sits in the name column, after the department line',
     !!c&&c.parentElement.classList.contains('sb-2l')&&c.previousElementSibling&&c.previousElementSibling.classList.contains('sb-sub'),
     c&&c.parentElement.className);
  ok('R1 …and is not laid over the row', !!c&&getComputedStyleSafe(c)!=='absolute');
  ok('R2 a row with a caret is one caret line taller', m.height===H("rowH("+m.lanes+")+SB_MORE_H"), m.height);
  const o=row('Oscar');
  ok('R2 a row without one is not', o.more===0&&o.height===H("rowH("+o.lanes+")"), JSON.stringify(o));

  sec('R3–R5 — time off');
  const i=row('Ines');
  /* item 122 (v1.65.3) put time off back over the row, on top of the bars: no line of its own */
  ok('R3 Ines\'s coming time off counts, but adds no line under her one project', i.spans===1&&i.ooo===1&&i.lanes===1, JSON.stringify(i));
  const ib=oooIn(i);
  ok('R3 …and her time-off bar covers the row, over her project',
     ib.length===1&&parseFloat(ib[0].style.top)===i.top+4&&ib[0].style.height===(i.height-9)+'px',
     ib.map(b=>b.style.top+'/'+b.style.height).join(','));
  ok('R4 Oscar\'s ended time off takes no line and draws nothing', o.ooo===0&&o.lanes===1&&oooIn(o).length===0, JSON.stringify(o));
  ok('R5 Milo, with no time off, gets no extra line', m.ooo===0&&m.lanes===m.spans, JSON.stringify(m));
  done();
},1300);

function getComputedStyleSafe(el){return win.getComputedStyle(el).position;}
