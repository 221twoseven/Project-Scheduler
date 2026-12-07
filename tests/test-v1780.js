/* v1.78.0 — the v2 build, 10 of 12: item 129's third part, People's Availability, Organization
   and Administration pages, and a person's onboarding and offboarding checklists
   (SystemsTemp_Checklists, the lists spec's Part E). Wording approved by the owner, 2026-12-07.
   R1 the rail: four pages for an admin, three for everyone else; each at its own address
   R2 Availability: the week's grid (hours, In, Away, By job, Not available, Holiday, —), the
      week buttons, a name opens the record
   R3 Organization: departments with their people; reporting lines, nested
   R4 Administration: the Employee Contacts import lives here, not in the Directory's header;
      freelancers' availability; the open checklists
   R5 a person's checklists: start, tick, add a line, remove a line, remove the checklist, and
      what each sends; admins only; no list, no checklists
   R6 leaving a record mid-edit for another page asks first
   Run: node tests/test-v1780.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const APP=path.join(__dirname,'..','people','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const S=(id,name,x)=>({__id:'9'+id.slice(1),appId:id,Title:name,depts:'["fab"]',ooo:'[]',email:'',phone:'',role:'',admin:'',status:'Active',...(x||{})});
const WK='{"days":[1,2,3,4,5],"start":"09:00","end":"18:00"}';
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1',depts:'["pm"]',engagement:'employee',schedule:WK,ooo:'[{"id":"o1","start":"2026-12-09","end":"2026-12-10","note":""}]'}),
  S('s2','Pat Doe',{reportsToId:'s1',reportsTo:'Sam',engagement:'contractor',role:'Lead Fabricator',schedule:'{"days":[2,3,4],"start":"11:00","end":"16:00"}'}),
  S('s3','Ada Old',{status:'Archived',schedule:WK}),
  S('s4','Lee Park',{depts:'["td"]',freelance:'1',reportsToId:'s2',reportsTo:'Pat Doe',availability:'unavailable'}),
  S('s5','Max Roe',{depts:'["finish","fab"]',reportsToId:'s2',reportsTo:'Pat Doe',schedule:'{"days":[1,2,3,4,5],"start":"","end":""}'}),
  S('s6','Kim Free',{depts:'[]',engagement:'freelance',freelance:'1'})];
const BASE=['Title','appId','depts','ooo','email','phone','role','admin','status','freelance','schedule','availability'],PART_E=['reportsTo','reportsToId','skills','engagement','profileNote'];
const copy=x=>JSON.parse(JSON.stringify(x));

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function people(o){
  o=o||{};
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/people/'+(o.hash||''),todosList:true,now:'2026-12-07',checklistsList:o.list!==false,
    columns:{ShopTimeline_Projects:['refs'],ShopTimeline_Tasks:['refs'],ShopTimeline_Tasks2:[],ShopTimeline_Staff:o.partE===false?BASE:[...BASE,...PART_E]},
    data:{staff:copy(o.staff||staff),projects:[],tasks:[],todos:[],checklists:copy(o.checks||[])}}).window;
  W.confirm=()=>o.confirm!==false;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const go=async h=>{W.location.hash=h;await wait(60);};
  const rail=()=>qa('#rail a').map(txt).join('|');
  const here=()=>qa('#rail a[aria-current="page"]').map(txt).join('|');
  const calls=()=>W.__spCalls.filter(c=>c.method!=='GET'&&/SystemsTemp_Checklists/.test(c.url)).map(c=>({m:c.method,u:c.url,f:c.body&&c.body.fields||c.body}));
  await wait(1500);
  return {W,d,q,qa,txt,click,go,rail,here,calls};
}

async function run(){
  sec('R1 the rail');
  let a=await people();
  ok('R1 an admin sees four pages ('+a.rail()+')',a.rail()==='Directory|Availability|Organization|Administration'&&a.here()==='Directory');
  {const v=copy(staff);v[0].admin='';v[1].admin='1';const b=await people({staff:v,hash:'#/administration'});
   ok('R1 someone who is not an admin sees three, and the Administration address shows the Directory ('+b.rail()+')',b.rail()==='Directory|Availability|Organization'&&b.here()==='Directory'&&!!b.q('#cd-rows'));}
  {const b=await people({hash:'#/organization'});
   ok('R1 a page\'s address opens it on load',b.here()==='Organization'&&b.txt(b.q('#main h1'))==='Organization');}

  sec('R2 Availability');
  await a.go('#/availability');
  const line=n=>{const r=a.qa('#av-grid tbody tr').find(r=>a.txt(r.querySelector('th')).startsWith(n));return r?[...r.querySelectorAll('td')].map(a.txt).join('|'):null;};
  ok('R2 the page, its line and the rail ('+a.txt(a.q('.cd-sub'))+')',a.txt(a.q('#main h1'))==='Availability'&&a.txt(a.q('.cd-sub'))==='Who is in, out or by the job · week of Dec 7'&&a.here()==='Availability');
  ok('R2 the week\'s five days head the grid',a.qa('#av-grid thead th').map(a.txt).join('|')==='Person|Mon 7|Tue 8|Wed 9|Thu 10|Fri 11');
  ok('R2 a set week reads as its hours, and time off as Away ('+line('Sam')+')',line('Sam')==='9–6|9–6|Away|Away|9–6');
  ok('R2 a day off the schedule reads — ('+line('Pat')+')',line('Pat')==='—|11–4|11–4|11–4|—');
  ok('R2 a schedule with no hours reads In',line('Max')==='In|In|In|In|In');
  ok('R2 a freelancer reads By job; one marked not available reads so',line('Kim')==='By job|By job|By job|By job|By job'&&line('Lee')==='Not available|Not available|Not available|Not available|Not available');
  ok('R2 an archived person is not on the grid',line('Ada')===null&&a.qa('#av-grid tbody tr').length===5);
  ok('R2 the note under it',a.txt(a.q('.pg-note'))==='Availability says when someone can work. Assignments and workload are in Timeline. Time off is entered on a person\'s record.');
  ok('R2 This week is off while you are on it',a.q('#av-now').disabled);
  a.click(a.q('#av-next'));a.click(a.q('#av-next'));
  ok('R2 two weeks on: the week of Dec 21, and the Friday a holiday ('+line('Sam')+')',/week of Dec 21$/.test(a.txt(a.q('.cd-sub')))&&line('Sam')==='9–6|9–6|9–6|9–6|Holiday'&&line('Kim').endsWith('Holiday'));
  a.click(a.q('#av-now'));a.click(a.q('#av-prev'));
  ok('R2 This week, then Previous week: the week of Nov 30',/week of Nov 30$/.test(a.txt(a.q('.cd-sub')))&&line('Sam')==='9–6|9–6|9–6|9–6|9–6');
  a.click(a.q('#av-now'));
  a.click(a.qa('#av-grid tbody th a').find(x=>a.txt(x)==='Pat Doe'));await a.go('#/person/s2');
  ok('R2 a name opens that person\'s record in the Directory',a.here()==='Directory'&&a.txt(a.q('#cd-detail h3'))==='Pat Doe'&&!!a.q('#cd-rows'));

  sec('R3 Organization');
  await a.go('#/organization');
  const heads=a.qa('#org-depts h3').map(a.txt);
  ok('R3 each department with its people, and those with none ('+heads.join(', ')+')',heads.includes('Project Management 1')&&heads.includes('No department 1')&&!heads.some(h=>/ 0$/.test(h)));
  {const h=a.qa('#org-depts h3').find(x=>a.txt(x).startsWith('No department'));
   ok('R3 a department\'s people, with their titles',a.txt(h.nextElementSibling)==='Kim Free'&&a.qa('#org-depts li').some(li=>a.txt(li)==='Pat DoeLead Fabricator'||a.txt(li)==='Pat Doe Lead Fabricator'));}
  {const top=a.qa('#org-lines>ul>li');
   ok('R3 reporting lines: Sam at the top, Pat under Sam, Lee and Max under Pat',top.length===1&&a.txt(top[0].querySelector('a'))==='Sam'
     &&[...top[0].querySelectorAll(':scope>ul>li')].map(li=>a.txt(li.querySelector('a'))).join()==='Pat Doe'
     &&[...top[0].querySelectorAll(':scope>ul>li>ul>li')].map(li=>a.txt(li.querySelector('a'))).join()==='Lee Park,Max Roe');}
  {const b=await people({partE:false,hash:'#/organization'});
   ok('R3 a staff list without Reports to: departments only',!!b.q('#org-depts')&&!b.q('#org-lines'));}
  {const b=await people({staff:staff.map(p=>({...p,reportsToId:'',reportsTo:''})),hash:'#/organization'});
   ok('R3 nobody reports to anybody yet: it says so',b.txt(b.q('#org-lines .pg-note'))==='No reporting lines yet. Set Reports to on a person\'s record.');}

  sec('R4 Administration');
  ok('R4 the Directory\'s header has no import button',(await (async()=>{await a.go('#/directory');return !a.q('#cd-import')&&!!a.q('#cd-add');})()));
  await a.go('#/administration');
  ok('R4 the page and its line',a.txt(a.q('#main h1'))==='Administration'&&a.txt(a.q('.cd-sub'))==='Onboarding, offboarding and roster upkeep.'&&a.here()==='Administration');
  ok('R4 the import is here, with what it does',a.txt(a.q('#cd-import'))==='Import from Employee Contacts'
    &&a.txt(a.q('#cd-import').closest('section').querySelector('.pg-note'))==='Bring HR\'s list into People: adds active employees, refreshes titles and phone numbers. HR\'s list is never changed.');
  ok('R4 freelancers and their availability ('+a.txt(a.q('#adm-free'))+')',a.txt(a.q('#adm-free .pg-note'))==='2 freelancers · 1 not available'
    &&a.qa('#adm-free li').map(a.txt).join('|')==='Kim FreeAvailable|Lee ParkNot available');
  ok('R4 no checklist open: it says where to start one',a.txt(a.q('#adm-checks .pg-note'))==='No open checklists. Start one from a person\'s Administration tab.');
  {const C=(id,pid,kind,t,done,i)=>({__id:id,Title:t,personId:pid,kind,done,doneBy:done?'Sam':'',doneAt:done?'2026-12-01':'',sortIndex:i});
   const b=await people({hash:'#/administration',checks:[C('41','s2','onboarding','Set weekly schedule',true,0),C('42','s2','onboarding','Safety orientation',false,1),C('43','s5','offboarding','Remove account access',true,0)]});
   ok('R4 an open checklist: who, which, how far; a finished one is not listed ('+b.txt(b.q('#adm-checks'))+')',b.qa('#adm-checks li').map(b.txt).join('|')==='Pat DoeOnboarding · 1 of 2 done');
   b.click(b.q('#adm-checks li a'));await b.go('#/person/s2');
   ok('R4 its name opens the record on the Administration tab',b.txt(b.q('#cd-detail h3'))==='Pat Doe'&&b.txt(b.q('#cd-detail .tabs [aria-selected="true"]'))==='Administration'
     &&b.qa('.ck li').map(li=>b.txt(li.querySelector('label'))+(li.querySelector('input').checked?' ✓':'')).join('|')==='Set weekly schedule ✓|Safety orientation'
     &&b.txt(b.q('.ck .n'))==='Ticked by Sam, Dec 1');}

  sec('R5 a person\'s checklists');
  await a.go('#/person/s5');
  a.click(a.qa('#cd-detail .tabs button').find(b=>a.txt(b)==='Administration'));await wait(30);
  ok('R5 the Administration tab offers both checklists',a.qa('#cd-tabpanel h4').map(a.txt).join('|')==='Employment Administration|Onboarding Checklist|Offboarding Checklist'
    &&a.qa('[data-ck-start]').map(a.txt).join('|')==='Start onboarding|Start offboarding');
  a.click(a.q('[data-ck-start="onboarding"]'));await wait(300);
  let c=a.calls();
  ok('R5 Start onboarding: the six starting lines, in order',a.qa('.ck li label').map(a.txt).join('|')==='Set department and manager|Set weekly schedule|Create work email and accounts|Issue keys and equipment|Add to TimeClock+|Safety orientation'
    &&a.txt(a.q('#cd-tabpanel .cdd-line .cd-mut'))==='0 of 6 done');
  ok('R5 …sent as six rows for that person ('+c.length+')',c.length===6&&c.every((x,i)=>x.m==='POST'&&x.f.personId==='s5'&&x.f.kind==='onboarding'&&x.f.done===false&&x.f.sortIndex===i)&&c[1].f.Title==='Set weekly schedule');
  {const box=a.qa('.ck input')[1];box.checked=true;box.dispatchEvent(new a.W.Event('change',{bubbles:true}));await wait(200);}
  c=a.calls();
  ok('R5 a tick: who and when, on the line and on the row',a.txt(a.qa('.ck li')[1].querySelector('.n'))==='Ticked by Sam, Dec 7'&&a.txt(a.q('#cd-tabpanel .cdd-line .cd-mut'))==='1 of 6 done'
    &&c.length===7&&c[6].m==='PATCH'&&c[6].f.done===true&&c[6].f.doneBy==='Sam'&&c[6].f.doneAt==='2026-12-07');
  ok('R5 the ticked box keeps the focus',a.d.activeElement===a.qa('.ck input')[1]);
  {const box=a.qa('.ck input')[1];box.checked=false;box.dispatchEvent(new a.W.Event('change',{bubbles:true}));await wait(200);}
  c=a.calls();
  ok('R5 unticking clears who and when',c[7].m==='PATCH'&&c[7].f.done===false&&c[7].f.doneBy===''&&c[7].f.doneAt===''&&!a.qa('.ck li')[1].querySelector('.n'));
  a.q('[data-ck-new="onboarding"]').value='  Order a uniform ';a.click(a.q('[data-ck-add="onboarding"]'));await wait(200);
  c=a.calls();
  ok('R5 Add a line: a seventh, last',a.qa('.ck li label').length===7&&a.txt(a.qa('.ck li label')[6])==='Order a uniform'&&c[8].m==='POST'&&c[8].f.Title==='Order a uniform'&&c[8].f.sortIndex===6);
  a.click(a.q('[data-ck-add="onboarding"]'));await wait(60);
  ok('R5 an empty line adds nothing',a.calls().length===9);
  ok('R5 each line\'s remove button says which line',a.qa('.ck-x')[0].getAttribute('aria-label')==='Remove line: Set department and manager');
  a.click(a.qa('.ck-x')[0]);await wait(200);
  c=a.calls();
  ok('R5 removing a line removes its row',a.qa('.ck li').length===6&&c[9].m==='DELETE'&&/\/items\/\d+$/.test(c[9].u));
  await a.go('#/administration');
  ok('R5 the checklist shows on the Administration page',a.qa('#adm-checks li').map(a.txt).join('|')==='Max RoeOnboarding · 0 of 6 done');
  await a.go('#/person/s5');
  a.click(a.q('[data-ck-rm="onboarding"]'));await wait(400);
  c=a.calls();
  ok('R5 Remove checklist: every row goes, and Start is back',c.length===16&&c.slice(10).every(x=>x.m==='DELETE')&&!a.q('.ck')&&!!a.q('[data-ck-start="onboarding"]'));
  {const v=copy(staff);v[0].admin='';v[1].admin='1';const b=await people({staff:v,hash:'#/person/s5'});
   b.click(b.qa('#cd-detail .tabs button').find(x=>b.txt(x)==='Administration'));await wait(30);
   ok('R5 someone who is not an admin sees no checklists',b.qa('#cd-tabpanel h4').map(b.txt).join('|')==='Employment Administration');}
  {const b=await people({list:false,hash:'#/person/s5'});
   b.click(b.qa('#cd-detail .tabs button').find(x=>b.txt(x)==='Administration'));await wait(30);
   const none=!b.q('[data-ck-start]');await b.go('#/administration');
   ok('R5 with no checklist list: no checklists, no Open Checklists, no error',none&&!b.q('#adm-checks')&&!!b.q('#adm-free')&&!b.q('#toasts .toast'));}

  sec('R5b merging and removing a person');
  {const C=(id,pid,i)=>({__id:id,Title:'Line '+i,personId:pid,kind:'onboarding',done:false,doneBy:'',doneAt:'',sortIndex:i});
   const b=await people({checks:[C('41','s2',0),C('42','s5',0)]});
   await b.W.cdMergePerson('s1','s2');await wait(300);
   const m=b.calls().find(x=>x.m==='PATCH');
   ok('R5b a merge: the duplicate\'s checklist becomes the kept person\'s',!!m&&m.u.includes('/items/41')&&m.f.personId==='s1'&&b.calls().length===1);
   await b.go('#/person/s5');b.click(b.q('#cdd-edit'));await wait(30);b.click(b.q('#cde-arch'));await wait(100);
   await b.go('#/person/s5');b.click(b.q('#cdd-edit'));await wait(30);
   const rm=b.qa('#cd-detail button').find(x=>b.txt(x)==='Remove for good');if(rm)b.click(rm);await wait(300);
   const d=b.calls().filter(x=>x.m==='DELETE');
   ok('R5b removing a person for good removes their checklist rows',!!rm&&d.length===1&&d[0].u.endsWith('/items/42'));}

  sec('R6 mid-edit');
  {const b=await people({confirm:false,hash:'#/person/s2'});
   b.click(b.q('#cdd-edit'));await wait(30);await b.go('#/availability');
   ok('R6 leaving an open edit for another page asks first; "no" stays on the record',b.here()==='Directory'&&!!b.q('#cde-name, #cd-detail input')&&b.W.location.hash==='#/person/s2');}
}
