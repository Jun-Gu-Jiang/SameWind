const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
// node review.cjs fast 加速游戏帧时钟。省略 fast 按正常速度运行。
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--disable-features=Translate']});
try{
const file=pathToFileURL(path.join(__dirname,'outputs','同一阵风.html')).href;
const p=await b.newPage({viewport:{width:1440,height:810}});
const e=[];
p.on('pageerror',x=>{e.push(x.message);console.error(x.message)});p.on('console',x=>{if(x.type()==='error')console.error(x.text())});
const state=()=>p.evaluate(()=>window.windState()),wait=n=>p.waitForTimeout(n),press=k=>p.keyboard.press(k);
const snap=async name=>{await wait(140);await p.screenshot({path:'output/playwright/'+name+'.png'})};
const stop=async()=>p.waitForFunction(()=>!windState().moving&&!windState().queued,null,{timeout:3000});
const check=async s=>{let a=await state();assert.equal(a.screen,s,JSON.stringify(a))};
const speed=process.argv.includes('fast')?8:1;
if(speed!==1)await p.addInitScript(factor=>{
  const frame=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>frame(ms=>fn(ms*factor));
},speed);
await p.goto(file);await wait(270);await check('title');
const size=async(w,h)=>{await p.setViewportSize({width:w,height:h});await wait(120)};
await snap('home');
await p.mouse.click(810,656);await check('title');
await p.mouse.click(720,656);await check('atlas');await snap('atlas');
await p.mouse.click(720,318);await check('select');assert.equal((await state()).chapter,1);await snap('duet-select');
await press('ArrowRight');assert.equal((await state()).chapter,2);await press('Escape');await check('atlas');
await size(390,844);await snap('atlas-mobile');await size(844,390);await snap('atlas-land');
await size(1440,810);await press('Escape');await check('title');
// 等到画布重新注册主页点击区域。
await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
await p.mouse.click(720,580);await check('play');await snap('first');
await press('ArrowRight');await stop();await press('z');assert.equal((await state()).steps,0);
await press('ArrowRight');await press('r');assert.equal((await state()).steps,0);
await press('m');assert((await state()).muted);
const levels=await p.evaluate(()=>LEVELS);
assert.equal(levels.length,54);
const pictures=new Set([0,11,12,19,21,29,30,36,39,44,47,48,52,53]);
for(const [j,l] of levels.entries()){
  await check('play');const u=await state();assert.equal(u.level,j);
  assert.equal(u.chapter,l.chapter);
  if(pictures.has(j))await snap('board-'+(j+1));
  for(let i=0;i<l.par;i++){
    await press('h');
    const before=await state(),h=before.hint;
    const key=before.waiting?'Space':({'→':'ArrowRight','↑':'ArrowUp','←':'ArrowLeft','↓':'ArrowDown'})[h.at(-1)];
    assert.ok(key,'提示无效 '+l.name+' '+h);
    if(before.waiting){
      assert.equal(j,53);assert.equal(i,l.par-1);
      await press('ArrowRight');await stop();
      assert.equal((await state()).steps,i);await snap('wait');
    }
    await press(key);await stop();
    const after=await state();
    assert.equal(after.steps,i+1,l.name+' '+h);
    if(after.screen==='play'&&((j===12&&after.bells!==before.bells)||(j===30&&after.broken!==before.broken))){
      await snap('event-'+(j+1));
      await press('z');const undo=await state();
      for(const k of ['a','b','steps','bells','broken','delayed'])assert.equal(undo[k],before[k]);
      await press(key);await stop();
    }
  }
  await check('win');
  const win=await state();assert.equal(win.best[j],l.par);assert.equal(win.bells,win.mask);
  console.log(j+1,l.name,win.steps);
  await press('Enter');
  if(levels[j+1]?.chapter!==l.chapter){
    await check('end');await wait(4700/speed+130);await snap('chapter-end-'+(l.chapter+1));
    if(j<levels.length-1)await press('Enter');
  }
}
await press('Escape');await check('title');await p.reload();await wait(230);
assert.deepEqual((await state()).best,levels.map(l=>l.par));
await p.mouse.click(720,655);await check('atlas');await snap('atlas-done');
for(let k=1;k<=6;k++){
  await press(String(k));await check('select');assert.equal((await state()).chapter,k-1);
  if(k===5)await snap('echo-done');
  if(k===6)await snap('finale-done');
}
await size(390,844);await snap('finale-done-mobile');
console.log('All 54 levels, six chapter endings, movement, hint, undo, wait, reload OK');
assert.deepEqual(e,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
