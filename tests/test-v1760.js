/* v1.76.0 — the v2 build, 8 of 12: item 129's first part, People's rail, the record's tabs and
   Archive instead of Remove (owner, 2026-12-04: "An Archive button in People"). No new data:
   archiving writes "Archived" to the staff list's existing `status` column.
   P1 the rail: the one page there is
   P2 the record's four tabs: a click, an arrow key, what each shows
   P3 an archived person is out of the list and its count, and under their own filter
   P4 Archive: where Remove was; the question; what the save sends; the toast and its Undo
   P5 an archived person: Restore, and Remove for good
   P6 the last admin can't be archived
   P7 a staff list with no status column keeps Remove
   P8 Timeline's and Office's pickers leave an archived person out
   P9 the toast's Undo button is drawn by common.css, for every product (the owner's report,
      2026-12-04: Office showed it as white on white).
   Run: node tests/test-v1760.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const ROOT=path.join(__dirname,'..'),APP=path.join(ROOT,'people','index.html'),OFFICE=path.join(ROOT,'office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const S=(id,name,x)=>({__id:'9'+id.slice(1),appId:id,Title:name,depts:'["fab"]',ooo:'[]',email:'',phone:'',role:'',admin:'',status:'Active',...(x||{})});
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1',depts:'["pm"]'}),S('s2','Pat Doe'),S('s3','Ada Old',{status:'Archived'}),S('s4','Lee Park',{status:''})];
const projects=[{appId:'p1',Title:'Window Job',client:'',status:'auto',projectManager:'Sam',activeDepartments:'[]',jobCode:'ALD026'}];
const tasks=[{appId:'t1',projectId:'p1',department:'fab',startDate:'2026-12-01',endDate:'2026-12-20',assignee:'Pat Doe'}];
const SCOLS=['Title','appId','depts','ooo','email','phone','role','admin','status'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function people(o){
  o=o||{};
  const asked=[];
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/people/',todosList:true,now:'2026-12-04',
    columns:{ShopTimeline_Projects:['refs'],ShopTimeline_Tasks:['refs'],ShopTimeline_Tasks2:[],ShopTimeline_Staff:o.status===false?SCOLS.filter(c=>c!=='status'):SCOLS},
    data:{staff:copy(o.staff||staff),projects,tasks,todos:[]}}).window;
  W.confirm=m=>{asked.push(m);return o.no?false:true;};
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const rows=()=>qa('#cd-rows-in .cd-row').map(r=>txt(r.querySelector('b')));
  const open=async n=>{click(qa('#cd-rows-in .cd-row').find(r=>txt(r.querySelector('b')).startsWith(n)));await wait(30);};
  const tab=async t=>{click(q('#cd-detail [data-tab="'+t+'"]'));await wait(20);};
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/ShopTimeline_Staff/.test(c.url)).map(c=>({m:c.method,url:c.url,f:(c.body&&c.body.fields)||c.body}));
  await wait(1500);
  return {W,d,q,qa,txt,click,rows,open,tab,writes,asked};
}
const LOCK='Available with the Systems database';

async function run(){
  let a=await people();

  sec('P1 the rail');
  ok('P1 the rail lists Directory, the page you are on',a.qa('#rail a').map(a.txt).join('|').startsWith('Directory|Availability|Organization')&&a.qa('#rail a[aria-current]').length===1&&a.q('#rail a').getAttribute('aria-current')==='page'&&a.q('#rail').getAttribute('aria-label')==='People pages');
  a.W.location.hash='#/directory';a.W.dispatchEvent(new a.W.HashChangeEvent('hashchange'));await wait(30);
  ok('P1 its link keeps the directory as it is',a.rows().length===3&&a.txt(a.q('#cd-head h1'))==='People');

  sec('P2 the record\'s tabs');
  await a.open('Pat Doe');
  const tabs=()=>a.qa('#cd-detail [role="tab"]');
  ok('P2 four tabs, the wireframe\'s, Overview first',tabs().map(a.txt).join('|')==='Overview|Assignments|Administration|Activity'&&tabs()[0].getAttribute('aria-selected')==='true');
  ok('P2 Overview keeps the profile: email, phone, departments, availability',/Work email/.test(a.txt(a.q('#cd-tabpanel')))&&/Departments/.test(a.txt(a.q('#cd-tabpanel')))&&/Availability/.test(a.txt(a.q('#cd-tabpanel'))));
  ok('P2 and no longer the schedule or HR\'s status',!/On 1 phase|Status/.test(a.txt(a.q('#cd-tabpanel'))));
  tabs()[0].dispatchEvent(new a.W.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));await wait(20);
  ok('P2 the right arrow moves to Assignments, with the focus',tabs()[1].getAttribute('aria-selected')==='true'&&a.d.activeElement===tabs()[1]&&a.q('#cd-tabpanel').getAttribute('aria-labelledby')===tabs()[1].id);
  ok('P2 Assignments: from Timeline, the count, the current project and its link',/Project Assignmentss*From Timelines*On 1 phase across 1 project/.test(a.txt(a.q('#cd-tabpanel')))
    &&a.q('#cd-tabpanel .cdd-projs a').getAttribute('href')==='../timeline/#/project/p1'&&/Assignment changes are made in Timeline\./.test(a.txt(a.q('#cd-tabpanel'))));
  await a.tab('Administration');
  const adm=Object.fromEntries(a.qa('#cd-tabpanel dt').map(dt=>[a.txt(dt),a.txt(dt.nextElementSibling)]));
  ok('P2 Administration: HR\'s status; payroll source, company ID and pay basis locked',a.txt(a.q('#cd-tabpanel h4'))==='Employment Administration'&&adm['Employment status']==='Active'
    &&adm['Payroll source']===LOCK&&adm['Company ID']===LOCK&&adm['Pay basis']===LOCK&&/Pay, tax and benefits records remain in ADP\./.test(a.txt(a.q('#cd-tabpanel'))));
  await a.tab('Activity');
  ok('P2 Activity says there is none kept yet',a.txt(a.q('#cd-tabpanel'))==='People doesn\'t keep a history of changes yet.');
  await a.open('Lee Park');
  ok('P2 the tab stays as you move between people; someone on no job says so',tabs()[3].getAttribute('aria-selected')==='true'&&(await a.tab('Assignments'),/No current assignments\./.test(a.txt(a.q('#cd-tabpanel')))));
  await a.tab('Overview');

  sec('P3 an archived person in the list');
  ok('P3 Ada, archived, is not in the list, nor in its count ('+a.txt(a.q('#cd-count'))+')',a.rows().join('|')==='Lee Park|Pat Doe|Sam'&&a.txt(a.q('#cd-count'))==='3 people · SharePoint');
  const dept=a.q('#cd-dept');
  ok('P3 the filter offers Archived, last',[...dept.options].pop().textContent==='Archived');
  dept.value='archived';dept.dispatchEvent(new a.W.Event('change',{bubbles:true}));await wait(20);
  ok('P3 under it: only Ada, marked ('+a.rows()+')',a.rows().join('|')==='Ada OldArchived'&&a.txt(a.q('#cd-count'))==='1 person · SharePoint');
  await a.open('Ada Old');
  ok('P3 her record is marked too',a.txt(a.q('#cd-detail h3 .cd-arch'))==='Archived');

  sec('P5 an archived person: Restore, Remove for good');
  a.click(a.q('#cdd-edit'));await wait(30);
  ok('P5 the editor offers Restore and Remove for good, not Archive',!!a.q('#cde-restore')&&a.txt(a.q('#cde-del'))==='Remove for good'&&!a.q('#cde-arch'));
  a.click(a.q('#cde-restore'));await wait(60);
  let w=a.writes().pop();
  ok('P5 Restore clears the mark, with no question asked',w.m==='PATCH'&&w.f.status===''&&a.asked.length===0&&/Ada Old restored/.test(a.txt(a.q('#toasts'))));
  dept.value='all';dept.dispatchEvent(new a.W.Event('change',{bubbles:true}));await wait(20);
  ok('P5 she is back in the list',a.rows().includes('Ada Old'));

  sec('P4 Archive');
  await a.open('Pat Doe');a.click(a.q('#cdd-edit'));await wait(30);
  ok('P4 Archive is where Remove was',a.txt(a.q('#cde-arch'))==='Archive'&&!a.q('#cde-del')&&!a.q('#cde-restore'));
  const n0=a.writes().length;
  a.click(a.q('#cde-arch'));await wait(60);
  ok('P4 it asks first, in these words',a.asked.pop()==='Archive Pat Doe? They leave the pickers in Timeline and Office and keep their history.');
  w=a.writes().pop();
  ok('P4 one save: Archived in the status column, the row kept',a.writes().length===n0+1&&w.m==='PATCH'&&w.f.status==='Archived'&&w.f.Title==='Pat Doe');
  ok('P4 Pat leaves the list; the record stays open, marked',!a.rows().some(r=>r.startsWith('Pat'))&&a.txt(a.q('#cd-detail h3 .cd-arch'))==='Archived'&&/Pat Doe archived/.test(a.txt(a.q('#toasts'))));
  a.click([...a.qa('#toasts .toast')].pop().querySelector('.undo'));await wait(60);
  w=a.writes().pop();
  ok('P4 Undo puts HR\'s status back',w.f.status==='Active'&&a.rows().includes('Pat Doe'));
  const b=await people({no:true});
  await b.open('Pat Doe');b.click(b.q('#cdd-edit'));await wait(30);b.click(b.q('#cde-arch'));await wait(40);
  ok('P4 answering no archives nothing',b.writes().length===0&&!!b.q('#cde-arch'));

  sec('P6b archiving an admin');
  {const two=copy(staff);two[1].admin='1';const e=await people({staff:two});
   await e.open('Pat Doe');e.click(e.q('#cdd-edit'));await wait(30);e.click(e.q('#cde-arch'));await wait(60);
   let x=e.writes().pop();
   ok('P6b archiving an admin removes the admin permission in the same save',x.f.status==='Archived'&&x.f.admin==='');
   e.click([...e.qa('#toasts .toast')].pop().querySelector('.undo'));await wait(60);x=e.writes().pop();
   ok('P6b Undo gives it back',x.f.status==='Active'&&x.f.admin==='1');}

  sec('P6 the last admin');
  await a.open('Sam');a.click(a.q('#cdd-edit'));await wait(30);
  const n1=a.writes().length,q1=a.asked.length;a.click(a.q('#cde-arch'));await wait(40);
  ok('P6 the only admin can\'t be archived',a.writes().length===n1&&a.asked.length===q1&&/You can't archive the last admin/.test(a.txt(a.q('#toasts'))));

  sec('P7 no status column');
  const c=await people({status:false});
  await c.open('Pat Doe');c.click(c.q('#cdd-edit'));await wait(30);
  ok('P7 Remove person… stays, and there is no Archived filter',c.txt(c.q('#cde-del'))==='Remove person…'&&!c.q('#cde-arch')&&![...c.q('#cd-dept').options].some(o=>o.textContent==='Archived'));

  sec('P8 the pickers');
  const T=boot(FILE,{data:{staff:copy(staff),projects,tasks}}).window;await wait(1500);
  ok('P8 Timeline offers Sam, Pat and Lee, not Ada ('+T.allPeople()+')',T.allPeople().join('|')==='Lee Park|Pat Doe|Sam'&&!T.deptPeople('fab').includes('Ada Old')&&T.deptPeople('fab').includes('Pat Doe'));
  const O=boot(OFFICE,{url:'https://example.github.io/Project-Scheduler/office/',officeHome:true,clientsList:true,data:{clients:[],projects,tasks,staff:copy(staff)}}).window;await wait(1500);
  const opts=O.peopleOpts('','','No one');
  ok('P8 Office offers the same three',/Pat Doe/.test(opts)&&/Lee Park/.test(opts)&&!/Ada Old/.test(opts));
  ok('P8 someone archived stays named where they already are',/Ada Old/.test(O.peopleOpts('s3','Ada Old','No one')));

  sec('P9 the toast\'s buttons');
  const css=fs.readFileSync(path.join(ROOT,'common','common.css'),'utf8'),tl=fs.readFileSync(path.join(ROOT,'timeline','index.html'),'utf8');
  ok('P9 common.css draws Undo with no background of its own, in white',/\.toast \.undo\{background:none;[^}]*color:#fff/.test(css)&&/\.toast \.toast-x\{background:none/.test(css));
  ok('P9 Timeline no longer keeps a copy',!/\.toast \.undo\{/.test(tl));
  ok('P9 Office and People load common.css',[OFFICE,APP].every(f=>/href="\.\.\/common\/common\.css/.test(fs.readFileSync(f,'utf8'))));
}
