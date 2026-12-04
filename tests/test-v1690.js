/* v1.69.0 — the v2 build, 2 of 12: item 105, client details and contacts in Office (owner,
   2026-12-03), on the columns and the temporary list of item 127's spec, Part A.
   C1 before the owner applies the spec, nothing new shows and nothing new is written
   C2 a client's sector, status, account owner and note show on its record; the list and the
      header mark a client that isn't active
   C3 the editor's fields; a save writes status, sector, accountOwner, accountOwnerId and note
   C4 the list's status filter
   C5 Archive instead of Remove: an active client is archived (made inactive), with Undo; only
      an inactive one can be removed
   C6 an inactive client leaves Timeline's client picker, except on a project that carries it
   C7 contacts: the section, add, edit, remove, Undo, and what is sent
   C8 one primary contact per client; it shows in the client's details
   C9 the rows on a client's record open the project's record in Office
   C10 no contact or client field is a money field.
   Run: node tests/test-v1690.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {boot,suite}=require('./harness');
const {FILE,ok,done}=suite();
const APP=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[
  {__id:'7',Title:'Alder Studio',field_2:'ALD',status:'',sector:'Retail & display',accountOwner:'Sam',accountOwnerId:'s1',note:'Prefers a call on Mondays.'},
  {__id:'8',Title:'Common Ground',field_2:'CG',status:'prospect'},
  {__id:'9',Title:'Old Mill',field_2:'OM',status:'inactive'}];
const projects=[{appId:'p1',Title:'Holiday windows',client:'Alder Studio',jobCode:'ALD-040',status:'auto',activeDepartments:'[]'},
  {appId:'p3',Title:'Winter display',client:'Alder Studio',jobCode:'ALD-020',status:'complete',activeDepartments:'[]'},
  {appId:'p9',Title:'Mill sign',client:'Old Mill',jobCode:'',status:'auto',activeDepartments:'["pm"]',projectManager:'Sam'}];
const contacts=[{__id:'21',Title:'Robin Chen',clientId:7,role:'Creative director',email:'robin@alder.example',phone:'555-555-0101',primary:true},
  {__id:'22',Title:'Ana Ruiz',clientId:7,role:'Producer',email:'ana@alder.example',phone:'',primary:false},
  {__id:'23',Title:'Lee Wong',clientId:8,role:'',email:'',phone:'',primary:true}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'["pm"]',ooo:'[]',admin:'1'};
const KIM={appId:'s2',Title:'Kim Ng',email:'kim@example.com',depts:'[]',ooo:'[]'};
const CCOLS=['Title','field_2','status','sector','accountOwner','accountOwnerId','note'];

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function page(o){
  o=o||{};
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/office/',clientsList:true,contactsList:o.contacts!==false,now:'2026-12-03',
    columns:o.cols===false?undefined:{ShopTimeline_Clients:CCOLS},
    data:{clients:JSON.parse(JSON.stringify(clients)),projects,tasks:[],staff:[SAM,KIM],contacts:JSON.parse(JSON.stringify(contacts))}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const pick=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('change',{bubbles:true}));};
  const open=n=>click(qa('#list .row').find(r=>txt(r.querySelector('b'))===n));
  const kv=()=>{const dl=q('#rec dl.kv');return dl?[...dl.querySelectorAll('dt')].map(dt=>txt(dt)+'='+txt(dt.nextElementSibling)):[];};
  const secs=()=>qa('#rec .sec-h h3').map(txt);
  const writes=re=>W.__spCalls.filter(c=>c.method!=='GET'&&(!re||re.test(c.url)));
  const labels=()=>qa('#rec .field > span, #rec .check').map(txt);
  const undo=()=>click([...qa('#toasts .toast')].pop().querySelector('.undo'));
  await wait(1500);
  return {W,d,q,qa,txt,click,type,pick,open,kv,secs,writes,labels,undo};
}

async function run(){
  sec('C1: before the spec is applied');
  {const A=await page({cols:false,contacts:false});
    A.open('Alder Studio');
    ok('the record shows only the alias, and no Contacts section', A.kv().join('|')==='Client alias=ALD'&&!A.secs().includes('Contacts'), A.kv().join('|')+' / '+A.secs().join('|'));
    ok('the list has no status filter', !A.q('#cstatus'));
    A.click(A.q('#edit'));
    ok('the editor keeps its two fields, and Remove', A.labels().join('|')==='Client name|Client alias'&&!!A.q('#ce-del')&&!A.q('#ce-arch'), A.labels().join('|'));
    A.type(A.q('#ce-alias'),'ALDR');A.click(A.q('#ce-save'));await wait(200);
    const w=A.writes(/ShopTimeline_Clients/)[0];
    ok('a save sends only the name and the alias (a missing column would fail it)', !!w&&Object.keys(w.body).sort().join()==='Title,field_2', w&&JSON.stringify(w.body));}

  const A=await page(),{W,q,qa,txt,click,type,pick,open,kv,secs,writes,labels,undo}=A;

  sec('C2: a client\'s details');
  open('Alder Studio');
  ok('the record lists alias, sector, status, account owner, primary contact and note',
    kv().join('|')==='Client alias=ALD|Sector=Retail & display|Status=Active|Account owner=Sam|Primary contact=Robin Chen · robin@alder.example|Note=Prefers a call on Mondays.', kv().join('|'));
  ok('the sector sits under the name', txt(q('#rec .rec-top .mut'))==='Retail & display');
  ok('an active client carries no status chip', !q('#rec .rec-top .chip'));
  open('Common Ground');
  ok('a prospect is marked in the header and in the list', txt(q('#rec .rec-top .chip'))==='Prospect'&&txt(q('#list .row[aria-current="true"] .chip'))==='Prospect');
  ok('empty details read as a dash, and an empty note isn\'t listed', kv().includes('Sector=—')&&kv().includes('Account owner=—')&&!kv().some(x=>/^Note=/.test(x)), kv().join('|'));

  sec('C4: the status filter');
  ok('the filter offers All statuses, Active, Prospect, Inactive (and v1.75.0\'s Sample)', qa('#cstatus option').map(txt).join('|')==='All statuses|Active|Prospect|Inactive|Sample');
  const rows=()=>qa('#list .row b').map(txt).join('|');
  ok('it starts on all three clients', rows()==='Alder Studio|Common Ground|Old Mill', rows());
  pick(q('#cstatus'),'inactive');ok('Inactive keeps the inactive one', rows()==='Old Mill', rows());
  pick(q('#cstatus'),'');ok('Active keeps the one with no status', rows()==='Alder Studio', rows());
  pick(q('#cstatus'),'prospect');ok('Prospect keeps the prospect', rows()==='Common Ground', rows());
  pick(q('#cstatus'),'all');

  sec('C3: the editor');
  open('Alder Studio');click(q('#edit'));
  ok('fields: name, alias, sector, status, account owner, note', labels().join('|')==='Client name|Client alias|Sector|Status|Account owner|Note', labels().join('|'));
  ok('they open on what the client has', q('#ce-sector').value==='Retail & display'&&q('#ce-status').value===''&&q('#ce-owner').value==='s1'&&q('#ce-note').value==='Prefers a call on Mondays.');
  ok('the account owner is picked from People', qa('#ce-owner option').map(txt).join('|')==='No one|Kim Ng|Sam', qa('#ce-owner option').map(txt).join('|'));
  type(q('#ce-sector'),'Museums');pick(q('#ce-status'),'prospect');pick(q('#ce-owner'),'s2');type(q('#ce-note'),'New note');
  click(q('#ce-save'));await wait(200);
  const cw=writes(/ShopTimeline_Clients\/items\/7/).pop();
  ok('the save writes sector, status, the owner\'s name and ID, and the note', !!cw&&cw.method==='PATCH'&&cw.body.sector==='Museums'&&cw.body.status==='prospect'
    &&cw.body.accountOwner==='Kim Ng'&&cw.body.accountOwnerId==='s2'&&cw.body.note==='New note', cw&&JSON.stringify(cw.body));
  ok('the record shows them', kv().includes('Sector=Museums')&&kv().includes('Status=Prospect')&&kv().includes('Account owner=Kim Ng'), kv().join('|'));
  undo();await wait(400);
  const back=writes(/ShopTimeline_Clients\/items\/7/).pop();
  ok('Undo puts every field back', back.body.sector==='Retail & display'&&back.body.status===''&&back.body.accountOwnerId==='s1', JSON.stringify(back.body));

  sec('C5: Archive instead of Remove');
  click(q('#edit'));
  ok('an active client offers Archive client, not Remove', txt(q('#ce-arch'))==='Archive client'&&!q('#ce-del'));
  const before=writes().length;
  click(q('#ce-arch'));await wait(200);
  const aw=writes(/ShopTimeline_Clients/).pop();
  ok('Archive makes it inactive and deletes nothing', aw.method==='PATCH'&&aw.body.status==='inactive'&&!writes().slice(before).some(c=>c.method==='DELETE'), JSON.stringify(aw.body));
  ok('it stays on the list, marked Inactive, with its projects', txt(q('#list .row[aria-current="true"] .chip'))==='Inactive'&&secs().includes('Current projects'));
  click(q('#edit'));
  ok('an inactive client offers Remove client…, for one added by mistake', !!q('#ce-del')&&!q('#ce-arch'));
  click(q('#ce-cancel'));
  undo();await wait(400);
  ok('Undo brings it back to active', writes(/ShopTimeline_Clients\/items\/7/).pop().body.status===''&&!q('#list .row[aria-current="true"] .chip'));

  sec('C7: contacts');
  ok('the record has a Contacts section, after Details', secs().join('|')==='Details|Contacts|Current projects|Project history', secs().join('|'));
  const crow=()=>qa('#contacts tbody tr').map(tr=>[...tr.children].map(txt).join(' / '));
  ok('it lists name, role, email and phone, the primary contact first', qa('#contacts th').map(txt).join('|')==='Name|Role|Email|Phone'
    &&crow().join(' ; ')==='Robin Chen Primary / Creative director / robin@alder.example / 555-555-0101 ; Ana Ruiz / Producer / ana@alder.example / —', crow().join(' ; '));
  ok('an email is a mail link', q('#contacts a').getAttribute('href')==='mailto:robin@alder.example');
  click(q('#add-contact'));
  ok('the contact form: Name, Role, Email, Phone, Primary contact', labels().join('|')==='Name|Role|Email|Phone|Primary contact', labels().join('|'));
  click(q('#ct-save'));
  ok('a contact needs a name', /Give the contact a name first/.test(txt(q('#toasts')))&&!!q('#ct-name'));
  type(q('#ct-name'),'Jo Park');type(q('#ct-role'),'Buyer');type(q('#ct-email'),'jo@alder.example');type(q('#ct-phone'),'555-555-0102');
  click(q('#ct-save'));await wait(200);
  const cp=writes(/SystemsTemp_Contacts/).find(c=>c.method==='POST');
  ok('a new contact is created on the contacts list, tied to the client by its ID',
    !!cp&&JSON.stringify(cp.body.fields)===JSON.stringify({Title:'Jo Park',clientId:7,role:'Buyer',email:'jo@alder.example',phone:'555-555-0102',primary:false}), cp&&JSON.stringify(cp.body));
  ok('…and joins the list', crow().some(r=>/^Jo Park \/ Buyer/.test(r)), crow().join(' ; '));
  undo();await wait(500);
  ok('Undo removes the new contact', writes(/SystemsTemp_Contacts/).some(c=>c.method==='DELETE')&&!crow().some(r=>/^Jo Park/.test(r)), crow().join(' ; '));
  click(qa('#contacts button.link').find(b=>txt(b)==='Ana Ruiz'));
  ok('a contact\'s name opens it for editing', q('#ct-name').value==='Ana Ruiz'&&txt(q('#rec h2'))==='Ana Ruiz');

  sec('C8: one primary contact per client');
  click(q('#ct-primary'));q('#ct-primary').checked=true;q('#ct-primary').dispatchEvent(new W.Event('change',{bubbles:true}));
  click(q('#ct-save'));await wait(300);
  const ups=writes(/SystemsTemp_Contacts\/items\/(21|22)\/fields/).slice(-2);
  ok('making Ana primary saves her as primary', ups.some(c=>/items\/22\//.test(c.url)&&c.body.primary===true), JSON.stringify(ups.map(c=>[c.url.slice(-14),c.body])));
  ok('…and takes it from Robin, in the list too', ups.some(c=>/items\/21\//.test(c.url)&&c.body.primary===false));
  ok('only one contact is marked Primary', qa('#contacts .chip').length===1&&/^Ana Ruiz Primary/.test(crow()[0]), crow().join(' ; '));
  ok('the client\'s details name the new primary contact', kv().includes('Primary contact=Ana Ruiz · ana@alder.example'), kv().join('|'));
  ok('another client\'s primary contact is untouched', !writes(/SystemsTemp_Contacts\/items\/23/).length);
  undo();await wait(500);
  ok('Undo gives it back to Robin', /^Robin Chen Primary/.test(crow()[0])&&qa('#contacts .chip').length===1, crow().join(' ; '));
  click(qa('#contacts button.link').find(b=>txt(b)==='Ana Ruiz'));click(q('#ct-del'));await wait(200);
  ok('Remove deletes the contact', writes(/SystemsTemp_Contacts\/items\/22$/).some(c=>c.method==='DELETE')&&crow().length===1, crow().join(' ; '));

  sec('C9: the rows on a client\'s record open the project\'s record');
  ok('a current project opens its record in Office', q('#rec .projs a.proj').getAttribute('href')==='#/project/p1'&&/Open project →/.test(txt(q('#rec .projs a.proj'))));
  const hist=qa('#rec .sec').find(s=>txt(s.querySelector('h3'))==='Project history');
  ok('a finished project too', hist.querySelector('tbody a').getAttribute('href')==='#/project/p3');

  sec('C10: no money field');
  const sent=writes().flatMap(c=>Object.keys((c.body&&(c.body.fields||c.body))||{}));
  ok('nothing Office saved is a price, cost, budget, value or amount', sent.length>0&&!sent.some(k=>/price|cost(?!.?code)|budget|value|amount|invoice|margin|paid|billed/i.test(k)), [...new Set(sent)].join(', '));

  sec('C7: the contacts list not there yet');
  {const B=await page({contacts:false});
    B.open('Alder Studio');
    ok('with the columns but no contacts list: the details show, with no Contacts section and no Primary contact line',
      B.kv().includes('Sector=Retail & display')&&!B.secs().includes('Contacts')&&!B.kv().some(x=>/^Primary contact=/.test(x)), B.kv().join('|'));}

  sec('From the code review');
  {const B=await page();
    B.open('Alder Studio');B.click(B.q('#edit'));B.type(B.q('#ce-name'),'');B.click(B.q('#ce-arch'));
    B.type(B.q('#ce-name'),'Alder Studio');B.click(B.q('#ce-save'));await wait(200);
    const w=B.writes(/ShopTimeline_Clients\/items\/7/).pop();
    ok('Archive refused for want of a name archives nothing on the next Save', !w||w.body.status!=='inactive', w&&JSON.stringify(w.body));
    const src=fs.readFileSync(APP,'utf8');
    ok('only a missing contacts list is quiet; any other read failure says so', /if\(!\/SharePoint 404\/\.test\(String\(e&&e\.message\)\)\)toast\('Couldn\\'t read '\+what/.test(src)&&src.includes("readTemp(readContacts,'the clients\\' contacts')"));
    ok('a new contact undone before its save landed is never created by a retry', src.includes("if(!row.spId){if(!CONTACTS.includes(row))return;"));
    ok('past-project and contact saves reach SharePoint in the order they were made', src.includes('const run=PAST_CHAIN.then(()=>call());PAST_CHAIN=run.catch(()=>{});'));}

  sec('C6: Timeline\'s client picker');
  {const T=boot(FILE,{url:'https://example.github.io/Project-Scheduler/timeline/#/project/p1',clientsList:true,now:'2026-12-03',
      data:{clients:JSON.parse(JSON.stringify(clients)),projects,tasks:[],staff:[SAM],todos:[]}}).window;
    await wait(1500);
    const opts=()=>[...T.document.querySelectorAll('#pp-client option')].map(o=>o.textContent);
    ok('an inactive client isn\'t offered on a project', opts().length>0&&!opts().some(o=>/Old Mill/.test(o)), opts().join(' | '));
    ok('…but a prospect and an active one are', opts().some(o=>/Common Ground/.test(o))&&opts().some(o=>/Alder Studio/.test(o)));
    T.location.hash='#/project/p9';T.dispatchEvent(new T.HashChangeEvent('hashchange'));await wait(400);
    ok('a project that already carries the inactive client keeps it selected', opts().some(o=>/Old Mill/.test(o))&&/Old Mill/.test(T.document.querySelector('#pp-client').selectedOptions[0].textContent), opts().join(' | '));}
}
