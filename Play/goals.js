/* Goalkeeper experiment. All times use elapsed, unpaused milliseconds.
   A card is a dive to a zone at an exact delay, never a stat bonus. */
const GoalRules=(()=>{
'use strict';
const FLIGHT={D:1250,L:2020}, HOLD=850, RECOVER=780;
const label=['High left','High middle','High right','Low left','Low middle','Low right'];
const clamp=n=>Math.max(1,Math.min(9999,Math.floor(Number(n))||172));
const valid=z=>Number.isInteger(z)&&z>=0&&z<6;
const reach=z=>z%3===1?190:260;
const windowFor=(z,kind)=>[FLIGHT[kind]-HOLD,FLIGHT[kind]-reach(z)];
function covers(c,b){
 if(!c||!b||!valid(b.z)||c.z!==b.z||!['D','L'].includes(b.kind))return false;
 const [low,high]=windowFor(b.z,b.kind);
 return c.at>=low&&c.at<=high;
}
function betweens(seed,course){
 let t=clamp(seed)+68023;
 const rnd=()=>{t=(Math.imul(t,1664525)+1013904223)>>>0;return t/4294967296};
 const pool=[0,1,2,3,4,5];
 for(let k=5;k>0;k--){let j=Math.floor(rnd()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]]}
 const [a,b,c,d,e,f]=pool;
 const drive=(z,delay=0)=>({z,kind:'D',delay});
 const lob=(z,delay=0)=>({z,kind:'L',delay});
 const gap=()=>440+10*Math.floor(16*rnd());
 const sequence=[
  [drive(a)],[lob(b)],[drive(a),drive(c,gap())],[drive(b)],
  [drive(c),lob(d,120)],[drive(b),drive(e,gap())],
  [lob(c),drive(f)],[drive(e),drive(a,gap())],
  [rnd()<.5?lob(d):lob(f)]
 ];
 // Wave three teaches the copy. Later pairs can put the replay on either side of the new shot.
 if(course!=='rehearsal'){
  if(rnd()<.5)sequence[4]=[drive(d),drive(c,gap())];
  for(const i of [5,7])if(rnd()<.5){const w=sequence[i];[w[0].z,w[1].z]=[w[1].z,w[0].z]}
 }
 return sequence;
}
function create(seed=172,mode='copies',course='mixed'){
 const waves=betweens(seed,course);
 return {seed:clamp(seed),mode:mode==='album'?'album':'copies',waves,total:waves.reduce((n,w)=>n+w.length,0),
  index:0,t:0,stage:'ready',paused:false,cards:[],incoming:[],balls:[],dives:[],readyAt:0,
  caught:0,personal:0,auto:0,tries:0,retries:0,misses:0,kind:'defend',reply:'',saved:null};
}
function wave(s){
 s.stage='active';s.paused=false;s.t=0;s.readyAt=0;s.dives=[];s.settled=false;
 s.incoming=s.cards.slice();
 s.balls=s.waves[s.index].map(b=>({...b,end:b.delay+FLIGHT[b.kind],attempt:null,verdict:'',
     predicted:s.mode==='album'?null:s.incoming.find(c=>covers(c,b))||null}));
 s.saved={cards:s.cards.slice(),caught:s.caught,auto:s.auto,personal:s.personal,misses:s.misses,tries:s.tries};
 s.end=Math.max(...s.balls.map(b=>b.end))+570;
}
function start(s){
 if(s.stage!=='ready'&&s.stage!=='reply')return false;
 wave(s);return true;
}
function retry(s){
 if(s.stage!=='miss')return false;
 Object.assign(s,s.saved);s.retries++;wave(s);return true;
}
function next(s){
 if(s.stage!=='next'||s.index+1>=s.waves.length)return false;
 s.index++;wave(s);return true;
}
function skip(s){
 if(s.stage!=='miss'||s.kind!=='defend')return false;
 if(s.index===s.waves.length-1){s.stage='complete';return true}
 s.stage='next';return next(s);
}
const active=s=>s.stage==='active'&&!s.paused&&!s.settled;
function dive(s,z){
 if(!valid(z)||!active(s)||s.kind==='attack'||s.t<s.readyAt)return false;
 const free=s.balls.filter(b=>!b.attempt&&!b.verdict&&s.t>=b.delay&&s.t<=b.end);
 const b=free.find(b=>b.z===z)||free.sort((x,y)=>x.end-y.end)[0];
 if(!b)return false;
 const at=Math.round((s.t-b.delay)/10)*10;
 b.attempt={z,at};
 s.dives.push({z,start:s.t,card:b.attempt});
 s.readyAt=s.t+RECOVER;s.tries++;
 return true;
}
function outcome(s,b){
 const a=b.attempt;
 if(a&&covers(a,b)){
  b.verdict='save';s.personal++;s.caught++;
  s.cards=[...s.cards,{...a,kind:b.kind,dual:s.kind==='answer'}].slice(-3);
 }else if(b.predicted){
  b.verdict='copy';s.auto++;s.caught++;
 }else{
  b.verdict=!a?'miss':a.z!==b.z?'wide':a.at<windowFor(b.z,b.kind)[0]?'early':'late';
  s.misses++;
 }
}
function advance(s,ms){
 if(!active(s)||!Number.isFinite(ms)||ms<=0)return;
 s.t=Math.min(s.end,s.t+ms);
 for(const b of [...s.balls].sort((x,y)=>x.end-y.end)){
  if(s.t>=b.end&&!b.verdict)outcome(s,b);
 }
 if(s.t<s.end)return;
 s.settled=true;
 if(s.kind==='attack'){
  const b=s.balls[0];
  s.stage=b.verdict==='copy'?'blocked':'scored';
  if(s.stage==='scored')s.reply=code(s.cards)+'-R'+(b.z+1)+b.kind;
 }else if(s.balls.some(b=>!['save','copy'].includes(b.verdict)))s.stage='miss';
 else s.stage=s.index===s.waves.length-1?'complete':'next';
}
const blocked=(cards,z,kind)=>cards.some(c=>covers(c,{z,kind}));
const partial=(cards,z)=>blocked(cards,z,'D')!==blocked(cards,z,'L');
function offer(cards,z){
 if(!valid(z)||!cards.length)return false;
 if(cards.some(c=>partial(cards,c.z)))return partial(cards,z);
 return !blocked(cards,z,'D')&&!blocked(cards,z,'L');
}
function code(cards){
 if(!Array.isArray(cards)||cards.length<1||cards.length>3)return '';
 const parts=[];
 for(const c of cards){
  if(!c||!Number.isInteger(c.at)||c.at%10||!(covers(c,{z:c.z,kind:'D'})||covers(c,{z:c.z,kind:'L'})))return '';
  parts.push((c.dual?'ABCDEF':'123456')[c.z]+(c.at/10).toString(36).padStart(2,'0').toUpperCase());
 }
 return 'K1-'+parts.join('-');
}
function decode(text){
 if(typeof text!=='string'||text.length>32)return null;
 const value=text.toUpperCase().trim();
 const form=/^K1((?:-[1-6A-F][0-9A-Z]{2}){1,3})(?:-R([1-6])([DL]))?$/.exec(value);
 if(!form)return null;
 const cards=form[1].slice(1).split('-').map(s=>{
  const dual=s[0]>='A',z=(dual?'ABCDEF':'123456').indexOf(s[0]),at=parseInt(s.slice(1),36)*10;
  return {z,at,dual,kind:covers({z,at},{z,kind:'D'})?'D':'L'};
 });
 if('K1'+form[1]!==code(cards))return null;
 const reply=form[2]?{z:Number(form[2])-1,kind:form[3],delay:0}:null;
 if(reply&&(!offer(cards,reply.z)||blocked(cards,reply.z,reply.kind)))return null;
 return {cards,reply};
}
function challenge(text){
 const data=decode(text);if(!data)return null;
 const s=create(172);s.cards=data.cards;s.total=1;s.waves=[];s.index=0;
 if(data.reply){s.kind='answer';s.waves=[[data.reply]];s.stage='reply'}
 else{s.kind='attack';s.stage='aim'}
 return s;
}
function shoot(s,z,kind){
 if(s.stage!=='aim'||!['D','L'].includes(kind)||!offer(s.cards,z))return false;
 s.waves=[[{z,kind,delay:0}]];wave(s);return true;
}
function reaim(s){
 if(!['blocked','scored'].includes(s.stage))return false;
 Object.assign(s,challenge(code(s.cards)));return true;
}
return {FLIGHT,RECOVER,HOLD,label,windowFor,covers,create,start,retry,skip,next,advance,dive,offer,code,decode,challenge,shoot,reaim};
})();
if(typeof module!=='undefined')module.exports=GoalRules;
