/* v1.65.5 — the launch polish, second batch: items 111 and 112.
   Item 111, Back and Reload keep what you had open:
   R1 People: picking a person puts #/person/<id> in the address, without a Back step
   R2 People: opening that address (Reload, Back from Timeline, a shared link) opens that person;
      an unknown one opens nobody and clears the address
   R3 People: changing the address by hand follows it; an editor with changes asks first
   R4 Office: picking a client puts #/client/<id> in the address; a past project adds /past/<id>
   R5 Office: opening either address reopens the client, and the past project
   R6 a sign-in reply's address (#code=…) is left alone
   Item 112, sortable People columns that show the direction:
   R7 every column but Perms is a sort button; Name A to Z is the default, marked ▲
   R8 a click sorts by that column, A to Z; a second click Z to A (▼); blanks always last
   R9 the buttons say the direction to a screen reader, and the column headings read as before
   Run: node tests/test-v1655.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,bootPeople,suite}=require('./harness');
const {ok,done}=suite();
const ROOT=path.join(__dirname,'..');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const S=(id,name,x)=>({appId:id,Title:name,depts:'[]',ooo:'[]',email:'',phone:'',role:'',admin:'',...(x||{})});
const staff=[S('s1','Sam',{email:'user@example.com',admin:'1',role:'PM1 - Project Manager',phone:'555-555-0103'}),
  S('s2','Pat Doe',{role:'Fabricator',phone:'555-555-0101'}),S('s3','Alex Reyes',{role:'Designer'}),S('s4','Robin Fox',{phone:'555-555-0102'})];
const clients=[{Title:'Alder Studio',field_2:'ALD'},{Title:'Fieldwork Museum',field_2:'FWM'}];
const PURL='https://example.github.io/Project-Scheduler/people/',OURL='https://example.github.io/Project-Scheduler/office/';
const kit=W=>{const d=W.document;return {d,q:s=>d.querySelector(s),qa:s=>[...d.querySelectorAll(s)],txt:el=>el?el.textContent.trim():'',
  click:el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true})),
  hash:h=>{W.location.hash=h;W.dispatchEvent(new W.HashChangeEvent('hashchange'));}};};
const people=opts=>bootPeople({data:{staff,projects:[],tasks:[],todos:[]},...(opts||{})}).window;
const office=url=>boot(path.join(ROOT,'office','index.html'),{url:url||OURL,clientsList:true,
  data:{clients,projects:[],tasks:[],staff:[staff[0]]}}).window;

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function run(){
  sec('Item 111: People');
  {const P=people();await wait(1500);const {q,qa,txt,click,hash}=kit(P);
    const len=P.history.length;
    click(qa('#cd-rows .cd-row').find(r=>/Robin Fox/.test(txt(r))));
    ok('R1 picking a person puts #/person/<id> in the address', P.location.hash==='#/person/s4', P.location.hash);
    click(qa('#cd-rows .cd-row').find(r=>/Pat Doe/.test(txt(r))));
    ok('R1 …replacing it, so picking adds no Back steps', P.location.hash==='#/person/s2'&&P.history.length===len, P.history.length+' vs '+len);
    hash('#/person/s3');
    ok('R3 changing the address opens that person', /Alex Reyes/.test(txt(q('#cd-detail h3'))));
    P.eval('CD_EDIT={...PEOPLE.find(p=>p.id==="s3")};cdPaintDetail();');
    P.confirm=()=>false;hash('#/person/s1');
    ok('R3 an editor with changes asks first, and No keeps you on it', !!P.eval('CD_EDIT')&&P.location.hash==='#/person/s3', P.location.hash);
  }
  {const P=people({url:PURL+'#/person/s4'});await wait(1500);const {q,txt}=kit(P);
    ok('R2 opening #/person/s4 opens Robin Fox', /Robin Fox/.test(txt(q('#cd-detail h3')))&&q('.cd-row.sel')&&/Robin Fox/.test(txt(q('.cd-row.sel'))));}
  {const P=people({url:PURL+'#/person/nobody'});await wait(1500);const {q,txt}=kit(P);
    ok('R2 an unknown person opens nobody and clears the address', /Select a person/.test(txt(q('#cd-detail')))&&P.location.hash==='', P.location.hash);}
  {const P=people({url:PURL+'#code=abc&state=x'});await wait(1500);
    ok('R6 a sign-in reply\'s address is left alone', P.location.hash==='#code=abc&state=x', P.location.hash);}

  sec('Item 111: Office');
  {const O=office();await wait(1500);const {q,qa,txt,click}=kit(O);
    const len=O.history.length,id=O.eval('ckey(CLIENTS.find(c=>c.name==="Fieldwork Museum"))');
    click(qa('#list .row').find(r=>/Fieldwork/.test(txt(r))));
    ok('R4 picking a client puts #/client/<its list ID> in the address, without a Back step',
      O.location.hash==='#/client/'+encodeURIComponent(id)&&O.history.length===len&&!/Fieldwork/.test(id), O.location.hash);
    O.eval('PAST=[{spId:"x9",name:"Old Job",clientId:"",code:"",start:"",end:"",team:""}];VIEW="x9";paintRecord();');
    ok('R4 a past project adds /past/<id>', O.location.hash==='#/client/'+encodeURIComponent(id)+'/past/x9', O.location.hash);
    O.eval('VIEW=null;paintRecord();');
    ok('R4 Back to the client drops it again', O.location.hash==='#/client/'+encodeURIComponent(id), O.location.hash);
  }
  {const O=office(OURL+'#/client/Alder%20Studio');await wait(1500);const {q,txt}=kit(O);
    ok('R5 opening a client\'s address reopens it (by name, before it has an ID)', /Alder Studio/.test(txt(q('#rec h2'))), txt(q('#rec h2')));
    ok('R5 …and the address then carries its ID', /^#\/client\/[^/]+$/.test(O.location.hash)&&O.location.hash!=='#/client/Alder%20Studio'||O.eval('!CLIENTS.find(c=>c.name==="Alder Studio").spId'), O.location.hash);}

  sec('Item 112: sortable People columns');
  {const P=people();await wait(1500);const {q,qa,txt,click}=kit(P);
    const names=()=>qa('#cd-rows .cd-row').map(r=>txt(r.querySelector('b'))).join('|');
    const btn=k=>q('.cd-sort[data-k="'+k+'"]');
    ok('R7 every column but Perms is a sort button', qa('.cd-sort').map(b=>b.dataset.k).join()==='name,role,dept,engagement,phone,ext,email,driver,status,sched'); /* v1.77.0: two more; 2026-12-07: beside the name */
    ok('R7 Name A to Z by default, marked', names()==='Alex Reyes|Pat Doe|Robin Fox|Sam'&&btn('name').dataset.dir==='up');
    ok('R9 the headings read as before', qa('.cd-cols>span').map(txt).join('|')==='Name|Title|Department|Engagement|Phone|Office Extension|Email|Perms|Driver|Status|Schedule');
    ok('R9 the sorted button says so', btn('name').getAttribute('aria-label')==='Sort by Name, sorted A to Z'&&btn('phone').getAttribute('aria-label')==='Sort by Phone');
    click(btn('phone'));
    ok('R8 Phone, A to Z, blanks last', names()==='Pat Doe|Robin Fox|Sam|Alex Reyes'&&btn('phone').dataset.dir==='up'&&btn('name').dataset.dir==='', names());
    click(btn('phone'));
    ok('R8 a second click: Z to A, blanks still last', names()==='Sam|Robin Fox|Pat Doe|Alex Reyes'&&btn('phone').dataset.dir==='down'
      &&btn('phone').getAttribute('aria-label')==='Sort by Phone, sorted Z to A', names());
    click(btn('role'));
    ok('R8 Title sorts by the title shown (without its HR code)', names()==='Alex Reyes|Pat Doe|Sam|Robin Fox', names());
  }
}
