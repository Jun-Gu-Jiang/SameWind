const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking']});
try{
  const errors=[];
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  p.on('pageerror',e=>errors.push(e.message));
  const file=pathToFileURL(path.join(__dirname,'outputs','同一阵风.html')).href;
  await p.addInitScript(()=>{
    const og=window.AudioContext;
    window.AudioContext=class extends og{
      constructor(...a){super(...a);window.c=this;}
      createGain(){const g=super.createGain(); if(!window.out){window.out=g;window.an=this.createAnalyser();g.connect(an);}return g}
    }
  });
  await p.goto(file);
  const tap=(x,y)=>p.touchscreen.tap(x,y),wait=n=>p.waitForTimeout(n),next=()=>wait(110);
  const state=()=>p.evaluate(()=>windState()),press=k=>p.keyboard.press(k);
  const stop=()=>p.waitForFunction(()=>!windState().moving&&!windState().queued,null,{timeout:4000});
  const capture=async n=>p.screenshot({path:'output/playwright/'+n+'.png'});
  const s=await p.context().newCDPSession(p);
  const swipe=async(x,y,dx,dy)=>{
    for(const [type,k] of [['touchStart',0],['touchMove',.55],['touchMove',1],['touchEnd',0]])
      await s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx*k,y:y+dy*k}]});
  };
  await next();await capture('m-home');await tap(195,604);await next();assert.equal((await state()).screen,'play');
  await tap(302,220);await next();assert.equal((await state()).steps,0);
  await swipe(116,348,120,4);await stop();assert.equal((await state()).steps,1);
  const readAudio=()=>p.evaluate(()=>{const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);return [c.state,out.gain.value,Math.max(...d.map(Math.abs))]});
  let a=await readAudio();console.log('web audio on',a);assert(a[2]>0);
  await tap(322,31);await wait(260);a=await readAudio();console.log('muted',a);assert(a[2]<.001);
  await tap(322,31);await tap(37,784);await next();assert.equal((await state()).steps,0);
  await tap(335,784);assert((await state()).hint);await capture('m-hint');
  await tap(262,784);await stop();assert.equal((await state()).steps,1);
  await tap(79,784);assert.equal((await state()).steps,0);
  await press('d');await press('d');await press('d');await stop();assert.equal((await state()).screen,'win');await wait(970);await capture('m-win');
  await tap(195,772);await next();assert.equal((await state()).level,1);
  await p.evaluate(()=>{localStorage.clear();localStorage.setItem('same-wind.v1',JSON.stringify({best:[3,4,5]}))});
  await p.reload();await next();await press('Enter');await next();
  for(let k=0;k<4;k++)await press('d');await stop();
  const blocked=await state();assert.equal(blocked.steps,3);assert(blocked.hint.includes('风铃'));console.log('no premature merge',blocked.hint);
  await press('z');await press('s');await stop();assert.equal((await state()).bells,1);
  await press('z');assert.equal((await state()).bells,0);await press('r');assert.equal((await state()).steps,0);
  await p.evaluate(()=>localStorage.setItem('same-wind.v1',JSON.stringify({best:[3,4,5,6,6,10,6,9,12,13,14]})));
  await p.reload();await next();await press('Enter');await next();await capture('m12');
  await p.setViewportSize({width:740,height:350});await next();await capture('land12');
  await p.setViewportSize({width:390,height:844});
  const oldBest=[3,4,5,6,6,10,6,9,12,13,14,14];
  const seed=async best=>{
    await p.evaluate(best=>{localStorage.clear();localStorage.setItem('same-wind.v1',JSON.stringify({best,muted:true}))},best);
    await p.reload();await next();
  };
  await seed(oldBest.slice(0,7));await press('Enter');await next();
  for(const key of 'ddwd')await press(key);await stop();
  assert.match((await state()).hint,/撤销/);
  await press('z');await press('h');assert.match((await state()).hint,/吹一阵风/);
  // 旧版通关的玩家先进入和声篇，也可以直接前往第五章。
  await seed(oldBest);await press('Enter');await next();
  assert.equal((await state()).level,12);assert((await state()).muted);
  await capture('m-chord');
  await press('s');await stop();assert.equal((await state()).bells,(await state()).duet);
  await press('z');assert.equal((await state()).bells,0);
  await press('Escape');await press('e');await next();assert.equal((await state()).level,39);
  const origin=await state();await capture('echo13');
  await swipe(90,480,115,0);await stop();
  const beat1=await state();assert.equal(beat1.b,origin.b);assert.equal(beat1.delayed,0);
  await capture('echo13-beat');await press('d');await stop();
  assert.notEqual((await state()).b,origin.b);assert.equal((await state()).bells,1);
  await press('z');assert.deepEqual(await state(),beat1);
  await press('d');await press('s');await stop();
  assert.equal((await state()).screen,'win');await press('Enter');await next();
  assert.equal((await state()).level,40);
  // 吹向无路处只改变已存的风。重复同一个无效操作不计步。
  const initial=await state();
  await press('w');await stop();
  const loaded=await state();
  assert.equal(loaded.delayed,3);assert.equal(loaded.steps,1);
  assert.equal(loaded.a,initial.a);assert.equal(loaded.b,initial.b);
  await capture('echo14-hold');
  await press('z');assert.deepEqual(await state(),initial);
  await press('s');await stop();
  const before=await state();await press('a');await stop();
  const blockedEcho=await state();assert.match(blockedEcho.hint,/风铃/);
  for(const k of ['steps','a','b','delayed','bells'])assert.equal(blockedEcho[k],before[k]);
  await press('r');assert.deepEqual(await state(),initial);
  for(let i=0;i<5;i++)await press('d');
  await stop();await press('d');await stop();
  assert.equal((await state()).steps,5);
  await p.reload();await next();
  assert.equal((await state()).best[39],3);assert((await state()).muted);
  await press('Enter');assert.equal((await state()).level,40);
  await seed([]);await tap(257,666);await next();assert.equal((await state()).screen,'title');
  await tap(195,666);await next();assert.equal((await state()).screen,'atlas');
  await tap(98,614);await next();assert.equal((await state()).chapter,4);
  await tap(100,180);await next();assert.equal((await state()).screen,'play');
  assert.equal((await state()).level,39);
  await tap(359,31);await next();assert.equal((await state()).chapter,4);
  await capture('echo-picker');await tap(289,221);await next();assert.equal((await state()).screen,'select');
  await tap(31,31);await next();assert.equal((await state()).screen,'atlas');
  await tap(98,294);await next();assert.equal((await state()).screen,'select');
  assert.equal((await state()).chapter,0);assert.equal((await state()).unlocked,1);
  await seed([...oldBest,3,8,10,12,16,21]);
  await press('5');await next();await capture('old-archive');
  const migrated=await state();
  assert.equal(migrated.best[44],21);assert(!migrated.best[17]);assert.equal(migrated.unlocked,46);
  await press('m');await p.reload();await next();assert.equal((await state()).best[44],21);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('same-wind.v1')).best[17]),21);
  await press('e');await next();assert.equal((await state()).level,45);
  await capture('echo-new');
  await press('Escape');await press('3');await press('Enter');await next();await capture('m-opposite');
  await press('d');await stop();const opp=await state();
  assert.equal(opp.a,1);assert.equal(opp.b,3);
  await press('Escape');await press('4');await press('Enter');await next();await capture('m-fragile');
  await p.setViewportSize({width:740,height:350});await next();await capture('land-fragile');
  await p.setViewportSize({width:320,height:480});await next();await capture('small-fragile');
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>localStorage.setItem('same-wind.v2',JSON.stringify({
    records:Object.fromEntries(LEVELS.slice(0,-1).map(l=>[l.id,l.par]))
  })));
  await p.reload();await next();await press('Enter');await next();
  for(let i=0;i<3;i++)await press('a');
  await stop();assert((await state()).waiting);
  await capture('last-step');await tap(195,784);await stop();
  assert.equal((await state()).screen,'win');
  await press('Enter');await wait(4800);await capture('m-final');
  assert.equal((await state()).level,53);
  console.log('Legacy saves, chapters, touch, delayed wind, storage and undo OK');
  assert.deepEqual(errors,[]);console.log('Touch, wait, undo, hint, repeat input, reset, chimes and resize OK');
} finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
