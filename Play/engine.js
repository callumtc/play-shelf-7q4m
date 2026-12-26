/* Deterministic interaction sketches for two Play Shelf briefs. In-memory only. */
(function(scope,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory();
  else scope.ShelfLab=factory();
})(globalThis,function(){
'use strict';
const TAU=2*Math.PI;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,t)=>a+(b-a)*t;
const seedOf=n=>Number.isInteger(+n)&&+n>=1&&+n<=9999?+n:1;
function random(seed){
 let x=(seed*431+179)>>>0;
 return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
}
const point=(x,y)=>({x,y});
const routePoint=(a,b,t,loft)=>point(mix(a.x,b.x,t),mix(a.y,b.y,t)+4*t*(1-t)*loft);
function arcHeight(a,b){
 return Math.min(117,55+Math.abs(b.x-a.x)*.16);
}
function start(kind,seed,variant){
 return {kind,seed:seedOf(seed),variant,time:0,coins:0,paused:false,effects:[],notice:'',noticeEnd:0,actions:0,carried:false};
}
function effect(g,kind,p,extra={}){
 g.effects.push({kind,at:g.time,x:p.x,y:p.y,...extra});
 if(g.effects.length>52)g.effects.shift();
}
function announce(g,s,duration=1.3){g.notice=s;g.noticeEnd=g.time+duration}
function skyline(seed){
 const r=random(seed);
 const wobble=n=>Math.round((r()*2-1)*n);
 return [[point(0,0)],[point(235+wobble(18),wobble(26))],
  [point(428+wobble(16),-34+wobble(10)),point(567+wobble(10),25+wobble(16))],
  [point(777+wobble(19),wobble(22))],[point(990+wobble(15),30+wobble(16))],
  [point(1254+wobble(21),wobble(28))]];
}
function relay({seed=164,variant='relay'}={}){
 const g=start('relay',seed,variant==='launcher'?'launcher':'relay');
 g.skyline=skyline(g.seed);
 Object.assign(g,{route:[point(0,0)],index:0,phase:'aim',swing:0.17,attempts:0,misses:0,fourth:false,
  repair:null,oldRoof:null,bridge:null,repairs:0,undoCount:0,flight:null,nextRider:Infinity,riders:[],
  paid:0,bonus:0,lanes:null,closed:0,modeTime:0,lastHit:-1});
 return g;
}
function aim(g){
 const row=g.skyline[g.index+1];
 if(!row)return null;
 const a=g.route.at(-1),first=row[0],last=row.at(-1);
 const u=.5-.5*Math.cos(g.swing*TAU);
 const x=mix(first.x-87,last.x+87,u);
 const blend=row.length===1?0:clamp((x-first.x)/(last.x-first.x),0,1);
 const y=mix(first.y,last.y,blend);
 const index=row.findIndex(p=>Math.abs(x-p.x)<=(g.index===0?51:41));
 const target=index>=0?row[index]:null;
 const b=point(x,target?.y??y);
 return {index,target,from:a,to:b,loft:arcHeight(a,b),u};
}
function fire(g){
 if(g.phase!=='aim')return false;
 const path=aim(g);
 if(!path)return false;
 g.attempts++;g.actions++;g.fourth=g.attempts>=4;
 const end=path.target?point(path.target.x,path.target.y):path.to;
 const duration=clamp(.46+(end.x-path.from.x)*.00082,.54,.88);
 g.flight={a:path.from,b:end,t:0,duration,loft:path.loft,good:path.index>=0,choice:path.index};
 g.phase='flying';g.modeTime=0;g.notice='';
 effect(g,'launch',path.from);
 return true;
}
function link(g,i,t,repair=g.repair){
 const a=g.route[i],b=g.route[i+1];
 let h=arcHeight(a,b);
 if(i===2&&repair==='over')h+=82;
 if(i===2&&repair==='under')h=33;
 return routePoint(a,b,t,h);
}
function obstructed(g){
 if(!g.bridge||g.route.length<4)return false;
 const p=link(g,2,.5);
 return Math.abs(p.y-g.bridge.y)<48;
}
function makeBridge(g){
 g.bridge=link(g,2,.5);
 g.oldRoof={...g.route[2]};
 g.phase='broken';g.notice='';g.modeTime=0;
 g.riders.push({segment:2,progress:.05});
}
function repair(g,choice){
 if(g.paused||g.phase!=='broken'||!['under','over'].includes(choice))return false;
 if(choice==='under')g.route[2]={...g.oldRoof,y:g.oldRoof.y-102};
 g.repair=choice;
 g.repairs++;g.actions++;g.phase='aim';g.modeTime=0;
 g.riders.push({segment:2,progress:.02});
 announce(g,choice==='under'?'Tunnel open!':'High arc clear!');
 return true;
}
function cancelRepair(g){
 if(g.paused||g.index!==3||!g.repair||g.phase!=='aim')return false;
 g.route[2]={...g.oldRoof};
 g.repair=null;g.phase='broken';g.notice='';g.undoCount++;g.modeTime=0;
 return true;
}
function rebuild(g,side){
 if(g.phase!=='finish'||!['start','finish'].includes(side))return null;
 const h=relay({seed:g.seed%9999+1,variant:g.variant});
 const part=side==='start'?g.route.slice(0,3):g.route.slice(-3);
 const base=part[0];
 h.route=part.map((p,i)=>point(p.x-base.x,clamp(p.y-base.y,-62,68)));
 for(let i=0;i<=2;i++)h.skyline[i]=[{...h.route[i]}];
 h.index=2;h.carried=side;h.lanes=side==='start'?g.lanes:null;h.nextRider=.08;
 announce(h,'Your best two catches are working.',1.5);
 return h;
}
function interval(g){
 const base=g.repair==='under'?1.21:g.repair==='over'?1.83:1.58;
 return base-(g.lanes==='short'?.19:0);
}
function payout(g,leg){return leg===2&&g.repair==='over'?3:1}
function settle(g){
 const f=g.flight;
 g.route.push({...f.b});g.index++;g.phase='aim';g.modeTime=0;g.swing=.075;
 if(g.index===2){
  g.lanes=f.choice===0?'short':'long';
  g.bonus=f.choice===1?5:0;
 }
 const earned=1+(g.index===2?g.bonus:0);
 g.coins+=earned;g.lastHit=g.time;
 effect(g,'coin',f.b,{value:earned});
 effect(g,'land',f.b);
 if(g.index===1)g.nextRider=g.time+.16;
 if(g.index===3)makeBridge(g);
 else if(g.index===5){
  g.phase='finish';g.closed=g.time;g.notice='';
  effect(g,'win',f.b);
 }
 else announce(g,g.variant==='relay'?'+1 catcher':'+1 range',.92);
 g.flight=null;
}
function riderTick(g,dt){
 if(g.time>=g.nextRider){
  g.riders.push({segment:0,progress:0});
  g.nextRider=g.time+interval(g);
 }
 for(let k=g.riders.length-1;k>=0;k--){
  const r=g.riders[k];
  const travel=r.segment===2?(g.repair==='under'?.54:g.repair==='over'?.89:.69):.69;
  r.progress+=dt/travel;
  if(r.segment===2&&obstructed(g)&&r.progress>=.41){
   effect(g,'stop',g.bridge);g.riders.splice(k,1);continue;
  }
  if(r.progress<1)continue;
  const reward=payout(g,r.segment);
  g.coins+=reward;g.paid++;
  effect(g,'coin',g.route[r.segment+1],{value:reward,small:true});
  r.segment++;r.progress-=1;
  if(r.segment>=g.index)g.riders.splice(k,1);
 }
}
function stepRelay(g,dt){
 g.modeTime+=dt;
 if(g.phase==='aim'){
  const overRoof=aim(g).index>=0;
  const speed=overRoof?(g.index===1?.46:.54):1.35;
  g.swing=(g.swing+speed*dt/(g.index===1?2.56:2.15))%1;
 }
 if(g.phase==='flying'){
  const f=g.flight;
  f.t+=dt/f.duration;
  if(f.t>=1&&f.good)settle(g);
  else if(f.t>=1.23&&!f.good){
   g.flight=null;g.phase='aim';g.modeTime=0;g.swing=.065;
   g.misses++;
   announce(g,g.index===1?'Aim for either roof':'Try when the ring glows',1);
   effect(g,'miss',f.b);
  }
 }
 if(g.phase!=='finish')riderTick(g,dt);
}
/* A fan can only occupy an empty seat. Per-seat payments are identical in both tests. */
function stadium({seed=165,variant='gate'}={}){
 const g=start('stadium',seed,variant==='passive'?'passive':'gate');
 const r=random(g.seed);
 const band=g.seed%3;
 Object.assign(g,{phase:'first',index:0,attempts:0,misses:0,meets:0,again:false,gateSeat:0,
  fans:0,seats:[[false,false,false,false],[false,false,false,false]],steps:0,bands:[0,0],
  colours:[band,(band+1)%3],firstTeam:0,secondTeam:1,
  period:3.28+r()*.6,duetAt:null,nextJump:[Infinity,Infinity],autoCoins:0,
  firstWindow:1.82+.23*(g.seed%3),lastWin:-Infinity,lastAttempt:-Infinity,lastSeatAt:-1,winBeat:-1,missBeat:-1,
  lastSeat:null,automaticSeats:0});
 return g;
}
function openSeats(g,team){return g.seats[team].flatMap((x,i)=>x?[]:[i])}
function activeTeam(g){return g.phase==='first'?g.firstTeam:g.secondTeam}
function placeSeat(g,team,seat){
 g.seats[team][seat]=true;g.fans++;g.bands[team]++;
 g.lastSeatAt=g.time;g.lastSeat={team,seat};
 effect(g,'fan',point(team,seat));
 if(g.bands[team]<4)return;
 g.nextJump[team]=g.time+g.period/4;
 if(g.fans===4){
  g.phase='build';g.gateSeat=seat;
  announce(g,'First wave!',1.1);
 }else{
  g.phase='meet';g.duetAt=g.time;
  g.firstWindow+=g.gateSeat*.085;
  announce(g,'Both waves are live.',.7);
 }
}
function gateInfo(g){
 if(g.phase!=='meet')return {until:Infinity,beat:-1,near:false};
 const at=g.duetAt+g.firstWindow;
 const cycle=(g.time-at)/g.period;
 const beat=Math.max(0,Math.round(cycle));
 const until=at+beat*g.period-g.time;
 return {until,beat,near:Math.abs(until)<.36};
}
function gateOpen(g){
 if(g.paused||g.phase!=='meet')return false;
 const {beat,near}=gateInfo(g);
 return near&&g.winBeat!==beat&&g.missBeat!==beat&&g.time-g.lastAttempt>.24;
}
function waveProgress(g,team){
 if(g.bands[team]!==4)return 0;
 if(g.duetAt==null)return ((g.time-g.nextJump[team])/g.period+.25+4)%1;
 return ((g.time-g.duetAt-g.firstWindow)/g.period+4)%1;
}
function celebrate(g,beat){
 g.winBeat=beat;g.meets++;g.lastWin=g.time;
 effect(g,'goal',point(0,0));
 if(g.variant==='gate'&&g.meets>=2)g.again=true;
 announce(g,g.meets===1?'Mascot born!':'Double wave!',1.15);
}
function cheer(g,input){
 if(g.phase==='meet'){
  if(input!==undefined||g.variant==='passive'||g.time-g.lastAttempt<=.24)return false;
  const {beat,near}=gateInfo(g);
  if(g.winBeat===beat||g.missBeat===beat)return false;
  g.attempts++;g.actions++;g.lastAttempt=g.time;
  if(near)celebrate(g,beat);
  else{
   g.misses++;g.missBeat=beat;
   announce(g,gateInfo(g).until>0?'Early. Try the next wave.':'Late. Try the next wave.',1.08);
  }
  return true;
 }
 const target=activeTeam(g);
 const action=input===undefined?{team:target,seat:openSeats(g,target)[0]}:input;
 if(!action||typeof action!=='object')return false;
 if(action.stairs===true){
  if(g.phase!=='build'||g.steps>=3||g.coins<1||g.bands[target]>1)return false;
  g.steps++;g.actions++;g.coins--;
  if(g.steps===3){
   for(const seat of openSeats(g,target).slice(0,2)){placeSeat(g,target,seat);g.automaticSeats++}
   announce(g,'Stomp! Two free seats.',.9);
  }
  return true;
 }
 if(action.team!==target||!Number.isInteger(action.seat)||action.seat<0||action.seat>3||g.seats[target][action.seat])return false;
 if(g.steps>0&&g.steps<3){g.coins+=g.steps;g.steps=0}
 if(g.phase==='first')g.coins++;
 else if(g.phase==='build'&&g.coins>0)g.coins--;
 else return false;
 g.actions++;
 placeSeat(g,target,action.seat);
 return true;
}
function tour(g,team){
 if(g.phase!=='meet'||!g.meets||g.paused||![0,1].includes(team))return null;
 const next=stadium({seed:g.seed%9999+1,variant:g.variant});
 next.carried=team+1;next.firstTeam=team;next.secondTeam=1-team;
 next.colours[team]=g.colours[team];next.colours[1-team]=3-g.colours[0]-g.colours[1];
 next.seats[team].fill(true);next.bands[team]=4;next.fans=4;next.phase='build';
 next.gateSeat=team===0?0:2;
 next.nextJump[team]=next.period/4;
 announce(next,'One working stand kept.',1.4);
 return next;
}
function stepStadium(g){
 for(let team=0;team<2;team++){
  if(g.time+1e-8<g.nextJump[team])continue;
  const value=g.steps===3&&team===g.secondTeam?2:1;
  g.coins+=value;g.autoCoins+=value;g.nextJump[team]+=g.period/4;
  effect(g,'jump',point(team,(g.autoCoins-1)%4),{value});
 }
 if(g.phase==='meet'&&g.variant==='passive'&&gateOpen(g))celebrate(g,gateInfo(g).beat);
}
function tap(g,arg) {
 if(g.paused)return false;
 if(g.kind==='relay')return fire(g);
 if(g.kind==='stadium')return cheer(g,arg);
 return false;
}
function tick(g,seconds){
 if(!Number.isFinite(seconds)||seconds<=0||g.paused)return;
 let remaining=Math.min(seconds,.25);
 while(remaining>1e-8){
  const dt=Math.min(remaining,1/60);remaining-=dt;
  if(g.phase==='finish')break;
  g.time+=dt;
  if(g.notice&&g.time>=g.noticeEnd)g.notice='';
  g.effects=g.effects.filter(e=>g.time-e.at<1.45);
  if(g.kind==='relay')stepRelay(g,dt);
  if(g.kind==='stadium')stepStadium(g);
 }
}
return {stadium,openSeats,activeTeam,gateInfo,gateOpen,waveProgress,tour,relay,interval,payout,random,tick,tap,aim,link,routePoint,arcHeight,repair,cancelRepair,obstructed,rebuild,clamp,mix,seedOf};
});
