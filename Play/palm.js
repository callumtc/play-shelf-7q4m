'use strict';
const Hands=(()=>{
 const dt=50,duration=600,period=60,fall=20,ready=5,window=5,tail=120;
 const target=s=>s.route[s.log.length],finished=s=>s.t>=duration;
 function create(seed=181){
  if(!Number.isInteger(seed)||seed<1||seed>9999)throw RangeError('Invalid machine number');
  let b=seed;
  const rnd=k=>{b=Math.imul(b^b>>>16,0x45d9f3b);b=Math.imul(b^b>>>16,0x45d9f3b);b=(b^b>>>16)>>>0;return b%k};
  const route=[];
  while(route.length<24){
   const lanes=[0,1,2];
   while(lanes.length){
    let i=rnd(lanes.length);if(!route.length&&i===1)i=rnd(2)*2;
    route.push(lanes.splice(i,1)[0]);
   }
  }
  return {seed,route,t:0,cool:0,lane:1,staff:[null,null,null],charge:0,drop:null,score:0,taps:0,caught:0,miss:0,auto:0,claps:0,log:[],events:[]};
 }
 function copy(s){
  return {...s,route:s.route.slice(),staff:s.staff.slice(),drop:s.drop?{...s.drop}:null,log:s.log.map(e=>({...e})),events:s.events.map(e=>({...e}))};
 }
 function gap(s,i,t){
  if(s.staff[i]===null)return Infinity;
  const d=Math.abs(s.staff[i]-t)%period;
  return Math.min(d,period-d);
 }
 const preview=s=>!s.drop&&s.charge===4&&s.cool<=s.t&&gap(s,target(s),s.t+fall)<=window;
 function tick(s,u={}){
  if(finished(s))return false;
  if(u.lane!=null){
   if(!Number.isInteger(u.lane)||u.lane<0||u.lane>2)throw RangeError('Bad lane');
   s.lane=u.lane;
  }
  s.events=[];
  const pay=(type,amount)=>{s.score+=amount;s.events.push({type,amount,lane:s.lane,t:s.t})};
  for(let i=0;i<3;i++)if(s.staff[i]===s.t){
   if(i===s.lane){s.auto++;pay('worker',4)}
   s.staff[i]+=period;
  }
  if(s.drop){
   if(s.drop.due===s.t){
    const lane=s.drop.lane,caught=s.lane===lane,clap=caught&&gap(s,lane,s.t)<=window;
    if(caught){
     s.caught++;pay('catch',6);
     if(clap){s.claps++;pay('clap',24)}
     s.staff[lane]??=s.t+period;
    }else{s.miss++;pay('spill',-2)}
    s.log.push({t:s.t,lane,caught,clap});s.drop=null;
   }
  }else if(u.tap&&s.t>=s.cool){
   s.taps++;s.charge++;pay('tap',1);s.cool=s.t+ready;
   if(s.charge===5){s.drop={lane:target(s),due:s.t+fall};s.charge=0}
  }
  s.t++;return true;
 }
 function policy(s,mode){
  if(['left','centre','right'].includes(mode))return {lane:['left','centre','right'].indexOf(mode),tap:true};
  if(mode==='off')return {};
  let lane=s.drop?.lane??s.lane,tap=true;
  if(mode==='sync'||mode==='sweep'){
   if(!s.drop&&s.charge===4&&s.staff[target(s)]!=null&&s.t+fall+period<duration)tap=preview(s);
   if(mode==='sweep'&&s.drop?.due!==s.t&&s.staff.includes(s.t))lane=s.staff.indexOf(s.t);
  }
  return {tap,lane};
 }
 return {dt,duration,tail,period,fall,window,create,copy,gap,preview,finished,target,policy,tick};
})();
if(typeof module!=='undefined')module.exports=Hands;
