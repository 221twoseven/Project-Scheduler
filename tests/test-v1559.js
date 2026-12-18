/* v1.55.9 (hotfix on main) — six tracker tickets, specced and approved 2026-12-17:
   item 147 (tracker #48, #43) the project Gantt's date bar stays on top while the rows scroll
   item 148 (tracker #45, revised) hold and drag across empty chart space to highlight days;
            gone on release, changes and saves nothing
   item 149 (tracker #46) a print starts at today: the timeline print's From, a project's Gantt
            and Calendar prints; a finished job still prints whole
   item 150 (tracker #47) a light grey strip on every other day of a printed Gantt
   item 151 (tracker #49) a read-only Time off row above Milestones: the crew, PM and drafter
   item 152 (tracker #50) Protect dates on the project page, one setting with the timeline's
   Every name, date and note in this file is made up.
   Run: node tests/test-v1559.js index.html  (or via tests/run.js) */
const {boot,suite}=require('./harness');
const {FILE,src,ok,done}=suite();

const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const D=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};

const out=(s,e,note)=>({start:D(s),end:D(e),note:note||''});
const S=(id,name,depts,ooo)=>({appId:id,Title:name,depts:JSON.stringify(depts),ooo:JSON.stringify(ooo||[]),email:'',role:''});
/* Ines (PM) is out twice, Leo (on the crew) once, overlapping Ines's first stretch; Kim is out but not on the job */
const staff=[S('s1','Ines',['pm'],[out(2,4,'Made-up dentist note'),out(8,9)]),S('s2','Leo',['td'],[out(3,6)]),
  S('s3','Kim',['fab'],[out(5,7)]),S('s4','Sam',['pm'])];
const proj=(id,pm,deadline,i)=>({appId:id,Title:'Job '+id,client:'C',jobCode:id.toUpperCase(),deadline:D(deadline),status:'in-fabrication',
  projectManager:pm,drafter:'',leadFab:'',fabricators:'',activeDepartments:JSON.stringify(['pm','td','cnc']),createdAt:D(-60),sortIndex:i});
const projects=[proj('p1','Ines',30,0),proj('p2','Sam',-15,1)];
const T=(id,p,who,s,e,extra)=>Object.assign({appId:id,projectId:p,department:'td',assignee:who,
  startDate:D(s),endDate:D(e),estimatedDays:5,ticketNodes:'[]',notes:'',pinned:false,label:''},extra||{});
const tasks=[T('a1','p1','Leo',-40,-35,{label:'Old survey'}),T('a2','p1','Leo',-5,20,{department:'cnc',label:'Shop drawings'}),
  T('b1','p2','Sam',-30,-20,{label:'Finished work'})];

const EV=(id,name,dept,n)=>({appId:id,projectId:'p1',department:dept,Title:name,date:D(n),notes:''});
const events=[EV('m1','Made-up kickoff','pm',1),EV('m2','Made-up old marker','',-3)];
const dom=boot(FILE,{data:{projects,tasks,staff,todos:[],events},eventsList:true});
const win=dom.window,doc=win.document,E=s=>win.eval(s);
const q=s=>doc.querySelector(s),qa=s=>[...doc.querySelectorAll(s)];
const go=async h=>{win.location.hash=h;win.dispatchEvent(new win.Event('hashchange'));await wait(700);};
const change=el=>el.dispatchEvent(new win.Event('change',{bubbles:true}));
const mouse=(el,t,x)=>el.dispatchEvent(new win.MouseEvent(t,{bubbles:true,cancelable:true,button:0,clientX:x,clientY:60}));
const writes=()=>(win.__spCalls||[]).filter(c=>c.method!=='GET').length;
const nice=n=>E("fmtNice('"+D(n)+"')");

setTimeout(()=>{main().catch(e=>{console.error(e);ok('suite ran to the end',false,String(e&&e.stack));done();});},1300);

/* ---- item 147: the date bar ---- */
function stickyAxis(where){
  const ax=q('#npv-axis'),cs=ax&&win.getComputedStyle(ax);
  ok(where+': R1 (item 147) the date bar is sticky to the top', !!cs&&cs.position==='sticky'&&cs.top==='0px', cs&&(cs.position+' '+cs.top));
  ok(where+': R1 it still sits inside the scroll box, so the sideways pan still works', !!ax&&!!ax.closest('#npv-scroll'));
  ok(where+': R1 it stacks above the rows (z-index over the names\' 8)', !!cs&&parseInt(cs.zIndex,10)>8, cs&&cs.zIndex);
}

/* ---- item 148: hold to highlight ---- */
function highlight(where,selId){
  const G=E('NPV_GUT'),dw=E('NPV_GEO.dw'),sc=q('#npv-scroll');
  const xDay=d=>G+d*dw+1;
  const tasks0=E('JSON.stringify(NPV_TASKS.map(t=>[t.startDate,t.endDate]))'),w0=writes();
  E('ppSelect('+JSON.stringify(selId)+')');const sel0=E('PP_SEL');
  mouse(sc,'mousedown',xDay(2));mouse(doc,'mousemove',xDay(6));
  const hl=qa('#npv-body .npv-hl');
  ok(where+': R1 (item 148) a press-and-drag over empty space draws one band', hl.length===1, hl.length);
  const b=hl[0];
  ok(where+': R1 the band spans the dragged days, whole days', !!b&&parseFloat(b.style.left)===G+2*dw&&parseFloat(b.style.width)===5*dw, b&&(b.style.left+' '+b.style.width));
  ok(where+': R1 its label names the span', !!b&&/5 days$/.test(b.textContent)&&b.textContent.indexOf(E("fmtNice(fmtDate(addDays(NPV_GEO.lo,2)))"))===0, b&&b.textContent);
  const cs=b&&win.getComputedStyle(b);
  ok(where+': R2 the band is blue, top to bottom of the rows, and lets the pointer through',
     !!cs&&/47,\s*111,\s*228/.test(cs.backgroundColor)&&cs.top==='0px'&&cs.bottom==='0px'&&cs.pointerEvents==='none', cs&&(cs.backgroundColor+' '+cs.top+' '+cs.bottom+' '+cs.pointerEvents));
  ok(where+': R3 a drag keeps the selection', E('PP_SEL')===sel0, E('PP_SEL')+' vs '+sel0);
  mouse(doc,'mouseup',xDay(6));
  ok(where+': R4 releasing the button clears the band', qa('#npv-body .npv-hl').length===0);
  ok(where+': R3 nothing moved and nothing was sent', E('JSON.stringify(NPV_TASKS.map(t=>[t.startDate,t.endDate]))')===tasks0&&writes()===w0);
  mouse(sc,'mousedown',xDay(6));mouse(doc,'mousemove',xDay(2));
  const r=q('#npv-body .npv-hl');
  ok(where+': R1 a backward drag gives the same band', !!r&&parseFloat(r.style.left)===G+2*dw&&parseFloat(r.style.width)===5*dw);
  mouse(doc,'mouseup',xDay(2));
  ok(where+': R4 and it clears on release too', !q('#npv-body .npv-hl'));
  mouse(sc,'mousedown',xDay(3));mouse(doc,'mouseup',xDay(3));
  ok(where+': a plain click still deselects, and draws nothing', E('PP_SEL')===null&&!q('#npv-body .npv-hl'), E('PP_SEL'));
}

/* ---- item 151: the Time off rows ---- */
function timeOff(where){
  const rows=qa('#npv-body .npv-row');
  ok(where+': R1 (item 151) the chart opens with the Time off rows, above Milestones',
     rows[0].classList.contains('ooo')&&rows[0].querySelector('.npv-gut').textContent==='Time off'
     &&rows[E('NPV_TOP')-2].querySelector('.npv-gut').textContent==='Milestones'&&rows[E('NPV_TOP')-1].querySelector('.npv-gut').textContent==='Notes');
  ok(where+': R2 two overlapping stretches take two lanes, so two rows', E('NPV_TOP')===4&&qa('#npv-body .npv-row.ooo').length===2, E('NPV_TOP'));
  const bars=qa('#npv-body .npv-ooo').map(b=>b.textContent).sort();
  ok(where+': R2 the PM\'s and the crew\'s time off are drawn, someone not on the job is not', JSON.stringify(bars)==='["Ines","Ines","Leo"]', JSON.stringify(bars));
  const hol=q('#npv-body .hol-tag');
  ok(where+': holiday names sit in the Milestones row, clear of the Time off names', !hol||hol.style.top===((E('NPV_TOP')-2)*E('NPV_ROWH')+3)+'px', hol&&hol.style.top);
  const ines=qa('#npv-body .npv-row.ooo')[0].querySelector('.npv-ooo');
  const want=E("NPV_GUT+diffDays(NPV_GEO.lo,parseDate('"+D(2)+"'))*NPV_GEO.dw+NPV_PADL");
  ok(where+': R2 a stretch sits on its days', !!ines&&parseFloat(ines.style.left)===want&&parseFloat(ines.style.width)===E('3*NPV_GEO.dw-NPV_PADR'), ines&&ines.style.left+' want '+want);
  ok(where+': an admin\'s hover carries the note', !!ines&&/Made-up dentist note/.test(ines.title), ines&&ines.title);
  const realAdmin=win.isAdmin;win.eval('isAdmin=()=>false;npvRender()');
  const t2=(q('#npv-body .npv-row.ooo .npv-ooo')||{}).title||'';
  ok(where+': a non-admin\'s hover shows the dates, not the note', /out/.test(t2)&&!/dentist/.test(t2), t2);
  win.isAdmin=realAdmin;E('npvRender()');
}

async function main(){
  sec('saved project — item 147, the date bar');
  await go('#/project/p1');
  stickyAxis('saved');
  ok('R2 (item 147) the global header sits outside the timeline\'s scroll box, so it already stays put',
     !!q('#gantt-hdr')&&!q('#gantt-scroll #gantt-hdr')&&!!q('#hdr-wrap #gantt-hdr'));

  sec('saved project — item 151, time off');
  timeOff('saved');
  const mk=qa('#npv-body .npv-ev').find(m=>/^Made-up kickoff/.test(m.title));
  ok('item 151: a Project Management milestone sits on the Milestones row, below the Time off rows',
     !!mk&&parseFloat(mk.style.top)===(E('NPV_TOP')-2)*E('NPV_ROWH')+9.5, mk&&mk.style.top);

  sec('saved project — item 148, hold to highlight');
  highlight('saved','a2');

  sec('saved project — item 152, Protect dates');
  const plk=q('#npv-lock-ck');
  ok('R1 (item 152) the project page has a Protect dates switch', !!plk&&plk.closest('.lock-tog').querySelector('.lock-txt').textContent==='Protect dates');
  ok('R1 it sits on the chart toolbar', !!plk&&!!plk.closest('.npv-hd'));
  ok('R1 it shows the current setting (off)', !!plk&&plk.checked===false&&E('DATE_LOCK')===false);
  plk.checked=true;change(plk);await wait(100);
  ok('R1 turning it on sets Protect dates and the timeline\'s switch follows', E('DATE_LOCK')===true&&q('#lock-ck').checked===true);
  ok('R1 the choice is saved for the person', E("localStorage.getItem(PROTECT_KEY)")==='1');
  const bar=q('#npv-body .npv-bar'),bid=E('NPV_TASKS['+bar.dataset.i+'].id'); /* the department's primary bar; subtasks are collapsed */
  const before=E("JSON.stringify(taskById('"+bid+"'))"),dw=E('NPV_GEO.dw');
  mouse(bar,'mousedown',100);mouse(doc,'mousemove',100+3*dw);mouse(doc,'mouseup',100+3*dw);await wait(300);
  ok('R1 with it on, a bar drag on the project Gantt leaves the dates alone', E("JSON.stringify(taskById('"+bid+"'))")===before);
  await go('#/');
  ok('R1 back on the timeline its switch is still on', q('#lock-ck').checked===true);
  q('#lock-ck').checked=false;change(q('#lock-ck'));
  await go('#/project/p1');
  ok('R1 turned off on the timeline, the project page\'s switch reads off', q('#npv-lock-ck').checked===false&&E('DATE_LOCK')===false);

  sec('saved project — item 149, print from today; item 150, day strips');
  E("PAPER='letter'");
  const pg=E("(()=>{const p=prBuild('project');return JSON.stringify(p.map(x=>({r:x.querySelector('.pr-range').textContent,t:x.textContent,bars:[...x.querySelectorAll('.pr-canvas .job-bar')].map(b=>b.textContent).join('|'),days:x.querySelectorAll('.pr-canvas .pr-day').length,ooo:x.querySelectorAll('.pr-canvas .npv-ooo').length})));})()");
  const pages=JSON.parse(pg);
  ok('R1 (item 149) the project Gantt print starts on today', pages.length>0&&pages[0].r.indexOf(nice(0)+' to')===0, pages[0]&&pages[0].r);
  const runL=E("(()=>{const b=[...prBuild('project')[0].querySelectorAll('.pr-canvas .job-bar')].find(x=>/Shop drawings/.test(x.textContent));return b?b.style.left:null})()");
  ok('R1 a phase already under way starts at the page\'s left edge, label whole', runL===E('NPV_PADL')+'px', runL);
  ok('R1 a phase that ended before today draws no bar', !pages.some(p=>/Old survey/.test(p.bars))&&pages.some(p=>/Shop drawings/.test(p.bars)), JSON.stringify(pages.map(p=>p.bars)));
  const txt=E("prBuild('project').map(x=>x.textContent).join(' ')");
  ok('R1 a marker dated before today is left off, one from today on is printed', !/Made-up old marker/.test(txt)&&/Made-up kickoff/.test(txt));
  ok('item 151: the print carries the Time off row and its stretches', /Time off/.test(txt)&&pages[0].ooo===3, pages[0]&&pages[0].ooo);
  /* someone out since before today: their stripe starts at the page's edge, name whole (review fix) */
  const kidL=E("(()=>{const p=personByName('Leo'),o0=p.ooo;p.ooo=[{start:'"+D(-3)+"',end:'"+D(1)+"',note:''}];"
    +"const b=[...prBuild('project')[0].querySelectorAll('.pr-canvas .npv-ooo')].find(x=>x.textContent==='Leo');p.ooo=o0;return b?b.style.left:null})()");
  ok('R1 a time off already under way starts at the page\'s left edge, name whole', kidL===E('NPV_PADL')+'px', kidL);
  ok('R1 (item 150) the project Gantt print has the day strips too', pages[0].days>0, pages[0]&&pages[0].days);
  E("NPV_MODE='calendar';npvRender()");await wait(200);
  const ym=D(0).slice(0,7);
  const mons=E("JSON.stringify(prBuild('project').flatMap(x=>[...x.querySelectorAll('.cal-mon')].map(m=>m.dataset.ym)))");
  const onScreen=E("JSON.stringify([...document.querySelectorAll('#npv-body .cal-mon')].map(m=>m.dataset.ym))");
  ok('R1 (item 149) the screen calendar still shows the past months', JSON.parse(onScreen).some(m=>m<ym), onScreen);
  ok('R1 the Calendar print starts at this month', JSON.parse(mons).length>0&&JSON.parse(mons).every(m=>m>=ym), mons);
  E("NPV_MODE='gantt';npvRender()");

  sec('finished job — it still prints whole');
  await go('#/project/p2');
  /* "over" is measured against the job's due date, so step the app's today past it */
  E("window.__today=today;today=()=>addDays(window.__today(),400)");
  const p2=JSON.parse(E("JSON.stringify(prBuild('project').map(x=>x.querySelector('.pr-range').textContent))"));
  E("today=window.__today");
  const first=E("fmtNice(NPV_TASKS.map(t=>t.startDate).sort()[0])"); /* its first bar, the hidden Project Management one included */
  ok('R1 (item 149) a job that is over prints from its first phase, not as an empty page', p2.length>0&&p2[0].indexOf(first+' to')===0&&p2.length>0, p2[0]+' / '+first);
  ok('item 151: nobody out on this job — the one row reads "No time off"', E('NPV_TOP')===3&&q('#npv-body .npv-row.ooo .npv-gut').textContent==='No time off'&&!q('#npv-body .npv-ooo'));
  stickyAxis('saved, no time off');

  sec('timeline print — item 149 and item 150');
  await go('#/');
  E("openPrintPreview('timeline')");
  ok('R1 (item 149) the timeline print\'s From starts at today', q('#pp-start').value===D(0), q('#pp-start').value);
  ok('R1 its To is after From', q('#pp-end').value>q('#pp-start').value, q('#pp-end').value);
  q('#pp-close').click();
  const tp=JSON.parse(E("(()=>{const p=prBuild('timeline','"+D(0)+"','"+D(13)+"')[0];const cv=p.querySelector('.pr-canvas');const kids=[...cv.children];"
    +"return JSON.stringify({r:p.querySelector('.pr-range').textContent,days:cv.querySelectorAll('.pr-day').length,"
    +"firstDay:kids.findIndex(k=>k.classList.contains('pr-day')),firstCol:kids.findIndex(k=>k.classList.contains('bg-col')),"
    +"left:(cv.querySelector('.pr-day')||{style:{}}).style.left,want:(cv.querySelector('.pr-day')||{style:{}}).style.width,"
    +"n:diffDays(today(),addDays(prWeekStart(parseDate('"+D(13)+"')),6))+1});})()")); /* the page: today to the end of the To week */
  ok('R1 (item 149) a print from today starts on today, not on Monday', tp.r.indexOf(nice(0)+' to')===0, tp.r);
  ok('R1 (item 150) a strip on every other day of the page', tp.days===Math.floor(tp.n/2), tp.days+' of '+tp.n+' days');
  ok('R1 the first strip is the page\'s second day (one day-width in)', !!tp.left&&tp.left===tp.want, tp.left+' vs '+tp.want);
  ok('R2 (item 150) the strips lie under the week lines and the bars', tp.firstDay>=0&&tp.firstDay<tp.firstCol, tp.firstDay+' / '+tp.firstCol);
  ok('R2 they are light grey', /\.pr-day\{[^}]*background:#F1F4F8/.test(src));
  ok('R2 the paper\'s week columns are see-through, so the strips show', /\.pr-page \.bg-col\{background:transparent!important/.test(src));
  ok('item 150: the screen timeline gets no strips', qa('#gantt-canvas .pr-day').length===0);

  sec('draft page — items 147, 148, 151, 152');
  await go('#/project/new');
  const setF=(id,v)=>{const e=doc.getElementById(id);e.value=v;e.dispatchEvent(new win.Event('input',{bubbles:true}));change(e);};
  setF('pp-name','Made-up draft job');setF('pp-deadline',D(30));
  const ck=q('#pp-depts input[data-dept="td"]');if(ck&&!ck.checked){ck.click();if(!ck.checked){ck.checked=true;change(ck);}}
  const pm=[...doc.querySelectorAll('#pp-r-pm input')].find(i=>i.value==='Ines');if(pm&&!pm.checked){pm.checked=true;change(pm);}
  await wait(500);
  ok('draft: the schedule is drawn', E('NPV_TASKS.length')>0);
  stickyAxis('draft');
  const dBars=qa('#npv-body .npv-ooo').map(b=>b.textContent);
  ok('draft: R2 (item 151) the PM picked on the form brings their time off', dBars.filter(n=>n==='Ines').length===2&&qa('#npv-body .npv-row')[0].classList.contains('ooo'), JSON.stringify(dBars));
  highlight('draft',E('NPV_TASKS[0].id'));
  ok('draft: R1 (item 152) the Protect dates switch is there too', !!q('#npv-lock-ck'));

  sec('viewer without the phases grant — item 152');
  ok('the viewer rule that hides the timeline switch covers every .lock-tog', /body\.viewer:not\(\.vg-phases\) \.lock-tog/.test(src));
  ok('the page switch is a .lock-tog', !!q('#npv-lock-ck')&&!!q('#npv-lock-ck').closest('.lock-tog'));

  done();
}
