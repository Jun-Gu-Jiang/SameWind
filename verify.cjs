// 穷举合法状态与反向距离，验证最短步数、最优路线数和提示。
const assert=require('node:assert/strict');
const R=require('./rules.js');
const {parse,id,move,start,solve}=R;
const dirs='→↓←↑停';
function audit(board){
  const states=[],index=new Map(),q=[];
  const add=s=>{
    const key=id(board,s);
    if(index.has(key))return index.get(key);
    const v={s,dist:Infinity,ways:0,incoming:[],next:[]};
    index.set(key,v);states.push(v);
    if(s.a===s.b){q.push(v);v.dist=0;v.ways=1;}
    return v;
  };
  const first=add(start(board));
  for(const v of states){
    if(v.dist===0)continue;
    for(let d=0;d<(board.final?5:4);d++){
      const next=move(board,v.s,d);
      if(!next)continue;
      const w=add(next);
      v.next.push({d,w});w.incoming.push(v);
    }
  }
  for(const w of q)for(const v of w.incoming){
    if(!Number.isFinite(v.dist)){v.dist=w.dist+1;q.push(v)}
    if(v.dist===w.dist+1)v.ways+=w.ways;
  }
  const dead=states.length-q.length;
  const options=first.next.map(({d,w})=>dirs[d]+(1+w.dist)).join(' ');
  return {first,dead,options,count:states.length};
}

if(require.main===module){
  global.window={};
  for(const file of ['levels','duet','fragile','journey','progress'])require('./'+file+'.js');
  assert.deepEqual(window.CHAPTERS.map(c=>c.levels.length),[12,9,9,9,9,6]);
  const oldBest=[3,4,5,6,6,10,6,9,12,13,14,14,3,8,10,12,16,21];
  const store={'same-wind.v1':JSON.stringify({best:oldBest,muted:true,chapter:1})};
  const read=k=>store[k],write=(k,v)=>{store[k]=v};
  const {load,save}=window.WindProgress;
  const imported=load(read);
  assert.deepEqual(imported.best.slice(0,12),oldBest.slice(0,12));
  assert(imported.best.slice(12,39).every(x=>!x));
  assert.deepEqual(imported.best.slice(39,45),oldBest.slice(12));
  assert(imported.muted);
  assert(save(write,imported.best,true,4));
  assert.equal(load(read).best[44],21);
  assert.equal(JSON.parse(store['same-wind.v1']).best[17],21);
  assert.deepEqual(load(()=>{throw Error()} ).best.filter(Boolean),[]);
  const levels=window.LEVELS;
  // 同时站在蓝铃上与同一拍跳上去是两种情况。
  const duet=parse(levels[13]);
  const late=move(duet,move(duet,start(duet),0),0);
  assert(duet.nodes[late.a].duet&&duet.nodes[late.b].duet);
  assert.equal(late.m,0);
  const cut=parse({map:['A~o-o-B']});
  const torn=move(cut,start(cut),0);
  assert.equal(torn.broken,1);
  assert.equal(move(cut,torn,2).a,torn.a);
  const swap=parse({map:['A~B'],reverse:true});
  const crossed=move(swap,start(swap),0);
  assert.deepEqual([crossed.a,crossed.b,crossed.broken],[swap.b,swap.a,1]);
  assert.equal(move(swap,crossed,2),null);
  levels.forEach((level,i)=>{
    const board=parse(level),{first,dead,options,count}=audit(board);
    const route=solve(board);
    assert.equal(first.dist,level.par,level.name);
    assert.equal(route.length,first.dist);
    if(level.chapter===1)assert.ok(board.duet);
    if(level.chapter===2)assert.ok(board.reverse);
    if(level.chapter===3)assert.ok(board.fragile);
    if(level.final){assert.equal(route.at(-1),4);assert.equal(level.map[0],levels[0].map[0]);}
    if([1,2,4].includes(level.chapter)){
      if(level.chapter===4)assert.ok(board.echo);
      assert.equal(dead,0,'不可恢复的分支 '+level.name);
      assert.equal(first.ways,1,'最短解不唯一 '+level.name);
    }
    let v=first;
    for(const d of route){
      if(d===4){
        assert.ok(level.final && R.ready(board,v.s));
        assert.equal(v.next.length,1);
      }
      const node=v.next.find(link=>link.d===d).w;
      if((node.s.m&~v.s.m)&board.duet){
        assert.notEqual(v.s.a,node.s.a);assert.notEqual(v.s.b,node.s.b);
        assert(board.nodes[node.s.a].duet&&board.nodes[node.s.b].duet);
      }
      assert.equal(v.dist-1,node.dist);
      v=node;
    }
    assert.equal(v.s.m,board.mask);
    assert.equal(v.s.a,v.s.b);
    console.log(i+1,level.name,level.par,first.ways+' 种最短解',options,count+' 状态',dead+' 死路');
  });
}
module.exports={audit};
