// 浏览器和离线关卡校验共享同一张图与同一条移动规则。
(() => {
'use strict';
const {max}=Math;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function parse({map,echo=false,reverse=false,final=false}){
  let nodes=[],edges=[],a,b,mask=0,cols=1,rows=1,duet=0,fragile=0;
  let pair=map.join('').includes('+');
  for(let y=0;y<map.length;y+=2)for(let x=0;x<map[y].length;x+=2){
    const c=map[y][x];
    if(!'ABo*+'.includes(c))continue;
    const i=nodes.length,bit=c==='*'||c==='+'?mask+1:0;
    if(c==='+')duet|=bit;
    if(c==='A')a=i;
    if(c==='B')b=i;
    mask|=bit; cols=max(cols,x/2+1); rows=max(rows,y/2+1);
    nodes.push({x:x/2,y:y/2,bit,duet:c==='+',next:[i,i,i,i],weak:[0,0,0,0]});
  }
  nodes.forEach(({x,y},i)=>{
    for(let d=0;d<2;d++){
      let [u,v]=dirs[d],c=map[2*y+v]?.[2*x+u];
      if(!c||!'-|<>^v~'.includes(c))continue;
      const j=nodes.findIndex(n=>n.x===x+u&&n.y===y+v);
      if(j<0)throw Error('电线缺少端点');
      const one='>v<^'.indexOf(c);
      const weak=c==='~'?1<<fragile++:0;
      nodes[i].weak[d]=nodes[j].weak[d+2]=weak;
      edges.push({i,j,d,one,weak});
      if(one<0||one===d)nodes[i].next[d]=j;
      if(one<0||one===d+2)nodes[j].next[d+2]=i;
    }
  });
  if(pair&&nodes.filter(n=>n.duet).length!==2)throw Error('和声铃必须成对');
  if(a==null||b==null||fragile>16)throw Error('地图格式异常');
  return {nodes,edges,rows,cols,mask,a,b,echo,reverse,duet,fragile,final};
}

function start(board){
  return {a:board.a,b:board.b,m:0,wind:-1,broken:0};
}
function blueDir(board,s,d){
  const dir=board.echo?s.wind:d;
  return dir<0||!board.reverse?dir:(dir+2)%4;
}
function landing(board,s,i,d){
  const n=board.nodes[i];
  return d<0||(n.weak[d]&s.broken)?i:n.next[d];
}
function ready(board,s){
  return board.final&&s.a!==s.b&&landing(board,s,s.b,s.wind)===s.a;
}
// 回声篇：蓝鸟执行上一拍；第一拍原地等。箭头变化本身也是一步。
// null 表示状态不变；false 表示提前相遇，整拍作废。终章最后才有第 5 个操作。
function move(board,s,d){
  if(d===4)return ready(board,s)?{...s,b:s.a,wind:-1}:null;
  if(ready(board,s))return null;
  const N=board.nodes, blue=blueDir(board,s,d);
  const a=landing(board,s,s.a,d),b=landing(board,s,s.b,blue);
  const wind=board.echo?d:-1;
  if(a===s.a&&b===s.b&&wind===s.wind)return null;
  let m=s.m|((N[a].bit|N[b].bit)&~board.duet);
  if(N[a].duet&&N[b].duet&&a!==b&&a!==s.a&&b!==s.b)m|=board.duet;
  const broken=s.broken|N[s.a].weak[d]|(blue<0?0:N[s.b].weak[blue]);
  return a===b&&(m!==board.mask||board.final) ? false : {a,b,m,wind,broken};
}
function id(board,s){
  const n=board.nodes.length;
  return (((s.broken*(board.mask+1)+s.m)*n+s.a)*n+s.b)*5+s.wind+1;
}
function solve(board,initial=start(board)){
  if(initial.a===initial.b)return [];
  const seen=new Set([id(board,initial)]);
  const q=[{s:initial,parent:-1}];
  for(let k=0;k<q.length;k++){
    for(let d=0;d<(board.final?5:4);d++){
      const next=move(board,q[k].s,d);
      if(!next)continue;
      if(next.a===next.b){
        const route=[d];
        for(let j=k;j>0;j=q[j].parent)route.push(q[j].d);
        return route.reverse();
      }
      const key=id(board,next);
      if(seen.has(key))continue;
      seen.add(key);
      q.push({s:next,parent:k,d});
    }
  }
  return null;
}
const rules={parse,start,move,id,solve,dirs,blueDir,landing,ready};
if(typeof module!=='undefined'&&module.exports)module.exports=rules;
else window.WindRules=rules;
})();
