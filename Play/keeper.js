(()=>{
'use strict';
const k=GoalRules,$=id=>document.getElementById(id),scene=GoalArt.maker($('goal'),k);
const stage=document.querySelector('.stage'),zones=Array.from($('zones').children);
const query=new URLSearchParams(location.search);
let seed=k.create(query.get('seed')).seed,variant=query.get('variant')==='album'?'album':'copies';
let readWall=query.get('read')==='1';
let wall=query.get('wall')||'',s=k.challenge(wall)||k.create(seed,variant),seat=null,attack='D',nextWait=0;
let main=null,other=null,lastTime=performance.now(),cache='',raf=0;
const sample=k.code([{z:0,at:570},{z:5,at:1310},{z:2,at:540}]);
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const text=(id,str)=>{const el=$(id);if(el.textContent!==String(str))el.textContent=str};
const pressed=(id,f)=>$(id).setAttribute('aria-pressed',String(f));
const show=(id,f)=>$(id).hidden=!f;
const hint=(h,d)=>{text('hint',h);text('detailHint',d)};
function link(){
 const u=new URL(location.href);
 u.search='';u.searchParams.set('seed',seed);
 if(variant==='album')u.searchParams.set('variant',variant);
 if(readWall)u.searchParams.set('read','1');
 if(s.kind!=='defend'&&wall)u.searchParams.set('wall',wall);
 history.replaceState(null,'',u);
}
function setBoard(state){
 s=state;attack='D';nextWait=0;lastTime=performance.now();
 text('codeError','');show('outBox',false);$('outCode').value='';$('inCode').value='';
 $('seed').value=seed;$('seedForm').hidden=true;$('code').setAttribute('aria-expanded','false');
 link();update();draw();wake();
}
function reset(mode=variant,n=seed){
 variant=mode;seed=k.create(n).seed;wall='';seat=null;setBoard(k.create(seed,variant));
}
function changeEnds(code){
 const state=k.challenge(code);
 if(!state){text('codeError','That code does not match a wall or a winning shot. Check all of the letters and dashes.');return}
 if(s.kind==='defend'&&s.cards.length)seat=s;
 wall=code.trim().toUpperCase();setBoard(state);
 if(matchMedia('(max-width:930px)').matches)stage.scrollIntoView({block:'center'});
}
function returnToRun(){
 if(!seat){reset();return}
 const stored=seat;seat=null;wall='';setBoard(stored);
}
function give(code,label){
 if(!code)return;
 text('outLabel',label);$('outCode').value=code;text('copyState','');show('outBox',true);
}
function deck(){
 const id=k.code(s.cards)+s.kind;
 if(cache===id)return;
 cache=id;$('deck').replaceChildren();
 text('myWall',s.kind==='attack'?'Wall to beat':s.kind==='answer'?'Returned wall':'Your wall');
 text('slots',s.cards.length===3?'Oldest on the left':s.cards.length+' / 3 filled');
 for(let i=0;i<3;i++){
  const card=s.cards[i],el=document.createElement('article'),bits=document.createElement('span');
  el.className=card?(card.dual?'paired':''):'empty';
  bits.className='gridIcon';bits.setAttribute('aria-hidden','true');
  for(let z=0;z<6;z++){
   const dot=document.createElement('i');if(z===card?.z)dot.className='marked';bits.append(dot);
  }
  const txt=document.createElement('div'),head=document.createElement('b'),tag=document.createElement('small');
  head.textContent=card?k.label[card.z]:'Slot '+(i+1);
  tag.textContent=card?(card.dual?'Paired · ':'')+(card.kind==='D'?'Drive':'Lob')+' '+(card.at/1000).toFixed(2)+'s':'Open';
  txt.append(head,tag);el.append(bits,txt);$('deck').append(el);
 }
}
function activeHint(){
 if(s.kind==='attack'){hint(attack==='D'?'Drive on its way':'Lob on its way','Watch the wall replay its saves.');return}
 const visible=s.balls.filter(b=>s.t>=b.delay&&!b.verdict);
 const waiting=visible.filter(b=>(readWall||!b.predicted)&&!b.attempt).sort((a,b)=>a.end-b.end);
 const b=waiting[0];
 if(!b){
  if(visible.some(q=>q.predicted&&!q.attempt))hint('Leave this one to your copy.',s.balls.length>visible.length?'Watch for another shot.':'It knows this shot and timing.');
  else if(visible.length)hint('Dive committed.','You get one attempt per ball.');
  else hint(s.balls.some(q=>q.verdict==='copy')?'Your copy made the save.':s.misses>s.saved.misses?'Goal conceded.':'Saved!',s.index===s.waves.length-1?'Last shot.':'Watch for the next wave.');
  return;
 }
 const [open,close]=k.windowFor(b.z,b.kind),t=s.t-b.delay,where=k.label[b.z];
 if(readWall&&s.mode==='copies'){
  hint((b.kind==='D'?'Drive':'Lob')+' · '+where,t<open?'Compare the shot speed to your wall.':t>close?'Watch the save.':s.t<s.readyAt?'Recovering…':'Dive only if your wall needs you.');return;
 }
 if(t<open)hint((b.kind==='D'?'Drive':'Lob')+' · '+where,'Wait for the green TAP signal.');
 else if(t>close)hint('Too late to reach it.','Dive earlier on the next attempt.');
 else if(s.t<s.readyAt)hint('Recovering · '+where,'Wait for the green TAP signal.');
 else hint('Tap '+where.toLowerCase()+' now','Press '+('QWEASD'[b.z])+' or tap the highlighted target.');
}
function update(){
 const f=s.stage,active=f==='active'||f==='next',def=s.kind==='defend',shoot=s.kind==='attack',aim=f==='aim';
 stage.dataset.phase=f;
 text('waveLabel',def?'Wave':shoot?'Kick':'Return');text('round',def?(s.index+1)+' / '+s.waves.length:'1 / 1');
 text('catchLabel',shoot?'Goals':'Saves');text('saved',(shoot?Number(f==='scored'):s.caught)+' / '+s.total);
 text('manual',s.personal);text('automatic',s.auto);text('retried',s.retries);
 text('map',def?'Set '+seed:'Shootout');
 text('version',!def?'Choose either version to start a fresh nine-wave test.':variant==='copies'?'Your last three dives repeat whenever a shot heads to their zone. Can you trust them?':'The same shots, with identical timing. Your saves fill the album. Only you can stop the ball.');
 $('study').checked=readWall;show('studyLabel',def&&variant==='copies');
 text('watchText',!def?'Switch sides. A winning reply is a shot that one of the original dives could not stop.':variant==='album'?'The album records the same saves. Check how often both balls get through on a double shot.':readWall?'On waves three and four, a shot returns to a familiar zone. Does your copy know that speed?':'Watch the third wave. If a copy takes the first ball, you can wait for the second.');
 pressed('with',def&&variant==='copies');pressed('without',def&&variant==='album');
 pressed('drive',attack==='D');pressed('lob',attack==='L');
 show('drive',aim);show('lob',aim);
 show('halt',s.paused);pressed('pause',s.paused);$('pause').disabled=!active;
 $('pause').setAttribute('aria-label',s.paused?'Resume':'Pause');
 $('switchEnds').disabled=active;
 $('sendWall').disabled=active||!s.cards.length||shoot;
 text('switchEnds',def?(s.cards.length?'Shoot at your wall ↗':'Try a sample wall ↗'):seat?'Back to your run':'Play nine waves');
 text('sendWall',shoot?'Get a wall code':s.kind==='answer'&&f==='complete'?'Get paired code':'Get a wall code');
 for(let z=0;z<6;z++)zones[z].disabled=s.paused||!(aim?k.offer(s.cards,z):f==='active'&&!shoot);
 main=other=null;
 function primary(label,run){text('mainAction',label);main=run}
 function second(label,run){text('other',label);other=run}
 if(f==='ready'){
  hint('Save the ball when the target turns green.','Tap inside the net or use Q W E and A S D.');primary('Start saving',()=>k.start(s));
 }else if(f==='reply'){
  hint('Can you save the return shot?','Your friend found a gap. Close it to earn a paired card.');primary('Face the shot',()=>k.start(s));
 }else if(f==='active'||f==='next')activeHint();
 else if(f==='aim'){
  hint(attack==='D'?'Drive selected':'Lob selected','Pick a marked zone. A lob beats a drive copy. A drive beats a lob copy.');
 }else if(f==='blocked'){
  hint('The wall stopped it.','Try the other speed against that same copy.');primary('Shoot again',()=>k.reaim(s));
 }else if(f==='scored'){
  hint('You beat the wall!','Pass the reply code back or switch sides to save the shot.');
  give(s.reply,'Winning reply');primary('Face this shot',()=>changeEnds(s.reply));second('Shoot again',()=>{show('outBox',false);k.reaim(s)});
 }else if(f==='miss'){
  const miss=s.balls.find(b=>!['save','copy'].includes(b.verdict)),where=k.label[miss.z];
  const reason={early:'Early dive',late:'Late dive',wide:'Wrong zone',miss:'No dive'}[miss.verdict];
  hint(reason+' · '+where,def?'Retry restores your cards from the start of this wave.':'Time your own dive to complete this pair.');
  primary(def?'Retry wave':'Try again',()=>k.retry(s));if(def)second('Skip wave',()=>k.skip(s));
 }else if(f==='complete'&&!def){
  hint('Paired save unlocked.','Your save now covers the shot that beat the wall.');
  primary('Shoot at it',()=>changeEnds(k.code(s.cards)));second('New run',()=>reset());
 }else if(f==='complete'){
  hint(s.caught+' of '+s.total+' saved · '+s.auto+' by your copies','Try the same set with '+(variant==='copies'?'your album only.':'working copies.'));
  primary(variant==='copies'?'Try album':'Try copies',()=>reset(variant==='copies'?'album':'copies'));
  second('Replay',()=>reset());
 }
 show('mainAction',!!main);show('other',!!other);show('controls',!!main||!!other||aim);deck();
}
function draw(){scene(s,quiet.matches?0:lastTime,attack,readWall&&s.kind==='defend'&&variant==='copies')}
function wake(){
 if(!raf&& !s.paused && (['active','next'].includes(s.stage)||(!quiet.matches&&['ready','reply','aim'].includes(s.stage))))raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=0;
 if(s.paused)return;
 const dt=Math.max(0,now-lastTime);lastTime=now;
 if(s.stage==='next'){
  nextWait+=dt;
  if(nextWait>=190){nextWait=0;k.next(s);update()}
 }else if(s.stage==='active'){
  const prev=s.caught;k.advance(s,dt);
  if(s.stage!=='active'||s.caught!==prev)update();else activeHint();
 }
 draw();wake();
}
function invoke(fn){if(!fn||s.paused)return;fn();lastTime=performance.now();update();draw();wake()}
function move(z){
 if(s.paused||zones[z].disabled)return;
 if(s.stage==='aim'){invoke(()=>k.shoot(s,z,attack));return}
 if(k.dive(s,z)){activeHint();draw()}
}
function pause(){
 if(!['active','next'].includes(s.stage))return;
 s.paused=!s.paused;lastTime=performance.now();update();wake();
 if(s.paused)$('resume').focus({preventScroll:true});else document.activeElement.blur();
}
for(const [z,el] of zones.entries()){
 el.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary){e.preventDefault();move(z)}});
 el.addEventListener('click',e=>{if(!e.detail)move(z)});
}
$('mainAction').onclick=()=>invoke(main);$('other').onclick=()=>invoke(other);
$('pause').onclick=$('resume').onclick=pause;$('again').onclick=()=>reset();
$('study').onchange=()=>{readWall=$('study').checked;link();update();draw()};
$('newSeed').onclick=()=>reset(variant,1+seed%9999);
$('code').onclick=()=>{const open=$('seedForm').hidden;show('seedForm',open);$('code').setAttribute('aria-expanded',String(open));if(open)$('seed').focus()};
$('seedForm').onsubmit=e=>{e.preventDefault();reset(variant,$('seed').value)};
$('with').onclick=()=>reset('copies');$('without').onclick=()=>reset('album');
$('switchEnds').onclick=()=>s.kind==='defend'?changeEnds(k.code(s.cards)||sample):returnToRun();
$('sendWall').onclick=()=>{give(k.code(s.cards),'Wall code');$('outBox').scrollIntoView({block:'nearest'})};
$('load').onsubmit=e=>{e.preventDefault();changeEnds($('inCode').value)};
$('drive').onclick=()=>{attack='D';update();draw()};$('lob').onclick=()=>{attack='L';update();draw()};
$('copyCode').onclick=async()=>{
 const v=$('outCode');v.focus();v.select();
 try{await navigator.clipboard.writeText(v.value);text('copyState','Copied.')}
 catch{text('copyState','Code selected. Use the copy option on your device.')}
};
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
 const key=e.key.toUpperCase();
 if(key==='P'){e.preventDefault();pause();return}
 if(key==='ENTER'&&!e.target.matches('a,button,summary')){e.preventDefault();invoke(main);return}
 const z=key.length===1?'QWEASD'.indexOf(key):-1;
 if(z>=0){e.preventDefault();move(z)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!s.paused)pause()});
$('seed').value=seed;update();draw();wake();
if(wall&&s.kind==='defend')text('codeError','This wall code is invalid. You can still start a new run.');
})();
