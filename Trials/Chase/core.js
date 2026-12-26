'use strict';
((host)=>{
const W=820,H=984,exit={x:410,y:884},stepSize=1/60,reach=172;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function aim(a,b){const n=distance(a,b);return n>.001?{x:(b.x-a.x)/n,y:(b.y-a.y)/n}:{x:0,y:-1}}
function route(a,b,stop=5){return distance(a,b)<stop?{x:0,y:0}:aim(a,b)}
function move(p,v,speed,dt,pad){
 const n=Math.max(1,Math.hypot(v.x||0,v.y||0));p.vx=(v.x||0)*speed/n;p.vy=(v.y||0)*speed/n;
 p.x=clamp(p.x+p.vx*dt,pad,W-pad);p.y=clamp(p.y+p.vy*dt,pad+12,H-pad);
}
function start(mode='rescue',seed=0){
 const node=(x,y)=>({x,y,vx:0,vy:0});
 const players=[node(410,690),node(293,750),node(527,750)].map((p,i)=>({...p,id:i,stun:0,boarded:false,stolen:0,plates:0,dist:0,held:0}));
 return {time:0,mode,seed,players,exit,carrier:0,passes:0,tags:0,open:false,finish:'',openedAt:-1,lock:0,startIndex:seed%3,
  giant:{...node(410+Math.round(Math.sin(seed*1.5)*124),392),phase:'walk',timer:.65,dx:0,dy:-1,victim:0,hit:false},
  gates:[{x:410,y:125},{x:124,y:537},{x:696,y:537}].map((p,i)=>({...p,id:i,broken:false,at:-1})),events:[]};
}
function emit(s,type,p,extra={}){s.events.push({type,t:s.time,x:p.x,y:p.y,...extra});if(s.events.length>32)s.events.shift()}
function canTake(s,i){
 const p=s.players[i],q=s.players[s.carrier];
 const ready=s.mode!=='rescue'||(s.giant.phase==='aim'&&!s.giant.locked);
 return Boolean(ready&&!s.finish&&p&&q&&i!==s.carrier&&s.lock<=0&&!p.boarded&&p.stun<=0&&distance(p,q)<=reach);
}
function take(s,i){
 if(!canTake(s,i))return false;
 const prev=s.players[s.carrier],p=s.players[i];s.carrier=i;s.lock=.46;s.passes++;if(s.giant.phase==='aim'){s.giant.locked=true;s.giant.power=s.giant.timer<.72;if(s.giant.saviour===-1)s.giant.saviour=i;}p.stolen++;
 emit(s,'take',p,{id:i,from:prev.id,ox:prev.x,oy:prev.y});return true;
}
function transfer(s,p){
 const target=s.players.filter(q=>q!==p&&!q.boarded&&q.stun<=0).sort((a,b)=>distance(p,a)-distance(p,b))[0];
 if(target){s.carrier=target.id;s.lock=.46;emit(s,'transfer',target,{from:p.id,ox:p.x,oy:p.y,id:target.id})}
}
function trigger(s){
 const g=s.giant,v=s.players[s.carrier],dir=aim(g,v);
 Object.assign(g,{phase:'aim',timer:s.mode==='rescue'?1.08:.77,dx:dir.x,dy:dir.y,power:false,victim:v.id,hit:false,saviour:-1,locked:s.mode!=='rescue'});
 emit(s,'aim',g,{id:v.id});
}
function open(s){s.open=true;s.openedAt=s.time;emit(s,'open',exit)}
function step(s,inputs,dt){
 if(s.finish)return;
 s.time+=dt;s.lock=Math.max(0,s.lock-dt);
 const g=s.giant,ps=s.players;
 for(const p of ps){
  if(p.boarded)continue;
  p.stun=Math.max(0,p.stun-dt);const m=inputs[p.id]||{};
  const old={x:p.x,y:p.y};
  const marked=p.id===s.carrier&&s.mode==='rescue';
  move(p,p.stun>0?{}:m,marked&&g.phase==='aim'?115:227,dt,34);p.dist+=distance(p,old);
  if(m.take)take(s,p.id);
  if(s.open&&p.stun<=0&&distance(p,exit)<72){
   p.boarded=true;emit(s,'aboard',p,{id:p.id});if(p.id===s.carrier)transfer(s,p);
  }
 }
 if(ps.every(p=>p.boarded)){s.finish='won';return}
 if(!s.open&&s.time>=60){if(s.mode==='wait')open(s);else{s.finish='lost';return}}
 if(s.mode==='rescue'&&s.tags>=3){s.finish='lost';return}
 if(s.open&&s.time-s.openedAt>=12){s.finish='lost';return}
 if(ps[s.carrier].boarded)transfer(s,ps[s.carrier]);
 const target=ps[s.carrier];target.held+=dt;
 g.timer-=dt;
 if(s.open&&s.mode==='rescue'){g.phase='rest';g.timer=1;g.vx=g.vy=0;return}
 if(g.phase==='walk'){
  move(g,route(g,target,2),(s.mode==='rescue'?202:165)+Math.min(36,s.time*.52),dt,43);
  if(g.timer<=0&&distance(g,target)<(s.mode==='rescue'?194:252))trigger(s);
 }else if(g.phase==='aim'){
  if(g.timer<=.11)g.locked=true;
  if(!g.locked){const dir=aim(g,target);g.dx=dir.x;g.dy=dir.y}
  if(g.timer<=0){g.phase='rush';g.timer=s.mode==='rescue'&&!g.power?.18:.4;emit(s,'rush',g)}
 }else if(g.phase==='rush'){
  move(g,{x:g.dx,y:g.dy},790,dt,43);
  // A quick save interrupts the windup. The giant only has enough force to smash glass after the pulse.
  if(s.mode!=='wait'&&(s.mode!=='rescue'||g.power||g.saviour<0))for(const glass of s.gates)if(!glass.broken&&distance(glass,g)<(s.mode==='rescue'?61:80)){
   glass.broken=true;glass.at=s.time;ps[g.victim].plates++;glass.by=g.victim;glass.save=g.saviour;
   emit(s,'break',glass,{id:g.victim});
   if(s.gates.every(x=>x.broken))open(s);
  }
  // Taking the mark changes the next pursuit, never the direction of a lunge in progress.
  for(const p of ps){
   if(!p.boarded&&p.stun<=0&&distance(p,g)<49&&!(s.mode==='rescue'&&s.open)){
    p.stun=1.22;s.tags++;emit(s,'tag',p,{id:p.id});if(p===target&&s.mode!=='rescue')transfer(s,p);
   }
  }
  if(g.timer<=0){g.phase='rest';g.timer=.65;g.vx=g.vy=0}
 }else if(g.timer<=0){g.phase='walk';g.timer=.18}
}
function nearest(p,arr){return arr.slice().sort((a,b)=>distance(p,a)-distance(p,b))[0]}
function dodge(p,g){
 const l=(p.x-g.x)*g.dx+(p.y-g.y)*g.dy;
 const side={x:g.dy,y:-g.dx};
 const offset=(p.x-g.x)*side.x+(p.y-g.y)*side.y;
 if(l<0||l>395||Math.abs(offset)>70)return null;
 const space=n=>Math.min(p.x+side.x*n,W-p.x-side.x*n,p.y+side.y*n,H-p.y-side.y*n);
 const a=space(80),b=space(-80),sig=a<36?-1:b<36?1:offset<0?-1:1;
 return {x:sig*side.x,y:sig*side.y};
}
function AI(s,style='team',guest=false){
 const g=s.giant,p=s.players[s.carrier],plates=s.gates.filter(x=>!x.broken);
 const arena=nearest(p,plates)||exit;
 return s.players.map(q=>{
  if(q.boarded||q.stun>0)return {};
  if(s.open)return route(q,exit);
  if(style==='idle')return {};
  if(style==='camp'){
   const dest=q.id===2?exit:{x:404+(q.id===1?52:-52),y:656+(s.seed%6)*19};
   return {...route(q,dest),take:q.id!==2&&s.carrier!==q.id&&s.lock<=0};
  }
  const danger=g.phase==='aim'||g.phase==='rush';
  const jump=danger&&(g.locked||g.victim!==q.id)?dodge(q,g):null;
  if(q.id===s.carrier){
   if(jump)return jump;
   if(s.mode==='wait'||style==='run'){
    const a=s.time*.56+q.id*1.3+s.seed;return route(q,{x:410+322*Math.cos(a),y:475+345*Math.sin(a)});
   }
   // Hold just in front of an unbroken pane, then sidestep after the target locks.
   const front=aim(arena,g);
   const dest={x:arena.x+front.x*26,y:arena.y+front.y*26};
   return route(q,dest,11);
  }
  if(jump)return jump;
  const spread=q.id===1?-1:1;
  const target=guest&&p.id===0?p:arena;
  const m=route(q,{x:clamp(target.x+spread*92,55,W-55),y:clamp(target.y+72,70,H-58)},14);
  const offDuty=guest&&s.time<1;
  const rescue=!offDuty&&style==='team'&&canTake(s,q.id)&&g.phase==='aim'&&g.timer<.60&&g.timer>.18&&g.victim===p.id&&
   (!guest||p.id===0||g.timer<.31&&distance(q,arena)<distance(p,arena));
  return {...m,take:rescue};
 });
}
const core={W,H,start,step,route,aim,trigger,AI,take,canTake,distance,stepSize,reach};
if(typeof module==='object')module.exports=core;else host.Chase=core;
})(globalThis);
