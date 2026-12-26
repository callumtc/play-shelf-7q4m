'use strict';
const SkateArt=(()=>{
 const {TAU,clamp,box,line,poly,circle,ellipse,fade,star,pill}=ShelfDraw;
 const paints=[['#fa288e','#ff95ce','#b41265','#ff56a6'],['#ffd932','#fff6ab','#ce7915','#ffe058']];
 const ink='#151634',aqua='#4ee6f1',white='#fffefa';
 const radius=(c,x,y,r,a,b,w,color)=>{c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 const f=40;
 function court(c,s){
  c.fillStyle=fade(c,0,0,1200,720,'#1a2854','#39488a','#222d61');c.fillRect(0,0,1200,720);
  c.fillStyle='#ffffff08';
  for(let y=0;y<18;y++)for(let x=y%2;x<30;x+=2)c.fillRect(x*f,y*f,f,f);
  box(c,24,24,1152,672,94,null,'#8297db6b',4);
  for(const sign of [-1,1]){
   c.save();c.translate(600,360);c.scale(sign,1);
   radius(c,580,0,154,Math.PI*.5,Math.PI*1.5,4,'#8297db66');
   for(const j of [-1,1]){
    for(let x=0;x<15;x++){
     const y=j*344,a=107+23*x;
     poly(c,[a,y-6,a+13,y-6,a+6,y+6,a-7,y+6],'#9fb9ff3d');
    }
   }
   c.restore();
  }
  line(c,[600,24,600,696],'#879dd54c',4);
  circle(c,600,360,146,null,'#a9bbf55a',4);
  // Same-colour tiles share their edges. A dot and a slash distinguish the teams without colour.
  for(let j=0;j<540;j++){
   const id=s.board[j]-1;if(id<0)continue;
   const x=j%30*f,y=Math.floor(j/30)*f,p=paints[id];
   c.fillStyle=p[0];c.fillRect(x,y,f+.1,f+.1);
   if(id===0)circle(c,x+20,y+20,3,'#ffc3df78');
   else line(c,[x+17,y+24,x+23,y+16],'#b3711166',3.5);
   if(j<30||s.board[j-30]!==id+1){c.fillStyle=p[1];c.fillRect(x,y,40,4)}
   if(j>=510||s.board[j+30]!==id+1){c.fillStyle=p[2];c.fillRect(x,y+36,40,4)}
   if(j%30===0||s.board[j-1]!==id+1){c.fillStyle=p[1];c.fillRect(x,y,3,40)}
   if(j%30===29||s.board[j+1]!==id+1){c.fillStyle=p[2];c.fillRect(x+37,y,3,40)}
  }
 }
 function jet(c,x,y,t){
  c.save();c.translate(x*f,y*f);
  circle(c,0,0,53,'#0d1c4a66',aqua,3);
  radius(c,0,0,44,t,t+2.6,6,'#edffff');
  radius(c,0,0,44,t+3.15,t+5.75,6,'#edffff');
  circle(c,0,0,33,'#143261','#0f98b6',5);
  poly(c,[-1,-24,18,-24,5,-6,18,-6,-13,25,-5,4,-18,4],aqua);
  for(let i=0;i<3;i++)star(c,Math.sin(t+i*2.1)*59,Math.cos(t+i*2.1)*59,5+i,aqua,t/3);
  c.restore();
 }
 function skater(c,s,i,you,small,other){
  const p=s.p[i],a=paints[i],x=p.x*f,y=p.y*f;
  const dir=p.x>other.x?-1:1;
  const wide=p.q===3,warning=s.mode==='tag'?p.tags===2:wide;
  const mirror=Math.abs(p.x-other.x)<2.6&&Math.abs(p.y-other.y)<3.6;
  const offset=mirror?dir*-40:0;
  c.save();c.translate(x,y);c.scale(dir,1);
  ellipse(c,1,15,43,17,'#10162e99');
  for(let j of [-1,1]){
   box(c,12*j-12,9,25,19,6,ink);
   box(c,12*j-10,12,21,9,5,white);
   circle(c,12*j-5,26,4,ink);circle(c,12*j+7,26,4,ink);
  }
  const r=18+p.q*4;
  circle(c,-17,-10,r+2,ink,white,3);
  circle(c,-17,-10,r,'#607aab');
  c.save();c.beginPath();c.arc(-17,-10,r-2,0,TAU);c.clip();
  c.fillStyle=a[0];c.fillRect(-60,-10+r-2*r*(p.q+p.charge/30)/3,100,68);c.restore();
  ellipse(c,-21-r*.48,-13-r*.41,4,7,'#ffffffba');
  box(c,-13,-12,37,31,8,a[0],ink,4);box(c,-10,9,30,6,2,a[2]);
  box(c,-16,-30,45,34,11,white,ink,4);
  box(c,-15,-42,44,21,10,a[0],ink,4);box(c,4,-45,22,7,4,a[1]);
  box(c,-14,-29,51,8,4,a[2],ink,3);
  box(c,-4,-19,33,16,6,'#2d1d49',ink,3);
  box(c,1,-17,7,10,3,white);box(c,18,-17,7,10,3,white);
  box(c,17,-2,24,14,4,white,ink,3);box(c,33,-5,10,19,3,a[0],ink,3);
  c.restore();
  const labelX=clamp(x+offset,55,1145),labelY=y<96?y+59:y-69;
  c.save();c.translate(labelX,labelY);
  box(c,-46,-15,92,30,15,ink,warning?white:a[1],3);
  for(let j=0;j<3;j++){
   const n=clamp(p.q+p.charge/30-j);
   box(c,-36+25*j,-8,22,16,4,'#49577b');
   if(n>0)box(c,-36+25*j,-8,22*n,16,Math.min(4,n*10),a[3]);
  }
  if(s.mode==='tag')for(let j=0;j<2;j++)circle(c,17*j-8,labelY<y?-25:25,6,j<p.tags?paints[1-i][0]:ink,white,1.5);
  if(you&&!small){
   const point=labelY<y?1:-1;
   poly(c,[-9,15*point,0,26*point,9,15*point],white);
  }
  c.restore();
 }
 function wave(c,b){
  const a=paints[b.i],t=clamp(b.age/10),q=1-(1-t)**3,r=b.r*f;
  c.save();c.translate(b.x*f,b.y*f);c.globalAlpha=1-t;
  circle(c,0,0,r*(.45+.55*q),a[1]+'61',white,6);
  for(let z=0;z<16;z++){
   const n=z*TAU/16+b.x*.16;const d=r*q*(.86+.32*Math.sin(z*2.4)**2);
   circle(c,Math.sin(n)*d,Math.cos(n)*d,5+z%5,a[0],a[1],2);
  }
  c.restore();
 }
 function render(canvas,s,active,effects=[],aim=null,mini=false){
  const c=canvas.getContext('2d');
  c.save();c.lineJoin='round';c.lineCap='round';
  if(mini){c.scale(canvas.width/600,canvas.height/480);c.translate(-300,-120)}
  else c.scale(canvas.width/1200,canvas.height/720);
  court(c,s);
  if(!mini)for(const [x,y] of s.jets)jet(c,x,y,s.t*.038);
  const p=s.p[active],x=p.x*f,y=p.y*f,r=Paint.radius(s,p)*f;
  if(aim){
   line(c,[x,y,aim.x*f,aim.y*f],'#ffffff99',4);
   circle(c,aim.x*f,aim.y*f,17,null,white,3);
  }
  if(r>0&&!mini){
   circle(c,x,y,r,'#ffffff0d','#09143755',7);
   c.setLineDash([18,8]);circle(c,x,y,r,null,white,3.25);c.setLineDash([]);
  }
  for(const w of effects)wave(c,w);
  for(const i of [1-active,active])skater(c,s,i,i===active,mini,s.p[1-i]);
  if(!s.t&&!mini)pill(c,clamp(x,64,1136),y<140?y+112:y-115,'YOU',ink,white,22,17);
  if(!mini)for(const b of effects)if(b.kind==='pop')pill(c,clamp(b.x*f,79,1121),clamp(b.y*f-b.age*6-102,28,690),'POP!',ink,paints[b.i][1],30,21,white);
  c.restore();
 }
 return {render};
})();
