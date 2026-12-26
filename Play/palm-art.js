'use strict';
const ClawArt=(()=>{
 const {box,circle,ellipse,fade,star,clamp,type,pill,line,poly,TAU}=ShelfDraw;
 const K=Hands,mid=i=>226+374*i,ink='#160d2e',cream='#fff9e3',lime='#d3f54e',gold='#ffce43';
 const tones=[['#fb98fe','#a349df','#411581'],['#5bf6e0','#0abdad','#1b436e'],['#ff9a9d','#f15180','#75194a']];
 function arch(c,x,y,r,t,w,col){
  if(t<=0)return;
  c.beginPath();c.lineCap='round';c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*clamp(t));c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 function paw(c,x,y,size,i,sign=1,closed=false){
  c.save();c.translate(x,y);c.scale(size*sign,size);c.rotate(sign*.09);
  const v=tones[i%3],color=fade(c,-68,-100,63,44,...v);
  box(c,-59,-121,118,100,23,color,ink,6);
  box(c,-70,-102,140,34,14,'#142d51',ink,6);
  line(c,[-60,-81,60,-81],v[0],5);
  for(let j=-2;j<=2;j++)circle(c,j*26,-91,4,gold);
  for(let j=0;j<4;j++){
   const xx=-66+44*j,h=closed?39:36+[42,62,49,26][j];
   box(c,xx-21,-25,46,h+34,23,fade(c,xx-24,-12,xx+18,53,...v),ink,6);
   if(!closed)ellipse(c,xx+4,h+2,13,16,ink,v[0],2);
  }
  ellipse(c,-6,-23,93,63,color,ink,6);
  c.save();c.translate(-97,14);c.rotate(.6);box(c,-25,-36,55,95,25,color,ink,5);ellipse(c,-3,48,14,15,ink);c.restore();
  for(let x=-66;x<80;x+=19){
   const q=26+8*Math.cos(x*.09);
   poly(c,[x-9,6,x-6,q,x+3,15,x+11,q-6,x+9,3],v[1]);
  }
  c.beginPath();c.moveTo(-49,-37);c.quadraticCurveTo(-8,-86,42,-44);c.quadraticCurveTo(5,0,-49,-37);c.closePath();c.fillStyle=lime;c.fill();c.strokeStyle=ink;c.lineWidth=6;c.stroke();
  ellipse(c,-1,-39,9,19,ink);circle(c,8,-45,5,cream);
  c.restore();
 }
 function carriage(c,x,y,dip){
  c.save();c.translate(x,y);
  ellipse(c,0,42,144,37,'#0e0e26ad');
  for(const z of [-1,1]){
   circle(c,z*83,40,29,ink,'#6b7798',4);circle(c,z*83,40,14,'#879ab2',ink,5);
   circle(c,z*83,40,6,gold);
  }
  box(c,-124,-17,248,55,15,'#d57323',ink,7);
  box(c,-124,-27,248,49,14,fade(c,0,-27,0,13,'#fff28a','#ffbd24'),ink,5);
  for(const z of [-1,1])circle(c,z*107,4,5,ink);
  box(c,-62,1,124,16,6,ink);
  for(let n=0;n<5;n++)poly(c,[-47+n*21,2,-34+n*21,2,-42+n*21,15,-55+n*21,15],gold);
  ellipse(c,0,-23,103,33,'#293551',ink,6);
  c.translate(0,dip*20);
  box(c,-85,-65,170,45,16,'#bd1e47',ink,5);
  ellipse(c,0,-62,85,33,fade(c,0,-95,0,-25,'#ffa781','#ff302e','#db1b3e'),ink,6);
  ellipse(c,0,-68,72,22,'#fe3934','#ff9473',4);
  ellipse(c,-37,-77,22,5,'#ffd2a9');
  c.restore();
 }
 function arena(c){
  c.fillStyle=fade(c,0,0,0,640,'#090c25','#302956','#178593');c.fillRect(0,0,1200,640);
  for(let i=0;i<13;i++){
   const x=i*103-24;
   box(c,x,2,96,173,8,fade(c,x,3,x+60,180,'#172044','#1d4564'));
   for(let j=0;j<5;j++)box(c,x+6,12+31*j,84,24,5,'#101938');
  }
  for(let i=0;i<3;i++){
   const x=mid(i);
   box(c,x-166,14,332,240,39,fade(c,x,4,x,200,'#306884','#122648'),ink,8);
   box(c,x-142,41,284,187,25,'#0c102a','#51899c',5);
   box(c,x-88,23,176,10,5,['#e47fff','#4ce9df','#ff8b98'][i]);
   for(const q of [-1,1])for(let j=0;j<4;j++)box(c,x+q*154-4,51+j*38,8,14,4,'#7e94a3');
  }
  for(let j=0;j<6;j++)for(let i=0;i<12;i++){
   const x=i*100+2,y=255+j*67;
   box(c,x,y,97,64,6,(i+j)%2?'#204d65':'#1d435e');
   line(c,[x+6,y+4,x+90,y+4],'#44838c6b',3);
  }
  for(let i=0;i<4;i++){
   const x=39+374*i;
   box(c,x-6,247,12,382,6,'#18273e');
   box(c,x-3,252,6,372,3,'#75bcc4');
   for(let j=0;j<5;j++)box(c,x-4,277+70*j,8,35,4,'#276677');
  }
 }
 function draw(canvas,s,events,phase){
  const c=canvas.getContext('2d');c.save();c.scale(canvas.width/1200,canvas.height/640);
  c.lineWidth=1;c.lineJoin='round';c.lineCap='round';arena(c);
  const target=K.target(s),lit=K.preview(s),fall=s.drop?clamp(1-(s.drop.due-s.t)/K.fall):0;
  for(let i=0;i<3;i++){
   const x=mid(i),active=target===i,worker=s.staff[i]!=null;
   const glow=active?(s.drop||lit?lime:'#c490ff'):'#7ea0bc';
   box(c,x-166,272,332,340,40,active?'#a88df421':null,active?glow:'#65c1d077',active?7:3);
   ellipse(c,x,471,134,66,'#101a3a8c',active?glow:'#529caa',active?7:3);
   if(active){
    c.save();c.translate(x,429);c.scale(.92+fall*.16,.6+.2*fall);
    c.fillStyle='#170b3c';c.strokeStyle=glow;c.lineWidth=6;
    c.beginPath();c.moveTo(-78,40);c.lineTo(-119,-11);c.bezierCurveTo(-150,-52,-128,-90,-90,-52);c.lineTo(-72,-37);
    for(let j=0;j<4;j++){
     const a=-72+j*41,b=[-132,-157,-140,-105][j];
     c.lineTo(a,b+17);c.quadraticCurveTo(a+19,b-22,a+39,b+17);c.lineTo(a+40,-38);
    }
    c.lineTo(92,57);c.quadraticCurveTo(0,119,-78,40);c.closePath();c.fill();c.stroke();c.restore();
    if(s.drop)arch(c,x,437,132,1-fall,9,gold);
   }
   if(worker){
    const t=(s.staff[i]-s.t)/K.period,hit=1-clamp(Math.min(t,1-t)*9);
    arch(c,x,137,82,1,8,'#35405a');arch(c,x,137,82,1-t,8,gold);
    paw(c,x,137+hit*230,.61,(i+1)%3,i===0?-1:1,true);
    if(!active)pill(c,x,262,Math.max(0,t*3).toFixed(1)+'s',gold,ink,23);
   }else if(!active){
    for(const j of [-1,1])ellipse(c,x+32*j,122,10,14,'#4e4772');
   }
   if(active&&!worker&&!s.drop)paw(c,x,141+Math.sin(s.t*.096)*7,1.12,0,i===2?-1:1);
   if(active&&!s.drop)pill(c,x,263,lit?'NOW!':worker?'NEXT + WORKER':'NEXT',ink,glow,25,18);
   if(active&&s.drop)pill(c,x,589,'CATCH HERE',ink,lime,24);
   else type(c,['A','S','D'][i],x,585,25,i===s.lane?gold:'#a9ced7',850);
  }
  const x=mid(s.lane),hit=events.find(e=>e.lane===s.lane&&e.t>=s.t-3);
  carriage(c,x,490,hit?1:0);
  if(s.drop)paw(c,mid(target),112+fall**3*225,1.13,0,target===2?-1:1);
  for(const e of events){
   const a=(s.t-e.t)/14;
   if(a>1||a<0)continue;
   const x=mid(e.lane),y=392-a*135,wide=e.type==='clap',t=e.type;
   c.save();c.globalAlpha=1-a*.85;
   if(t==='clap'||t==='catch'||t==='spill'){
    for(let j=0;j<11;j++){
     const angle=j*TAU/11,r=81+110*a;
     star(c,x+Math.sin(angle)*r,y+Math.cos(angle)*r*.64,19-a*8,t==='spill'?'#ff917c':gold,angle+a);
    }
   }
   if(wide){paw(c,x-89,237,.68,0,1,true);paw(c,x+89,237,.68,1,-1,true)}
   const label=wide?'CLAP +24':t==='worker'?'+4':t==='catch'?'CAUGHT +6':t==='spill'?'MISS −2':'+1';
   const offset=t==='worker'?102:t==='tap'?-102:0;
   if(!(t==='catch'&&events.some(b=>b.t===e.t&&b.type==='clap')))pill(c,x+offset,y+(t==='worker'?57:0),label,ink,wide?lime:t==='spill'?'#ff947d':gold,wide?36:t==='tap'?22:28,17,cream);
   c.restore();
  }
  c.restore();
 }
 return {draw};
})();
