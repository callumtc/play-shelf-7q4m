'use strict';
(()=>{
 const $=id=>document.getElementById(id),pads=[...document.querySelectorAll('[data-pad]')],rules=[...document.querySelectorAll('[data-rule]')];
 const names=['Left','Middle','Right'],c=$('vault').getContext('2d',{alpha:false});
 const help={
  stamp:'Each coin printed above the star pays four extra. Brace a neighbour to give the stack more room.',
  open:'Every star is reachable without a brace. Space above a star earns one ordinary coin per step.',
  prop:'Stars start above the safe limit. Place a brace beside a star to open the gap, then scoop it.',
  bank:'Print and scoop only. A star is always at the last safe coin. All stars are worth 12 extra.'
 };
 const query=new URLSearchParams(location.search);
 let state,hold=null,armed=false,fx=null,last='',solution=null,animation,changeTime=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const valid=n=>Number.isInteger(n)&&n>0&&n<=9999;
 const hint=(a,b)=>{$('call').textContent=a;$('tip').textContent=b};
 const label=x=>x.kind==='prop'?'Brace':x.kind==='star'?'★ Scoop':x.kind==='bite'?'Bite':'Scoop';
 function entry(a,i,optimal=false){
  const li=document.createElement('li'),b=document.createElement('b'),description=document.createElement('span');
  b.textContent=(i+1)+' · '+(a?label(a):'—');li.append(b);
  if(a){
   li.className=a.kind;description.textContent=names[a.lane]+' × '+a.n;
   const coins=document.createElement('span');coins.textContent=a.kind==='bite'?'Lost stack':a.kind==='prop'&&!a.gain?'Held':'+'+a.gain;
   li.append(description,coins);
   li.title=names[a.lane]+' held '+a.n+' with '+a.cap+' safe'+(a.released?'. Prior brace paid '+a.released:'');
  }else{description.textContent='Ready';li.append(description)}
  if(a){
   const btn=document.createElement('button');
   btn.type='button';btn.append(...li.children);li.append(btn);
   btn.onclick=()=>replay(i,optimal===true);
  }
  return li;
 }
 function buttons(){
  const caps=Mint.gaps(state),goal=Mint.goal(state),over=Mint.end(state);
  for(const [i,btn]of pads.entries()){
   const active=hold?.lane===i,blocked=state.brace?.lane===i,target=goal?.lane===i;
   btn.disabled=blocked||over;
   btn.dataset.target=target;btn.dataset.charge=active;btn.dataset.fixed=blocked;btn.dataset.last=active&&hold.n===caps[i];
   const text=active?(hold.n+'/ '+caps[i]+(hold.n===caps[i]?' · Let go':'')):blocked?'Brace '+state.brace.n:caps[i]+' safe'+(target?' · ★'+goal.need:'');
   btn.querySelector('b').textContent=text;
   btn.setAttribute('aria-label',names[i]+' '+text.replace('★','star on ')+' · '+['A','S','D'][i]);
  }
  $('makeProp').disabled=over||state.mode==='bank';
  $('makeProp').setAttribute('aria-pressed',String(hold?.brace??armed));
  $('makeProp').textContent=(hold?.brace??armed)?'Brace on':'Brace next';
 }
 function instruct(){
  const g=Mint.goal(state),cap=Mint.gaps(state);
  if(Mint.end(state))return;
  if(!g){hint('Three stars safe','Use the remaining pulls to bank more coins.');return}
  const blocked=g.lane===state.brace?.lane,want=cap[g.lane]<g.need;
  const target=names[g.lane]+' star on coin '+g.need;
  let note='Hold the pad. Release before coin '+(cap[g.lane]+1)+'.';
  if(state.mode==='stamp'&&cap[g.lane]===g.need)note+=' A brace next door opens bonus space.';
  if(state.mode==='stamp'&&cap[g.lane]>g.need)note='Each coin above the star pays +4 more. Release by '+cap[g.lane]+'.';
  if(blocked||want)note=blocked?'The brace covers the star. Set another beside it to release this stack.':'Hold a neighbouring pad for 3 coins. Slide sideways and release to brace.';
  if(armed)note='Hold a pad beside the star for 3 coins. Release to leave the stack there.';
  hint(last||target,last?target+'. '+note:note);
 }
 function redraw(){
  $('turn').textContent=Math.min(state.moves+1,6)+' / 6';
  for(const id of ['money','bites','stars'])$(id).textContent=state[id];
  $('wedges').textContent=state.props;$('left').textContent=state.brace?.n||0;
  $('turns').replaceChildren(...Array.from({length:6},(_,i)=>entry(state.log[i],i)));
  const over=Mint.end(state);
  $('replayTip').hidden=!state.moves;$('finish').hidden=!over;$('seeBest').hidden=!over;
  if(over){
   solution=Mint.best(Mint.create(state.seed,state.mode));
   $('endStars').textContent='★'.repeat(state.stars)+'☆'.repeat(3-state.stars);
   $('result').textContent=state.money+' coins';
   $('verdict').textContent=state.stars<3?'Collected '+state.stars+' of 3 stars. Aim for all three.':state.money===solution.money?'Perfect drawer. All three stars and every coin.':'Three stars. Another '+(solution.money-state.money)+' coins were possible.';
   hint(last,'The final brace stays in the till. Review the six pulls below.');
  }else instruct();
  buttons();paint();
 }
 function start(seed,mode){
  hold=null;armed=false;fx=null;last='';solution=null;
  state=Mint.create(seed,mode);$('drawer').value=String(seed);$('number').textContent='#'+seed;
  for(const btn of rules)btn.setAttribute('aria-pressed',String(mode===btn.dataset.rule));
  $('ruleHelp').textContent=help[mode];$('propTip').hidden=mode==='bank';
  $('comparison').hidden=true;$('seeBest').textContent='Show best route ↓';$('bestList').replaceChildren();
  try{history.replaceState(null,'','?drawer='+seed+'&rule='+mode)}catch{}
  redraw();
 }
 function begin(lane,id,x,shift=false){
  if(hold||$('replay').open||Mint.end(state)||state.brace?.lane===lane)return;
  const brace=state.mode!=='bank'&&(armed||shift);
  hold={lane,id,start:performance.now(),ms:0,n:1,x,brace,mode:brace};
  fx=null;last='';guidance();paint();
 }
 function guidance(){
  const cap=Mint.gaps(state)[hold.lane],goal=Mint.goal(state);
  const got=goal?.lane===hold.lane&&hold.n>=goal.need;
  const msg=hold.brace?(hold.n<2?'One more to brace':'Release to brace'):got?'Release for the star':'Printing '+hold.n+' of '+cap;
  const alarm=hold.n===cap;
  hint(alarm?'Last safe coin · release':msg,alarm?(hold.brace?'Release to leave a brace.':got?'Bank the star now.':'Bank the coins now.'):hold.brace?'Two coins lift by one. Three lift by two.':state.mode==='bank'?'Release to scoop.':got&&state.mode==='stamp'?'Print another for +4 extra.':'Release to scoop. Slide sideways to brace.');
  buttons();
 }
 function advance(now){
  if(!hold)return;
  hold.ms=Math.max(0,now-hold.start);
  const n=Mint.height(hold.ms,state.tick);
  if(n>Mint.gaps(state)[hold.lane]){complete(true);return}
  if(hold.n!==n){hold.n=n;guidance()}
 }
 function complete(bite=false){
  if(!hold)return;
  const {lane,n,brace}=hold;
  hold=null;armed=false;
  const a=Mint.pull(state,lane,bite?Mint.gaps(state)[lane]+1:n,brace);
  if(a.kind==='small'){last='A brace needs two coins';redraw();return}
  last=a.kind==='star'?'Star banked · +'+a.gain:a.kind==='bite'?'Bite · '+a.cap+' were safe':a.kind==='prop'?a.released?'Brace moved · +'+a.released:'Brace placed':'Banked +'+a.gain;
  fx={...a,at:performance.now()};redraw();
 }
 function finish(id){
  if(hold?.id!==id)return;
  advance(performance.now());if(hold)complete();
 }
 function cancel(){
  if(hold||armed){hold=null;armed=false;last='Pull cancelled';redraw()}
 }
 function move(evt){
  if(!hold||hold.id!==evt.pointerId||state.mode==='bank')return;
  const b=hold.mode||Math.abs(evt.clientX-hold.x)>=29;
  if(hold.brace!==b){hold.brace=b;guidance()}
 }
 for(const [i,button]of pads.entries()){
  button.addEventListener('pointerdown',ev=>{
   if(ev.button!==0||!ev.isPrimary||hold||button.disabled)return;
   ev.preventDefault();button.setPointerCapture(ev.pointerId);begin(i,ev.pointerId,ev.clientX,ev.shiftKey);
  });
  button.addEventListener('pointermove',move);
  button.addEventListener('pointerup',ev=>{move(ev);finish(ev.pointerId)});
  for(const ev of ['pointercancel','lostpointercapture'])button.addEventListener(ev,e=>{if(hold?.id===e.pointerId)cancel()});
  button.addEventListener('contextmenu',e=>e.preventDefault());
 }
 function keyboardLane(e){
  if(e.target instanceof HTMLInputElement||e.ctrlKey||e.altKey||e.metaKey)return -1;
  if((e.code==='Enter'||e.code==='Space')&&pads.includes(e.target))return pads.indexOf(e.target);
  return ['KeyA','KeyS','KeyD'].indexOf(e.code);
 }
 addEventListener('keydown',e=>{
  if($('replay').open)return;
  if(e.code==='Escape'){cancel();return}
  if(e.key==='Shift'&&hold&&state.mode!=='bank'){hold.brace=true;guidance();return}
  const i=keyboardLane(e);
  if(i<0)return;e.preventDefault();if(!e.repeat)begin(i,e.code,0,e.shiftKey);
 });
 addEventListener('keyup',e=>finish(e.code));
 addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 $('makeProp').onclick=()=>{if(hold||state.mode==='bank'||Mint.end(state))return;armed=!armed;last='';instruct();buttons()};
 rules.forEach(b=>b.onclick=()=>{if(b.dataset.rule!==state.mode)start(state.seed,b.dataset.rule)});
 $('again').onclick=$('retry').onclick=()=>start(state.seed,state.mode);
 $('next').onclick=$('other').onclick=()=>start(state.seed%9999+1,state.mode);
 $('seedForm').onsubmit=e=>{e.preventDefault();const n=$('drawer').valueAsNumber;if(valid(n))start(n,state.mode)};
 $('seeBest').onclick=()=>{
  if(!solution)return;
  const show=$('comparison').hidden;$('comparison').hidden=!show;
  $('seeBest').textContent=show?'Hide best route ↑':'Show best route ↓';
  $('bestTitle').textContent='All three stars · '+solution.money+' coins';
  $('bestList').replaceChildren(...solution.steps.map((a,i)=>entry(a,i,true)));
  if(show)$('comparison').scrollIntoView({block:'nearest'});
 };
 const popup=$('replay'),display=$('playback').getContext('2d');
 let playFrame;
 function replay(i,optimal){
  cancel();cancelAnimationFrame(playFrame);
  const route=optimal?solution.steps:state.log;
  const row=route[i],before=Mint.replay({...state,log:route},i),after=Mint.replay({...state,log:route},i+1);
  const at=performance.now(),duration=(row.n-.4)*before.tick;
  $('moveName').textContent=(optimal?'Best route':'Your pull')+' · '+(i+1)+' / '+route.length;
  const where=names[row.lane].toLowerCase();
  $('outcome').textContent=row.kind==='bite'?'Coin '+row.n+' triggered the bite.':row.kind==='prop'?'Braced '+where+' with '+row.n+' coins.':label(row)+' · +'+row.gain+' coins';
  $('explain').textContent=row.kind==='bite'?'The '+where+' press had room for '+row.cap+'. Releasing at '+row.cap+' would have saved the stack. Your bank stayed at '+after.money+'.':row.kind==='prop'?'Safe counts changed from '+Mint.gaps(before).join(' / ')+' to '+Mint.gaps(after).join(' / ')+'. '+(row.released?'The old brace paid '+row.released+' coins.':'That stack stays locked until you move the brace.'):'The '+where+' press held '+row.n+' of '+row.cap+' safe coins. '+(row.kind==='star'?'The star added 12'+(row.gain>row.n+12?' plus '+(row.gain-row.n-12)+' for printing above it':'')+'. ':'')+'Bank total '+after.money+'.';
  $('backOne').disabled=i===0;$('nextOne').disabled=i===route.length-1;
  $('backOne').onclick=()=>replay(i-1,optimal);$('nextOne').onclick=()=>replay(i+1,optimal);
  $('repeatOne').onclick=()=>replay(i,optimal);
  if(!popup.open)popup.showModal();
  function tick(t){
   const ms=Math.max(0,t-at);
   const pose={lane:row.lane,n:Math.min(row.cap,Mint.height(ms,before.tick)),ms:Math.min(ms,duration),brace:row.brace};
   if(reduce.matches){pose.n=Math.min(row.n,row.cap);TillArt(display,before,0,pose,null);return}
   if(ms<duration)TillArt(display,before,t,pose,null);
   else TillArt(display,after,t,null,{...row,at:at+duration});
   if(ms<duration+800&&popup.open)playFrame=requestAnimationFrame(tick);
  }
  tick(at);
 }
 $('doneReplay').onclick=()=>popup.close();
 popup.addEventListener('close',()=>cancelAnimationFrame(playFrame));
 function paint(t=performance.now()){
  TillArt(c,state,reduce.matches&&!hold?0:t,hold,reduce.matches?null:fx);changeTime=t;
 }
 function frame(t){
  if(t>=changeTime){
   advance(t);
   if(hold||(!reduce.matches&&!Mint.end(state)&&(t-changeTime>40||fx&&t-fx.at<800)))paint(t);
  }
  animation=requestAnimationFrame(frame);
 }
 addEventListener('pagehide',()=>{cancelAnimationFrame(animation);cancel()});
 addEventListener('pageshow',()=>{cancelAnimationFrame(animation);animation=requestAnimationFrame(frame)});
 const n=Number(query.get('drawer')),m=query.get('rule');
 start(valid(n)?n:174,rules.some(b=>b.dataset.rule===m)?m:'stamp');
})();
