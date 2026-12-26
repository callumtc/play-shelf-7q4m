/* Rooftop relay. The paths and the visible repair line use the simulation's coordinates. */
const RoofView=(()=>{
'use strict';
const {TAU,clamp,mix,box,poly,line,circle,ellipse,fade,type,pill,star,coin,trail,effects}=ShelfDraw;
const {random,aim,routePoint,link}=ShelfLab;
const ink='#1e3840', red='#fa413c', mango='#ffbf35', cream='#fffbe3';
const walls=[['#ffb86e','#de6850','#8e5149'],['#93e5c4','#379895','#246e74'],['#ffc76a','#e39848','#b76746'],['#ffa398','#d45c54','#99454c'],['#97d5f1','#528ec2','#385889']];
function cloud(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 const white='#fffdf2';
 box(c,0,-10,131,16,8,'#c2f3ff');
 box(c,0,-14,131,15,7,white);
 box(c,22,-32,49,28,12,white);
 box(c,44,-44,47,39,15,white);
 box(c,75,-27,40,22,12,white);
 c.restore();
}
function street(c,w,h,cam,s,g,t,quiet){
 const baseline=h*.74;
 c.fillStyle=fade(c,0,0,0,h,'#35b9fb','#89dff8','#ffedbc','#ffe6ae');
 c.fillRect(0,0,w,h);
 const day=g.seed%4;
 const sunX=w*(day%2===0?.73:.29),sunY=h*.3;
 const glow=c.createRadialGradient(sunX,sunY,15,sunX,sunY,h*.48);
 glow.addColorStop(0,'#fffddb90');glow.addColorStop(1,'#fffdec00');
 c.fillStyle=glow;c.fillRect(0,0,w,h);
 circle(c,sunX,sunY,Math.min(39,h*.08),'#fffac9');
 const drift=quiet?0:t;
 c.save();
 for(let i=-2;i<7;i++){
  const a=(i+2)*.197+day*.04;
  const x=((w*(a+.48)-cam*.04+drift*3+2*(w+200))%(w+200))-140;
  c.globalAlpha=i%2===0?.93:.62;
  cloud(c,x,(.12+((i+2)*3%7)*.053)*h,(.45+((i+3)%4)*.15)*clamp(w/690,.76,1.16));
 }
 c.restore();
 if(!quiet){
  for(let i=0;i<4;i++){
   const x=w-((t*11+i*19+w*.11)%(w+140)),y=.19*h+Math.abs(1.5-i)*10+Math.sin(t*2+i)*4;
   const up=Math.sin(i*1.6+5*t)*2;
   line(c,[x-5,y-1-up,x,y+2,x+5,y-1-up],'#257e9b80',1.5);
  }
 }
 for(let layer=0;layer<3;layer++){
  const scale=(.65+layer*.17)*Math.max(.66,Math.min(1,s)),dx=(layer===0?.1:layer===1?.21:.41)*cam;
  const cell=[74,96,124][layer]*scale;
  const start=Math.floor(dx/cell)-1;
  const colours=[['#aadcf1','#92cee7','#c7e8ee'],['#81bcce','#6aaaba','#8cc4d4'],['#5496ad','#75aeb4','#5b91a6']][layer];
  for(let i=start;i<=start+Math.ceil(w/cell)+3;i++){
   const r=random(g.seed+1601+(i+35)*31+layer*295);
   const bw=cell*(.76+r()*.31),x=i*cell-dx;
   const y=baseline+(layer-1)*58*scale-(r()*102+25)*scale;
   const a=colours[Math.floor(r()*3)];
   box(c,x,y,bw,h-y+20,2,a);
   if(i%4===0)box(c,x+10*scale,y-17*scale,bw*.42,21*scale,1,a);
   if(i%7===1){
    line(c,[x+bw*.64,y,x+bw*.64,y-45*scale],a,3*scale);
    circle(c,x+bw*.64,y-46*scale,3*scale,'#f9d8ab');
   }
   c.fillStyle=layer===0?'#fcfded65':'#ecf6e058';
   c.fillRect(x,y,bw,4*scale);
   c.fillStyle='#285b781e';c.fillRect(x+bw*.79,y+4*scale,bw*.21,h-y);
   for(let r=0;r<4;r++)for(let k=0;k<3;k++){
    c.fillStyle=(k+r+i)%5?'#3d78942e':'#ffebbf9c';
    c.fillRect(x+(.1+k*.22)*bw,y+(13+29*r)*scale,bw*.115,17*scale);
   }
   if(layer===2&&i%3===1){
    box(c,x+12*scale,y-6*scale,38*scale,8*scale,2,'#556f76');
    for(let b=0;b<3;b++)circle(c,x+(19+10*b)*scale,y-10*scale,8*scale,'#438e82');
   }
  }
 }
 const fog=fade(c,0,h*.55,0,h,'#ffd99900','#ffd49755');c.fillStyle=fog;c.fillRect(0,h*.55,w,h*.45);
}
function roof(c,p,n,col,w,state){
 const [lite,body,shade]=walls[col%walls.length], r=w/2;
 c.save();c.translate(p.x,p.y);
 c.fillStyle=body;c.fillRect(-r+7,8,w-14,550);
 c.fillStyle=shade;c.fillRect(-r+7,16,w-14,11);
 c.fillStyle='#8734322d';c.fillRect(r-18,23,11,531);
 c.fillStyle='#fff7c036';c.fillRect(-r+7,23,6,530);
 for(let row=0;row<6;row++){
  const y=42+68*row;
  if(row>3)continue;
  const count=w>116?3:2,space=(w-29)/count;
  for(let k=0;k<count;k++){
   const x=-r+15+(k+.5)*space;
   box(c,x-12,y-3,24,37,[11,11,2,2],shade);
   box(c,x-10,y,20,32,[9,9,1,1],(row+k+n)%5===1?'#ffdf82':'#235579',cream,2.6);
   poly(c,[x-8,y+10,x+7,y+4,x+7,y+13,x-8,y+20],'#ffffff35');
   line(c,[x-9,y+11,x+9,y+11],cream,1.8);
   line(c,[x,y+10,x,y+30],cream,1.4);
   box(c,x-14,y+31,28,4,1.3,lite);
  }
  box(c,-r+4,y+46,w-8,5,1,lite);
 }
 poly(c,[-r+8,0,-r+19,-10,r-11,-10,r,0],lite);
 box(c,-r,0,w,15,3,shade);
 box(c,-r,0,w,11,2,lite);
 box(c,-r+2,0,w-4,4,1,state==='target'?'#e9ff78':state==='owned'?'#fdf7cd':'#ffe4bf');
 for(let x=-r+13;x<r-3;x+=29)line(c,[x,6,x,10],'#c772554d',1.5);
 if(state==='owned'){
  box(c,-r+10,-4,8,5,1,'#008870');
  if(n>0){
   line(c,[-r+15,-5,-r+15,-25],ink,2);
   poly(c,[-r+15,-25,-r+32,-21,-r+15,-16],n%2?'#d2ff5d':'#fffbe8');
  }
 }
 c.restore();
}
function tower(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i of [-1,1])line(c,[i*14,-49,i*20,0],'#524a41',5);
 line(c,[-16,-30,17,-2],'#594e3e',3);line(c,[16,-30,-17,-2],'#594e3e',3);
 box(c,-24,-82,48,51,7,'#547581','#394e5a',2);
 box(c,-19,-78,9,43,3,'#94b2b2');
 for(let i=0;i<3;i++)box(c,-26,-72+i*16,52,4,2,'#354c5a');
 poly(c,[-31,-79,0,-97,31,-79],'#db5336','#853e36',1.5);
 c.restore();
}
function leg(c,x,y,offset,rot){
 c.save();c.translate(x,y);c.rotate(rot);
 box(c,-6,0,12,19,2,offset?'#204693':'#326bda','#193960',1.4);
 box(c,-6,15,17,7,1.7,offset?'#d8dfe1':'#fff6e9','#35476a',1.3);
 c.restore();
}
function arm(c,x,y,rot,back,skin){
 c.save();c.translate(x,y);c.rotate(rot);
 box(c,-5,-3,10,17,2,back?'#dd8a13':mango,'#8e5425',1.35);
 box(c,-5,10,10,13,3,skin,'#965924',1.35);
 line(c,[-3,17,1,17],'#c8771e',1.2);c.restore();
}
function avatar(c,x,y,k,t,pose='catch',rot=0,hue='#f33530'){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
 const fly=pose==='fly',toss=pose==='throw',skin='#ffd040',tilt=fly?0:Math.sin(t*3)*.035;
 c.rotate(tilt);
 leg(c,-6,-21,true,fly?.19:.26);leg(c,5,-21,false,fly?-.12:-.15);
 const a=pose==='catch'?-2.15:toss?-2.95:fly?-2.86:-.16;
 arm(c,9,-40,a+(fly?-.26:.23),true,skin);
 box(c,-12,-44,25,25,3,mango,'#8a4b22',1.5);
 box(c,-10,-42,21,7,2,'#ffda4c');
 box(c,-11,-25,23,5,1,'#ec9514');
 line(c,[3,-35,8,-36,7,-31],'#fff6c6',2.3);
 box(c,-13,-68,28,25,6,skin,'#86431f',1.55);
 box(c,-11,-63,5,16,2,'#ffe577');
 ellipse(c,3,-57,1.8,2.4,ink);ellipse(c,11,-57,1.7,2.4,ink);
 c.beginPath();c.moveTo(4,-52);c.quadraticCurveTo(8,-47,11,-52);c.strokeStyle=ink;c.lineWidth=1.75;c.stroke();
 box(c,-15,-75,30,14,[9,11,2,2],hue,'#782e29',1.4);
 line(c,[-9,-69,-6,-72,-1,-72],'#fff4be75',2.2);
 box(c,1,-65,21,5,2,hue,'#922a28',1.2);
 arm(c,-8,-39,a+tilt,false,skin);
 if(toss||pose==='catch')circle(c,9,-42,2,mango);
 c.restore();
}
function launcher(c,x,y,s,time,loaded,aiming){
 c.save();c.translate(x,y);c.scale(s,s);
 const theme='#163f5d';
 box(c,-26,-22,52,14,6,'#fcbe4b',theme,2.4);
 for(const u of [-16,16]){
  circle(c,u,-8,9,theme);circle(c,u,-8,4,'#addded');
 }
 c.save();c.translate(0,-23);
 c.rotate(-.99+aiming*.22);
 box(c,-12,-14,47,28,7,'#4b8fc7',theme,2.6);
 box(c,17,-14,8,28,1,'#f4db6d',theme,1.5);
 box(c,29,-17,9,34,4,'#f0423e',theme,2);
 line(c,[-2,-9,13,-9],'#b1edfc',3);
 circle(c,-2,2,7,theme);circle(c,-2,2,3,'#ffec8e');
 c.restore();
 if(loaded)avatar(c,14,-41,.72,time,'fly',.48);
 c.restore();
}
function train(c,p,scale,t,phase){
 c.save();c.translate(p.x,p.y-30*scale);c.scale(scale,scale);
 for(let side of [-1,1]){
  const x=side*48;
  box(c,x-6,33,12,526,1,'#477788');
  box(c,x-6,35,4,526,1,'#80b7bf');
  for(let j=0;j<6;j++){
   const top=38+j*68;
   box(c,x-10,top+33,20,7,2,'#2d5067');
   line(c,[x-4,top+2,x+4,top+28,x-4,top+34],'#2d5067',2);
  }
 }
 line(c,[-59,33,59,33],'#173d53',8);line(c,[-60,29,60,29],'#95b7bd',3);
 for(let i of [-1,1]){
  line(c,[i*54,35,i*50,51],'#2c4551',6);
  line(c,[i*53,39,i*29,34],'#668798',4);
 }
 c.save();c.beginPath();c.rect(-60,-45,120,85);c.clip();
 c.translate(-((t*57)%112),0);
 for(let i=-1;i<3;i++){
  const x=-49+i*112;
  for(let side of [17,83]){circle(c,x+side,23,8,ink);circle(c,x+side,23,4,'#bdd4c6')}
  box(c,x,-24,107,45,7,'#fcac36','#733f35',2);
  box(c,x,-13,107,16,1,'#df5139');
  box(c,x+3,-22,101,4,2,'#fff3cc');
  for(let k=0;k<5;k++)box(c,x+5+k*20,-14,15,13,3,'#234a6d','#fff3b8',2);
  box(c,x+5,10,96,4,2,'#fff6c7');
 }
 c.restore();
 if(phase==='broken'){
  const y=-46-3*Math.sin(t*3);
  circle(c,0,y,13,'#e44836',cream,2);
  type(c,'!',0,y-1,19,cream,950);
 }
 c.restore();
}

function view(g,w,h,transition,dt){
 const a=g.route.at(-1),b=g.skyline[g.index+1]?.at(-1)||a;
 let range=b.x-a.x+328;
 let center=(a.x+b.x)/2-22;
 if(g.repair&&g.index===3&&g.modeTime<1.1){
  range=g.skyline[4][0].x-g.route[2].x+246;
  center=(g.route[2].x+g.skyline[4][0].x)*.5;
 }else if(g.phase==='broken'){
  range=g.route[3].x-g.route[2].x+278;
  center=(g.route[2].x+g.route[3].x)/2;
 }else if(g.phase==='finish'){
  center=g.route[3].x*.49+g.route.at(-1).x*.51;range=g.route.at(-1).x-g.route[2].x+190;
 }
 const scale=Math.min(h/464,w/range,1.4);
 if(transition.start!==g||transition.w!==w||transition.h!==h){
   Object.assign(transition,{start:g,w,h,center,scale});
 }else{
   const amt=1-Math.exp(-dt*10.7);
   transition.center=mix(transition.center,center,amt);
   transition.scale=mix(transition.scale,scale,amt);
 }
 return {center:transition.center,s:transition.scale,y:h*.70};
}
function paint(c,g,w,h,state,dt,quiet,boardTime=g.time){
 const cam=view(g,w,h,state,quiet?5:dt),s=cam.s,origin=w/2-cam.center*s,t=g.time;
 const show=p=>point(origin+p.x*s,cam.y-p.y*s);
 function point(x,y){return {x,y}}
 c.save();c.lineCap='round';c.lineJoin='round';
 street(c,w,h,cam.center*s,s,g,t,quiet);
 const focused=g.route.at(-1),target=g.phase==='aim'?aim(g):null;
 c.save();c.translate(origin,cam.y);c.scale(s,s);c.translate(-origin/s,-cam.y/s);
 function world(p){return point(origin/s+p.x,cam.y/s-p.y)}
 const lowX=-147/s,highX=(w+147)/s;
 for(let i=-1;i<g.skyline.length;i++){
  const nodes=i<0?[{x:-204,y:12}]:i<=g.index?[g.route[i]]:g.skyline[i];
  for(let j=0;j<nodes.length;j++){
   const p=world(nodes[j]);
   if(p.x<lowX||p.x>highX)continue;
   const owned=i>=0&&i<=g.index;
   const live=i===g.index+1&&g.phase!=='broken';
   const selected=target?.index===j;
   const wide=i===2?108:i===5?176:134;
   if((i===-1||i===5)&&!live)tower(c,p.x+(i===5?55:-17),p.y-1,i===5?.8:1.15);
   if(i===4&&!live&&!owned){
    box(c,p.x+24,p.y-30,21,32,2,'#ac6848');
    box(c,p.x+21,p.y-35,27,7,2,'#fdc594');
   }
   roof(c,p,i+1,g.seed+Math.max(0,i)+(j?1:0),wide,live?'target':owned?'owned':'rest');
   if(live){
    ellipse(c,p.x,p.y-6,42,10,selected?'#d8ff69':'#fffdf165',selected?'#346e41':cream,2.8);
    line(c,[p.x+31,p.y-6,p.x+31,p.y-61],'#494435',3.8);
    const flagX=p.x+32;
    poly(c,[flagX,p.y-61,flagX+37,p.y-57,flagX+30,p.y-46,flagX+37,p.y-39,flagX,p.y-39],selected?'#45b258':i===5?'#242c2f':'#fe5341','#fff6db',1.5);
    if(i===5)for(let q=0;q<4;q++)box(c,flagX+2+q*7,p.y-(q%2?56:48),7,7,.8,'white');
    coin(c,p.x-2,p.y-44+(quiet?0:5*Math.sin(t*3+i)),11.5,quiet?1:.85+.15*Math.cos(t*5));
   }
  }
 }
 c.restore();
 /* Receivers, successful routes and commuters use the same world transform. */
 for(let i=0;i<g.index;i++){
  const samples=Array.from({length:29},(_,j)=>{const p=show(link(g,i,j/28));p.y-=31*s;return p});
  if(samples.at(-1).x<-10||samples[0].x>w+20)continue;
  const col=i===2&&g.phase==='broken'?'#f44937':'#fff6ad';
  trail(c,samples,'#193b4e6b',4*s,[1,8]);trail(c,samples,col,2.6*s,[1,8]);
 }
 for(let i=0;i<g.route.length;i++){
  const a=show(g.route[i]);
  if(a.x<-56||a.x>w+56)continue;
  ellipse(c,a.x,a.y-2,28*s,6*s,'#28254144');
  const now=i===g.index;
  if(now&&g.variant==='launcher'){
   launcher(c,a.x,a.y,s,t,g.phase==='aim',Math.cos(g.swing*TAU));
  }else if(now||g.variant==='relay'){
   const phase=now&&g.phase==='flying'?'throw':now&&g.phase==='aim'?'throw':'catch';
   const scale=now?1.1:.9;
   avatar(c,a.x,a.y-1,s*scale,t+i,phase,0);
   if(now&&g.phase==='aim'){
    const carried=a.y-92*s+(quiet?0:Math.sin(t*3)*1.7*s);
    avatar(c,a.x-14*s,carried,.71*s,t,'fly',1.43+Math.sin(g.swing*TAU)*.11);
   }
  }else{
   box(c,a.x-21*s,a.y-6*s,42*s,6*s,2,'#ffc13e');
   box(c,a.x-15*s,a.y-11*s,30*s,6*s,2,'#5c5949');
  }
 }
 for(const rider of g.riders){
  if(rider.segment>=g.index)continue;
  const p=show(link(g,rider.segment,rider.progress));
  if(p.x<-60||p.x>w+60)continue;
  const k=rider.progress;
  if(g.variant==='launcher')coin(c,p.x,p.y-30*s,7*s,Math.cos(k*TAU));
  else avatar(c,p.x-15*s,p.y-29*s,.48*s,t,'fly',Math.PI*(.32+.35*k),'#3b83e3');
 }
 if(g.bridge)train(c,show(g.bridge),s,t,g.phase);
 const p=show(focused);
 if(target){
  const {from,to,loft}=target;
  const ok=target.index>=0;
  const pts=Array.from({length:35},(_,i)=>{
   const u=i/34,pos=show(routePoint(from,to,u,loft));
   return {x:pos.x+mix(23,0,u)*s,y:pos.y-mix(87,4,u)*s};
  });
  const end=pts.at(-1);
  trail(c,pts,'#10304585',6,[1,11]);trail(c,pts,ok?'#ebff70':'#fffef2',3.3,[1,11]);
  ellipse(c,end.x,end.y,12*s+3,5*s+2,ok?'#beff53':'#ff7753',ink,1.4);
  circle(c,end.x,end.y-1,3.3,cream);
  const hasFork=g.index===1;
  for(let j=0;j<g.skyline[g.index+1].length;j++){
   const at=show(g.skyline[g.index+1][j]);
   const label=target.index===j?'THROW!':hasFork?(j===0?'FASTER':'+5 NOW'):g.index===4?'FINISH':'LAND HERE';
   const y=at.y-105*s;
   if(at.x>23&&at.x<w-12){
    pill(c,clamp(at.x,50,w-50),Math.max(39,y),label,ok&&j===target.index?ink:cream,ok&&j===target.index?'#d8fb4a':'#173a48',s<.8?10:12,10);
   }
  }
 }
 if(g.flight){
  const f=g.flight,u=Math.min(1.23,f.t),A=show(routePoint(f.a,f.b,u,f.loft));
  const x=A.x+mix(18,-3,u)*s,y=A.y-mix(90,35,u)*s;
  for(let j=1;j<6;j++){
   const v=Math.max(0,u-j*.033),p=show(routePoint(f.a,f.b,v,f.loft));
   circle(c,p.x+mix(19,9,v)*s,p.y-mix(87,21,v)*s,(6-j)*s,'#fffdfa9a');
  }
  c.save();c.translate(x,y);c.rotate(1.46+TAU*.83*u);avatar(c,0,27*s,.74*s,t,'fly');c.restore();
 }
 effects(c,g,show,boardTime,s);
 if(g.phase==='broken'){
  const e=show(g.bridge);
  pill(c,clamp(e.x,92,w-92),Math.max(29,e.y-124*s),'LINE BLOCKED',cream,'#af352c',12);
 }else if(g.phase==='finish'){
  const at=show(g.route.at(-1));star(c,at.x-47*s,at.y-74*s,14,'#fdf287');
  pill(c,clamp(at.x,86,w-86),at.y-120*s,'SKYLINE CLEAR',ink,'#dcff57',14);
 }else if(g.notice&&p.x>16&&p.x<w-16){
  pill(c,clamp(p.x,77,w-77),Math.max(31,p.y-135*s),g.notice,ink,'#fffde8',12);
 }
 c.restore();
}
return {paint};
})();
