'use strict';
// Top-down test of the tank rule. Fixed steps make position and score replayable.
const Paint=(()=>{
 const w=30,h=18,dt=50,duration=900,trailer=100,fuse=13;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const distance=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
 const lane=i=>({x:i?25:5,y:i?12:6,q:1,charge:0,full:0,tags:0,shots:0,hits:0,fed:0,pops:0,firstPaint:0,ripe:0});
 function create(seed=173,mode='hold'){
  if(!Number.isInteger(seed)||seed<1||seed>9999||!['tag','instant','hold','risk'].includes(mode))throw RangeError('Choose a valid court');
  let bits=seed;
  const pick=n=>{bits=(Math.imul(bits,1664525)+1013904223)>>>0;return Math.floor(bits/4294967296*n)};
  pick(42);
  const a=6.5+pick(4),b=4.5+pick(8);
  const jets=[[a,b],[15,9],[w-a,h-b]];
  const routes=[0,1].map(i=>Array.from({length:30},(_,j)=>{
   let [x,y]=j%4===2?jets[pick(3)]:[3+pick(w-6),2+pick(h-4)];
   return i?[w-x,h-y]:[x,y];
  }));
  return {mode,seed,t:0,board:new Uint8Array(w*h),p:[lane(0),lane(1)],jets,routes,painted:[0,0],bursts:[]};
 }
 const snapshot=s=>({...s,p:s.p.map(p=>({...p})),board:s.board.slice(),painted:s.painted.slice(),bursts:[]});
 const finished=s=>s.t>=duration;
 function input(dx=0,dy=0,fire=false){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))throw RangeError('Invalid motion');
  const n=Math.max(1,Math.hypot(dx,dy));return {dx:dx/n,dy:dy/n,fire:!!fire};
 }
 function radius(s,p){
  return p.q===3?(p.full<fuse?(s.mode==='hold'?5:s.mode==='risk'?(s.early??3.45):5.4):5.4):p.q===2?3.45:p.q===1?2.25:0;
 }
 function script(s,i,policy='hunt'){
  const p=s.p[i],other=s.p[1-i];
  const [x,y]=s.routes[i][Math.floor(s.t/32)%30];
  const ready=p.q===3&&p.full>=fuse;
  const same=distance(p,other)<=(radius(s,p)+.3)**2;
  const pop=other.q===3&&same;
  const hard=s.mode==='tag'?other.tags===2&&same:pop;
  let release=policy==='tap'?p.q>0:policy==='full'?p.q===3:policy==='wait'?ready:policy==='hunt'?hard||ready:false;
  if(policy==='idle')return input();
  return input(x-p.x,y-p.y,p.q>0&&(release||s.t===duration-1));
 }
 function paint(s,discs){
  for(const d of discs){
   const l=Math.max(0,Math.floor(d.x-d.r)),r=Math.min(w-1,Math.floor(d.x+d.r));
   const t=Math.max(0,Math.floor(d.y-d.r)),b=Math.min(h-1,Math.floor(d.y+d.r));
   for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
    const dist=(x+.5-d.x)**2+(y+.5-d.y)**2;
    if(dist>d.r*d.r)continue;
    // Where two releases overlap on the same tick, nearer ink wins. Perfect ties preserve the prior owner.
    if(discs.length>1&&discs.some(o=>o.i!==d.i&&((x+.5-o.x)**2+(y+.5-o.y)**2)<=Math.min(dist,o.r*o.r)))continue;
    const k=y*w+x,old=s.board[k];if(old===d.i+1)continue;
    if(old)s.painted[old-1]--;
    s.board[k]=d.i+1;s.painted[d.i]++;s.p[d.i].firstPaint++;
   }
  }
 }
 function tick(s,commands){
  if(finished(s))return false;
  s.bursts=[];
  for(let i=0;i<2;i++){
   const p=s.p[i],u=commands[i];p.x=clamp(p.x+u.dx*.347,.65,w-.65);p.y=clamp(p.y+u.dy*.347,.65,h-.65);
   if(u.fire&&p.q){
    s.bursts.push({i,x:p.x,y:p.y,r:radius(s,p),n:p.q,kind:'fire'});
    p.shots++;if(p.q===3&&p.full>=fuse)p.ripe++;
    p.q=0;p.charge=0;p.full=0;
   }
  }
  // Both inputs spend their existing charge before any impacts arrive. A pop cannot charge a third reaction.
  const direct=s.bursts.length;
  for(let j=0;j<direct;j++){
   const d=s.bursts[j],owner=s.p[d.i],target=s.p[1-d.i];
   if(distance(d,target)>(d.r+.34)**2)continue;
   owner.hits++;d.hit=true;
   const tag=s.mode==='tag';
   if(tag?++target.tags===3:target.q===3){
    owner.pops++;target.tags=0;target.q=0;target.charge=0;target.full=0;
    s.bursts.push({i:d.i,x:target.x,y:target.y,r:5.4,n:3,kind:'pop'});
   }else if(!tag){
    target.q++;target.fed++;target.charge=0;
   }
  }
  if(s.bursts.length)paint(s,s.bursts);
  for(const p of s.p){
   if(p.q===3){p.full=Math.min(fuse,p.full+1);continue}
   const jet=s.jets.some(([x,y])=>(p.x-x)**2+(p.y-y)**2<=1.35**2);
   p.charge+=jet?3:1;
   if(p.charge>=30){p.q++;p.charge=0}
  }
  s.t++;return true;
 }
 function showdown(seed,mode){
  const s=create(seed,mode),moves=[];
  let start;
  while(!finished(s)){
   if(s.t===duration-trailer)start=snapshot(s);
   const move=[script(s,0,'hunt'),script(s,1,'hunt')];
   if(start)moves.push(move);
   tick(s,move);
  }
  return {start,moves,score:s.painted.slice()};
 }
 return {w,h,dt,duration,trailer,fuse,showdown,create,tick,input,snapshot,finished,radius,script};
})();
if(typeof module!=='undefined')module.exports=Paint;
