// A parcel is a single closed walk on streets. Plot IDs use four columns, corners use five.
const Parcel=(()=>{
 'use strict';
 const cells=m=>Array.from({length:16},(_,i)=>i).filter(i=>m>>i&1);
 const mask=a=>a.reduce((m,c)=>m|1<<c,0);
 function bounds(a){
  const xs=a.map(i=>i%4),ys=a.map(i=>i>>2);
  const x=Math.min(...xs),y=Math.min(...ys);
  return {base:y*4+x,w:1+Math.max(...xs)-x,h:1+Math.max(...ys)-y};
 }
 const shape=a=>{const {base}=bounds(a);return mask(a.map(i=>i-base))};
 const closed=p=>p.length>4&&p[0]===p.at(-1);
 function line(path,to,budget){
  if(!Number.isInteger(to)||to<0||to>24||closed(path))return path;
  if(!path.length)return [to];
  const p=path.slice(),last=p.at(-1);
  if(last%5!==to%5&&Math.floor(last/5)!==Math.floor(to/5))return path;
  const d=Math.sign(to-last)*(last%5===to%5?5:1);
  for(let x=last;x!==to;){
   x+=d;
   if(p.at(-2)===x){p.pop();continue}
   if(p.length>budget||p.includes(x)&&!(x===to&&p[0]===x))return path;
   p.push(x);
  }
  return p;
 }
 function inside(p){
  if(!closed(p))return [];
  const out=[];
  for(let y=0;y<4;y++){
   let open=false;
   for(let x=0;x<4;x++){
    const n=y*5+x;
    for(let j=1;j<p.length;j++)if((p[j]===n&&p[j-1]===n+5)||(p[j]===n+5&&p[j-1]===n))open=!open;
    if(open)out.push(y*4+x);
   }
  }
  return out;
 }
 // Adjacent tiles cancel a shared edge. Branches, separate pieces and holes cannot travel in one loop.
 function outline(a){
  if(!a.length)return null;
  const left=new Map();
  for(const c of a){
   const i=(c>>2)*5+(c%4),p=[i,i+1,i+6,i+5,i];
   for(let j=0;j<4;j++){
    const x=p[j],y=p[j+1],key=Math.min(x,y)*25+Math.max(x,y);
    if(!left.delete(key))left.set(key,[x,y]);
   }
  }
  const next=new Map(left.values());if(!next.size||next.size!==left.size)return null;
  const p=[Math.min(...next.keys())];
  while(next.has(p.at(-1))){const x=p.at(-1);p.push(next.get(x));next.delete(x)}
  return next.size||!closed(p)?null:p;
 }
 function order(a,d){const base=bounds(a).base;return {shape:shape(a),mark:d-base}}
 function encode(a,d,seed){
  if(!a.includes(d)||!outline(a)||!Number.isInteger(seed)||seed<0||seed>=36)return null;
  const o=order(a,d);
  return (o.shape*16+o.mark).toString(36).padStart(4,'0').toUpperCase()+seed.toString(36).toUpperCase();
 }
 function read(value){
  if(typeof value!=='string'||!/^[0-9a-z]{5}$/i.test(value))return null;
  const n=parseInt(value.slice(0,4),36),m=n>>4,mark=n%16,seed=parseInt(value[4],36),a=cells(m);
  if(!a.includes(mark)||shape(a)!==m||!outline(a))return null;
  return {shape:m,mark,seed};
 }
 const orders=[order([0],0),order([0,4,5],5),order([0,1,2,5],5),order([1,2,4,5,8],4),order([0,2,4,5,6],0)];
 function level(o,seed){
  let z=(seed+23*o.shape+91*o.mark+400)>>>0;
  const next=n=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return Math.floor(z*n/4294967296)};
  const a=cells(o.shape),{w,h}=bounds(a),offset=next(5-w)+4*next(5-h);
  const goal=a.map(i=>i+offset),door=o.mark+offset;
  const budget=outline(goal).length-1;
  const map=Array.from({length:16},()=>next(4)?'house':'park');map[door]='bakery';
  if(a.length>=3){
   const options=cells(65535).filter(i=>!goal.includes(i)&&!cells(65535).some(x=>x%4<=4-w&&(x>>2)<=4-h&&o.mark+x===i));
   if(options.length)map[options[next(options.length)]]='bakery';
  }
  return {map,goal,door,budget,order:o,seed};
 }
 function win(l,a){return !!a.length&&l.order.shape===shape(a)&&l.map[bounds(a).base+l.order.mark]==='bakery'}
 function payout(l,a,shops){return a.length+(win(l,a)?2:0)+shops}
 return {cells,bounds,shape,closed,line,inside,outline,encode,read,level,orders,win,payout};
})();
if(typeof module!=='undefined')module.exports=Parcel;
