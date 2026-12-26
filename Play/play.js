(() => {
'use strict';
const $=id=>document.getElementById(id), G=ShelfLab;
const canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
const query=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.slice(1));
const param=k=>fragment.get(k)??query.get(k);
const isStand=query.get('game')==='165',gameId=isStand?'165':'164';
const A=isStand?'gate':'relay',B=isStand?'passive':'launcher';
const idea=BOOK.games.find(g=>g.id===gameId);
const words={
 gate:'Tap to seat your fans. Once two rings are cheering, time the gate to make a new mascot.',
 passive:'Seat the same fans. The gate opens by itself when the waves meet. The payouts are identical.',
 relay:'A clone stays on each roof and passes people along. Each catch pays a coin before bonuses.',
 launcher:'One launcher moves forward and gains range. The same trip pays one coin per checkpoint.'
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current,transition={},last=0,width=0,height=0,ratio=1,animation=0,visible=!document.hidden,drew=false;
let boardTime=0,previousKey='',previousReadings='';
const text=(node,value)=>{const t=String(value);if(node.textContent!==t)node.textContent=t};
function showButton(name,show,caption){
 const node=$(name);node.hidden=!show;
 if(show&&caption)text(node,caption);
 if(show)node.disabled=current.paused;
}
function address(){
 const x=new URLSearchParams({seed:String(current.seed),variant:current.variant});
 history.replaceState(null,'','#'+x.toString());
}
function restart(g){
 current=g;
 transition={};
 boardTime=0;previousKey='';previousReadings='';drew=false;
 address();
 $('seed').value=g.seed;
 $('seedForm').hidden=true;$('code').setAttribute('aria-expanded','false');
 $('variantA').setAttribute('aria-pressed',String(g.variant===A));
 $('variantB').setAttribute('aria-pressed',String(g.variant===B));
 text($('map'),'Map '+g.seed);
 text($('versionText'),words[g.variant]);
 layout();display(true);last=performance.now();frameOnce();
}
function make(seed,variant){return isStand?G.stadium({seed,variant}):G.relay({seed,variant})}
function counts(entries){
 const key=entries.join('|');
 if(key===previousReadings)return;
 previousReadings=key;
 const cells=entries.map(([name,value])=>{
  const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=name;dd.textContent=value;row.append(dt,dd);return row;
 });
 $('readings').replaceChildren(...cells);
}
function describe(g){
 if(g.phase==='finish')return ['Skyline clear. Which pair stays?','Take two links into the next skyline. The rest of this route resets.'];
 if(g.phase==='broken')return ['A train cut your route.','Under brings commuters faster. Over pays 3 coins for the crossing.'];
 if(g.phase==='flying')return [g.flight.good?'On the way…':'Just wide. Your last roof is safe.',''];
 if(g.index===0)return ['Tap when the dots touch the roof.','Tap the scene, press Space or use the button. Green means you’ll land.'];
 if(g.index===1)return ['Faster trips or 5 coins now?','Land short for a quicker line. The far roof pays a bonus straight away.'];
 if(g.index===2)return ['Catch the next roof.',g.variant==='relay'?'Your earlier clones are already moving commuters.':'Your launcher is earning from each checkpoint.'];
 if(g.index===3)return [g.repair==='under'?'Under the bridge. Keep going.':'Over the train. Keep going.','Your route pays again. You can change the repair until you throw.'];
 return ['One last throw.','Aim for the chequered flag.'];
}
function standDisplay(g,force){
 const timed=g.phase==='meet'&&g.variant==='gate';
 const available=timed&&G.gateOpen(g);
 const missed=timed&&G.gateInfo(g).beat===g.missBeat;
 const building=g.phase==='build';
 const unlocked=g.meets>0;
 const phaseKey=[g.phase,g.attempts,g.misses,g.meets,g.steps,g.coins,g.fans,g.paused,available,missed,g.notice,g.autoCoins].join('.');
 if(!force&&previousKey===phaseKey)return;
 previousKey=phaseKey;
 text($('coins'),g.coins.toLocaleString('en-GB'));text($('progress'),g.fans+' / 8');
 let title='Tap a seat to start the wave.',desc='Four fans close a ring. Each fan pays a coin.';
 if(building){
  const canStomp=g.bands[g.secondTeam]<=1&&g.steps<3;
  if(g.steps===3){
   title='Stomp! Your next stand earns double.';
   desc=g.coins?'Fill the open seats for one coin each.':'Wait for the wave to pay for another seat.';
  }else if(g.steps){
   title='One more step towards a bigger wave.';
   desc='Finish three steps for two seats and double income. Seat a fan to refund unfinished steps.';
  }else{
   title='The first wave now earns by itself.';
   desc=canStomp?'Spend 1 coin per fan. Or build three steps for two seats and double income on this stand.':'Spend 1 coin per remaining seat to close the second ring.';
  }
 }else if(g.phase==='meet'){
  title=!timed?'The gate opens automatically.':unlocked?'Your two crowds made a mascot.':'Open the gate as the two waves touch.';
  desc=unlocked?'Keep either stand for the next arena, or carry on here.':timed?'One try per pass. Tap when the two lights turn the centre green.':'Watch for the colours to meet in the middle.';
  if(missed){
   title='That gate closed. Your coins keep coming.';
   desc='Wait for the next two lights to reach the centre.';
  }
 }
 text($('hint'),title);text($('detailHint'),desc);
 showButton('action',g.phase!=='meet'||timed,g.phase==='meet'?(available?'Open now':missed?'Next wave…':'Gate'):'Seat a fan');
 $('action').dataset.ready=String(g.phase==='meet'?available:g.phase==='first'||g.coins>0||g.steps===1||g.steps===2);
 $('action').disabled=g.paused||missed||(building&&g.coins<1&&(!g.steps||g.steps===3));
 showButton('under',building&&g.bands[g.secondTeam]<=1&&g.steps<3,'Step '+g.steps+'/3');
 $('under').disabled=g.paused||!g.coins;
 showButton('over',false);showButton('undo',false);
 showButton('carryFirst',unlocked,'Keep left');showButton('carryLast',unlocked,'Keep right');
 pauseTools(false);
 counts([['Gate attempts',g.attempts],['Meetings',g.meets],['Misses',g.misses],['Wave income',g.autoCoins]]);
}
function standInfo(){
 text($('testQuestion'),'Do you time another wave without a reward?');
 text($('testHint'),'Compare opening the gate yourself with an automatic meeting. Both versions pay the same amount per jump.');
 $('instructions').innerHTML='<ol><li>Tap four seats or use Seat a fan. The first ring now pays for more seats as its fans jump.</li><li>Pay for four fans in the next ring. Alternatively, buy three steps to have the mascot fill two seats and double the second ring’s income. Picking a normal seat first refunds unfinished steps.</li><li>When both waves reach the middle, tap Gate or the pitch. Each pass allows one attempt. Missing the timing costs no coins. In the automatic version, the waves meet without input.</li><li>Keep the left or right stand and take it into a new arena. The other team changes colour. Retry starts the same map again.</li></ol>';
 $('experiment').innerHTML='<p>The timed gate and the automatic gate pay the same amount for the same stands and time in play. Only the timing decision changes. A second successful meeting can indicate interest, but repeated tapping could also produce it. Observe whether a player waits for the second wave.</p><p>This is a two-stand browser test with simulated visitors. Multiplayer, long-term collection and purchases have not been tested.</p>';
 const p=document.createElement('p');p.textContent='Proposed test · '+idea.test;$('experiment').append(p);
}
function pauseTools(finished){
 const g=current;
 $('halt').hidden=!g.paused;
 $('pause').disabled=finished;
 $('pause').setAttribute('aria-pressed',String(g.paused));
 $('pause').title=g.paused?'Resume':'Pause';$('pause').setAttribute('aria-label',$('pause').title);
 $('pause').querySelector('path').setAttribute('d',g.paused?'M7 5v14l11-7z':'M8 5v14m8-14v14');
}
function display(force=false){
 if(isStand){standDisplay(current,force);return}
 const g=current,broken=g.phase==='broken',finished=g.phase==='finish';
 const ready=g.phase==='aim'&&G.aim(g).index>=0;
 const key=[g.phase,g.index,g.repair,g.paused,ready,g.coins,g.misses,g.attempts,g.paid].join('.');
 if(!force&&key===previousKey)return;
 previousKey=key;
 text($('coins'),g.coins.toLocaleString('en-GB'));
 text($('progress'),g.index+' / 5');
 const [headline,body]=describe(g);
 text($('hint'),headline);text($('detailHint'),body);
 showButton('action',!broken&&!finished,g.phase==='flying'?'Flying…':'Throw');
 $('action').dataset.ready=String(ready);
 $('action').disabled=g.paused||g.phase!=='aim';
 showButton('under',broken);showButton('over',broken);
 showButton('carryFirst',finished);showButton('carryLast',finished);
 showButton('undo',g.index===3&&g.phase==='aim'&&!!g.repair);
 pauseTools(finished);
 counts([['Throws',g.attempts],['Misses',g.misses],['Automatic catches',g.paid],['Departure interval',g.index?G.interval(g).toFixed(2)+' s':'—'],['Repairs tried',g.repairs]]);
}
function paint(dt){
 if(!width||!height)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);
 (isStand?ArenaView:RoofView).paint(ctx,current,width,height,transition,dt,reduced.matches,boardTime);
 drew=true;
}
function layout(){
 const rect=canvas.getBoundingClientRect();
 ratio=Math.min(2,window.devicePixelRatio||1);
 const x=Math.round(rect.width*ratio),y=Math.round(rect.height*ratio);
 if(!x||!y)return;
 if(canvas.width!==x||canvas.height!==y){
  canvas.width=x;canvas.height=y;drew=false;
 }
 width=rect.width;height=rect.height;
 if(current&&!drew)paint(.1);
}
function frameOnce(){
 if(!animation&&visible)animation=requestAnimationFrame(run);
}
function run(timestamp){
 animation=0;
 if(!visible)return;
 const dt=Math.min(.065,Math.max(0,(timestamp-last)/1000||0));last=timestamp;
 if(!current.paused){
  if(current.phase!=='finish'){
   G.tick(current,dt);boardTime=current.time;display();paint(dt);
  }else if(boardTime<current.closed+1.5){
   boardTime+=dt;
   paint(dt);
  }else return;
 }
 if(!current.paused)frameOnce();
}
function togglePause(){
 if(current.phase==='finish')return;
 current.paused=!current.paused;
 display(true);
 last=performance.now();
 if(!current.paused){
  const focusTarget=current.phase==='broken'?'under':!$('action').disabled&&!$('action').hidden?'action':'world';
  $(focusTarget).focus({preventScroll:true});
  frameOnce();
 }
}
function act(choice){
 if(!G.tap(current,choice))return;
 display(true);paint(0);frameOnce();
}
function control(fn){
 if(fn()) {display(true);paint(0);frameOnce()}
}
$('action').onclick=()=>act();
canvas.addEventListener('pointerdown',ev=>{
 if(ev.button!==0||!ev.isPrimary||current.paused)return;
 ev.preventDefault();
 const r=canvas.getBoundingClientRect();
 act(isStand?ArenaView.select(current,width,height,ev.clientX-r.left,ev.clientY-r.top):undefined);
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
 if(e.key==='Escape'&&!e.repeat&&!current.paused){togglePause();return}
 if(e.code!=='Space'||e.repeat||current.paused)return;
 if(e.target.matches('button:focus-visible')&&e.target!==$('action'))return;
 if(isStand||current.phase==='aim'||current.phase==='flying'){e.preventDefault();act()}
});
$('pause').onclick=$('resume').onclick=togglePause;
$('fresh').onclick=()=>restart(make(current.seed,current.variant));
$('variantA').onclick=()=>{if(current.variant!==A)restart(make(current.seed,A))};
$('variantB').onclick=()=>{if(current.variant!==B)restart(make(current.seed,B))};
$('under').onclick=()=>isStand?act({stairs:true}):control(()=>G.repair(current,'under'));
$('over').onclick=()=>control(()=>G.repair(current,'over'));
$('undo').onclick=()=>control(()=>G.cancelRepair(current));
function next(side){
 const replacement=isStand?G.tour(current,side==='start'?0:1):G.rebuild(current,side);
 if(replacement)restart(replacement);
}
$('carryFirst').onclick=()=>next('start');$('carryLast').onclick=()=>next('finish');
$('newSeed').onclick=()=>restart(make(current.seed%9999+1,current.variant));
$('code').onclick=()=>{
 $('seedForm').hidden=!$('seedForm').hidden;
 $('code').setAttribute('aria-expanded',String(!$('seedForm').hidden));
 if(!$('seedForm').hidden)$('seed').focus();
};
$('seedForm').onsubmit=e=>{e.preventDefault();restart(make(G.seedOf($('seed').value),current.variant))};
function explain(){
 text($('testQuestion'),'Would you throw again to improve the route?');
 text($('testHint'),'See whether leaving a catcher behind changes where you aim next. Try the same skyline with a single launcher.');
 $('instructions').innerHTML='<ol><li>Wait for the throw arc to touch a roof. Tap the scene or press Throw. A miss costs no coins.</li><li>The close roof speeds up every departure. The far roof pays five extra coins on landing. The route then earns while you play.</li><li>Send people under the train for faster trips or over it for three coins on the crossing. You can undo the repair before the next throw.</li><li>Land five throws to finish. Choose two consecutive links to start the next skyline. Retry clears the current run.</li></ol><p>Switching versions restarts the same skyline. You can pause at any time or press Escape.</p>';
 $('experiment').innerHTML='<p>The relay leaves a worker behind. The launcher moves forward after each throw. Both use the same target positions, timings, train and payments. Methodical players can try both. For a first-impression test, give each new player one version and let them stop whenever they like.</p><p>These counters describe one attempt. A fourth throw can be a retry after missing. Route completion, a repair choice and choosing to play again answer different questions. This sketch omits multiplayer, purchases and the long-term economy.</p>';
 const p=document.createElement('p');p.textContent='Proposed test · '+idea.test;$('experiment').append(p);
}
addEventListener('resize',()=>{layout();if(current)paint(0)});
document.addEventListener('visibilitychange',()=>{
 visible=!document.hidden;
 if(visible){last=performance.now();frameOnce()}
 else{if(animation)cancelAnimationFrame(animation);animation=0}
});
new ResizeObserver(()=>{layout()}).observe(canvas);
if(isStand){
 document.body.dataset.game='165';
 document.title=idea.title+' · Play Shelf';
 text(document.querySelector('h1'),idea.title);
 text($('issue'),gameId);text($('unit'),'Fans');
 $('galleryLink').href='../index.html#165';
 $('roofTab').removeAttribute('aria-current');
 $('stadiumTab').setAttribute('aria-current','page');
 text($('variantA'),'Timed gate');text($('variantB'),'Automatic');
 text($('newSeed'),'New arena ↻');
 canvas.setAttribute('aria-label','Tap empty seats and time the meeting of two waves. The controls below perform the same actions.');
 standInfo();
}else explain();
const recordLink=document.createElement('a');
recordLink.href='../Research/incrementals.html#checks';recordLink.textContent='See the scripted results and limitations ↗';
$('experiment').append(document.createElement('br'),recordLink);
restart(make(G.seedOf(param('seed')||gameId),param('variant')));
})();
