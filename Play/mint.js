'use strict';
// One move is the complete hold and release. The browser clock never enters a replay.
const Mint=(()=>{
 function create(seed=174,mode='prop'){
  if(!Number.isInteger(seed)||seed<1||seed>9999||!['prop','bank','open','stamp'].includes(mode))throw RangeError('Check the drawer and rule');
  let bits=seed;
  function roll(n){bits=(Math.imul(bits,1664525)+1013904223)>>>0;return Math.floor(bits/4294967296*n)}
  roll(100);
  const order=[0,1,2];
  for(let j=2;j>=1;j--){const n=roll(j+1);[order[j],order[n]]=[order[n],order[j]]}
  const base=[4+roll(2),3+roll(3),4+roll(2)];
  const tick=[270,300,335,375][roll(4)];
  const depth=[1+roll(2),1+roll(2),roll(3)];
  const d=seed===174?{base:[4,3,4],order:[1,0,2],tick:375,depth:[2,1,2]}:{base,order,tick,depth};
  return {mode,seed,...d,brace:null,money:0,stars:0,moves:0,props:0,bites:0,log:[]};
 }
 const end=s=>s.moves===6;
 function gaps(s){
  const b=s.brace;
  return s.base.map((v,i)=>!b||i===b.lane?v:v+(Math.abs(i-b.lane)===1?Math.min(b.n-1,2):-1));
 }
 function goal(s){
  if(s.stars===3)return null;
  const lane=s.order[s.stars];
  return {lane,need:s.base[lane]+(s.mode==='prop'?s.depth[s.stars]:0)};
 }
 function height(ms,tick){
  if(!Number.isFinite(ms)||ms<0||!Number.isFinite(tick)||tick<=0)throw RangeError('Invalid hold');
  return Math.floor(ms/tick)+1;
 }
 function pull(s,lane,n,brace=false){
  if(!Number.isInteger(lane)||lane<0||lane>2||!Number.isSafeInteger(n)||n<1||typeof brace!=='boolean')throw RangeError('Check press input');
  if(end(s))return {kind:'end'};
  if(s.brace?.lane===lane)return {kind:'blocked'};
  if(brace&&s.mode==='bank')return {kind:'disabled'};
  if(brace&&n<2)return {kind:'small'};
  const cap=gaps(s)[lane],t=goal(s),before=s.money;
  let kind='scoop',released=0;
  if(n>cap){
   kind='bite';s.bites++;
  }else if(brace){
   released=s.brace?.n||0;s.money+=released;s.brace={lane,n};s.props++;kind='prop';
  }else{
   if(t&&t.lane===lane&&n>=t.need){kind='star';s.stars++;s.money+=12+(s.mode==='stamp'?(n-t.need)*4:0)}
   s.money+=n;
  }
  s.moves++;
  const action={lane,n:Math.min(n,cap+1),brace,cap,kind,released,gain:s.money-before};
  s.log.push(action);return action;
 }
 function replay(s,count=s.log.length){
  if(!Number.isInteger(count)||count<0||count>s.log.length)throw RangeError('Replay outside drawer');
  const c=create(s.seed,s.mode);
  for(const {lane,n,brace}of s.log.slice(0,count))pull(c,lane,n,brace);
  return c;
 }
 // Exact perfect-input maximum. No loose coins carry from one turn to the next.
 function best(start){
  const memo=new Map();
  function solve(s){
   if(end(s))return s.stars===3?{money:0,props:0,steps:[]}:null;
   if(3-s.stars>6-s.moves)return null;
   const k=[s.moves,s.stars,s.brace?.lane,s.brace?.n].join(',');
   if(memo.has(k))return memo.get(k);
   const visible=gaps(s);
   let opt=null;
   for(let lane=0;lane<3;lane++){
    if(s.brace?.lane===lane)continue;
    for(let n=visible[lane];n>=1;n--){
     for(let prop=0;prop<=(s.mode==='bank'||n===1?0:1);prop++){
      const next={...s,log:[]},action=pull(next,lane,n,!!prop);
      const path=solve(next);
      if(!path)continue;
      const money=action.gain+path.money,props=prop+path.props;
      if(!opt||money>opt.money||money===opt.money&&props<opt.props)opt={money,props,steps:[action,...path.steps]};
     }
    }
   }
   memo.set(k,opt);return opt;
  }
  return solve(start);
 }
 return {create,end,gaps,goal,height,pull,replay,best};
})();
if(typeof module!=='undefined')module.exports=Mint;
