'use strict';
const el=id=>document.getElementById(id),pitch=el('pitch'),c=pitch.getContext('2d'),stamp=el('card').getContext('2d');
const palette=['#64ebff','#ffd466','#ff88ca'],ink='#091425',cyan='#55ffdf',pink='#ff4762',full=Math.PI*2;
const parseInvite=()=>{
 const m=location.hash.match(/^#try=(\d{1,6})(?:\.([012]{2})\.([0-3])\.(\d{1,4}))?$/);
 if(!m||m[2]&&(m[2][0]===m[2][1]||+m[4]>7200||+m[4]<1))return {seed:0};
 return {seed:+m[1],duo:m[2],look:+m[3]||0,time:+m[4]||0};
};
let invite=parseInvite(),seed=invite.seed,yard=Chase.start('rescue',seed),pair=false,watch=false,status='ready';
let keys=new Set(),touch=null,goal=null,want=[false,false],last=0,reserve=0,painted=0;
const saveKey='playshelf.rescue.1',prefs={paper:false,neon:false,pairs:[]};
try{
 const stored=JSON.parse(localStorage.getItem(saveKey));
 if(stored){prefs.paper=stored.paper===true;prefs.neon=stored.neon===true;
  if(Array.isArray(stored.pairs))prefs.pairs=[...new Set(stored.pairs.filter(k=>typeof k==='string'&&/^[012][012]$/.test(k)&&k[0]!==k[1]))].slice(0,6)}
}catch{}
const keep=()=>{try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch{el('note').textContent='Storage is off. Your prints last until you leave this page.'}};
function put(id,value){const t=el(id);if(t.textContent!==value)t.textContent=value}
function label(ctx,x,y,s,col='#fff',size=24){
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+size+'px system-ui';
 ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle=ink;ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y);ctx.restore();
}
function ring(x,y,r,col,weight=4){
 c.beginPath();c.arc(x,y,r,0,full);c.strokeStyle=col;c.lineWidth=weight;c.stroke();
}
function proof(){
 const chosen=prefs.pairs.at(-1)||'01',ctx=stamp;
 for(const k of ['neon','paper'])el(k).setAttribute('aria-pressed',String(prefs[k]));
 ctx.save();ctx.fillStyle='#080d19';ctx.fillRect(0,0,660,235);
 [...chosen].forEach((k,i)=>{
  const id=+k,x=i?438:222,col=palette[id];
  ctx.save();
  ctx.translate(x,125);ctx.rotate(i?.075:-.075);
  for(let j=prefs.paper?3:0;j>=0;j--){
   ctx.fillStyle=j?[null,'#f6d5b0','#995b5b','#552748'][j]:(prefs.paper?'#fff4de':'#182940');
   ctx.fillRect(-92-5*j,-99+j*4,184,193);
  }
  ctx.strokeStyle=col;ctx.lineWidth=4;ctx.strokeRect(-80,-88,160,170);
  ctx.save();ctx.translate(0,61);ctx.scale(1.8,1.8);
  Cast.runner(ctx,{id,x:0,y:0,vx:0,vy:0,stun:0},0,false);ctx.restore();
  label(ctx,0,71,i?'SAVE':'BAIT',col,20);ctx.restore();
 });
 Cast.mask(ctx,330,122,60);
 if(prefs.neon){
  ctx.shadowBlur=19;ctx.shadowColor=cyan;ctx.lineWidth=6;ctx.strokeStyle=cyan;ctx.strokeRect(9,9,642,217);
  ctx.shadowColor=pink;ctx.strokeStyle='#ff6c9c';ctx.beginPath();ctx.moveTo(9,54);ctx.lineTo(60,104);ctx.lineTo(32,125);ctx.lineTo(102,189);ctx.moveTo(580,52);ctx.lineTo(623,110);ctx.lineTo(597,144);ctx.lineTo(650,190);ctx.stroke();
 }
 ctx.restore();
 put('cardText',prefs.pairs.length?prefs.pairs.length+' of 6 rescue pairs saved here. Swap roles for a different print.': 'Your next assisted break stamps the pair on this device. Prints never change a chase.');
}
for(const k of ['paper','neon'])el(k).onclick=()=>{prefs[k]=!prefs[k];keep();proof()};
function earn(gate){
 if(watch||gate.save<0)return;
 const code=''+gate.by+gate.save;
 prefs.pairs=prefs.pairs.filter(x=>x!==code);prefs.pairs.push(code);keep();proof();
}
function lane(g){
 const colour=g.power||(!g.locked&&g.timer<.72)?cyan:pink;
 const len=(g.power||!g.locked&&g.timer<.72?316:142);
 c.save();c.translate(g.x,g.y);c.rotate(Math.atan2(g.dy,g.dx));c.fillStyle=colour+'42';c.fillRect(0,-49,len,98);
 c.lineWidth=6;c.strokeStyle=colour;c.beginPath();
 for(const y of [-49,49]){c.moveTo(0,y);c.lineTo(len,y)}
 for(let x=24;x<len-12;x+=47){c.moveTo(x,-23);c.lineTo(x+19,0);c.lineTo(x,23)}
 c.stroke();c.restore();
}
function effects(){
 for(const e of yard.events){
  const age=yard.time-e.t;if(age>.78)continue;
  c.save();c.globalAlpha=Math.min(1,(.78-age)*2.6);
  if(e.type==='tag'){ring(e.x,e.y,50+age*95,pink,7);label(c,e.x,Math.max(32,e.y-100-age*47),'HIT',pink,32)}
  if(e.type==='take'){
   const t=Math.min(1,age*4),x=e.ox+(e.x-e.ox)*t,y=e.oy+(e.y-e.oy)*t-70-90*Math.sin(Math.PI*t);
   c.beginPath();c.moveTo(e.ox,e.oy-43);c.quadraticCurveTo((e.ox+e.x)/2,(e.oy+e.y)/2-194,e.x,e.y-43);
   c.strokeStyle=cyan;c.lineWidth=5;c.stroke();if(t<1)Cast.mask(c,x,y,47);
  }
  if(e.type==='break'){
   ring(e.x,e.y,42+age*140,cyan,6);
   for(let i=0;i<22;i++){
    const a=full*i/22,r=27+age*(105+(i%6)*22),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;
    c.save();c.translate(x,y);c.rotate(a+age*5);c.fillStyle=i%3?'#c7fbff':'#fff19b';c.fillRect(-8,-3,16,8);c.restore();
   }
   const plate=yard.gates.find(k=>k.x===e.x&&k.y===e.y);
   if(plate&&plate.save>=0){
    const y=Math.max(42,e.y-95-age*52);
    if(!watch&&prefs.paper){c.fillStyle='#ffefdf';c.fillRect(e.x-96,y-24,192,50)}
    if(!watch&&prefs.neon){c.shadowColor=cyan;c.shadowBlur=17;c.strokeStyle=cyan;c.lineWidth=6;c.strokeRect(e.x-96,y-24,192,50)}
    label(c,e.x,y,'PAIR SAVE',cyan,29);
   }
  }
  c.restore();
 }
}
function giantLook(g,t){
 const guest=invite.duo&&!yard.passes,look=guest?invite.look:(+prefs.paper+2*prefs.neon);
 const hats=guest?+invite.duo[1]:yard.carrier;
 if(look&2){
  c.save();c.translate(g.x,g.y-116);
  c.shadowColor=cyan;c.shadowBlur=15;c.lineWidth=7;c.strokeStyle=guest?palette[+invite.duo[0]]:cyan;
  c.rotate(.12*Math.sin(t*3));
  for(let j=0;j<2;j++){
   c.beginPath();
   for(let k=0;k<8;k++){
    const a=k*Math.PI/4,r=88+(k%2)*18;
    c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
   }c.closePath();c.stroke();c.rotate(Math.PI/8);c.lineWidth=2;
  }c.restore();
 }
 Cast.giant(c,g,t,hats);
 if(look&1){
  c.save();c.translate(g.x+(g.phase==='rush'?g.dx*9:0),g.y-120+Math.sin(t*3.2)*2);
  for(let j=0;j<2;j++){
   c.save();c.scale(j===0?-1:1,1);c.fillStyle=j?'#f3cba7':'#fff2d9';c.strokeStyle='#5d1d32';c.lineWidth=2;
   c.beginPath();c.moveTo(0,-24);c.lineTo(55,-59);c.lineTo(44,-12);c.lineTo(20,33);c.lineTo(0,47);c.closePath();c.fill();c.stroke();
   c.fillStyle='#e14064';c.beginPath();c.moveTo(49,-53);c.lineTo(39,-25);c.lineTo(26,-29);c.fill();
   c.fillStyle='#531b35';c.beginPath();c.moveTo(5,-1);c.lineTo(32,-14);c.lineTo(23,3);c.lineTo(10,6);c.fill();
   c.fillStyle='#a58582';c.beginPath();c.moveTo(3,33);c.lineTo(27,12);c.lineTo(18,28);c.fill();c.restore();
  }
  c.fillStyle='#33283f';c.beginPath();c.moveTo(-10,21);c.lineTo(0,34);c.lineTo(10,21);c.fill();c.restore();
 }
}
function draw(t){
 const s=yard,g=s.giant,playing=status==='run'||status==='pause',bearer=s.players[s.carrier];
 City.floor(c,t);City.van(c,s,t);
 for(const a of s.gates)City.glass(c,a,t);
 if(playing){
  if(s.open)ring(410,884,74+12*Math.sin(t*7),cyan,7);
  if(goal&&!s.players[0].boarded){ring(goal.x,goal.y,22,palette[0]);ring(goal.x,goal.y,6,'#fff')}
  if(g.phase==='aim'){
   lane(g);
   if(!g.locked){
    c.save();c.setLineDash([13,14]);ring(bearer.x,bearer.y,Chase.reach,g.timer<.72?cyan:'#fff8',4);c.restore();
   }
  }
  if(!s.open){
   c.beginPath();c.moveTo(g.x,g.y);c.lineTo(bearer.x,bearer.y);c.strokeStyle='#ff486aaf';c.lineWidth=3;c.setLineDash([10,16]);c.stroke();c.setLineDash([]);
  }
 }
 const actors=s.players.filter(p=>!p.boarded).concat(g).sort((a,b)=>a.y-b.y);
 for(const p of actors){
  if(p===g){
   if(playing)giantLook(g,t);
   else {c.save();c.translate(410,453);c.scale(1.42,1.42);giantLook({...g,x:0,y:0,phase:'walk'},t);c.restore()}
  }else{
   const q=playing?p:{...p,x:410+[0,-110,110][p.id],y:p.id?616:626};
   c.save();c.translate(q.x,q.y);c.scale(playing?1.13:1.57,playing?1.13:1.57);
   Cast.runner(c,{...q,x:0,y:0},t,p.id===s.carrier&&!s.open);c.restore();
  }
 }
 City.weather(c,t);
 if(playing){
  for(const q of s.players){
   if(q.boarded)continue;
   const col=palette[q.id],human=!watch&&(q.id===0||pair&&q.id===1);
   if(human||s.carrier===q.id){
    ring(q.x,q.y,33,col,5);
    const x=Math.max(59,Math.min(761,q.x)),y=q.y<139?q.y+62:q.y-115;
    label(c,x,y,human?(pair?'P'+(q.id+1):'YOU'):(s.open?'RUN':'MASK'),col,25);
   }
  }
  if(g.phase==='aim')label(c,Math.min(714,Math.max(106,g.x)),g.y<245?g.y+78:g.y-220,g.locked?(g.power?'DODGE!':g.saviour>=0?'EARLY':'SWIPE'):g.timer<.72?'TAKE!':'WAIT',g.locked&&g.power||!g.locked&&g.timer<.72?cyan:pink,30);
  effects();
  if(watch)label(c,410,42,'DEMO  ×1.5','#fff',23);
 }
}
function update(){
 const s=yard,g=s.giant,live=status==='run',human=live&&!watch,now=g.phase==='aim',ready=now&&g.timer<.72&&!g.locked;
 const can=human&&Chase.canTake(s,0);
 el('take').disabled=!can;el('take').classList.toggle('charged',Boolean(can&&ready));
 put('take',watch?'Watch only':s.open?'Get out':s.carrier===0?'You wear it':ready&&can?'TAKE NOW':can?'Wait for cyan':'Take the mask');
 put('time',Math.max(0,Math.ceil(s.open?12-s.time+s.openedAt:60-s.time))+' s');
 put('locks',s.gates.filter(a=>a.broken).length+' / 3 locks');
 put('hearts',['♥ ♥ ♥','♥ ♥ ♡','♥ ♡ ♡','♡ ♡ ♡'][Math.min(3,s.tags)]);
 el('hearts').setAttribute('aria-label',(Math.max(0,3-s.tags))+' hits left');
 el('pause').disabled=!live&&status!=='pause';put('pause',status==='pause'?'▶':'Ⅱ');el('pause').setAttribute('aria-label',status==='pause'?'Resume game':'Pause game');
 if(!live)return;
 let note=s.carrier===0?'You have the mask. Stand by purple glass.':'Follow the mask. Take it during cyan.';
 if(now){
  if(g.locked)note=g.power?'Aim locked! Step out of the lane.':g.saviour>=0?'Too early. No smash. Dodge!':'Short swipe. Sidestep!';
  else if(s.carrier===0)note='Point the stripe at glass. Dodge when locked.';
  else if(!can&&!watch)note='Get inside the dotted circle!';
  else note=ready?'Take it NOW and lead the next charge.':'Stay close. Wait for cyan.';
 }
 if(s.open)note='Run for the green van!';
 if(watch)note='Demo · '+(s.open?'All aboard!':now?(g.locked?'Watch the sideways dodge.':'The giant aims at the mask.'):'Follow the runner with the mask.');
 put('tip',note);
}
function clearInput(){goal=touch=null;keys.clear();want=[false,false]}
function cover(title,message,action){
 el('cover').hidden=false;put('top',title);put('blurb',message);put('start',action);el('demo').hidden=status==='pause';clearInput();update();
}
function reset(){
 status='ready';watch=false;yard=Chase.start('rescue',seed);
 el('duel').hidden=!invite.duo;
 if(invite.duo)put('duel','Beat '+(invite.time/100).toFixed(2)+' s · Their giant appears until your first take.');
 el('challenge').hidden=true;put('note','');put('share','Copy same setup ↗');
 cover('','Lure the giant into three glass locks. Get your crew to the van.','Start chase');
 el('top').innerHTML='TAKE MY <em>FACE</em>';put('tip',pair?'Blue uses WASD. Gold uses arrows.':'You’re in blue. Tap to move or steer with WASD.');
 draw(0);
}
function begin(demo){
 if(status!=='pause'){watch=demo;yard=Chase.start('rescue',seed)}
 if(status!=='pause'){el('challenge').hidden=true;put('share','Copy same setup ↗');put('note','')}
 status='run';last=performance.now();reserve=0;el('cover').hidden=true;clearInput();update();pitch.focus({preventScroll:true});
}
function pause(){
 if(status!=='run')return;
 status='pause';cover('PAUSED','The chase stops while you’re away.','Resume');
}
function end(){
 const won=yard.finish==='won',why=yard.tags>=3?'Three hits':yard.open?'Van left':'Out of time';
 const rescues=yard.gates.filter(a=>a.save>=0).length;
 status='end';cover(won?'ALL ABOARD!':why.toUpperCase(),(watch?'Demo · ':'')+(won?yard.time.toFixed(1)+'s · '+rescues+' assisted '+(rescues===1?'break':'breaks'):'Step sideways when the giant locks on.'),watch?'Your turn':'Try again');
 put('tip',won?'Try switching who leads the charge.':'Lead it to glass, then dodge sideways.');
 if(won&&!watch&&rescues){
  put('share','Send my time ↗');
  put('tip',invite.duo?(Math.round(yard.time*100)<invite.time?'You beat their time!':'Can you shave off another second?'):'Send this giant to a friend to beat your time.');
 }
}
function choose(value){
 pair=value;el('pair').setAttribute('aria-pressed',String(pair));el('solo').setAttribute('aria-pressed',String(!pair));
 put('format',pair?'Two players and a bot':'Solo with two bots');
 put('instructions',pair?'Blue moves with WASD and takes with Space. Gold uses arrows and Enter. Stand near each other as the giant winds up.':'Click or drag to move. Tap the button or press Space to take the mask from a nearby teammate.');
 reset();
}
function tick(){
 const cmds=Chase.AI(yard,'team',!watch);
 if(!watch){
  const dir=(p,l,r,u,d)=>({x:+keys.has(r)-keys.has(l),y:+keys.has(d)-keys.has(u),take:want[p]});
  const first=dir(0,'KeyA','KeyD','KeyW','KeyS');
  if(goal&&Chase.distance(yard.players[0],goal)<6)goal=null;
  if(goal)Object.assign(first,Chase.route(yard.players[0],goal));
  cmds[0]=first;
  if(pair)cmds[1]=dir(1,'ArrowLeft','ArrowRight','ArrowUp','ArrowDown');
  want=[false,false];
 }
 const before=yard.gates.map(a=>a.broken);
 Chase.step(yard,cmds,Chase.stepSize);
 yard.gates.forEach((a,i)=>{if(a.broken&&!before[i])earn(a)});
 if(yard.finish)end();
}
function frame(now){
 const delta=Math.max(0,Math.min(.12,(now-last)*.001));last=now;
 if(status==='run'){
  reserve+=delta*(watch?1.5:1);
  while(reserve>=Chase.stepSize&&status==='run'){tick();reserve-=Chase.stepSize}
  update();draw(yard.time);
 }else if(status==='ready'&&now-painted>65&&!document.hidden){draw(now*.001);painted=now}
 requestAnimationFrame(frame);
}
function point(e){
 const b=pitch.getBoundingClientRect();
 goal={x:Math.max(34,Math.min(786,(e.clientX-b.left)*820/b.width)),y:Math.max(46,Math.min(950,(e.clientY-b.top)*984/b.height))};
}
pitch.onpointerdown=e=>{if(status==='run'&&!watch&&touch===null){touch=e.pointerId;pitch.setPointerCapture(touch);point(e)}};
pitch.onpointermove=e=>{if(e.pointerId===touch)point(e)};
pitch.onlostpointercapture=e=>{if(e.pointerId===touch)touch=null};
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(status==='run')pause();else if(status==='pause')begin(watch);return}
 if(watch||status!=='run'||e.target.nodeName==='INPUT')return;
 if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)||pair&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code)){
  e.preventDefault();keys.add(e.code);
  if(e.code.startsWith('Key'))goal=null;
  if(!e.repeat&&e.code==='Space')want[0]=true;
  if(!e.repeat&&e.code==='Enter')want[1]=true;
 }
});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
el('take').onclick=()=>{want[0]=true;pitch.focus({preventScroll:true})};
el('pair').onclick=()=>choose(true);el('solo').onclick=()=>choose(false);
el('start').onclick=()=>begin(false);el('demo').onclick=()=>begin(true);el('reset').onclick=reset;
el('pause').onclick=()=>status==='pause'?begin(watch):pause();
window.addEventListener('hashchange',()=>{invite=parseInvite();seed=invite.seed;reset()});
el('new').onclick=()=>{location.hash='try='+((seed+1+Math.floor(Math.random()*999998))%1000000)};
el('share').onclick=async()=>{
 const pairCode=yard.gates.filter(a=>a.broken&&a.save>=0).sort((a,b)=>b.at-a.at)[0];
 const challenge=yard.finish==='won'&&!watch&&pairCode?'.'+pairCode.by+pairCode.save+'.'+(+prefs.paper+2*prefs.neon)+'.'+Math.round(yard.time*100):'';
 const link=(location.protocol==='file:'?'https://callumtc.github.io/play-shelf-7q4m/Trials/Chase/index.html':location.origin+location.pathname)+'#try='+seed+challenge;
 const field=el('challenge');field.value=link;field.hidden=false;
 try{await navigator.clipboard.writeText(link);put('note','Link copied. Each crew gets a separate run.')}
 catch{field.select();put('note','Copy this link to try the same setup.')}
};
proof();reset();requestAnimationFrame(frame);
