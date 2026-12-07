/* Boot Timeline_XX.html in jsdom with MSAL + fetch stubbed.
   Returns {win,doc,ST-ish accessors} once the app script has run. */
const fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');

/* item 80: every suite runs on one virtual "today", in this process and in the app's
   window, so no suite rots as real time moves on (items 77, 79). The clock still ticks;
   it just starts there. Noon local, the app's own DST-safe convention. A suite whose
   demo data needs another day passes opts.now. To hunt date bugs, run the whole set on
   another day: TEST_TODAY=2027-02-15 npm test */
const TODAY=process.env.TEST_TODAY||'2026-11-10';
function shiftDate(D,ymd){
  const off=new D(ymd+'T12:00:00').getTime()-D.now();
  return class extends D{constructor(...a){a.length?super(...a):super(D.now()+off);}static now(){return D.now()+off;}};
}
global.Date=shiftDate(Date,TODAY);

/* Item 85: a Timeline page loads common/ (MSAL, the shared core, the shared styles) by tag.
   jsdom loads no files, so the harness inlines them where their tags sit: the build boots,
   and `src` reads, as the one file did before the split. They come from the repo's common/
   whatever the page's path, so a suite's temp copy of a build still finds them. Function
   replacers, so a `$` in the shared code is never read as a replacement pattern. */
const COMMON=path.join(__dirname,'..','common');
function inlineCommon(html){
  return html
    .replace(/<link rel="stylesheet" href="(?:\.\.\/)?common\/common\.css(?:\?v=[^"]*)?">/, /* item 124: the Systems page's are common/ */
      ()=>'<style>'+fs.readFileSync(path.join(COMMON,'common.css'),'utf8')+'</style>')
    .replace(/<script src="(?:\.\.\/)?common\/common\.js(?:\?v=[^"]*)?"><\/script>/,
      ()=>'<script>'+fs.readFileSync(path.join(COMMON,'common.js'),'utf8')+'</script>');
}

function boot(file,opts){
  opts=opts||{};
  let html=inlineCommon(fs.readFileSync(file,'utf8'));
  // strip the external msal script tag; we inject a stub instead
  html=html.replace(/<script src="(?:(?:\.\.\/)?common\/)?msal-browser\.min\.js"><\/script>/,()=>'<script>'+msalStub()+'</script>');

  /* item 45: Office opens on its Overview page. The suites written before it open the Clients
     page, as they always did, unless they name a page (a #…) or ask for the home page. */
  let url=opts.url||'https://example.github.io/shop-timeline/';
  if(/office[\\/]index\.html$/.test(file)&&!url.includes('#')&&!opts.officeHome)url+='#/clients';
  const dom=new JSDOM(html,{
    runScripts:'dangerously',
    pretendToBeVisual:true,
    url,
    beforeParse(win){
      const f=makeFetch(opts.data||{projects:[],tasks:[],todos:[]},opts);
      win.fetch=f;
      win.__spCalls=f.calls;   /* every Graph request, for round-trip assertions */
      win.requestAnimationFrame=cb=>setTimeout(()=>cb(Date.now()),0);
      win.cancelAnimationFrame=id=>clearTimeout(id);
      win.confirm=()=>true;
      /* jsdom has no modal <dialog>: open and close it by its attribute, as a browser would */
      {const D=win.HTMLDialogElement&&win.HTMLDialogElement.prototype;if(D&&!D.showModal){
        D.showModal=function(){this.setAttribute('open','');};
        D.close=function(){if(!this.hasAttribute('open'))return;this.removeAttribute('open');this.dispatchEvent(new win.Event('close'));};}}
      win.alert=()=>{};
      win.scrollTo=()=>{};
      win.getComputedStyle=win.getComputedStyle||(()=>({}));
      /* REV74: the first-run coach-mark tour would otherwise auto-open inside every
         suite and swallow keyboard events. Suites that test it pass coachFirstRun. */
      if(!opts.coachFirstRun)win.localStorage.setItem('shopTimelineCoachSeen','1');
      if(opts.signedOut)win.__msalSignedOut=win.__msalBlockPopup=true; /* item 124 */
      /* V4: suites can pre-seed localStorage to test what a reload picks up */
      if(opts.localStorage)for(const k in opts.localStorage)win.localStorage.setItem(k,opts.localStorage[k]);
      /* items 77, 80: the app's clock starts on the suite's day (opts.now) or the shared
         one, 'YYYY-MM-DD'. */
      win.Date=shiftDate(win.Date,opts.now||TODAY);
    }
  });
  return dom;
}

function msalStub(){
  return `window.msal={PublicClientApplication:function(cfg){
    this.cfg=cfg;
    /* item 124: opts.signedOut starts with no account and a blocked popup; a suite clears
       window.__msalBlockPopup to let the next popup through */
    this.getAllAccounts=()=>window.__msalSignedOut?[]:[{username:'user@example.com',name:'Sam'}];
    this.setActiveAccount=()=>{};
    this.loginPopup=async()=>{if(window.__msalBlockPopup)throw new Error('popup_window_error');return {account:{username:'user@example.com'}};};
    this.acquireTokenSilent=async()=>({accessToken:'tok'});
    this.acquireTokenPopup=async()=>({accessToken:'tok'});
    this.ssoSilent=async()=>({account:{username:'user@example.com'}}); /* v1.51.3: the silent heal */
  }};`;
}

function makeFetch(data,opts){
  const calls=[];
  const listNames={projects:'ShopTimeline_Projects',tasks:'ShopTimeline_Tasks',
                   staff:'ShopTimeline_Staff',todos:'ShopTimeline_Tasks2',
                   events:'ShopTimeline_Events',clients:'ShopTimeline_Clients'};
  const fn=async function(url,init){
    calls.push({url:String(url),init,
      body:(init&&init.body)?JSON.parse(init.body):null,
      method:(init&&init.method)||'GET'});
    const u=String(url);
    const ok=(body)=>({ok:true,status:200,json:async()=>body,text:async()=>JSON.stringify(body)});
    const fail=(code)=>({ok:false,status:code,json:async()=>({}),text:async()=>'not found'});
    if(/\/sites\/[^/]+:\//.test(u)&&!/\/lists\//.test(u))return ok({id:'SITE1'});
    /* v1.52.0 (item 28): opts.columns names a list's columns ({ShopTimeline_Projects:['refs']})
       for the app's column probes; any list not named falls through as before */
    if(opts.columns)for(const l in opts.columns)
      if(u.includes('/lists/'+encodeURIComponent(l)+'/columns'))return ok({value:opts.columns[l].map(name=>({name}))});
    if(u.includes(listNames.todos)){
      if(opts.todosList)return ok({value:(data.todos||[]).map(toItem)});
      return fail(404);
    }
    if(u.includes(listNames.events)){
      if(opts.eventsList)return ok({value:(data.events||[]).map(toItem)});
      return fail(404);
    }
    if(u.includes(listNames.clients)){
      if(opts.clientsList)return ok({value:(data.clients||[]).map(toItem)});
      return fail(404);
    }
    /* item 105: a client's contacts (one of v2's temporary lists) — read when opts.contactsList,
       else the list is missing; a new row gets an item ID, as from SharePoint */
    if(u.includes('SystemsTemp_Contacts')){
      if(!opts.contactsList)return fail(404);
      return init&&init.method==='POST'?ok({id:'c'+calls.length}):ok({value:(data.contacts||[]).map(toItem)});
    }
    /* item 45: job leads (another temporary list): read when opts.leadsList, else missing */
    if(u.includes('SystemsTemp_Leads')){
      if(!opts.leadsList)return fail(404);
      return init&&init.method==='POST'?ok({id:String(700+calls.length)}):ok({value:(data.leads||[]).map(toItem)});
    }
    /* item 44: estimates, one row per revision (another temporary list) */
    if(u.includes('SystemsTemp_Estimates')){
      if(!opts.estimatesList)return fail(404);
      return init&&init.method==='POST'?ok({id:String(800+calls.length)}):ok({value:(data.estimates||[]).map(toItem)});
    }
    /* items 42, 43: the cost codes and the handoffs (opts.openingLists); a created code and a
       created project are remembered, so the next read finds them. opts.codeTaken: the first
       code asked for was issued to someone else a moment before. */
    if(u.includes('SystemsTemp_CostCodes')||u.includes('SystemsTemp_Handoffs')){
      if(!opts.openingLists)return fail(404);
      const k=u.includes('CostCodes')?'codes':'handoffs';data[k]=data[k]||[];
      if(!init||!init.method||init.method==='GET')return ok({value:data[k].map(toItem)});
      if(init.method!=='POST')return ok({});
      const f=JSON.parse(init.body).fields;
      if(k==='codes'&&(data.codes.some(c=>c.Title===f.Title)||opts.codeTaken)){
        if(opts.codeTaken){opts.codeTaken=false;data.codes.push({__id:'c-other',Title:f.Title,alias:f.alias,sequence:f.sequence,leadId:'someone-else'});}
        return fail(409);}
      const id=String(900+calls.length);data[k].push({...f,__id:id});return ok({id});
    }
    if(opts.openingLists&&u.includes(listNames.projects)&&init&&init.method==='POST'){
      if(opts.projectFails){opts.projectFails=false;return fail(500);}
      const id=String(900+calls.length);data.projects.push({...JSON.parse(init.body).fields,__id:id});return ok({id});}
    /* item 11: the activity log (opts.activityList) */
    if(u.includes('SystemsTemp_Activity')){
      if(!opts.activityList)return fail(404);
      return init&&init.method==='POST'?ok({id:String(950+calls.length)}):ok({value:(data.activity||[]).map(toItem)});
    }
    /* item 135: the Sample client's budget and invoices (opts.moneyList); a created row is remembered */
    if(u.includes('SystemsTemp_ProjectMoney')){
      if(!opts.moneyList)return fail(404);
      data.money=data.money||[];
      if(!init||!init.method||init.method==='GET')return ok({value:data.money.map(toItem)});
      if(init.method!=='POST')return ok({});
      const id=String(500+calls.length);data.money.push({...JSON.parse(init.body).fields,__id:id});return ok({id});
    }
    /* item 129: People's checklists (opts.checklistsList); a created line is remembered, so the
       next read finds it */
    if(u.includes('SystemsTemp_Checklists')){
      if(!opts.checklistsList)return fail(404);
      data.checklists=data.checklists||[];
      if(!init||!init.method||init.method==='GET')return ok({value:data.checklists.map(toItem)});
      if(init.method!=='POST')return ok({});
      const id=String(600+calls.length);data.checklists.push({...JSON.parse(init.body).fields,__id:id});return ok({id});
    }
    /* item 93: the Clients app's past projects — read when opts.pastList, else the list is missing */
    if(u.includes('ShopTimeline_PastProjects')){
      if(!opts.pastList)return fail(404);
      return init&&init.method==='POST'?ok({id:'91'}):ok({value:(data.past||[]).map(toItem)});
    }
    if(u.includes('/teams/')){
      /* Team membership (5b). Raw Graph member objects, not list items. */
      if(opts.teamMembers)return ok({value:data.teamMembers||[]});
      return fail(403);
    }
    /* v1.49.0: Config rows ({Title,value}) when a suite seeds data.config; else the empty list */
    if(u.includes('ShopTimeline_Config')&&data.config&&(!init||!init.method))return ok({value:data.config.map(toItem)});
    /* v1.62.0 (item 87): a new Staff row gets an item id, as from SharePoint, so a later removal
       has a row to DELETE (the People app skips a row that was never created) */
    if(u.includes(listNames.staff)&&init&&init.method==='POST')return ok({id:'new'+calls.length,value:[]});
    if(u.includes(listNames.staff))return ok({value:(data.staff||[]).map(toItem)});
    if(u.includes(listNames.projects))return ok({value:(data.projects||[]).map(toItem)});
    if(u.includes(listNames.tasks))return ok({value:(data.tasks||[]).map(toItem)});
    return ok({value:[]});
  };
  fn.calls=calls;
  return fn;
  function toItem(f,i){return {id:f.__id||'sp'+i,fields:f, /* __id: a suite's own item ID (item 93: numeric, like SharePoint's) */
    lastModifiedBy:{user:{displayName:'Sam'}},lastModifiedDateTime:'2026-07-30T12:00:00Z'};}
}

/* Item 60: what every suite shares — the build under test and its source text, the PASS/FAIL
   lines, and the summary + exit code (non-zero on any FAIL) that run.js and CI read. */
function suite(){
  const FILE=process.argv[2]||'timeline/index.html';
  let pass=0,fail=0;
  /* item 78: normalize line endings — a Windows checkout (core.autocrlf) puts \r\n on disk,
     and the suites' source regexes match \{\n, so three suites failed locally but not in CI.
     Same trick test-todo.js already uses on TODO.md. */
  /* item 85: `src` is the build with common/ inlined (what boots); `raw` is the file as served. */
  const raw=fs.readFileSync(FILE,'utf8').replace(/\r\n/g,'\n');
  return {FILE,raw,src:inlineCommon(raw).replace(/\r\n/g,'\n'),
    ok(n,c,x){if(c){pass++;console.log('  PASS  '+n);}else{fail++;console.log('  FAIL  '+n+(x?'   ('+x+')':''));}},
    done(){console.log('\n'+'-'.repeat(46));console.log('  '+pass+' passed, '+fail+' failed   ['+FILE+']');process.exit(fail?1:0);}};
}

/* Item 87 (v1.62.0): the People app, people/, booted on the same stubs. A suite that tested
   Timeline's People page boots this beside Timeline, with the same data, and finds the same
   element ids. The to-do list is on unless the suite says otherwise. */
function bootPeople(opts){
  opts=opts||{};
  return boot(path.join(__dirname,'..','people','index.html'),
    {todosList:true,...opts,url:opts.url||'https://example.github.io/Project-Scheduler/people/'});
}

module.exports={boot,bootPeople,suite};
