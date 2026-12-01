/* Item 88 — the old address. After the rename to Systems, tools/old-address/ is published as
   the Project-Scheduler stub repository's index.html and 404.html.
   R1 any old link goes to the same page under /Systems/, query and route kept · R2 a sign-in
   reply stays put · R3 it names the running release in the form an open tab's update check
   reads, so "Ask everyone to reload" moves old tabs · R4 the two files are the same page.
   Run: node tests/test-old-address.js timeline/index.html  (or via tests/run.js) */
const fs=require('fs'),path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {raw,ok,done}=require('./harness').suite();
const DIR=path.join(__dirname,'..','tools','old-address');
const page=fs.readFileSync(path.join(DIR,'index.html'),'utf8');

/* jsdom can't navigate, so the page's own link (set to where it sends you) stands for it;
   a sign-in reply is recognised by the navigation never being attempted. */
function open(url){
  let tried=false;const vc=new VirtualConsole();
  vc.on('jsdomError',e=>{if(/navigation/i.test(e.message))tried=true;});
  const d=new JSDOM(page,{url,runScripts:'dangerously',virtualConsole:vc}).window.document;
  return {get to(){return d.getElementById('to').getAttribute('href');},tried:()=>tried};
}
const H='https://221twoseven.github.io';

(async()=>{
  const cases=[
    ['/Project-Scheduler/','/Systems/'],
    ['/Project-Scheduler','/Systems/'],
    ['/Project-Scheduler/timeline/?x=1#/project/5','/Systems/timeline/?x=1#/project/5'],
    ['/Project-Scheduler/#/project/5','/Systems/#/project/5'],
    ['/Project-Scheduler/preview/office/','/Systems/preview/office/'],
    ['/Project-Scheduler/people/index.html','/Systems/people/index.html']];
  for(const [from,to] of cases){
    const p=open(H+from);await new Promise(r=>setTimeout(r,0));
    ok('R1 '+from+' → '+to, p.to===to&&p.tried(), p.to);
  }
  {const p=open(H+'/Project-Scheduler/timeline/#code=abc&state=x');await new Promise(r=>setTimeout(r,0));
    ok('R2 a sign-in reply (#code=…) stays put', !p.tried());}
  {const p=open(H+'/Project-Scheduler/timeline/#error=access_denied');await new Promise(r=>setTimeout(r,0));
    ok('R2 a sign-in error (#error=…) stays put', !p.tried());}
  const ver=/const APP_VER='([^']+)'/.exec(raw)[1];
  const seen=/APP_VER\s*=\s*'(\d[^']*)'/.exec(page); /* updCheck's own regex (common/common.js) */
  ok('R3 names the running release, v'+ver+', as the update check reads it', !!seen&&seen[1]===ver, seen&&seen[1]);
  ok('R4 404.html is the same page', fs.readFileSync(path.join(DIR,'404.html'),'utf8')===page);
  done();
})();
