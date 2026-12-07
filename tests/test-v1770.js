/* v1.77.0 — the v2 build, 9 of 12: item 129's second part, People's new fields and directory
   columns, in the wireframe's layout (owner, 2026-12-04: "Wireframe layout, today's columns
   kept"). The fields are the lists spec's Part E: reportsTo, reportsToId, skills, engagement,
   profileNote on ShopTimeline_Staff.
   Q1 the layout: the table above the record, no pane divider; eleven columns, the two new beside the name
      (owner, 2026-12-07); widths saved for the old order follow their columns
   Q2 the rows: department and engagement (saved, or read from the older freelance flag)
   Q3 search finds a skill; sorting by the new columns
   Q4 the Overview tab: Work Profile with the new fields, skills as chips, the profile note
   Q5 the editor: the four fields, what a save sends; Freelance and the Freelance box move together
   Q6 a staff list without Part E: no new fields, nothing new written
   Q7 archiving an admin removes the permission (owner, 2026-12-04) — the change that rode along.
   Run: node tests/test-v1770.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const APP=path.join(__dirname,'..','people','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const S=(id,name,x)=>({__id:'9'+id.slice(1),appId:id,Title:name,depts:'["fab"]',ooo:'[]',email:'',phone:'',role:'',admin:'',status:'Active',...(x||{})});
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1',depts:'["pm"]',engagement:'employee'}),
  S('s2','Pat Doe',{reportsToId:'s1',reportsTo:'Sam (old name)',skills:'Welding, CNC',engagement:'contractor',profileNote:'Prefers mornings.'}),
  S('s3','Ada Old',{status:'Archived'}),
  S('s4','Lee Park',{depts:'["td"]',freelance:'1',reportsToId:'gone',reportsTo:'Kit Away'}),
  S('s5','Max Roe',{depts:'["finish","fab"]'})];
const BASE=['Title','appId','depts','ooo','email','phone','role','admin','status','freelance'],PART_E=['reportsTo','reportsToId','skills','engagement','profileNote'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function people(o){
  o=o||{};
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/people/',todosList:true,now:'2026-12-04',
    columns:{ShopTimeline_Projects:['refs'],ShopTimeline_Tasks:['refs'],ShopTimeline_Tasks2:[],ShopTimeline_Staff:o.partE===false?BASE:[...BASE,...PART_E]},
    localStorage:o.ls,data:{staff:copy(o.staff||staff),projects:[],tasks:[],todos:[]}}).window;
  W.confirm=()=>true;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const ev=(el,t)=>el.dispatchEvent(new W.Event(t,{bubbles:true}));
  const rows=()=>qa('#cd-rows-in .cd-row');
  const row=n=>rows().find(r=>txt(r.querySelector('b')).startsWith(n));
  const open=async n=>{click(row(n));await wait(30);};
  const edit=async n=>{await open(n);click(q('#cdd-edit'));await wait(30);};
  const fields=()=>Object.fromEntries(qa('#cd-tabpanel .cdd-f').map(f=>[txt(f.querySelector('dt')),txt(f.querySelector('dd'))]));
  const writes=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/ShopTimeline_Staff/.test(c.url)).map(c=>({m:c.method,f:(c.body&&c.body.fields)||c.body}));
  await wait(1500);
  return {W,d,q,qa,txt,click,ev,rows,row,open,edit,fields,writes};
}

async function run(){
  let a=await people();

  sec('Q1 the layout');
  ok('Q1 the table is above the record, and the pane divider is gone',!a.q('#cd-split')&&a.q('.cd-list').nextElementSibling===a.q('#cd-detail'));
  const heads=a.qa('.cd-cols>span').map(h=>a.txt(h).replace(/\s*[▲▼]/,''));
  ok('Q1 eleven columns: Department and Engagement beside the name ('+heads.slice(0,4)+')',heads.join('|')==='Name|Title|Department|Engagement|Phone|Office Extension|Email|Perms|Driver|Status|Schedule');
  {const o=await people({ls:{shopTimelineCdColW2:'[100,120,null,150,60,48,90,96,97,130,80]'}}),v=n=>o.q('.cd-list').style.getPropertyValue('--cdc'+n);
   ok('Q1 widths saved for the old order follow their columns ('+[1,2,3,4,5,6,11].map(v)+')',v(1)==='100px'&&v(2)==='120px'&&v(3)==='130px'&&v(4)==='80px'&&v(5)===''&&v(6)==='150px'&&v(11)==='97px');}
  ok('Q1 every row has eleven cells, and every column its grip',a.rows().every(r=>r.children.length===11)&&a.qa('.cd-cols>i.cd-grip').length===11);
  ok('Q1 the search box says what it searches',a.q('#cd-q').placeholder==='Search name, role or skill…');

  sec('Q2 the rows');
  const cell=(n,i)=>a.txt(a.row(n).children[i]);
  ok('Q2 Department: each department a person is in ('+cell('Max Roe',2)+')',cell('Sam',2)==='Project Management'&&cell('Max Roe',2)==='Finishing · Main Shop Fab');
  ok('Q2 Engagement: the saved one',cell('Sam',3)==='Employee'&&cell('Pat Doe',3)==='Contractor');
  ok('Q2 with none saved, the older Freelance flag reads as Freelance; no flag reads as nothing',cell('Lee Park',3)==='Freelance'&&cell('Max Roe',3)==='');

  sec('Q3 search and sort');
  const qb=a.q('#cd-q');qb.value='weld';a.ev(qb,'input');await wait(20);
  ok('Q3 a skill finds its person',a.rows().length===1&&a.txt(a.rows()[0].querySelector('b'))==='Pat Doe');
  qb.value='';a.ev(qb,'input');await wait(20);
  a.click(a.qa('.cd-sort').find(b=>b.dataset.k==='engagement'));await wait(20);
  ok('Q3 sorting by Engagement: Contractor, Employee, Freelance, then the blank ('+a.rows().map(r=>a.txt(r.children[3]))+')',a.rows().map(r=>a.txt(r.children[3])).join('|')==='Contractor|Employee|Freelance|');
  a.click(a.qa('.cd-sort').find(b=>b.dataset.k==='dept'));await wait(20);
  ok('Q3 sorting by Department',a.txt(a.rows()[0].children[2])==='Finishing · Main Shop Fab'&&a.txt(a.rows()[3].children[2])==='Technical Design');
  a.click(a.qa('.cd-sort').find(b=>b.dataset.k==='name'));await wait(20);

  sec('Q4 the Overview tab');
  await a.open('Pat Doe');
  ok('Q4 two headed halves: Work Profile, then Availability and Profile Note',a.qa('#cd-tabpanel h4').map(a.txt).join('|')==='Work Profile|Availability|Profile Note');
  let f=a.fields();
  ok('Q4 Reports to follows the person\'s ID to their name today, not the name saved beside it',f['Reports to']==='Sam');
  ok('Q4 Engagement and Departments',f['Engagement']==='Contractor'&&f['Departments']==='Main Shop Fab');
  ok('Q4 the skills are chips',a.qa('#cd-tabpanel .cdd-chips span').map(a.txt).join('|')==='Welding|CNC'&&a.q('.cdd-chips').getAttribute('aria-label')==='Skills');
  ok('Q4 the profile note',a.txt(a.q('#cd-tabpanel .cdd-note'))==='Prefers mornings.');
  await a.open('Lee Park');f=a.fields();
  ok('Q4 a manager who has left People shows by the saved name',f['Reports to']==='Kit Away'&&f['Engagement']==='Freelance');
  ok('Q4 no skills, no chips; no note says so',!a.q('#cd-tabpanel .cdd-chips')&&a.txt(a.q('#cd-tabpanel .cdd-note'))==='No profile note.');
  await a.open('Max Roe');
  ok('Q4 no manager reads as a dash; no engagement is left out',a.fields()['Reports to']==='—'&&!('Engagement' in a.fields()));

  sec('Q5 the editor');
  await a.edit('Max Roe');
  const rp=a.q('#cde-reports'),eg=a.q('#cde-eng'),sk=a.q('#cde-skills'),pn=a.q('#cde-pnote'),fr=a.q('#cde-free');
  ok('Q5 the four fields, each with its label',['cde-reports','cde-eng','cde-skills','cde-pnote'].map(id=>a.txt(a.q('label[for="'+id+'"]'))).join('|')==='Reports to|Engagement|Skills|Profile note');
  ok('Q5 Reports to offers No one and the others, not Max himself nor anyone archived',[...rp.options].map(o=>o.textContent).join('|')==='No one|Lee Park|Pat Doe|Sam');
  ok('Q5 Engagement offers the four kinds',[...eg.options].map(o=>o.textContent).join('|')==='Employee|Freelance|Contractor|Seasonal');
  ok('Q5 the hints',sk.placeholder==='Separated by commas'&&pn.placeholder==='A note admins keep about this person. Not private HR detail.');
  rp.value='s2';a.ev(rp,'change');sk.value=' Paint ,, Sanding ';a.ev(sk,'input');pn.value='  Good with clients. ';a.ev(pn,'input');
  eg.value='freelance';a.ev(eg,'change');
  ok('Q5 choosing Freelance ticks the Freelance box, and greys the week',fr.checked===true&&a.q('#cde-sched').classList.contains('off'));
  a.click(a.q('#cde-save'));await wait(60);
  let w=a.writes().pop().f;
  ok('Q5 the save: the manager\'s ID and name, the skills tidied, the note trimmed',w.reportsToId==='s2'&&w.reportsTo==='Pat Doe'&&w.skills==='Paint, Sanding'&&w.profileNote==='Good with clients.');
  ok('Q5 and Freelance both ways: engagement and the older flag',w.engagement==='freelance'&&w.freelance==='1');
  ok('Q5 the row and the record follow',a.txt(a.row('Max Roe').children[10])==='Freelance'&&a.fields()['Reports to']==='Pat Doe');
  await a.edit('Max Roe');
  const fr2=a.q('#cde-free');fr2.checked=false;a.ev(fr2,'change');
  ok('Q5 unticking the box sets Engagement back to Employee',a.q('#cde-eng').value==='employee');
  a.q('#cde-eng').value='seasonal';a.ev(a.q('#cde-eng'),'change');
  ok('Q5 a kind that is not Freelance leaves the box alone',a.q('#cde-free').checked===false);
  a.click(a.q('#cde-save'));await wait(60);w=a.writes().pop().f;
  ok('Q5 saved as Seasonal, not freelance',w.engagement==='seasonal'&&w.freelance==='');
  await a.edit('Lee Park');
  ok('Q5 a manager who has left stays offered where they are named',[...a.q('#cde-reports').options].some(o=>o.value==='gone'&&o.textContent==='Kit Away')&&a.q('#cde-reports').value==='gone');
  a.click(a.q('#cde-save'));await wait(60);w=a.writes().pop().f;
  ok('Q5 and saving keeps them',w.reportsToId==='gone'&&w.reportsTo==='Kit Away');

  sec('Q6 a staff list without Part E');
  const b=await people({partE:false,staff:staff.map(s=>({__id:s.__id,appId:s.appId,Title:s.Title,depts:s.depts,ooo:'[]',email:s.email,phone:'',role:'',admin:s.admin,status:s.status,...(s.freelance?{freelance:'1'}:{})}))});
  await b.open('Lee Park');
  ok('Q6 the record has no Reports to and no Profile Note; Engagement still reads from the flag',!('Reports to' in b.fields())&&b.qa('#cd-tabpanel h4').map(b.txt).join('|')==='Work Profile|Availability'&&b.fields()['Engagement']==='Freelance');
  b.click(b.q('#cdd-edit'));await wait(30);
  ok('Q6 the editor has none of the four fields',!b.q('#cde-reports')&&!b.q('#cde-eng')&&!b.q('#cde-skills')&&!b.q('#cde-pnote'));
  b.click(b.q('#cde-save'));await wait(60);w=b.writes().pop().f;
  ok('Q6 and a save sends none of their columns',PART_E.every(k=>!(k in w)));

  sec('Q5b a merge');
  {const m=copy(staff);m[4].reportsToId='s2';m[4].reportsTo='Pat Doe';const e=await people({staff:m});
   await e.W.cdMergePerson('s1','s2');await wait(300);
   const x=e.writes().find(w=>w.f&&w.f.Title==='Max Roe');
   ok('Q5b whoever reported to the duplicate now reports to the person kept',!!x&&x.f.reportsToId==='s1'&&x.f.reportsTo==='Sam');}

  sec('Q7 archiving an admin');
  const two=copy(staff);two[1].admin='1';const c=await people({staff:two});
  await c.edit('Pat Doe');c.click(c.q('#cde-arch'));await wait(60);w=c.writes().pop().f;
  ok('Q7 one save: Archived, and no longer an admin',w.status==='Archived'&&w.admin==='');
  c.click([...c.qa('#toasts .toast')].pop().querySelector('.undo'));await wait(60);w=c.writes().pop().f;
  ok('Q7 Undo gives both back',w.status==='Active'&&w.admin==='1');
}
