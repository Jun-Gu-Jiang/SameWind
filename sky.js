// 《同一阵风》 海岸。天际线缓存为一张画，风、海光、海鸟和灯塔在上面独立运动。
(() => {
'use strict';
const themes = [
// zenith, haze, horizon, sun, cirrus, cloud, shadow, under, bay, foam, cape, cliff, pines, ink, light roof, dark roof, wall, gleam
'79c4d4 fce6c1 ffac79 fff5b4 fffce4 fff3cf ffc494 f19376 5499ae ffdfa2 958799 586885 254967 162f49 ea6b43 99403e ffe1ac fff6d8',
'67bfd8 def2e4 fff1c2 fff8cf f3fff6 fffef1 c3e6de 9dd5d0 3e9eae a9e4d9 77b5bc 4c8e9f 28576a 143553 e96e42 944242 fff3ce fffffa',
'16284c 284574 986894 fff6c9 d1d4ed 485581 423f71 332f61 244469 d1cbfc 484979 2b355a 1b2848 0e1e39 a05f69 684457 93859b ffd381',
'e7a8b5 fce2cb ffa977 fff6c9 fffad4 ffeacd fbb390 e4776d 897696 ffe0ab b17b8a 745b7c 3b3d62 1f2d4f de5e46 913945 ffdeb1 fff5ce',
'0b213f 1f5364 77c8af fff2ba d3f8ea 5b92a1 335671 263b62 24506b 95e9d0 3b727b 204366 172e4a 101e38 937068 493251 9a96a4 ffd68c',
'171939 364576 a97699 ffe8ae f7e9ff 636394 534b7f 383a69 333d67 e6b0d5 544677 353864 29264b 131831 be6c72 5d3658 a18aa8 ffcf7c',
'132042 33466c d68680 ffdb97 ffeadc 936d82 624e7b 373b6c 354a68 e6a290 584670 343a63 29284d 121834 b85647 59324a a57e81 ffd780',
'6acac7 c8e8ce ffe6ac ffffcd f9fff2 fefad9 92d9c8 5faaa9 176e83 a5f1cb 57adac 2e8992 215870 153851 f17049 a33633 ffeaaf fff5ce',
'272655 525192 d5829c ffe7bd fcefff 9990c7 766ca5 514f80 3d4976 f9a1a5 735687 453e77 292e5d 171836 b86665 734164 b99ac1 ffd083',
'ef996d ffcfa4 ffee9c ffffbc ffeccb ffe5bf eca26e d98157 9e666b f4bf8b c88265 8f5658 603e50 382942 c93326 90242c ffcda1 fff3af'
].map(a=>a.split(' ').map(s=>'#'+s));
const TAU=2*Math.PI;
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function oval(g,c,x,y,w,h=w,ang=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,ang,0,TAU);g.fill()}
function rect(g,c,x,y,a,b){g.fillStyle=c;g.fillRect(x,y,a,b)}
function poly(g,c,...xy){g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.closePath();g.fillStyle=c;g.fill()}
function stroke(g,c,w,...xy){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.stroke()}
function gradient(g,y,h,...a){let l=g.createLinearGradient(0,y,0,y+h);a.forEach((c,i)=>l.addColorStop(i/(a.length-1),c));return l}
function glow(g,c,x,y,r){let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');rect(g,l,x-r,y-r,r*2,r*2)}
function cloud(g,x,y,w,h,p,r,flip){
  g.save();g.translate(x,y);g.scale(flip?-1:1,1);
  let lumps=[];
  for(let i=0;i<28;i++){
    let s=i/28,am=1-s,ht=h*(.18+.82*Math.pow(am,.64))*(.7+r()*.36);
    lumps.push([s*w,-ht*.34,Math.min(w*.19,ht*(.65+r()*.72)),ht*(.29+r()*.56)]);
  }
  for(let j=0;j<3;j++){
    let color=[p[4],p[5],p[6]][j];g.globalAlpha*=j==2?.78:1;
    for(let [a,b,w0,h0] of lumps){
      if(j==2&&a>w*.82)continue;
      oval(g,color,a-j*2,b+j*h*(j==2?.12:.055),w0,h0*(j==2?.84:1));
    }
    oval(g,color,w*.35,j*1.5,w*.7-(j==2?w*.14:0),h*.086);
  }
  for(let i=0;i<16;i++){let a=r()*w;oval(g,i%3?p[6]:p[5],a,h*r()*.14,w*(.02+r()*.16),1+r()*2)}
  g.restore();
}
function ridge(g,c,x,y,w,h,r,d,foot=910){
  let pts=[x,foot,x,y];
  for(let i=0;i<=90;i++){let t=i/90,hh=y+h*t-(h*Math.sin(t*8)*.11+h*Math.cos(t*18)*.052+r()*d)*(1-t**4);
    pts.push(x+t*w,hh)}
  poly(g,c,...pts,x+w,foot);
}
function house(g,x,y,s,p,r,night){
  g.save();g.translate(x,y);g.scale(s,s);
  let ht=22+r()*29,w=32+r()*27,f=r()>.5;
  rect(g,p[11],0,-ht,w,ht+13);
  rect(g,p[16],w*.52,-ht,w*.48,ht+13);
  poly(g,p[16],w*.5,-ht+1,w*.76,-ht-14,w,-ht+1);
  if(r()>.6)rect(g,p[15],w*.34,-ht-20,4,16);
  poly(g,p[14],-4,-ht+2,w*.16,-ht-14,w*.76,-ht-14,w*.54,-ht+2);
  stroke(g,p[15],3,-3,-ht+2,w*.52,-ht+2,w*.76,-ht-14,w+2,-ht+2);
  for(let i=0;i<3;i++)for(let j=0;j<(ht>38?2:1);j++){
    let a=[w*.09,w*.32,w*.68][i],b=-ht+7+j*15;
    rect(g,r()>(night?.33:.92)?p[17]:p[12],a,b,5,8);
  }
  if(f){rect(g,p[12],w*.42,-ht-28,1,19);rect(g,p[12],w*.42-5,-ht-25,10,1)}
  g.restore()
}
function lighthouse(g,x,y,s,p,night){
 g.save();g.translate(x,y);g.scale(s,s);
 const off=night?'#ada3b2':'#fff2cf';
 poly(g,off,-23,4,-14,-134,14,-134,24,4);
 g.save();g.clip();
 for(let h of [-122,-65])rect(g,p[14],-28,h,56,26);
 poly(g,night?'#11234199':'#71365d44',-26,2,-26,-135,0,-135,-4,2);
 g.restore();
 rect(g,p[13],-21,-134,42,6);
 rect(g,p[14],-12,-159,24,25);
 rect(g,'#ffc95f',-9,-155,18,16);rect(g,'#fff7b4',0,-155,8,16);
 for(let i=-8;i<10;i+=8)rect(g,p[13],i,-156,1.6,18);
 poly(g,p[14],-17,-157,0,-172,17,-157);
 poly(g,p[15],-17,-157,0,-172,-3,-157);
 stroke(g,p[13],2,-17,-157,17,-157);stroke(g,p[13],1.6,0,-171,0,-185);oval(g,p[14],0,-184,2.8);
 stroke(g,p[13],1.5,-20,-134,-20,-144,20,-144,20,-134);
 for(let i=-15;i<=15;i+=5)rect(g,p[13],i,-144,1,12);
 for(let i=0;i<3;i++)rect(g,p[13],2,-111+40*i,5,9);
 rect(g,p[13],-6,-20,10,22);
 rect(g,p[16],-46,-25,29,25);poly(g,p[14],-51,-22,-40,-36,-16,-36,-14,-22);
 glow(g,'#ffda6e99',0,-147,30);
 g.restore();
}
function tree(g,x,y,s,c,r){
 g.save();g.translate(x,y);g.scale(s,s);rect(g,c,-1,-27,2,28);
 for(let j=0;j<5;j++)oval(g,c,r()*3-1,-15-j*3,5-j*.5,11-j*.7);
 g.restore()
}
function sail(g,x,y,s,p,night){
  g.save();g.translate(x,y);g.scale(s,s);
  poly(g,p[12],-17,-4,19,-4,9,1,-11,1);
  rect(g,p[13],0,-41,1,39);poly(g,p[16],-16,-6,-1,-38,-1,-7);
  poly(g,night?p[11]:p[5],2,-33,14,-9,2,-6);
  rect(g,p[9]+'aa',-24,2,58,1.5);g.restore()
}

function pole(g,x,y,s,p,r,side){
 g.save();g.translate(x,y);g.scale(s*side,s);g.transform(1,0,.03,1,0,0);
 let c=p[13],a=p[12],b=p[11];
 poly(g,a,-7,-68,6,-68,12,700,-12,700);poly(g,c,-7,-68,-1,-68,1,700,-12,700);
 rect(g,p[16],3,-67,1.6,558);
 for(let k of [-44,-1,65]){
   let d=k===65?22:40;
   rect(g,c,-d,k,d*2,7);rect(g,b,-d,k,d*2,1.6);
   stroke(g,c,3,-d+6,k+4,0,k+32,d-6,k+4);
   for(let j of [-d+5,d-5]){rect(g,c,j-2,k-13,4,14);for(let l=0;l<3;l++)rect(g,c,j-4,k-12+l*3.6,8,2.5)}
 }
 rect(g,c,-10,108,20,8);rect(g,c,-13,127,26,4);
 rect(g,c,-24,138,20,44);rect(g,b,-15,140,8,39);
 g.restore();
}
// 回声篇的两道极光互相追随。光幕烘进背景，逐帧只画星光和流星。
function curtains(g,W,k,r){
 const colors=k===4?['#54f6cd','#8dd8ff']:k===5?['#aa9aff','#ff95c6']:['#ffac85','#e780ae'];
 g.save();g.globalCompositeOperation='screen';
 for(let a=0;a<2;a++){
  const step=Math.max(.85,W/1700);
  for(let x=0;x<W;x+=step){
   const u=a?1-x/W:x/W, wave=Math.sin(8*u+.7*a+k);
   const y=110+118*a+u*114+62*wave+19*Math.cos(14*u+k*.76);
   const h=138+110*(1+Math.cos(12*u))+r()*32;
   const c=colors[a],light=g.createLinearGradient(x,y-h,x,y+38);
   light.addColorStop(0,c+'00');light.addColorStop(.7,c+'44');
   light.addColorStop(.87,c+'b4');light.addColorStop(.9,c+'81');light.addColorStop(1,c+'00');
   g.globalAlpha=(.27+.13*r()+.09*wave)*Math.pow(.42+Math.abs(2*u-1)*.58,2);
   rect(g,light,x,y-h,step+.15,h+38);
  }
 }
 g.restore();
}
function makeSky(w,h,k,play){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{alpha:false}),p=themes[k],W=900*w/h,H=900,R=Math.min(W/1350,1.12),small=W<960;
 g.scale(h/900,h/900);
 const r=rng(8139+k),night=k===2||k===8||(k>=4&&k<=6);
 let horizon=play?721:637, sx=W*(play?.882:.74),sy=play?580:432, sr=Math.min(W*.083,play?75:100);
 if(small){sy=play?650:360;sx=.83*W;sr=W*.087}
 if(night){sx=W*.82;sy=play?185:224;sr*=.79}
 let l=g.createLinearGradient(0,0,0,horizon);l.addColorStop(0,p[0]);l.addColorStop(.62,p[1]);l.addColorStop(1,p[2]);rect(g,l,0,0,W,900);
 if(k>=4&&k<=6)curtains(g,W,k,r);
 if(night)for(let i=0;i<W*.21;i++){let x=r()*W,y=r()*horizon;g.globalAlpha=r()*.65+.08;oval(g,'#ffedd8',x,y,.45+1.15*r())}
 g.globalAlpha=1;
 if(!night){
  glow(g,'#fff0baa0',sx,sy,W*.43);
  for(let i=0;i<28;i++){
   let x=r()*W,y=40+r()*500;
   oval(g,p[4]+'54',x,y,25+r()*108,.5+r()*1.2,-.025);
  }
 }
 // Banks of warm cumulus framing the negative space.
 for(let i of [-1,1]){
   const edge=i===-1?0:W,rev=i===1;
   cloud(g,edge,i<0?332:315,W*(play?.125:.145),134*R,p,r,rev);
   cloud(g,edge,i<0?362:353,W*(play?.194:.226),64*R,p,r,rev);
   cloud(g,edge,horizon-61,W*.21,114*R,p,r,rev);
   cloud(g,edge,horizon-34,W*.35,58*R,p,r,rev);
 }
 glow(g,night?'#f7efcd43':'#fff39a81',sx,sy,sr*2.5);
 glow(g,'#fff3cd59',sx,sy,sr*1.5);
 if(k>=4&&k<=6){
  g.save();g.translate(sx,sy);g.scale(sr,sr);g.rotate(-.48);
  g.fillStyle=gradient(g,-1,2,p[4],p[3]);g.beginPath();
  g.arc(0,0,1,Math.PI*.32,Math.PI*1.68);
  g.bezierCurveTo(-.54,-.71,-.54,.71,.536,.844);g.fill();g.restore();
 }else{
  oval(g,gradient(g,sy-sr,2*sr,p[4],p[3]),sx,sy,sr);
  if(night){for(let i=0;i<12;i++)oval(g,'#edc99b44',sx+(r()-.5)*sr,sy+(r()-.5)*sr,sr*.02+r()*sr*.1)}
 }
 if(!night&&!play){oval(g,p[4]+'b0',sx+sr*.81,sy+sr*.38,sr*.68,1.4);oval(g,p[4]+'99',sx+sr*.82,sy+sr*.52,sr*.47,1.2)}
 // Bay, highlights, distant islands.
 for(let i=0;i<6;i++){
   let x=r()*W,hh=3+25*r();oval(g,p[10]+'85',x,horizon+4,hh*6,hh);
 }
 for(let i of [-1,1]){
  let x=i<0?0:W;
  ridge(g,p[10],x,horizon-87*R,-i*W*.37,105*R,r,3);
  ridge(g,p[11],x,horizon-57*R,-i*W*.29,75*R,r,3);
 }
 rect(g,gradient(g,horizon,H-horizon,p[9],p[8],p[11]),0,horizon,W,H-horizon);
 rect(g,p[17]+'b5',0,horizon,W,1.6);
 for(let i=0;i<W*.32;i++){
  let x=r()*W,y=horizon+r()*(H-horizon),s=(y-horizon)/300;
  g.globalAlpha=.06+.35*r();oval(g,r()<.36?p[11]:p[17],x,y,r()*(9+66*s)+1,.4+r()*s*1.7);
 }
 for(let i=0;i<210;i++){
  let y=horizon+r()**2*(H-horizon),d=(y-horizon)/(H-horizon),x=sx+(r()+r()-1)*(27+128*d);
  g.globalAlpha=.15+.68*r();oval(g,p[3],x,y,1+r()*(12+d*21),r()*1.4+.4)
 }
 g.globalAlpha=1;
 if(!small){
  sail(g,W*.321,horizon+48,.65,p,night);sail(g,W*.352,horizon+32,.36,p,night);
  sail(g,W*.696,horizon+76,.84,p,night);
 }
 // A hillside village and the keeper's cape.
 const shore=play?832:765;
 ridge(g,p[12],0,shore-135*R,W*.27,132*R,r,6,shore-3*R);
 for(let j=0;j<3;j++){
   for(let i=0;i<17;i++){
    let u=i/17,x=u*W*(.24-j*.008), y=shore+(-103+u*114+j*37+r()*20)*R;
    if(i%3==1)tree(g,x+7,y,1.3*R,p[12],r);
    house(g,x,y,(.53+r()*.35+j*.13)*R,p,r,night);
   }
 }
 ridge(g,p[12],0,shore-20*R,W*.304,110*R,r,9,shore+90*R);
 let lx=W*.837,ly=horizon+39*R,scale=(play?.65:.93)*R;
 if(!play)lighthouse(g,lx,ly,scale,p,night);
 for(let j=0;j<18;j++){
   let x=lx+(j+1)*11*R;
   tree(g,x,ly+5*R,R*(1+r()*.69),p[12],r)
 }
 ridge(g,p[12],W,ly-24*R,-W*.21,24*R,r,6,ly+13*R);
 oval(g,p[12],lx-13*R,ly+7*R,47*R,9*R);
 ridge(g,p[12],W,ly-9*R,-W*.225,31*R,r,4,ly+22*R);
 ridge(g,p[12],W,ly-14*R,-W*.264,115*R,r,13,ly+101*R);
 for(let j=0;j<24;j++){
   let x=lx-(.04+.05*r())*W,y=ly+(32+23*r())*R;
   oval(g,p[9]+'a0',x,y,R*(3+21*r()),R*.87);
 }
 if(!play&&!small){
  let ty=900*.555-Math.min(900*.086,W*.072)*(.78**2);
  for(let i of [-1,1]){
    let x=i<0?W*.11:W*.89,sgn=i<0?1:-1;
    g.strokeStyle=p[13];g.lineWidth=2;
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(x+(j==1?33:-32)*sgn*R,ty+[-51,-9,58][j]*R);
      g.quadraticCurveTo(x-sgn*W*.09,ty+(33+56*j)*R,x-sgn*W*.17,ty+(-25+34*j)*R);g.stroke();
    }
    pole(g,x,ty,R,p,r,sgn);
  }
 }
 for(let sign of [1,-1]){
   let x=sign==1?0:W;
   ridge(g,p[13],x,(play?851:771)+r()*30,sign*.45*W,131,r,12);
   for(let j=0;j<128;j++){
    let d=r()**2*.31*W,y=(play?855:808)+d/W*310+r()*36,s=(.6+.7*r())*(1-d/W*2);
    oval(g,p[13],x+sign*d,y,50*s,25*s);
    let x0=x+sign*d,x1=x0+(10+r()*22)*s,y1=y-(r()*99+23)*s;
    stroke(g,p[13],2,x0,y,x1,y1);oval(g,p[13],x1-8*s,y1+20*s,4*s,24*s,.7);
    if(r()>.68){oval(g,p[14],x1,y1,4*s,8*s,.5);oval(g,p[17],x1,y1,1.8*s)}
   }
 }
 if(play){
    if(!night)rect(g,'#fff6df30',0,0,W,H);else rect(g,'#14284d33',0,0,W,H);
    let veil=g.createRadialGradient(W/2,H*.456,1,W/2,H*.456,Math.max(W*.48,H*.55));
    veil.addColorStop(0,night?'#24396066':'#fff8e995');veil.addColorStop(1,night?'#24396000':'#fff8e900');rect(g,veil,0,0,W,H);
 }
 // Fine paper grain, baked just once on this backing store.
 g.setTransform(1,0,0,1,0,0);
 let paper=document.createElement('canvas');paper.width=192;paper.height=192;
 let b=paper.getContext('2d'),img=b.createImageData(192,192);
 for(let i=0;i<img.data.length;i+=4){img.data[i]=img.data[i+1]=img.data[i+2]=r()>.5?254:8;img.data[i+3]=r()*10}
 b.putImageData(img,0,0);rect(g,g.createPattern(paper,'repeat'),0,0,w,h);
 return {c,W,sx,sy,horizon,lx,ly,scale,night,p};
}

let cache=null,last='';
window.paintSky=function(g,w,h,t,index=0,mode='play'){
  if(!w||!h)return;
  const play=mode==='play',k=index|0,key=[w,h,k,play].join();
  if(last!==key){cache=makeSky(w,h,k,play);last=key}
  const {c,W,sx,sy,horizon,lx,ly,scale,night,p}=cache;
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.scale(h/900,h/900);
  let r=rng(4477);
  for(let i=0;i<64;i++){
    let y=horizon+4+139*r(),x=sx+(r()-.5)*(y-horizon+50)*1.9;
    let z=Math.max(0,Math.cos(t*(1+r()*3)+i*5));
    if(z>.04){g.globalAlpha=z*.78;oval(g,p[17],x+3*Math.cos(t+i),y,z*9,.8);if(i%5==0)oval(g,p[17],x+3*Math.cos(t+i),y,.74,z*4)}
  }
  if(night){
   for(let j=0;j<44;j++){g.globalAlpha=.35+.32*Math.sin(2*t+j*8.3);oval(g,p[4],W*r(),r()*horizon,.8+r()*1.5)}
  }
  if(k===7||k===8||k===9){
    g.save();
    for(let j=0;j<22;j++){
      const seed=r(),factor=r(),phase=t*(.65+seed*.45)+j,side=j%2?1:-1;
      let x=seed*W,y=40+factor*748;
      if(k===7){
        y=740-((factor*700+t*(7+18*seed))%710);x+=18*Math.sin(phase);
        const radius=2+seed*4;
        g.globalAlpha=.48*Math.sin((740-y)/710*Math.PI);
        g.beginPath();g.arc(x,y,radius,0,TAU);
        g.strokeStyle='#ffffff';g.lineWidth=1;g.stroke();
        oval(g,'#fffcee',x-radius*.4,y-radius*.46,1);
      }else if(k===8){
        x=(seed*(W+150)+t*side*(27+27*factor)%(W+150)+W+150)%(W+150)-75;
        g.globalAlpha=.32;
        stroke(g,side>0?'#d2ecff':'#ffd3b4',1.35,x,y,x+side*33,y-2,x+side*52,y-5);
        oval(g,'#fffde7',x,y,3,1.3);
      }else{
        const f=(factor+t*(.025+seed*.025))%1;
        x=(x+f*W*.28+28*Math.sin(phase*2))%W;
        y=-30+860*f;
        g.globalAlpha=.72*Math.sin(Math.PI*f);
        const size=4+seed*5;
        oval(g,j%2?'#d95d26':'#ffe395',x,y,size,1+Math.abs(2.3*Math.sin(phase)),phase);
      }
    }
    g.restore();
  }
  if(k>=4&&k<=6){
    for(let j=0;j<2;j++){
      const f=((t+10-j*.54)%10)/1.65;
      if(f>1)continue;
      const x=W*(.84-.59*f),y=14+143*f+25*j;
      const trail=g.createLinearGradient(x,y,x+W*.14,y-34);
      trail.addColorStop(0,j?'#ffcb76':'#bcfafa');trail.addColorStop(1,'#ffffff00');
      g.globalAlpha=.78*Math.sin(Math.PI*f);
      stroke(g,trail,1.6,x,y,x+W*.14,y-34);oval(g,p[4],x,y,2.1);glow(g,p[4]+'80',x,y,10);
    }
  }
  if(!play){
    g.globalAlpha=.9;glow(g,'#ffca6880',lx,ly-scale*147,scale*(24+12*Math.sin(1.8*t)));
    for(let i=0;i<5;i++){
      g.globalAlpha=.64;
      let x=((t*12+W*.235-i*29+128)%(W+256))-128,y=93+18*Math.sin(.39*t+i*.7)+i*8;
      let flap=Math.sin(t*3.4+i*1.9)*4-4, s=i%2?6:9;
      g.beginPath();g.moveTo(x-s,y+flap);g.quadraticCurveTo(x-s*.35,y+flap*.4-1,x,y+1);
      g.quadraticCurveTo(x+s*.45,y+flap*.4-2,x+s,y+flap+.5);
      g.strokeStyle=p[12];g.lineWidth=1.7;g.stroke();
    }
  }
  g.restore();
}
})();
