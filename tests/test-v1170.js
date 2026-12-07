/* v1.17.0 — the People-page round (owner, 2026-09-02 evening):
   1. HR title prefixes ("SFAB1 - Seasonal Fabricator") hidden on display
   2. Driver column (staff `driver`, tristate) — index ✓, detail row, editor box
   3. Permission-level filter beside the department filter
   4. Resizable index columns + list/detail split (persisted per browser)
   5. Poll repaints keep the index/detail scroll positions
   6. ↑↓ walk the index selection
   Run: node tests/test-v1170.js timeline/index.html  (or via tests/run.js) */
/* v1.62.0 (item 87): the People page is the People app now (people/); this suite boots it and
   reads its source. Timeline's own keyboard popover no longer lists ↑↓ (nothing there to walk). */
const {bootPeople,suite}=require('./harness');
const {raw:tsrc,ok,done}=suite();
const src=require('fs').readFileSync(require('path').join(__dirname,'..','people','index.html'),'utf8').replace(/\r\n/g,'\n');

const sec=t=>console.log('\n'+t);

const staff=[
 {appId:'s1',Title:'Sam',depts:JSON.stringify(['pm']),ooo:'[]',email:'user@example.com',role:'PM1 - Project Manager',admin:'dev',driver:'1'},
 {appId:'s2',Title:'Alex Reyes',depts:JSON.stringify(['fab']),ooo:'[]',email:'alex@example.com',role:'SFAB1 - Seasonal Fabricator',admin:'',driver:''},
 {appId:'s3',Title:'Bea Chen',depts:JSON.stringify(['td']),ooo:'[]',email:'bea@example.com',role:'TD2 - Technical Designer',admin:'1',feedbackRecipient:'1',driver:'1'},
 {appId:'s4',Title:'Cody Hall',depts:JSON.stringify(['fin']),ooo:'[]',email:'cody@example.com',role:'Co-Director of Finishing',admin:''}];

const dom=bootPeople({data:{projects:[],tasks:[],staff,todos:[]}});
const win=dom.window,doc=win.document,E=s=>win.eval(s);
const key=k=>doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const selName=()=>{const b=doc.querySelector('#cd-rows .cd-row.sel b');return b?b.textContent:'';};

setTimeout(main,1300);

function main(){
  sec('source markers');
  ok('grid columns read their widths from vars', /--cdc1,(minmax\(0,1\.05fr\)|\d+px)/.test(src)); /* v1.26.3 (#13): px fallbacks */
  ok('a repaint keeps the frame (so its scroll), rebuilding only the rows and the record',
     /if\(!document\.getElementById\('cd-rows'\)\)paintFrame\(\);/.test(src)); /* v1.62.0: was renderCompanyPage's scroll carry */
  ok('Timeline\'s KBD popover no longer teaches the arrows (they walk the People app\'s list)', /const KBD_CD=\[\['N','New project'\],\['⌘ Z','Undo'\],\['⌘ Y','Redo'\],\['Esc','Back to the timeline'\]\];/.test(tsrc));
  ok('driver rides the tristate mappers',(()=>{ /* item 61: a round trip, not the mapper's source text */
    const w=E("JSON.stringify([personToFields({id:'x',name:'A',depts:[],ooo:[],driver:true}),personToFields({id:'x',name:'A',depts:[],ooo:[],driver:false}),personToFields({id:'x',name:'A',depts:[],ooo:[]})])");
    const [on,off,none]=JSON.parse(w);
    const back=JSON.parse(E("JSON.stringify([fieldsToPerson({appId:'x',Title:'A',driver:'1'}).driver,fieldsToPerson({appId:'x',Title:'A',driver:''}).driver,fieldsToPerson({appId:'x',Title:'A'}).driver])"));
    return on.driver==='1'&&off.driver===''&&!('driver' in none)&&back[0]===true&&back[1]===false&&back[2]===null;})());
  ok('merge folds the driver flag', /driver:\(keep\.driver\|\|dup\.driver\)\?true/.test(src));

  setTimeout(()=>{
    sec('the index: seven columns, stripped titles, driver checks');
    ok('on the People page', !!doc.getElementById('cd-rows'));
    const v22=src.indexOf('cde-sched')>=0; /* v1.22.0 added Schedule after Status */
    const v43=src.indexOf('Office Extension')>=0; /* v1.43.0 added Office Extension after Phone */
    const v77=src.indexOf("['dept','Department']")>=0; /* v1.77.0 added Department and Engagement at the end, and stacked the record under the table */
    ok('header names the seven columns',
       [...doc.querySelectorAll('.cd-cols>span')].map(s=>s.textContent).join(',')==='Name,Title,'+(v77?'Department,Engagement,':'')+'Phone,'+(v43?'Office Extension,':'')+'Email,Perms,Driver,Status'+(v22?',Schedule':'')); /* 2026-12-07: the two new ones sit beside the name */
    ok('rows carry seven cells', doc.querySelector('.cd-row.pp7').children.length===(v77?11:v43?9:v22?8:7));
    const rowOf=n=>[...doc.querySelectorAll('#cd-rows .cd-row')].find(r=>r.querySelector('b').textContent.startsWith(n));
    ok('"SFAB1 - Seasonal Fabricator" reads as "Seasonal Fabricator"',
       rowOf('Alex').children[1].textContent==='Seasonal Fabricator');
    ok('a real hyphenated title is untouched',
       rowOf('Cody').children[1].textContent==='Co-Director of Finishing');
    ok('the stored role keeps its prefix', E("PEOPLE.find(p=>p.name==='Alex Reyes').role")==='SFAB1 - Seasonal Fabricator');
    ok('drivers get a check, others stay empty',
       rowOf('Bea').querySelector('.cd-drv').textContent==='✓'&&rowOf('Cody').querySelector('.cd-drv').textContent==='');

    sec('the permission filter');
    const pf=doc.getElementById('cd-perm');
    ok('the filter renders once the flag columns are live', !!pf);
    pf.value='admin';pf.dispatchEvent(new win.Event('change'));
    ok('Admins = the flagged rows (developers included)',
       [...doc.querySelectorAll('#cd-rows .cd-row b')].map(b=>b.textContent).join('|')==='Bea Chen|Sam');
    pf.value='viewer';pf.dispatchEvent(new win.Event('change'));
    ok('Viewers = everyone without the admin flag',
       [...doc.querySelectorAll('#cd-rows .cd-row b')].map(b=>b.textContent).join('|')==='Alex Reyes|Cody Hall');
    pf.value='all';pf.dispatchEvent(new win.Event('change'));

    sec('↑↓ walk the selection');
    doc.querySelector('#cd-rows .cd-row').click();
    key('ArrowDown');key('ArrowDown');
    ok('two Downs from the top land on the third row', selName()==='Cody Hall', selName());
    key('ArrowUp');
    ok('Up steps back', selName()==='Bea Chen', selName());
    key('ArrowUp');key('ArrowUp');key('ArrowUp');
    ok('Up clamps at the first row', selName()==='Alex Reyes', selName());

    sec('detail + editor carry the flag');
    ok('the record reads Driver as information', /Driver/.test(doc.getElementById('cd-detail').innerHTML));
    doc.getElementById('cdd-edit').click();
    const dv=doc.getElementById('cde-driver');
    ok('the editor has the Driver checkbox', !!dv&&dv.checked===false);
    dv.checked=true;dv.dispatchEvent(new win.Event('change'));
    doc.getElementById('cde-save').click();
    setTimeout(()=>{
      ok('saving writes driver through the tristate mapper',
         E("PEOPLE.find(p=>p.name==='Alex Reyes').driver")===true);
      /* staff PATCHes go to /items/{id}/fields with the fields object as the body */
      const patched=win.__spCalls.some(c=>c.method==='PATCH'&&/ShopTimeline_Staff/.test(c.url)&&c.body&&c.body.driver==='1');
      ok('…and the outgoing Graph PATCH carries driver:"1"', patched);

      sec('resizable columns and split (the testable core)');
      /* v1.17.1 regression gate: the grips must be <i> CHILDREN OF THE HEADER ROW —
         as spans inside the cells, the `.cd-cols span` rule out-specified `.cd-grip`
         and collapsed every grip to 0px wide (owner: "columns are not resizeable"). */
      ok('grips are header-row <i> elements, never cell spans',
         doc.querySelectorAll('.cd-cols>i.cd-grip').length===(v77?11:v43?9:v22?8:7)
         &&doc.querySelectorAll('.cd-cols span .cd-grip').length===0);
      const sp=doc.querySelector('.cd-cols>span');
      E("cdColDrag(new MouseEvent('mousedown',{clientX:100}),document.querySelector('.cd-cols>span'),0)");
      doc.dispatchEvent(new win.MouseEvent('mousemove',{clientX:160}));
      doc.dispatchEvent(new win.MouseEvent('mouseup'));
      ok('a header drag pins the column var',
         doc.querySelector('.cd-list').style.getPropertyValue('--cdc1')==='60px');
      ok('…and remembers it', win.localStorage.getItem(v77?'shopTimelineCdColW3':v43?'shopTimelineCdColW2':'shopTimelineCdColW')==='[60]'); /* 2026-12-07: the columns moved, so a third key */ /* v1.43.0: a new key, so widths saved for eight columns never land a column off */
      if(v77)ok('v1.77.0: the record is under the table, so there is no pane divider to drag',!doc.getElementById('cd-split'));
      else{E("cdSplitDrag(new MouseEvent('mousedown',{clientX:500}))");
      doc.dispatchEvent(new win.MouseEvent('mousemove',{clientX:560}));
      doc.dispatchEvent(new win.MouseEvent('mouseup'));
      ok('the split drag clamps to the 320px floor and persists',
         doc.querySelector('.cd-list').style.width==='320px'
         &&win.localStorage.getItem('shopTimelineCdListW')==='320');}

      sec('a data repaint keeps the panes where they were');
      const rows=doc.getElementById('cd-rows');rows.scrollTop=40;
      E('paint()');
      ok('the index scroll survives a repaint', doc.getElementById('cd-rows').scrollTop===40,
         String(doc.getElementById('cd-rows').scrollTop));
      ok('the remembered sizes re-apply after the repaint',
         (v77||doc.querySelector('.cd-list').style.width==='320px')
         &&doc.querySelector('.cd-list').style.getPropertyValue('--cdc1')==='60px');

      done();
    },350);
  },350);
}
setTimeout(()=>{console.log('TIMEOUT');process.exit(1);},25000);
