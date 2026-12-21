// 仍可用旧版 HTML 打开原档。新版在第一次写入时才建立独立的 v2 清单。
(() => {
'use strict';
const current='same-wind.v2';
function load(read){
  const get=k=>{try{return JSON.parse(read(k))||{}}catch{return {}}};
  const saved=get(current),legacy=get('same-wind.v1');
  const valid=n=>Number.isSafeInteger(n)&&n>0;
  const records=new Map();
  if(Array.isArray(legacy.best))window.LEGACY_IDS.forEach((id,i)=>{
    if(valid(legacy.best[i]))records.set(id,legacy.best[i]);
  });
  const best=window.LEVELS.map(({id})=>{
    const n=saved.records?.[id],prior=records.get(id);
    return valid(n)?Math.min(n,prior||Infinity):prior||null;
  });
  const chapter=window.CHAPTERS.findIndex(c=>c.name===saved.chapter);
  return {best,chapter:chapter>=0?chapter:legacy.chapter===1&&!legacy.best?.[17]?4:0,
    muted:!!(saved.muted??legacy.muted)};
}
function save(write,best,muted,chapter){
  const records=Object.fromEntries(window.LEVELS.map(({id},i)=>[id,best[i]]).filter(([,n])=>n));
  try{write(current,JSON.stringify({records,muted,chapter:window.CHAPTERS[chapter].name}));return true}
  catch{return false}
}
window.WindProgress={load,save};
})();
