(() => {
'use strict';
const el = document.getElementById('game'), g = el.getContext('2d');
const levels = window.LEVELS, tau = Math.PI*2, {sin,cos,min,max,PI} = Math;
const clamp = x => max(0,min(1,x)), ease = x => (x=clamp(x),x*x*(3-2*x));
const navy = '#203851', cream = '#fff8df', red = '#ce4836', gold = '#ffce5b';
const serif = '"Songti SC","Noto Serif CJK SC","STSong","SimSun","PMingLiU",serif';
const sans = '"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
let W,H,X,S,t=0,epoch=0,screen='title',level=0,night,ink,paper;
let hit=[],pointer,focus,tip,board=null,state=null,history=[],moves=[],jump=null,wind=null;
let notice='',until=0,particles=[],progress={},ac,bus,skyRoute=[];
const chapters=window.CHAPTERS;
const bounds=[0];
for(const c of chapters)bounds.push(bounds.at(-1)+c.levels.length);
progress=window.WindProgress.load(k=>localStorage.getItem(k));
const best=progress.best;
let chapter=0,lastChapter=progress.chapter,muted=progress.muted;
function save(){
  return window.WindProgress.save((k,v)=>localStorage.setItem(k,v),best,muted,lastChapter);
}
function openLevel(part){
  let i=bounds[part];
  while(i<bounds[part+1]&&best[i])i++;
  return i;
}
function upcoming(){
  if(openLevel(lastChapter)<bounds[lastChapter+1])return lastChapter;
  const i=chapters.findIndex((_,j)=>openLevel(j)<bounds[j+1]);
  return max(0,i);
}
function resize(){
  const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;
  const d=min(devicePixelRatio||1,2.5);
  el.width=Math.round(w*d); el.height=Math.round(h*d);
  const u=max(.18,min(max(.68,min(h/810,w/480,1.8)),h/464,w/436));
  S=u*d; W=el.width/S; H=el.height/S; X=W/2;
}
window.addEventListener('resize',resize); resize();
function unlock(){
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      bus=ac.createGain();bus.connect(ac.destination);
      bus.gain.value=muted?0:1;
      coast();
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch{}
}
function note(n,delay=0,duration=.36,volume=.066){
  if(!ac||!bus||muted)return;
  const a=ac.currentTime+delay, v=ac.createGain(),o=ac.createOscillator();
  o.frequency.value=440*2**((n-69)/12);
  v.gain.setValueAtTime(.0001,a);
  v.gain.linearRampToValueAtTime(volume,a+.009);
  v.gain.exponentialRampToValueAtTime(.0001,a+duration);
  o.connect(v);v.connect(bus);o.start(a);o.stop(a+duration);
}
function chime(ns,dt=.115){
  ns.forEach((n,i)=>{note(n,i*dt,1.55);note(n+12,i*dt,.67,.018)});
}
// A slow wash of surf. Two short pentatonic voices answer across the bay.
function coast(){
  const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const sea=ac.createBufferSource(),low=ac.createBiquadFilter(),vol=ac.createGain();
  sea.buffer=buf;sea.loop=true;low.type='lowpass';low.frequency.value=560;low.Q.value=-3;
  vol.gain.value=.034;
  const tide=ac.createOscillator(), amount=ac.createGain();
  tide.frequency.value=.103;amount.gain.value=.022;
  tide.connect(amount).connect(vol.gain);tide.start();
  sea.connect(low).connect(vol).connect(bus);sea.start();
  const song=[[57,64,72,71,69],[53,60,64,67,69],[55,62,69,72,74],[48,55,64,62,60],
    [53,60,67,69,72],[52,59,67,64,62],[50,57,60,64,69],[55,62,71,69,67]];
  let bar=0,next=ac.currentTime+.55;
  setInterval(()=>{
    if(muted||document.hidden||ac.state!=='running'||screen==='end'||ac.currentTime<next)return;
    const s=song[bar++%song.length],space=night?.55:.465;
    [0,1,3,4.5,5.25].forEach((j,i)=>{
      note(s[i],j*space,i<2?4.3:2.5,i<2?.023:.012);
      if(i>1)note(s[i]+12,j*space+.012,.9,.0026);
    });
    next=ac.currentTime+space*(bar%4?8:13);
  },120);
}
document.addEventListener('visibilitychange',()=>{
  if(!ac||!bus)return;
  bus.gain.setTargetAtTime(document.hidden||muted?0:1,ac.currentTime,.04);
});
function sound(){
  muted=!muted;save();
  if(bus)bus.gain.setTargetAtTime(muted?0:1,ac.currentTime,.018);
  chime([76,81]);
}
// One graph and one transition rule for play, undo and the shortest-path hint.
const {dirs,parse,move,solve,start,blueDir,landing,ready}=window.WindRules, arrows=['→','↓','←','↑'];
function say(s,sec=2){notice=s;until=t+sec}
function hint(){
  if(jump||moves.length)return;
  const d=solve(board,state)?.[0]??-1;
  if(d===4)say('试试让风停下，按空格或点「等待」',4);
  else say(d<0?'走进死路了，试试撤销或重来':'试试向'+'右下左上'[d]+'吹一阵风  '+arrows[d],3);
  note(79);
}
function change(s){
  screen=s;epoch=t;hit=[];pointer=null;focus=null;
  moves=[];jump=wind=null;until=0;particles=[];
}
function begin(i){
  change('play');level=i;board=parse(levels[i]);
  skyRoute=[];
  chapter=levels[i].chapter;
  state={...start(board),face:[1,-1]};
  history=[];note(72);note(79,.075);
}
function undo(){
  moves=[];
  if(!history.length){say('已经在起点了',1);return}
  jump=wind=null;particles=[];until=0;state=history.pop();
  note(69);note(64,.06);
}
function step(d){
  if(screen!=='play'||state.a===state.b)return;
  if(jump){if(moves.length<5)moves.push(d);return}
  const r=move(board,state,d),old=state;
  wind=d===4||ready(board,state)?null:{d,t};
  if(!r){
    note(50,0,.18);
    if(board.final)say(ready(board,state)?'风已经到了，等一等它吧':'让蓝鸟带着风，停在你身旁');
    else if(r===false)say((state.m&board.duet)!==board.duet?'两只蓝铃须同一拍跳上去':'先点亮全部风铃，再靠在一起');
    else if(board.echo)say('这阵风已经存好了',1.3);
    return;
  }
  until=0;
  history.push(old);
  if(r.a===r.b)r.left=board.nodes[old.a].x<=board.nodes[old.b].x?1:-1;
  const blue=blueDir(board,old,d);
  r.face=['a','b'].map((k,i)=>{
    const dir=i?blue:d;
    return r[k]===old[k]||dir%2?old.face[i]:dirs[dir][0];
  });
  jump={old,t,d,duration:d===4?.88:.215};
  state=r;
  if((board.fragile||(!board.echo&&board.edges.some(e=>e.one>=0)))&&!solve(board,state)){
    say('这条路回不去了，试试撤销',3);
  }else if((board.nodes[r.a].duet||board.nodes[r.b].duet)&&!(board.duet&r.m)){
    say('要在同一拍，分别跳上两只蓝铃',2.3);
  }
  if(ready(board,r))moves=[];
  if(r.broken!==old.broken)note(54,.15,.29,.055);
  if(old.a!==r.a)note([76,72,74,79][d],.015,.27,.045);
  if(old.b!==r.b)note([69,64,67,72][blue],.042,.3,.05);
  if(board.echo&&old.a===r.a&&old.b===r.b){
    note([76,72,74,79][d],0,.53,.026);
    say('风存好了，下一拍蓝鸟会听见',1.5);
  }
}
function tick(){
  if(jump&&t-jump.t>=jump.duration){
    const add=state.m&~jump.old.m;
    if(add){
      board.nodes.forEach((n,i)=>{if(n.bit&add)burst(i,15,true)});
      if(add&board.duet)chime([72,76,79,84],.021);
      else chime([84,91],.065);
    }
    if(state.a===state.b){
      best[level]=min(best[level]||Infinity,history.length);lastChapter=chapter;save();
      const p=particles;change('win');particles=p;
      burst(state.a,38,false);chime([64,69,72,76,81],.122);
    }
  }
  if(jump&&t-jump.t>=jump.duration)jump=null;
  while(moves.length&&!jump)step(moves.shift());
}
function next(){
  if(level<bounds[chapter+1]-1)begin(level+1);
  else{
    // 撤销过的、被风铃拦住的动作都不在 history 内。
    if(chapter===4)skyRoute=[...history,state];
    change('end');
    if(chapter===1){chime([60,64,67],.01);chime([72,76,79],.015)}
    else if(chapter===5){note(60,0,3.6,.045);note(67,1.25,3.5);note(72,2.6,4)}
    else chime([57,64,69,71,72,76],.35);
    if(board.echo){note(81,3.35,2,.05);note(93,3.47,1.2,.017)}
  }
}
function home(){change('title');note(72)}
function atlas(){change('atlas');note(76)}
function select(part=chapter){
  chapter=(part+chapters.length)%chapters.length;change('select');note(chapter?79:76);
}
function launch(part=upcoming()){
  const i=openLevel(part);
  begin(i<bounds[part+1]?i:bounds[part]);
}
window.windState=()=>({screen,level,chapter,steps:history.length,a:state?.a,b:state?.b,
  broken:state?.broken,duet:board?.duet,waiting:board?ready(board,state):false,
  delayed:state?.wind,echo:board?.echo,bells:state?.m,mask:board?.mask,
  unlocked:min(openLevel(chapter)+1,bounds[chapter+1]),
  best:[...best],muted,moving:!!jump,queued:moves.length,hint:t<until?notice:''});

function pose(x=0,y=0,s=1,rot=0){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
}
function pop(){g.restore()}
function paint(p,c,stroke,w=1){
  if(c){g.fillStyle=c;g.fill(p)}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
}
function path(d,...args){paint(new Path2D(d),...args)}
function oval(x,y,w,h,...args){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);paint(p,...args);
}
function pill(x,y,w,h,...args){
  const p=new Path2D();p.roundRect(x-w/2,y-h/2,w,h,h/2);paint(p,...args);
}
function label(s,x,y,size,c=ink,font=sans,weight=600){
  g.fillStyle=c;g.font=weight+' '+size+'px '+font;
  g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y);
}
function star(x,y,r,c){
  pose(x,y,r);path('M0 -1 Q.12 -.11 .76 0 Q.1 .1 0 1 Q-.12 .11 -.76 0 Q-.1 -.1 0 -1',c);pop();
}
// Local coordinates use a bird's toes as the origin. The ribbon bends along the wind.
function bird(x,y,z,id,face,air=0,squat=0,lean=0,hug=false,flutter=0){
  const scarf=id?'#f8bb40':'#e74531',shadow=id?'#cd782c':'#ae3030',edge='#20344b';
  const clock=t+id*2.21;
  pose(x,y,z);
  g.scale(face,1);
  path('M-12 -18 L-10 -2 L-5 0 M9 -17 L11 -2 L16 0',null,edge,4);
  g.translate(0,-7);
  g.rotate(lean);
  g.scale(1+squat,1-squat+.014*sin(3.3*clock));
  const still=screen==='end'&&chapter===5?ease((t-epoch)/1.3):0;
  const w=sin(4*clock)*(1-still),f=flutter;
  path(id?'M-28 -32 L-77 -28 L-51 -20 L-76 -9 Q-34 -11 -17 -21 Z':
    'M-32 -34 Q-60 -31 -73 -40 Q-78 -23 -43 -16 L-18 -11 Z',id?'#263960':'#324358',edge,2);
  pose(-37,-48,1,.03+w*.1+air*.18-f*.22);
  path('M4 -6 Q-30 3 -47 '+(-7+6*w)+' L-45 4 Q-25 13 4 4Z',shadow);
  const end=-15+9*sin(4*clock-2.1)*(1-still)-f*11+34*still,mid=-19+7*w+20*still;
  path('M4 -7 C-33 5 -39 '+(mid-9)+' -61 '+(mid-7)+' Q-76 '+(mid-6)+' -86 '+(end-6)+
    ' L-82 '+end+' L-89 '+(end+7)+' Q-73 '+(mid+9)+' -58 '+(mid+8)+
    ' C-40 '+(mid+8)+' -24 18 5 4Z',scarf,shadow,1.15);
  path('M-67 '+(mid-5)+' l-2 10 M-73 '+(mid-4)+' l-2 9',null,'#fff2b0',2);
  pop();
  const body='M-45 -44 C-44 -67 -28 -88 -12 -87 Q-25 -97 -22 -98 Q-9 -98 -1 -92 Q-5 -101 -1 -99 Q6 -96 9 -90 C33 -90 47 -72 46 -50 C51 -20 32 -1 4 -1 Q-47 0 -45 -44 Z';
  if(id)path(body,null,night?'#ffedb5db':'#ffefb889',night?7:4.5);
  path(body,id?'#273e65':'#fffae9',edge,2.5);
  if(id){
    path('M-23 -28 Q-13 -55 4 -52 C19 -52 26 -65 42 -59 Q48 -56 45 -39 Q36 -2 3 -3 Q-34 -3 -23 -28','#fff2ce');
    path('M-33 -69 Q-16 -89 9 -86 Q-17 -81 -26 -69 Z','#436087');
  }else{
    path('M-40 -38 Q-11 2 37 -23 Q28 -3 1 -3 Q-35 -3 -40 -38','#efdfc6');
    path('M-27 -74 Q-17 -88 6 -87 Q-10 -82 -18 -73 Z','#fff');
  }
  path('M-44 -51 Q-4 -34 41 -48 Q44 -42 40 -36 Q-2 -21 -46 -40Z',scarf,shadow,1.4);
  path('M-21 -42 Q12 -36 35 -44',null,id?'#ffe79c':'#ff8464',2);
  oval(-40,-47,9,8,scarf,shadow,1.4);
  pose(-11,-41,1,air*(1.45+.38*sin(39*t))+.04*w);
  path('M0 -1 C-7 -11 -23 -8 -31 0 Q-41 11 -47 10 Q-47 16 -36 16 Q-39 20 -32 21 C-13 26 7 15 0 -1Z',
    id?'#1e2d50':'#34465b',edge,1.8);
  path('M-34 10 Q-13 11 -9 2 M-29 16 Q-21 17 -14 13',null,id?'#53658e':'#657587',2.8);
  pop();
  pose(18,-64,1,hug?.09:0);
  oval(-6,10,8,4,id?'#f3987b':'#ffb599');
  const blink=(clock*1.04)%4.43;
  if(hug||blink>4.27){
    path(hug?'M-2 0 Q3 5 8 0':'M-2 1 Q3 -2 8 1',null,id?'white':edge,2.7);
  }else{
    oval(3,-1,5.2,6,id?'#101c32':'#17283c',id?'#fff4cf':null,.95);
    oval(4,-3,1.75,1.8,'#fff');
  }
  if(hug){g.translate(24,id?4:-4);g.scale(.52,.83);g.translate(-24,0)}
  path('M25 -1 Q31 -2 40 4 L26 9 Q22 6 25 -1',id?'#ffaa40':'#ef8254','#9f5138',1.65);
  path('M25 4 L37 4',null,'#a44b32',1.2);
  pop();pop();
}
function zone(x,y,w,h,run){
  const box={x,y,w,h,run};hit.push(box);
  return inside(focus,box);
}
function inside(p,b){return p&&Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.h/2}
function cta(txt,x,y,run){
  const hot=zone(x,y,188,62,run);
  pose(x,y,hot?1.04:1);
  pill(0,4,180,56,'#73283164');
  pill(0,0,180,56,hot?'#e55237':red,'#ffedc478',2);
  const shift=txt.length>3?14:0;
  pose(-shift,0);path('M-49 -9 L-35 0 -49 9Z',cream,cream,2);pop();
  label(txt,14,1,23,cream);
  pop();
}
function chapterLink(y){
  const hot=zone(X,y,142,46,atlas);
  pill(X,y,139,40,hot?cream:'#fff6dae0','#70472b30',1.3);
  label('选择章节',X,y+1,18,navy);
}
const icons={
  home:'M-12 -1 L0 -12 12 -1 M-9 -3 V10 H-3 V3 H3 V10 H9 V-3',
  grid:'M-10 -10 h7 v7 h-7Z M3 -10 h7 v7 h-7Z M-10 3 h7 v7 h-7Z M3 3 h7 v7 h-7Z',
  sound:'M-11 -4 H-6 L0 -10 V10 L-6 4 H-11Z M4 -4 Q8 0 4 4 M8 -8 Q16 0 8 8',
  mute:'M-11 -4 H-6 L0 -10 V10 L-6 4 H-11Z M5 -4 L12 4 M5 4 L12 -4',
  undo:'M-3 -10 L-11 -3 -3 4 M-10 -3 H3 Q11 -3 11 5 Q11 10 4 10 H-2',
  redo:'M-10 -11 V-3 H-2 M-10 -3 A10 10 0 1 1 -9 5',
  hint:'M-3 6 C-3 1 -8 2 -8 -5 A8 8 0 0 1 8 -5 C8 2 3 1 3 6Z M-2 10 H2'
};
function icon(name,x,y,fn,s=1){
  const hot=zone(x,y,52*s,54*s,fn);
  if(hot)tip={x,y,text:{
    home:'主页  Esc',grid:'选择关卡',undo:'撤销  Z',redo:'重来  R',
    sound:'静音  M',mute:'开启声音  M',hint:'下一步提示  H'
  }[name]};
  pose(x,y,s*(hot?1.07:1));
  oval(0,0,22,22,hot?cream:'#fff7ddd6','#32435732',1.5);
  path(icons[name],null,navy,2.5);pop();
}
function breeze(x,y,z,inv){
  pose(x,y,z);g.scale(inv,1);
  path('M-76 7 C-26 22 -12 -23 9 -12 C23 -6 10 7 0 0 M-34 15 Q-17 17 11 7 M-92 1 Q-63 11 -40 0',null,'#ad603a9e',2);
  star(25,3,8,red);pop();
}
// 尾声：把这一局真实的两条航迹缩到星空里。走过同一条线时，保留两道光。
function constellation(age){
  const {cols,rows,nodes}=board, unit=min(H*.048,W*.078);
  const last=skyRoute.length-1, beat=last*clamp((age-.18)/3.17);
  const sx=i=>X+(nodes[i].x-(cols-1)/2)*unit;
  const sy=i=>H*.16+(nodes[i].y-(rows-1)/2)*unit;
  const fly=clamp((age-3.35)/.6);
  g.save();
  g.globalAlpha=ease(age*3);
  for(let i=0;i<nodes.length;i++){
    if(nodes[i].bit)star(sx(i),sy(i),unit*.13,gold);
    else oval(sx(i),sy(i),1.65,1.65,'#fff8df9c');
  }
  for(const k of ['a','b']){
    const c=k==='a'?'#ffad87':'#8bfff5';
    const offset=(k==='a'?1:-1)*unit*.044;
    const i=skyRoute[0][k];
    let x=sx(i),y=sy(i);
    g.beginPath();g.moveTo(x+offset,y+offset);
    for(let j=1;j<=Math.ceil(beat);j++){
      const f=clamp(beat+1-j),dest=skyRoute[j][k];
      x+=(sx(dest)-x)*f;y+=(sy(dest)-y)*f;
      const shift=j===last?offset*(1-f):offset;
      g.lineTo(x+shift,y+shift);
    }
    g.lineWidth=max(1.55,unit*.059);g.strokeStyle=c;g.stroke();
    const glow=g.createRadialGradient(x,y,1,x,y,unit*.75);
    glow.addColorStop(0,c+'d9');glow.addColorStop(1,c+'00');
    oval(x,y,unit*.75,unit*.75,glow);
    star(x,y,unit*(.23+.08*sin(age*5)),cream);
  }
  if(fly){
    const x=sx(state.a),y=sy(state.a);
    g.globalAlpha=1-fly;
    oval(x,y,unit*fly,unit*fly,null,gold,1.6);
  }
  pop();
}
function poster(end){
  const echo=end&&chapter===4;
  const h=H*.555,age=t-epoch,z=min(H/766,W/492);
  const sag=min(H*.086,W*.072),line=x=>h-sag*((x-X)/X)**2;
  path('M-1 '+(h-sag)+' Q'+X+' '+(h+sag)+' '+(W+1)+' '+(h-sag),null,navy,3);
  if(!end){
    pose(X,H*.232,min(H/782,W/596));
    breeze(-234,-1,1,1);breeze(234,-1,1,-1);
    [...'同一阵风'].forEach((c,i)=>{
      const x=(i-1.5)*110;
      label(c,x+1,4,98,'#ffefc995',serif,900);
      label(c,x,1,98,navy,serif,900);
    });
    pose(232,42,.95,.09);
    g.fillStyle=red;g.fillRect(-14,-14,28,28);
    path('M-12 -12 H12 V12 H-12 Z',null,cream);
    label('风',0,1,19,cream,serif);pop();
    pop();
  }else{
    if(echo)constellation(age);
    if(chapter===1)for(const sign of [-1,1]){
      const p=clamp((age-1.2)/1.65);
      pose(X+sign*z*(104-66*p),h-z*(105+92*p),z);
      g.globalAlpha=sin(PI*p);
      label(sign===1?'♫':'♪',0,0,35,'#175771');pop();
    }
    g.save();g.globalAlpha=ease((age-3.1)/1.3);
    const text=chapters[chapter].end;
    label(text,X,H*(echo?.339:.252),min(39,W/(text.length+1.6),H*.06),ink,serif);
    pop();
  }
  for(let id=0;id<2;id++){
    let a=0,d=110,face=id?-1:1;
    if(end){
      if(echo){
        const pulse=clamp((age-.45-id*.55)/1.45);
        d-=ease(pulse)*60;
        a=Math.abs(sin(2*PI*pulse));
        if(age<2.8)star(X-face*110*z,line(X-face*110*z),z*10,gold);
      }else if(chapter===1){
        const p=clamp((age-.36)/1.6);
        d=110-60*ease(p);
        a=Math.abs(sin(2*PI*p));
      }else if(chapter===2){
        const out=clamp((age-.1)/.65),back=clamp((age-1.05)/1.5);
        d=104+36*ease(out)-90*ease(back);
        a=sin(PI*out)+Math.abs(sin(2*PI*back));
        if(age<.92)face*=-1;
      }else if(chapter===3){
        const p=clamp((age-.65-id*.18)/1.65);
        d=123-73*ease(p);
        a=sin(PI*p)*2.4;
        if(age<2.8){
          g.save();g.globalAlpha=sin(PI*p);
          for(let j=0;j<6;j++)star(X-face*(124+sin(j*4)*27*p)*z,h+z*(12+p*p*(32+j*7)),(4+j%3)*z,cream);
          pop();
        }
      }else if(chapter===5){
        const p=clamp((age-1.25)/1.35);
        d=id?117-67*ease(p):50;
        a=id?sin(PI*p):0;
      }else{
        const p=clamp((age-.45-id*.09)/1.15),f=clamp((age-2.32)/.45);
        d-=ease(p)*(id?10:60);
        if(id)d-=ease(f)*50;
        a=id?sin(PI*f):Math.abs(sin(2*PI*p));
      }
    }else{
      const phase=(age+id*4.38)%8;
      a=sin(PI*clamp((phase-3.45)/.47));
    }
    const hugs=end&&age>2.75;
    const x=X-face*d*z,y=line(x);
    bird(x,y-26*a*z,z,id,face,a,.043*a,hugs?0:.025+.052*sin(t*1.9+id*3),hugs);
  }
  if(end&&age<4.4)return;
  const part=upcoming(),y=H*.715,low=y+min(78,H*.15);
  if(end){
    cta(chapter===5?'回到起点':'下一章',X,y,()=>chapter===5?begin(0):launch(chapter+1));
  }else{
    const next=openLevel(part);
    cta(best.every(Boolean)?'重 温':!next?'启 程':'继 续',X,y,()=>launch());
  }
  chapterLink(low);
}
function num(n){return String(n).padStart(2,'0')}
// 覆盖小屏时优先保留点击面积；回声篇把关卡画成可预览的星图。
const charts=levels.map(parse);
function miniature(i,x,y,w,h,lit){
  const {nodes,edges,cols,rows,a,b}=charts[i];
  const unit=min(w/(cols-1),h/(rows-1));
  const px=j=>x+unit*(nodes[j].x-(cols-1)/2);
  const py=j=>y+unit*(nodes[j].y-(rows-1)/2);
  g.beginPath();
  for(const e of edges){g.moveTo(px(e.i),py(e.i));g.lineTo(px(e.j),py(e.j))}
  g.strokeStyle=lit?'#c0e2e6':'#9dbacb';g.lineWidth=1.5;g.stroke();
  nodes.forEach((n,j)=>{
    if(n.bit)star(px(j),py(j),5.3,gold);
    else if(j===a||j===b)oval(px(j),py(j),4.2,4.2,j===a?cream:'#4286c2',j===a?'#eb7862':gold,1.6);
    else oval(px(j),py(j),2,2,'#b2cfd8');
  });
}
// 章节册。六张明信片复用游戏里的小鸟和电线，缩小时保留标题和进度。
const palettes=[
  ['#66b8cf','#ffdda0','#b75e45','#334966'],
  ['#22a6ac','#b5f6d8','#238185','#19566a'],
  ['#453e89','#f1a9ba','#585086','#242850'],
  ['#e78263','#ffe698','#b65640','#61374c'],
  ['#123157','#71c9be','#245679','#172d4a'],
  ['#db8996','#ffdaaa','#a34c54','#553653']
];
function postcard(j,x,y,z){
  const {levels:list,name}=chapters[j], [dark,light,mid,edge]=palettes[j];
  const hot=zone(x,y,239*z,192*z,()=>select(j));
  const earned=list.filter((l,i)=>best[bounds[j]+i]===l.par).length;
  const done=list.filter((_,i)=>best[bounds[j]+i]).length;
  pose(x,y,z*(hot?1.03:1));
  const card=new Path2D();card.roundRect(-119,-96,238,192,18);
  g.save();g.translate(0,5);paint(card,'#192b4530');pop();
  paint(card,cream,hot?'#e2603d':'#fff9e4',hot?4:2.5);
  const art=new Path2D();art.roundRect(-114,-91,228,124,[14,14,3,3]);
  g.save();g.clip(art);
  const grad=g.createLinearGradient(0,-92,0,24);
  grad.addColorStop(0,dark);grad.addColorStop(1,light);paint(art,grad);
  oval(59,-46,24,24,'#ffefb9');
  if(j===4)oval(50,-55,22,22,'#366785');
  if(j===2||j===4)for(let k=0;k<15;k++)star(-106+k*15,-78+35*(sin(64*k)*.5+.5),k%3?1.4:3+sin(t+k),cream);
  for(let k=0;k<5;k++)oval(-80+43*k+sin(t*.6+k)*9,-57+13*sin(k*5),13+9*sin(k*4),1,'#fff8dc88',0);
  path('M-120 -5 Q-83 -40 -44 -4 C-21 5 14 7 43 -7 Q85 -42 124 -24 V42 H-120Z',mid);
  path('M-122 12 Q-101 -27 -80 -2 L-50 22 L76 22 Q108 -15 125 1 V41 H-122Z',edge);
  const dx=[35,50,65,57,41,19][j],wire='M-120 -16 Q0 28 120 -16';
  if(j===3){
    path('M-120 -16 Q-71 2 -37 5 L-18 17 M120 -16 Q71 2 37 5 L18 17',null,edge,2);
    for(let k=0;k<5;k++)oval(-11+5*k,15+5*sin(k+t),1.5,1.5,cream);
  }else path(wire,null,edge,2.2);
  if(j===1){
    for(const sign of [-1,1])bell(sign*16,-18,.51,sign,true);
  }
  if(j===2){
    for(const sign of [-1,1]){
      pose(sign*15,-30,sign);path('M-9 0 H13 M5 -7 L13 0 5 7',null,cream,2.4);pop();
    }
  }
  if(j===4){
    path('M-15 -43 Q0 -37 17 -49 M-10 -35 Q2 -32 12 -38',null,cream,1.7);
    star(18,-49,6,gold);
  }
  if(j===5)path('M0 -46 C-24 -58 -6 -71 0 -61 C6 -71 24 -58 0 -46',red,cream,1);
  for(let id=0;id<2;id++){
    const side=id?-1:1;
    bird(-dx*side,6-22*(dx/120)**2,.38,id,side*(j===2?-1:1),0,0,0,j===5);
  }
  pop();
  pill(-82,-69,48,25,'#102b47ad');
  label(j===5?'终章':'0'+(j+1),-82,-68,15,cream);
  label(name,0,54,23,navy,serif);
  label('已过 '+done+' / '+list.length,-37,78,14,mid);
  star(28,77,9,'#d98713');label(String(earned),48,78,15,edge);
  pop();
}
function album(){
  const short=H<630,cols=W<730?2:3,rows=6/cols,top=short?62:91;
  const z=min(1.18,(W-22)/(cols*261),(H-top-12)/(rows*214));
  label('选 择 章 节',X,short?30:47,short?24:32,navy,serif);
  for(let i=0;i<6;i++){
    const x=X+(i%cols-(cols-1)/2)*261*z;
    const y=(top+H-12)/2+(Math.floor(i/cols)-(rows-1)/2)*214*z;
    postcard(i,x,y,z);
  }
}
function chooser(){
  const short=H<630,top=short?91:132;
  const y=short?29:46, off=min(W*.28,175);
  label(chapters[chapter].name,X,y,short?25:31,ink,serif);
  for(const dir of [-1,1]){
    const x=X+off*dir;
    const hot=zone(x,y,49,49,()=>select(chapter+dir));
    pose(x,y,dir*(hot?1.09:1));
    oval(0,0,16,16,hot?cream:'#fff5dcce');
    path('M-3 -6 L4 0 -3 6',null,navy,2.7);pop();
  }
  const sub=chapters[chapter].theme;
  label((chapter===5?'终章':'第'+'一二三四五'[chapter]+'章')+'   ·   '+sub,X,short?67:92,17,ink);
  const k=W<690?2:3,first=bounds[chapter],end=bounds[chapter+1],rows=Math.ceil((end-first)/k);
  const w=min(272,(W-24)/k),h=min(196,(H-top-20)/rows);
  const start=top+(H-top-18-h*rows)/2,active=openLevel(chapter);
  for(let i=first;i<end;i++){
    const l=levels[i],j=i-first;
    const cols=min(k,end-first-Math.floor(j/k)*k);
    const x=X+(j%k-(cols-1)/2)*w,y=start+(Math.floor(j/k)+.5)*h;
    const locked=i>active,done=best[i],par=done&&done<=l.par;
    const status=done?'最佳 '+done+' 步':locked?'未解锁':'目标 '+l.par+' 步';
    const large=chapter>0&&h>144&&w>180;
    if(!large){
      const z=min(1.14,w/211,h/82);
      const hot=!locked&&zone(x,y,200*z,72*z,()=>begin(i));
      pose(x,y,z);
      pill(0,0,199,70,hot?cream:locked?'#fff6ddd9':'#fff6ddef',
        active===i||hot?red:'#29384b28',active===i?3:1.7);
      if(locked)g.globalAlpha=.68;
      oval(-66,0,20,20,locked?'#676876':palettes[chapter][2]);
      label(num(i+1),-66,1,17,cream);
      label(l.name,20,-10,l.name.length>5?18:20,navy,serif);
      label(status,20,14,14,navy);
      if(par)star(75,14,9,'#d07715');
      pop();
    }else{
      const z=min(1.09,w/225,h/178),current=i===active;
      const hot=!locked&&zone(x,y,207*z,161*z,()=>begin(i));
      pose(x,y,z*(hot?1.025:1));
      const card=new Path2D();card.roundRect(-103,-80,206,160,22);
      paint(card,hot?'#285376':current?'#214361f7':locked?'#152941c4':'#152c4bea',
        hot||current?gold:'#beecfa61',current?2.8:1.3);
      if(locked)g.globalAlpha=.73;
      label(num(i+1),-78,-59,15,locked?'#bfdae4':gold);
      if(par)star(78,-59,12,gold);
      if(current)star(78,-59,10+2*sin(t*4),gold);
      miniature(i,0,-24,101,57,!locked);
      label(l.name,0,26,22,cream,serif);
      label(status,0,55,15,locked?'#c0d6ed':gold);
      pop();
    }
  }
}
function bell(x,y,z,id,duet=false){
  pose(x,y,z,.12*sin(3*t+id));
  if(duet){
    const halo=g.createRadialGradient(0,0,0,0,0,32);
    halo.addColorStop(0,'#d5ffff');halo.addColorStop(1,'#68fff600');
    oval(0,0,32,32,halo);
    path('M0 4 Q-6 12 0 19 Q8 13 0 4','#16bdb9',navy,1.8);
    oval(0,-13,4,5,null,navy,2.5);
    path('M-15 7 Q-11 1 -11 -3 A11 10 0 0 1 11 -3 Q11 1 15 7 Q0 11 -15 7Z','#3dd9e6','#145283',2.9);
    path('M-7 -4 Q-6 -8 -2 -8 M-8 2 H8',null,'#fff9c9',2.7);
    star(15,-12,6+sin(t*4),cream);pop();return;
  }
  const halo=g.createRadialGradient(0,0,1,0,0,36);
  halo.addColorStop(0,'#fffad8');halo.addColorStop(1,'#ffe26500');
  oval(0,0,36,36,halo);
  path('M0 8 Q3 21 '+(sin(3*t)*7)+' 28',null,red,5);
  oval(0,-13,4,5,null,'#864b27',2.6);
  oval(0,10,4,5,'#b35825');
  path('M-15 9 Q-10 2 -10 -3 A10 10 0 0 1 10 -3 Q10 2 15 9Z',gold,'#94501f',2.7);
  path('M-6 -4 Q-6 -8 -2 -8',null,cream,3.1);
  star(16,-12,6+2*sin(4*t),cream);
  pop();
}
function burst(i,n,ring){
  for(let k=0;k<n;k++){
    const a=2.4*k;
    particles.push({i,t,ring:!k&&ring,x:cos(a)*(.2+.05*(k%8)),y:sin(a)*.34-.35,k});
  }
}
function trail(dx,dy){
  if(!wind)return;
  const f=clamp((t-wind.t)/.45);
  pose(X,H/2,1,wind.d*PI/2);
  const w=wind.d%2?H:W,h=wind.d%2?W:H;
  g.globalAlpha=.62*sin(PI*f);
  for(let i=-8;i<=8;i++){
    const x=w*(sin(31*i)*.4+(f-.5)*.35),y=h*.036*i;
    pose(x,y,1);path('M0 0 q38 2 72 -4',null,'#fffbea',2);pop();
  }
  pop();
}
function blueTarget(){
  return landing(board,state,state.b,state.wind);
}
function forecast(px,py,r,sag){
  if(jump||state.wind<0||state.a===state.b)return;
  const i=state.b,j=blueTarget(),x=px(i),y=py(i),w=px(j)-x,h=py(j)-y;
  const pulse=.5+.5*sin(t*4);
  if(i===j){
    oval(x,y,r*1.56,r*1.56,null,'#ffc355a0',1.7);
    return;
  }
  const pathY=f=>y+h*f+(h?0:4*f*(1-f)*sag);
  const wire=new Path2D();wire.moveTo(x,y);wire.quadraticCurveTo(x+w/2,y+h/2+(h?0:sag*2),x+w,y+h);
  g.save();
  g.strokeStyle='#ffca4f70';g.lineWidth=r*.94;g.stroke(wire);
  g.strokeStyle='#ffc750';g.lineWidth=max(2,r*.36);g.stroke(wire);
  const f=.15+((t*.82)%1)*.7;
  star(x+w*f,pathY(f),r*.91,cream);
  const ring=r*(1.68+.29*pulse);
  oval(px(j),py(j),ring,ring,null,gold,2.3);
  g.restore();
}
function beatBadge(y){
  const d=state.wind,wait=d<0,blocked=!wait&&blueTarget()===state.b;
  pose(X,y);
  pill(0,0,204,33,'#0e203ee0','#9ecfdb80',1.3);
  // 蓝色头像和黄色围巾对应第二只鸟。
  oval(-80,-1,9.7,9.7,'#284974',cream,1.7);
  oval(-77,-3,1.55,1.55,cream);
  path('M-72 -3 L-66 0 -72 2Z',gold);
  path('M-89 5 Q-80 9 -72 5 M-87 6 L-92 9',null,gold,3);
  label('蓝鸟下拍',-29,.5,16,cream);
  path('M17 -8 V8',null,'#96c3d877',1.4);
  if(wait)label('等待',58,.5,16,'#c9e3e7');
  else{
    pose(38,0,1,d*PI/2);
    path('M-9 0 H9 M2 -7 L9 0 2 7',null,blocked?'#ffb896':gold,2.6);pop();
    label(blocked?'停留':'向'+'右下左上'[d],72,.5,16,blocked?'#ffb896':gold);
  }
  pop();
}
// 断裂从线的中点向两端收缩，留两截短线，撤销时由快照恢复。
function weakWire(w,h,sag,u,weak){
  const len=Math.hypot(w,h),snapped=!!(state.broken&weak);
  const progress=jump&&!(jump.old.broken&weak)?ease((t-jump.t-.06)/.154):1;
  const k=snapped?progress:0;
  pose(0,0,1,h?PI/2:0);
  for(const side of [1,-1]){
    g.save();
    if(side<0){g.translate(len,0);g.scale(-1,1)}
    const end=len*(.5-.33*k),b=h?0:sag;
    g.lineWidth=3*u;g.strokeStyle=night?'#ffc06c':'#993927';
    g.beginPath();
    g.moveTo(0,0);g.quadraticCurveTo(end*.6,b+4*u*k,end,b+k*(h?9*side:12)*u);
    g.setLineDash([7*u,5*u]);g.stroke();g.setLineDash([]);
    if(k>0)oval(end,b+k*(h?9*side:12)*u,2.4*u,2.4*u,night?gold:red);
    pop();
  }
  if(!snapped){
    pose(len/2,h?0:sag,min(u,len/48),-.08+.05*sin(t*2));
    path('M-10 -5 L-5 0 -10 5 M10 -5 L5 0 10 5',null,night?gold:'#933224',2.6);
    path('M2 -9 L-3 0 H3 L-2 9',null,night?gold:red,3);
    pop();
  }
  pop();
}
function mechanicBadge(y){
  const reverse=board.reverse;
  const color=night?'#1b2d50ed':'#fff8e6ea';
  const text=reverse?'蓝鸟逆风':board.duet&&!(board.duet&state.m)?'双铃同拍':'虚线只走一次';
  pose(X,y);
  pill(0,0,202,32,color,night?'#c3ddf885':'#85461f3d',1.4);
  label(text,0,0,16,ink);
  for(const side of [-1,1]){
    if(reverse){
      const d=wind?wind.d:0;
      pose(side*75,0,1,(side<0?d:d+2)*PI/2);
      path('M-11 0 H10 M3 -7 L10 0 3 7',null,side<0?cream:gold,3);pop();
    }else if(board.duet&&!(board.duet&state.m))bell(side*68,0,.52,0,true);
    else{pose(side*78,0,.66);path('M-16 0 H-8 M8 0 H16 M3 -10 L-3 0 H3 L-3 10',null,night?gold:red,3);pop()}
  }
  pop();
}
function scene(){
  const {nodes,edges,cols,rows}=board;
  const extra=board.echo||board.reverse||board.duet||board.fragile;
  const short=H<630,top=extra?(short?116:162):(short?85:126),bottom=H-(short?105:177);
  const cap=min(193,(bottom-top)/(rows-.23));
  const dx=min(231,(W-24)/(cols+.58),cap*1.63),dy=min(cap,dx*1.86);
  const z=min(.89,dx/157,dy/193),r=min(10,dx*.083,dy*.103);
  const px=i=>X+dx*(nodes[i].x-(cols-1)/2);
  const py=i=>(bottom+top)/2+z*48+dy*(nodes[i].y-(rows-1)/2);
  trail();
  const sag=min(8,dy*.045),u=min(1.08,r/8);
  for(const {i,j,d,one,weak} of edges){
    const x=px(i),y=py(i),w=px(j)-x,h=py(j)-y;
    pose(x,y);
    if(weak){
      weakWire(w,h,sag,u,weak);
      pop();continue;
    }
    const wire='M0 0 Q'+w/2+' '+(h/2+(d?0:sag*2))+' '+w+' '+h;
    path(wire,null,night?'#16224173':'#fff5cc73',5*u);
    path(wire,null,ink,max(2,3*u));
    if(one>=0){
      pose(w*.5,d?h*.33:sag,u,one*PI/2);
      path('M-8 -9 L9 0 -8 9Z',night?gold:red,night?'#563f37':cream,2.5);
      pop();
    }
    pop();
  }
  if(board.echo)forecast(px,py,r,sag);
  nodes.forEach((n,i)=>{
    const x=px(i),y=py(i);
    const live=n.bit&(jump?jump.old.m:state.m);
    oval(x,y,r,r,live?gold:paper,night?'#483d5c':navy,max(1.7,2.6*u));
    if(n.duet){
      oval(x,y,r*1.44,r*1.44,null,night?'#82fff9':'#007e91',max(1.5,2.3*u));
      if(!live)oval(x,y,r*.76,r*.76,'#56f2ef');
    }
    if(live)star(x,y,r*.82,'#984525');
    else oval(x-.16*r,y-.22*r,.33*r,.33*r,night?cream:'#cfc7b2');
    if(n.bit&&!live){
      const occupied=n.duet&&(state.a===i||state.b===i);
      if(occupied)bell(x,y+min(dy*.24,28),min(.75,dx/100,dy/125),i,true);
      else bell(x,y-min(dy*.29,45),min(1.15,dx/86,dy/104),i,n.duet);
    }
  });
  const f=jump?clamp((t-jump.t)/jump.duration):1,win=screen==='win';
  const prev=jump?.old||state;
  const meet=state.a===state.b;
  const faceA=state.left;
  const tuck=meet?min(1,(min(px(state.a),W-px(state.a))-3)/(181*z)):1;
  if(meet){
    pose(px(state.a),py(state.a)-r,z*ease(f)*tuck);
    path('M-66 0 H66',null,ink,4);
    pop();
    if(win){
      const a=clamp((t-epoch)/1.9);
      pose(px(state.a),py(state.a)-r-z*tuck*(119+51*a),z*ease(a*5));
      g.globalAlpha=1-ease((a-.63)/.37);
      path('M0 12 C-28 -4 -9 -21 0 -9 C9 -21 28 -4 0 12',red,cream,1.8);
      pop();
    }
  }
  for(let id=0;id<2;id++){
    const k=id?'b':'a',i=state[k],j=prev[k];
    let face=meet?(id?-1:1)*faceA:state.face[id];
    if(id&&board.echo&&!jump&&!meet&&state.wind>=0&&state.wind%2===0&&blueTarget()!==i){
      face=dirs[state.wind][0];
    }
    const delay=board.echo&&id?.19:.13;
    const p=ease((f-delay)/(.97-delay)),a=i===j?0:sin(PI*p),v=wind?sin(PI*clamp((t-wind.t)/.36)):0;
    const lean=win?0:(.1*a+.019*sin(t*3+id));
    const zz=z*(1-(1-tuck)*p);
    const swap=jump&&prev.a===state.b&&prev.b===state.a;
    const offset=swap?(id?-1:1)*a*z:0;
    const x=px(j)+(px(i)-px(j))*p-(meet?50*zz*face*p:0)+(px(j)===px(i)?offset*59:0);
    const y=py(j)+(py(i)-py(j))*p-a*z*49-r+(py(j)===py(i)?offset*56:0);
    const bend=(i===j?0:.11*sin(PI*clamp(f/.24)))+.08*(1-a)*v;
    bird(x,y,zz,id,face,a,bend,lean,meet&&p>.85,v);
  }
  particles=particles.filter(p=>t-p.t<1.1);
  for(const p of particles){
    const a=(t-p.t)/1.1;
    pose(px(p.i)+p.x*dx*2*a,py(p.i)-z*49+(p.y*2.2*a+.7*a*a)*dy);
    g.globalAlpha=1-a*a;
    if(p.ring)label('♫',0,-20,32,night?gold:red);
    else star(0,0,4+p.k%8,[gold,cream,'#ef6842'][p.k%3]);
    pop();
  }
}
function hud(){
  const l=levels[level],short=H<630,head=short?27:44;
  label(num(level+1)+'  ·  '+l.name,X,head,min(short?24:31,W/17,(W-262)/(l.name.length+3)),ink,serif);
  const bells=board.nodes.filter(n=>n.bit&&!n.duet);
  let stats=history.length+' 步    /    目标 '+l.par+' 步';
  if(bells.length)stats+='      风铃 '+bells.filter(n=>n.bit&state.m).length+' / '+bells.length;
  if(board.duet)stats+='    和声 '+(state.m&board.duet?'1':'0')+' / 1';
  label(stats,X,head+(short?32:43),board.duet&&bells.length?15:17);
  if(screen==='play'){
    if(board.echo)beatBadge(head+(short?63:82));
    else if(board.reverse||board.fragile||(board.duet&&!(state.m&board.duet)))mechanicBadge(head+(short?63:82));
    else if(board.duet){
      const y=head+(short?63:82);
      pill(X,y,180,32,'#173955db');label('两只风铃响了',X,y,16,cream);
    }
  }
  if(screen==='win'){
    const y=H-(short?44:88);
    const txt=history.length<=l.par?'完美相遇':'相 遇 了';
    cta(level===bounds[chapter+1]-1?'尾 声':'下一关',X,y,next);
    if(!short)label(txt,X,y-62,26,ink,serif);
    icon('redo',X-132,y,()=>begin(level));
    return;
  }
  const s=min(1,(W-10)/445),y=H-(short?36:74);
  const wait=ready(board,state);
  const msg=t<until?notice:wait?'最后一步，交给它吧':l.hint;
  if(msg){
    const size=min(19,(W-54)/msg.length),my=y-(short?50:66);
    pill(X,my,msg.length*size+32,size+17,'#fff7e2dc');
    label(msg,X,my+1,size,navy);
  }
  icon('undo',X-195*s,y,undo,s);
  icon('redo',X-142*s,y,()=>begin(level),s);
  icon('hint',X+172*s,y,hint,s);
  if(wait){
    const hot=zone(X,y,192*s,58*s,()=>step(4));
    pose(X,y,s*(hot?1.04:1));
    pill(0,0,186,50,hot?red:navy,cream,1.8);
    label('等 待',0,0,22,cream,serif);
    for(const sign of [-1,1])star(sign*61,0,6+2*sin(t*3),gold);
    pop();return;
  }
  [2,3,1,0].forEach((d,j)=>{
    const x=X+(j-1.5)*55*s;
    const hot=zone(x,y,54*s,62*s,()=>step(d));
    const active=wind&&wind.d===d&&t-wind.t<.19;
    pose(x,y,s*(hot?1.06:1),d*PI/2);
    oval(0,0,24,24,active?red:cream,'#2a475533',1.7);
    path('M-10 0 H10 M2 -8 L10 0 2 8',null,active?cream:navy,3.1);pop();
  });
}
function frame(ms){
  t=ms/1000;tick();
  hit=[];tip=null;
  const game=screen==='play'||screen==='win';
  const sky=game?levels[level].sky:screen==='end'||screen==='select'?chapters[chapter].sky:0;
  night=sky===2||sky===8||(sky>=4&&sky<=6);ink=night?cream:navy;paper=night?'#96c4e6':cream;
  g.save();g.setTransform(1,0,0,1,0,0);
  window.paintSky(g,el.width,el.height,t,sky,game||screen==='select'||screen==='atlas'?'play':screen);
  pop();
  g.setTransform(S,0,0,S,0,0);g.lineCap='round';g.lineJoin='round';
  if(game){
    const grad=g.createLinearGradient(0,0,0,H);
    const shade=night?'#162142':'#fff5de';
    for(const [u,a] of [[0,'8c'],[.23,'00'],[.68,'00'],[.85,'74'],[1,'18']])
      grad.addColorStop(u,shade+a);
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    scene();hud();
  }else if(screen==='select')chooser();
  else if(screen==='atlas')album();
  else poster(screen==='end');
  const b=min(43,W*.08,H*.069);
  if(game||screen==='atlas')icon('home',b,b,home);
  if(screen==='select')icon('grid',b,b,atlas);
  if(game)icon('grid',W-b,b,select);
  icon(muted?'mute':'sound',W-b-(game?52:0),b,sound);
  if(tip && !(screen==='play'&&t<until)){
    const x=min(W-74,max(74,tip.x)),y=tip.y+(tip.y<H/2?49:-49);
    pill(x,y,138,32,navy);
    label(tip.text,x,y+1,15,cream);
  }
  el.style.cursor=hit.some(box=>inside(focus,box))?'pointer':'default';
  requestAnimationFrame(frame);
}
const keys=['arrowright','arrowdown','arrowleft','arrowup','d','s','a','w'];
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase(),d=keys.indexOf(k);
  const choose=['title','atlas','select'].includes(screen);
  if(choose&&/^[1-6]$/.test(k)){e.preventDefault();unlock();select(Number(k)-1);return}
  if(d<0&&!['enter',' ','m','h','z','r','escape','e'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  unlock();
  if(k==='m')sound();
  else if(k==='escape')screen==='select'?atlas():home();
  else if(screen==='select'&&(d===0||d===2))select(chapter+(d===0?1:-1));
  else if(k==='e'&&choose)launch(4);
  else if(k==='enter'||k===' '){
    if(screen==='title'||screen==='atlas')launch();
    else if(screen==='select')launch(chapter);
    else if(screen==='play'&&board.final&&ready(board,state))step(4);
    else if(screen==='win')next();
    else if(screen==='end'&&t-epoch>4.4)chapter===5?begin(0):launch(chapter+1);
  }else if(screen==='win'&&k==='r'){begin(level)}
  else if(screen==='play'){
    if(d>=0)step(d%4);
    else if(k==='z')undo();
    else if(k==='r')begin(level);
    else if(k==='h')hint();
  }
});
function point(e){
  const box=el.getBoundingClientRect();
  return {x:(e.clientX-box.left)*W/box.width,y:(e.clientY-box.top)*H/box.height};
}
el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')focus=point(e)});
el.addEventListener('pointerleave',()=>{focus=null});
el.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return;
  unlock();el.setPointerCapture(e.pointerId);
  const p=point(e);
  pointer={...p,id:e.pointerId,box:hit.find(b=>inside(p,b))};
});
el.addEventListener('pointercancel',()=>{pointer=null});
el.addEventListener('pointerup',e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const {x,y,box}=pointer,p=point(e);pointer=null;
  let dx=p.x-x,dy=p.y-y;
  if(box){
    if(inside(p,box))box.run();
    return;
  }
  if(screen!=='play')return;
  if(Math.hypot(dx,dy)<18)return;
  step(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3));
});
requestAnimationFrame(frame);
})();
