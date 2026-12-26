'use strict';
(()=>{
 const K=Hands,$=id=>document.getElementById(id),canvas=$('arcade'),valid=n=>Number.isInteger(n)&&n>0&&n<=9999;
 const requested=Number(new URL(location.href).searchParams.get('machine'));
 let seed=valid(requested)?requested:181,s,record,playback,anchor,mode,script,phase,anim=null,carry,last,fx=[],lane=1;
 let leverX=0,mouse=null,held=false,once=false,guard=false,stop=false;
 const back=K.duration-K.tail,slots=['Left','Middle','Right'];
 const txt=(id,t)=>{if($(id).textContent!==String(t))$(id).textContent=t};
 const accept=()=>['ready','live'].includes(phase)&&['human','rescue'].includes(mode);
 function release(){mouse=null;held=false}
 function reset(kind='human'){
  if(anim!==null)cancelAnimationFrame(anim);
  release();once=stop=false;anim=null;mode=kind;phase='ready';record=[];fx=[];carry=0;
  if(kind==='human'||kind==='bot'){
   s=K.create(seed);anchor=null;playback=null;
  }else s=K.copy(anchor);
  lane=s.lane;
  $('rack').value=seed;txt('number','№ '+seed);$('finish').hidden=$('halt').hidden=true;
  const u=new URL(location.href);u.searchParams.set('machine',seed);
  try{history.replaceState(null,'',u.href)}catch{}
  if(kind==='bot'||kind==='watch')begin();else draw();
 }
 function start(){
  if(!accept())return;
  if(phase==='ready')begin();
 }
 function begin(){
  if(!['ready','paused'].includes(phase))return;
  $('halt').hidden=true;phase='live';last=performance.now();canvas.focus({preventScroll:true});
  anim=requestAnimationFrame(frame);draw();
 }
 function pause(){
  if(phase!=='live')return;
  release();once=false;phase='paused';$('halt').hidden=false;cancelAnimationFrame(anim);anim=null;draw();
 }
 function finish(){
  phase='over';release();$('finish').hidden=false;
  if(mode==='human'||mode==='bot')playback={score:s.score,actions:record};
  const delta=s.score-playback.score;
  txt('total',s.score+' coins');
  txt('comparison',mode==='rescue'?(delta>0?'+':'')+delta+' vs original '+playback.score+' coins':s.claps+' claps  ·  '+s.caught+' catches  ·  '+s.miss+' misses');
 }
 function input(){
  if(mode==='bot')return K.policy(s,script);
  if(mode==='watch')return playback.actions[s.t-back];
  if(mode==='rescue')return {tap:playback.actions[s.t-back].tap,lane};
  const tap=once||held&&!stop;
  once=false;
  return {lane,tap};
 }
 function step(){
  if(s.t===back&&(mode==='human'||mode==='bot'))anchor=K.copy(s);
  const command=input();
  if(s.t>=back&&(mode==='human'||mode==='bot'))record.push(command);
  K.tick(s,command);
  if(guard&&s.charge===4&&command.tap)stop=true;
  fx=fx.filter(e=>s.t-e.t<14).concat(s.events);
 }
 function frame(t){
  anim=null;if(phase!=='live')return;
  carry+=Math.max(0,t-last);last=Math.max(t,last);
  let changed=false;
  while(carry>=K.dt&&!K.finished(s)){step();carry-=K.dt;changed=true}
  if(K.finished(s))finish();
  if(changed)draw();
  if(phase==='live')anim=requestAnimationFrame(frame);
 }
 function draw(){
  txt('coins',s.score);txt('seconds',((K.duration-s.t)*K.dt/1000).toFixed(1));
  txt('doubles',s.claps);txt('taps',s.taps);txt('miss',s.miss);txt('catches',s.caught);txt('worker',s.auto);
  txt('number','№ '+seed);
  const watch=['watch','bot'].includes(mode),pick=K.target(s),next=slots[pick],active=!!s.drop;
  const time=K.preview(s),enrolled=s.staff[pick]!=null;
  for(const b of document.querySelectorAll('[data-slot]')){
   const i=+b.dataset.slot;
   b.setAttribute('aria-pressed',String(s.lane===i));b.disabled=!accept();
   b.textContent=slots[i]+(active&&i===pick?' ↓':'');
  }
  const raised=active?5:s.charge;$('meter').setAttribute('aria-valuenow',raised);
  for(const [i,v]of [...$('meter').children].entries())v.classList.toggle('lit',i<raised);
  $('pause').disabled=phase!=='live';$('press').disabled=!accept();$('four').disabled=mode!=='human'||phase==='over';
  $('press').classList.toggle('lit',time||active||mode==='rescue');
  txt('press',watch?'Watching':mode==='rescue'?'Start 6s':active?'Slide ↔':time?'Click now!':s.charge===4&&guard?'Click 5':'Hold to click');
  if(mode==='rescue'&&phase==='live')txt('press','Steer only');
  const earned=fx.find(e=>e.type==='clap');
  let cue='Hold for five clicks.',tip='Then slide the button under the giant hand.';
  if(phase==='over'){cue='Try the last six seconds.';tip='Same clicks. Move the button to improve the score.'}
  else if(watch){cue=mode==='watch'?'Replaying the finish':$('botMode').selectedOptions[0].textContent;tip='Watch the button. You can take the controls for the last six seconds.'}
  else if(mode==='rescue'&&phase==='ready'){cue='Beat '+playback.score+' coins.';tip='Start the replay, then steer. The original clicks play for you.'}
  else if(active){
   cue=s.lane===pick?'Stay here!':'Move to '+next.toLowerCase()+'!';
   tip='Slap in '+Math.max(.05,(s.drop.due-s.t)*K.dt/1000).toFixed(1)+'s. Catch the shadow.';
  }else if(earned){cue='Double slap!';tip='You earned a 24-coin bonus.'}
  else if(mode==='rescue'){cue='Next hand · '+next;tip='Move with the lane buttons or drag. The original clicks play for you.'}
  else if(time){cue='Click now for a clap!';tip='Catch the next hand in the '+next.toLowerCase()+' lane.'}
  else if(s.charge===4&&enrolled){cue='Wait for green…';tip='Time the last click with the worker in the '+next.toLowerCase()+' lane.'}
  else if(s.charge===4&&guard){cue='Press once for the fifth click.';tip='This lane needs its first worker.'}
  else if(s.caught||s.miss){cue='Next hand · '+next;tip='Hold to click. Each worker pays when it hits the button.'}
  txt('cue',cue);txt('tip',tip);
  ClawArt.draw(canvas,s,fx,phase);
 }
 function choose(i){
  if(!accept())return;
  lane=Math.max(0,Math.min(2,i));start();
 }
 function pointerLane(event){
  const bounds=canvas.getBoundingClientRect();return Math.floor(3*(event.clientX-bounds.left)/bounds.width);
 }
 function press(){
  if(!accept())return;
  held=true;once=true;stop=false;start();
 }
 for(const el of [canvas,$('press')]){
  el.addEventListener('pointerdown',e=>{
   if(!accept()||mouse!=null||e.button!==0)return;
   e.preventDefault();mouse=e.pointerId;leverX=e.clientX;el.setPointerCapture(mouse);
   if(el===canvas)choose(pointerLane(e));
   press();
  });
  el.addEventListener('pointermove',e=>{
   if(mouse!==e.pointerId)return;
   if(el===canvas){choose(pointerLane(e));return}
   // The pad sits at the right edge. Two short drags must still reach the far lane.
   const step=e.pointerType==='touch'?25:34;
   const count=Math.trunc((e.clientX-leverX)/step);
   if(count){choose(lane+count);leverX=e.clientX}
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(e.pointerId===mouse)release()});
 }
 $('press').onclick=e=>{if(e.detail===0){press();release()}};
 for(const b of document.querySelectorAll('[data-slot]'))b.onclick=()=>choose(+b.dataset.slot);
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;
  if(e.code==='Escape'){if(phase==='paused')begin();else pause();return}
  if(!accept())return;
  const i=['KeyA','KeyS','KeyD'].indexOf(e.code);
  if(i>=0||e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();choose(i>=0?i:lane+(e.code==='ArrowRight'?1:-1));canvas.focus({preventScroll:true});
  }
  if(e.code==='Space'&&!e.target.matches('button:focus-visible,a:focus-visible')){e.preventDefault();if(!e.repeat)press()}
 });
 document.addEventListener('keyup',e=>{if(e.code==='Space')release()});
 window.addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 $('pause').onclick=pause;$('resume').onclick=begin;
 $('four').onclick=()=>{guard=!guard;stop=guard&&s.charge===4;$('four').setAttribute('aria-pressed',String(guard));draw()};
 $('again').onclick=$('retry').onclick=()=>reset();
 $('watch').onclick=()=>reset('watch');$('fix').onclick=()=>reset('rescue');
 $('other').onclick=()=>{seed=seed%9999+1;reset()};
 $('demo').onclick=()=>{script=$('botMode').value;document.querySelector('.cabinet').scrollIntoView({block:'nearest'});reset('bot')};
 $('seedForm').onsubmit=e=>{e.preventDefault();const n=Number($('rack').value);if(valid(n)){seed=n;reset()}};
 reset();
})();
