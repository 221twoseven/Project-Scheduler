/* v1.63.0 — item 95, more detail on a past project (owner, 2026-11-30: "Description, venue,
   and project folder link"; the folder is a location on the server drive, named with no drive
   letter; "Wording OK").
   R1 the columns missing: no new fields, nothing new written · R2 the editor's new fields, in
   the owner's words · R3 saved to description, venue, folderPath · R4 a past project's name opens
   its Project Details · R5 empty ones aren't listed · R6 Copy puts the location on the
   clipboard; a refused copy selects it · R7 Edit project, and back to the details · R8 only the
   columns the list has are shown and written.
   Run: node tests/test-v1630.js timeline/index.html  (or via tests/run.js) */
const path=require('path');
const {boot,suite}=require('./harness');
const {ok,done}=suite();
const APP=path.join(__dirname,'..','office','index.html');
const sec=t=>console.log('\n'+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const clients=[{__id:'7',Title:'Alder Studio',field_2:'ALD'}];
const past=[
  {__id:'3',Title:'Old storefront',clientId:7,jobCode:'ALD-005',startDate:'2019-04-01T05:00:00Z',endDate:'2019-06-14T05:00:00Z',team:'PM Jo Day',
    description:'Storefront build-out\nwith signage',venue:'12 Main St',folderPath:'\\\\server\\Projects\\Old storefront'},
  {__id:'4',Title:'Mural',clientId:7}];
const SAM={appId:'s1',Title:'Sam',email:'user@example.com',depts:'[]',ooo:'[]',admin:'1'};
const ALL=['Title','clientId','jobCode','team','startDate','endDate','description','venue','folderPath'];

(async()=>{try{await run();}catch(e){ok('suite threw: '+(e&&e.stack||e),false);}done();})();

async function page(cols){
  const W=boot(APP,{url:'https://example.github.io/Project-Scheduler/office/',clientsList:true,pastList:true,now:'2026-11-30',
    columns:cols?{ShopTimeline_PastProjects:cols}:undefined,data:{clients,projects:[],tasks:[],staff:[SAM],past}}).window;
  const d=W.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],txt=el=>el?el.textContent.trim():'';
  const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const type=(el,v)=>{el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));};
  const hist=()=>qa('#rec .sec').find(s=>txt(s.querySelector('h3'))==='Project history');
  const open=name=>click([...hist().querySelectorAll('tbody button.link')].find(b=>txt(b)===name));
  const kv=()=>{const dl=q('#rec dl.kv');return dl?[...dl.querySelectorAll('dt')].map(dt=>txt(dt)+'='+txt(dt.nextElementSibling)):[];};
  const calls=()=>W.__spCalls.filter(c=>/ShopTimeline_PastProjects\/items/.test(c.url)&&c.method!=='GET');
  await wait(1500);
  click(qa('#list .row').find(r=>txt(r.querySelector('b'))==='Alder Studio'));
  return {W,q,qa,txt,click,type,hist,open,kv,calls};
}

async function run(){
  sec('R1: the columns not on the list yet');
  {const A=await page(null);
    A.click(A.q('#add-past'));
    ok('the form keeps its five fields', A.qa('#rec .field > span').map(A.txt).join('|')==='Project name|Cost code|Started|Finished|Team', A.qa('#rec .field > span').map(A.txt).join('|'));
    A.type(A.q('#pe-name'),'Kiosk');A.click(A.q('#pe-save'));await wait(200);
    const post=A.calls().find(c=>c.method==='POST');
    ok('nothing new is written (a missing column would fail the save)', !!post&&!('description' in post.body.fields)&&!('venue' in post.body.fields)&&!('folderPath' in post.body.fields), post&&JSON.stringify(post.body.fields));
    A.open('Old storefront');
    ok('…but what the row has still shows', A.kv().includes('Venue=12 Main St'), A.kv().join(' | '));}

  const A=await page(ALL),{W,q,qa,txt,click,type,hist,open,kv,calls}=A;

  sec('R4: the history has no tag');
  ok('the history has no "Before Timeline" tag', !/Before Timeline/.test(txt(hist())));

  sec('R2: the editor');
  click(q('#add-past'));
  ok('fields: Project name, Cost code, Started, Finished, Venue, Team, Description, Project folder',
    qa('#rec .field > span').map(txt).join('|')==='Project name|Cost code|Started|Finished|Venue|Team|Description|Project folder', qa('#rec .field > span').map(txt).join('|'));
  ok('hints: "Venue or address", "What the job was", "The folder\'s location"',
    q('#pe-venue').placeholder==='Venue or address'&&q('#pe-desc').placeholder==='What the job was'&&q('#pe-folder').placeholder==='The folder\'s location');
  ok('Description is a box; Venue and Project folder are lines', q('#pe-desc').tagName==='TEXTAREA'&&q('#pe-venue').tagName==='INPUT'&&q('#pe-folder').tagName==='INPUT');

  sec('R3: saved to the new columns');
  type(q('#pe-name'),'Lobby desk');type(q('#pe-venue'),' Pier 4 ');type(q('#pe-desc'),'Reception desk ');type(q('#pe-folder'),' \\\\server\\Projects\\Lobby desk ');
  click(q('#pe-save'));await wait(200);
  const post=calls().find(c=>c.method==='POST');
  ok('POSTed as description, venue, folderPath, trimmed',
    !!post&&post.body.fields.description==='Reception desk'&&post.body.fields.venue==='Pier 4'&&post.body.fields.folderPath==='\\\\server\\Projects\\Lobby desk', post&&JSON.stringify(post.body.fields));
  ok('a new one goes back to the client\'s record', !!hist());

  sec('R4: Project Details');
  open('Old storefront');
  ok('only looking holds no update back', W.eval('updBusy()')===false);
  ok('the name heads it, with the client under it', txt(q('#rec h2'))==='Old storefront'&&txt(q('#rec .rec-top .mut'))==='Alder Studio');
  ok('"Project Details", with "Edit project"', txt(q('#rec .sec-h h3'))==='Project Details'&&txt(q('#pv-edit'))==='Edit project');
  ok('Cost code, Dates, Venue, Team, Description, Project folder, in that order',
    kv().map(s=>s.split('=')[0]).join('|')==='Cost code|Dates|Venue|Team|Description|Project folder', kv().join(' | '));
  ok('their values', kv().slice(0,4).join('|')==='Cost code=ALD-005|Dates=Apr 1 – Jun 14, 2019|Venue=12 Main St|Team=PM Jo Day', kv().join(' | '));
  ok('the description keeps its line breaks', q('#rec dd.pre').textContent==='Storefront build-out\nwith signage');
  ok('the folder\'s location as text, with Copy; no link', txt(q('#pv-path'))==='\\\\server\\Projects\\Old storefront'&&txt(q('#pv-copy'))==='Copy'&&!q('#rec dl a'));
  ok('"Back to Alder Studio" returns to the client, focus on the project it left', txt(q('#pv-back'))==='Back to Alder Studio'&&(click(q('#pv-back')),!!hist())&&W.document.activeElement.dataset.past==='3');

  sec('R5: empty ones aren\'t listed');
  open('Mural');
  ok('Cost code, Dates and Team read as a dash; no Venue, Description or folder',
    kv().join('|')==='Cost code=—|Dates=—|Team=—'&&!q('#pv-copy'), kv().join(' | '));
  click(q('#pv-back'));

  sec('R6: Copy');
  open('Old storefront');
  let copied=null;Object.defineProperty(W.navigator,'clipboard',{configurable:true,value:{writeText:t=>{copied=t;return Promise.resolve();}}});
  click(q('#pv-copy'));await wait(50);
  ok('the location goes on the clipboard: "Folder location copied. Paste it into File Explorer."',
    copied==='\\\\server\\Projects\\Old storefront'&&/Folder location copied\. Paste it into File Explorer\./.test(txt(q('#toasts'))), copied);
  Object.defineProperty(W.navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}});
  click(q('#pv-copy'));await wait(50);
  ok('a refused copy selects the location and says press Ctrl+C',
    String(W.getSelection())==='\\\\server\\Projects\\Old storefront'&&/The location is selected: press Ctrl\+C\./.test(txt(q('#toasts'))), String(W.getSelection()));

  sec('R7: Edit project');
  click(q('#pv-edit'));
  ok('the form, filled in', q('#pe-name').value==='Old storefront'&&q('#pe-venue').value==='12 Main St'&&q('#pe-desc').value==='Storefront build-out\nwith signage'&&q('#pe-folder').value==='\\\\server\\Projects\\Old storefront');
  click(q('#pe-cancel'));
  ok('Cancel goes back to the details', txt(q('#rec .sec-h h3'))==='Project Details');
  click(q('#pv-edit'));type(q('#pe-venue'),'14 Main St');click(q('#pe-save'));await wait(200);
  const patch=calls().find(c=>c.method==='PATCH');
  ok('PATCHes the row with the new venue', !!patch&&/\/items\/3\/fields$/.test(patch.url)&&patch.body.venue==='14 Main St'&&patch.body.folderPath==='\\\\server\\Projects\\Old storefront', patch&&JSON.stringify(patch.body));
  ok('Save goes back to the details, changed', txt(q('#rec .sec-h h3'))==='Project Details'&&kv().includes('Venue=14 Main St'), kv().join(' | '));
  click(q('#pv-edit'));W.confirm=()=>true;click(q('#pe-del'));await wait(200);
  ok('Remove from there goes back to the client', !!hist()&&!/Old storefront/.test(txt(hist())));

  sec('R8: only the columns the list has');
  {const B=await page(['Title','clientId','jobCode','team','startDate','endDate','venue']);
    B.click(B.q('#add-past'));
    ok('Venue only', B.qa('#rec .field > span').map(B.txt).join('|')==='Project name|Cost code|Started|Finished|Venue|Team', B.qa('#rec .field > span').map(B.txt).join('|'));
    B.type(B.q('#pe-name'),'Bench');B.type(B.q('#pe-venue'),'Park');B.click(B.q('#pe-save'));await wait(200);
    const p=B.calls().find(c=>c.method==='POST');
    ok('…and only venue is written', !!p&&p.body.fields.venue==='Park'&&!('description' in p.body.fields)&&!('folderPath' in p.body.fields), p&&JSON.stringify(p.body.fields));}
}
