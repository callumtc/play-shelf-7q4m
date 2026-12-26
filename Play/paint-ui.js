'use strict';
(()=>{
 const K=Paint,$=id=>document.getElementById(id),canvas=$('rink'),params=new URL(location.href).searchParams;
 const rules={
  hold:'At full, wait 0.65 seconds to grow a large splash from 5 to 5.4 tiles. A hit can pop you while you wait.',
  risk:'At full, wait 0.65 seconds to grow a medium splash from 3.45 to 5.4 tiles. You can still fire early.',
  instant:'Get the biggest splash the moment you fill. Fire at once to dodge a pop, or risk carrying it to a better spot.',
  tag:'Every third hit pops the other player, even when empty. The two marks by a tank show hits. A hit gives no free paint.'
 };
 const types=['hunt','wait','full','tap'],colors=['Pink','Yellow'],initial=Number(params.get('court')),rev=K.duration-K.trailer;
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=9999;
 let seed=valid(initial)?initial:173,mode=Object.hasOwn(rules,params.get('rule'))?params.get('rule'):'hold';
 let bot=types.includes(params.get('bot'))?params.get('bot'):'hunt';
 const quickCourts=[1011,1015,1004];
 let quick=false;
 let s,actor,phase,session,take,record,freeze,previous,aim=null,fire=false,carry,last=0,request=null,waves=[],call='',until=0;
 const keys=new Set(),motion=['KeyW','KeyA','KeyS','KeyD','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'];
 const running=()=>phase==='live'||phase==='replay';
 const clear=()=>{keys.clear();aim=null;fire=false};
 const txt=(id,t)=>{if($(id).textContent!==String(t))$(id).textContent=t};
 function prime(kind='game',seat=0,ghost=null){
  clear();actor=seat;session=kind;previous=ghost;phase='ready';carry=0;waves=[];call='';until=0;
  if(request!==null){cancelAnimationFrame(request);request=null}
  if(kind==='game'){
   s=K.create(seed,mode);freeze=null;take=null;quick=false;
  }else s=K.snapshot(freeze);
  record=[];$('finish').hidden=$('halt').hidden=true;
  $('court').value=seed;$('bot').value=bot;
  txt('number','№ '+seed);txt('ruleHelp',rules[mode]);
  for(const b of document.querySelectorAll('[data-rule]'))b.setAttribute('aria-pressed',String(b.dataset.rule===mode));
  document.querySelector('.cabinet').style.setProperty('--team',actor?'var(--yellow)':'var(--pink)');
  const u=new URL(location.href);
  u.searchParams.set('court',seed);u.searchParams.set('rule',mode);u.searchParams.set('bot',bot);
  if(quick)u.searchParams.set('steal',seed);else u.searchParams.delete('steal');
  try{history.replaceState(null,'',u.href)}catch{}
  if(kind==='watch')begin();
  display();
 }
 function display(){
  for(const i of [0,1]){
   txt(i?'yellow':'pink',s.painted[i]);
   $('p'+(i+1)).style.width=100*s.painted[i]/(K.w*K.h)+'%';
  }
  const p=s.p[actor],other=s.p[1-actor],ready=phase==='ready',watch=session==='watch',last5=session==='flip';
  txt('time',((K.duration-s.t)*K.dt/1000).toFixed(1));txt('team',colors[actor]+(watch?' · Replay':' · You'));
  txt('shots',p.shots);txt('hits',p.hits);txt('pops',p.pops);
  for(const [j,n] of [...$('fuel').children].entries())n.style.setProperty('--fill',Math.round(100*Math.min(1,Math.max(0,p.q+p.charge/30-j)))+'%');
  const charging=p.q===3&&(mode==='hold'||mode==='risk')&&p.full<K.fuse;
  txt('hint',charging?'Growing…':p.q===3?'Full tank':'Tank '+p.q+' / 3');
  txt('opponent',colors[1-actor]+' · '+(mode==='tag'?other.tags+' marks':other.q+' / 3'));
  const threatened=mode==='tag'?other.tags===2:other.q===3;
  txt('cue',watch?'Watching the last five seconds':phase==='end'?'Can you flip the result?':ready?(last5?'You’re '+colors[actor]+'. Steal the finish!':'Drag to skate. Lift to splash.'):
    call&&s.t<until?call:threatened?'Hit '+colors[1-actor]+' to pop!':charging?'Risk it for a bigger splash?':p.q===3?'Full tank. Splash now!':p.q?'Lift to paint inside the ring.':'Refill on a lightning bolt.');
  txt('tip',watch?'Both sides repeat their recorded moves.':phase==='end'?'Switch sides to play the last five seconds against yourself.':ready?
    (last5?'Move or splash to start. The other skater repeats their run.':'Cover the most floor in 45 seconds. Touch the court to start.'):
    mode==='tag'?'Hit the other skater three times for a pop.':'Hit a full tank to pop it. Otherwise you give them paint.');
  const challenge=ready&&last5&&quick;
  $('goFive').hidden=!challenge;
  $('burst').hidden=challenge;
  if(challenge){
   const deficit=previous.score[1-actor]-previous.score[actor];
   txt('tip','The recorded '+colors[actor]+' run lost by '+deficit+'. Start the clock, then splash.');
  }
  $('pause').disabled=!running();$('burst').disabled=watch||phase==='end'||phase==='paused'||p.q===0;
  txt('burst',watch?'Replay':p.q?'Splash':'Filling…');
  SkateArt.render(canvas,s,actor,waves,aim);
 }
 function controls(){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  let dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),dy=down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
  if(aim){dx=(aim.x-s.p[actor].x)/.347;dy=(aim.y-s.p[actor].y)/.347}
  const u=K.input(dx,dy,fire);fire=false;return u;
 }
 function step(){
  if(s.t===rev&&session==='game')freeze=K.snapshot(s);
  let move;
  if(session==='watch')move=take.moves[s.t-rev];
  else if(session==='flip'){
   move=previous.moves[s.t-rev].slice();move[actor]=controls();
  }else move=[controls(),K.script(s,1,bot)];
  if(s.t>=rev&&session!=='watch')record.push(move);
  K.tick(s,move);
  waves=waves.filter(b=>++b.age<10);
  for(const b of s.bursts){
   waves.push({...b,age:0});
   if(b.kind==='pop'){call=b.i===actor?'Pop! Their tank painted for you.':'Popped! They got your paint.';until=s.t+24}
   else if(b.hit&&b.i===actor&&mode!=='tag'){call='You gave them a charge.';until=s.t+17}
  }
 }
 function finish(){
  clear();phase='end';$('finish').hidden=false;
  if(session!=='watch')take={moves:record,score:s.painted.slice(),actor,previous:previous?.score.slice()||null};
  const [a,b]=s.painted,player=take.actor,team=colors[player],gap=s.painted[player]-s.painted[1-player];
  txt('result',a===b?'Dead heat':colors[Number(a<b)]+' wins!');
  txt('margin','Pink '+a+'  ·  Yellow '+b+'  ·  '+(gap===0?'Tied':Math.abs(gap)+' tiles apart'));
  const before=take.previous;
  if(before){
   const diff=gap-(before[player]-before[1-player]);
   txt('swing',team+' margin '+(diff>0?'+':'')+diff+' vs the last finish');
  }else txt('swing',s.p[player].pops+' rival pops  ·  '+s.p[player].hits+' hits');
  txt('flip','Play '+colors[1-player]+' · 5s');
 }
 function loop(t){
  request=null;if(!running())return;
  carry+=Math.max(0,t-last);last=Math.max(last,t);
  let changed=false;
  while(carry>=K.dt&&!K.finished(s)){step();carry-=K.dt;changed=true}
  if(K.finished(s))finish();
  if(changed)display();
  if(running())request=requestAnimationFrame(loop);
 }
 function begin(){
  if(phase!=='ready'&&phase!=='paused')return;
  $('halt').hidden=true;phase=session==='watch'?'replay':'live';
  canvas.focus({preventScroll:true});last=performance.now();request=requestAnimationFrame(loop);display();
 }
 function pause(){
  if(!running())return;
  clear();phase='paused';$('halt').hidden=false;cancelAnimationFrame(request);request=null;display();
 }
 function accepts(){return session!=='watch'&&(phase==='ready'||phase==='live')&&!$('learn').open}
 function splash(){
  if(!accepts())return;begin();fire=true;
 }
 function point(e){
  const a=canvas.getBoundingClientRect();
  return {id:e.pointerId,x:(e.clientX-a.left)/a.width*K.w,y:(e.clientY-a.top)/a.height*K.h};
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!accepts()||aim||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);aim=point(e);begin();
 });
 canvas.addEventListener('pointermove',e=>{if(aim?.id===e.pointerId)aim=point(e)});
 canvas.addEventListener('pointerup',e=>{if(aim?.id===e.pointerId){aim=null;splash()}});
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(aim?.id===e.pointerId)aim=null});
 document.addEventListener('keydown',e=>{
  if($('learn').open||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Escape'){e.preventDefault();if(phase==='paused')begin();else pause();return}
  if(e.target.matches('input,select,textarea'))return;
  if(!accepts())return;
  if(motion.includes(e.code)){keys.add(e.code);e.preventDefault();canvas.focus({preventScroll:true});begin()}
  if(e.code==='Space'&&!e.target.matches('button:focus-visible,a:focus-visible')){e.preventDefault();if(!e.repeat)splash()}
 });
 document.addEventListener('keyup',e=>keys.delete(e.code));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('blur',pause);
 $('pause').onclick=pause;$('resume').onclick=begin;$('burst').onclick=splash;
 $('again').onclick=()=>prime();
 $('flip').onclick=()=>{quick=false;prime('flip',1-take.actor,take)};
 $('retry').onclick=()=>previous?prime('flip',take.actor,previous):prime();
 $('watch').onclick=()=>prime('watch',take.actor,previous);
 $('other').onclick=()=>{seed=seed%9999+1;prime()};
 $('seedForm').onsubmit=e=>{e.preventDefault();const n=Number($('court').value);if(valid(n)){seed=n;prime()}};
 $('bot').onchange=()=>{bot=$('bot').value;prime()};
 for(const b of document.querySelectorAll('[data-rule]'))b.onclick=()=>{mode=b.dataset.rule;prime()};
 let shot=false;
 function demo(did){
  shot=did;
  for(const id of ['A','B']){
   const model=K.create(173,'hold'),p=model.p;
   p[0].x=13.5;p[1].x=16.5;p[0].y=p[1].y=9;
   p[0].q=2;p[1].q=id==='A'?2:3;
   if(shot)K.tick(model,[K.input(0,0,true),K.input()]);
   SkateArt.render($('demo'+id),model,0,[],null,true);
   txt('lesson'+id,shot?(p[0].pops?'Pop! ':'Free charge · '+p[1].q+'/3 · ')+model.painted[0]+' pink tiles':'Yellow starts at '+p[1].q+'/3');
  }
  txt('lessonText',shot?'A hit on two charges helps your rival. A hit on three empties their tank in your colour.':'Can you tell which shot will cover more floor?');
  txt('tryLesson',shot?'Reset the shot':'Splash both');
 }
 $('lesson').onclick=()=>{pause();demo(false);$('learn').showModal()};
 $('tryLesson').onclick=()=>demo(!shot);$('closeLesson').onclick=()=>$('learn').close();
 function challenge(n){
  seed=n;mode='hold';bot='hunt';quick=true;
  const clip=K.showdown(seed,mode);
  freeze=clip.start;
  const who=Number(clip.score[1]<clip.score[0]);
  take={moves:clip.moves,score:clip.score,actor:1-who,previous:null};
  $('duel').value=String(seed);
  prime('flip',who,take);
 }
 $('quick').onclick=()=>{
  challenge(Number($('duel').value));
  document.querySelector('.cabinet').scrollIntoView({block:'nearest'});
 };
 $('goFive').onclick=begin;
 const selected=Number(params.get('steal'));
 if(quickCourts.includes(selected))challenge(selected);else prime();
})();
