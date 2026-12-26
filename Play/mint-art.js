'use strict';
const TillArt=(()=>{
 const {box,poly,ellipse,circle,line,fade,type,pill,star,clamp,TAU,mix}=ShelfDraw;
 const centers=[204,450,696],floor=371,pitch=24;
 function scene(c,s,now,hold,fx){
  const sec=now/1000;
  const time=fx?(now-fx.at)/1000:999;
  const impact=fx?.kind==='bite'?Math.max(0,1-Math.abs(time-.102)/.175):0;
  const focused=hold?.lane??Mint.goal(s)?.lane??1;
  const caps=Mint.gaps(s),target=Mint.goal(s),warn=hold&&hold.n>=caps[hold.lane],hot=warn||impact>.05;
  const press=hold?clamp(hold.ms/s.tick,0,8):0;
  c.setTransform(c.canvas.width/900,0,0,c.canvas.height/460,0,0);
  const v=(y,h,...cols)=>fade(c,0,y,0,y+h,...cols);
  const h=(x,w,...cols)=>fade(c,x,0,x+w,0,...cols);
  function light(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');circle(c,x,y,r,g);
  }
  const outer=(x,w)=>h(x,w,'#542816','#a4602d','#f3ca6b','#fff1ad','#b06a2b','#4d220e');
  const brass=(y,z)=>v(y,z,'#ffe99f','#c88436','#6e341c','#a06532','#f7d784');
  function screw(x,y,r=7){
   circle(c,x,y+1,r+2,'#121222');circle(c,x,y,r,brass(y-r,2*r),'#623825',1.6);
   const a=Math.sin(x+y),b=Math.cos(x+y);line(c,[x-a*r*.65,y-b*r*.65,x+a*r*.65,y+b*r*.65],'#62371f',2.1);
  }
  function token(x,y,r,special,latch){
   const top=y-11;
   const palette=latch?['#106572','#4bbba6','#b5fff2','#4dddb8','#148778','#0e514b']:special?['#994500','#ffad0b','#fff4a8','#fff57f','#ffb514','#cb610f']:['#7d391a','#e68c33','#ffd88b','#ffb349','#dc7221','#843914'];
   ellipse(c,x,y+10,r,9,palette[0],'#351809',3);
   box(c,x-r,top,2*r,22,2,h(x-r,r*2,...palette));
   for(let j=-r+6;j<r-3;j+=9)line(c,[x+j,y-1,x+j,y+9+4*Math.cos(j/r*1.57)],'#612b174e',2);
   ellipse(c,x,top+1,r,9,palette[2],palette[0],2.5);
   ellipse(c,x,top+.6,r*.82,6,palette[3],palette[4],2);
   if(special)star(c,x,y-1,11,'#fffbd7');
  }
  // Steel housing, side wheels and the rotating brass trim.
  box(c,0,0,900,460,0,v(0,460,'#1d2e51','#101729','#332425','#0e1729'));
  for(const x of [6,894]){
   c.save();c.translate(x,233);c.rotate(sec*.065+press*.06);
   for(let k=0;k<18;k++){c.rotate(TAU/18);box(c,-12,-150,24,32,5,'#4a5264','#0c1127',4)}
   circle(c,0,0,132,'#192334','#687181',7);circle(c,0,0,113,null,'#a06c3a',5);
   for(let j=0;j<9;j++){c.rotate(TAU/9);box(c,-10,-114,20,104,6,'#525363','#0a1128',5)}
   c.restore();
  }
  box(c,47,36,806,402,47,'#0b1019','#090b11',13);
  box(c,57,26,786,412,47,h(57,786,'#263652','#111a26','#344259','#121a2c','#1b2944'),'#6b6570',4);
  box(c,81,90,738,316,27,v(90,316,'#110f1d','#231215','#61301a','#c06216'),'#5b3322',9);
  for(const side of [0,1]){
   const x=side?817:46;
   box(c,x,109,37,224,12,outer(x,37),'#251420',5);
   for(let j=0;j<4;j++)box(c,x-4,122+j*61,45,26,7,brass(122+j*61,26),'#2d191b',3);
   box(c,x-10,325,57,67,14,v(325,67,'#566886','#1d2b44','#0a0f1f'),'#0d1017',4);
   screw(x+19,357,13);
  }
  for(let i=0;i<3;i++){
   const x=centers[i],cap=caps[i],isTarget=target?.lane===i,locked=s.brace?.lane===i;
   const current=hold?.lane===i,amount=locked?s.brace.n:current?hold.n:0;
   const rest=locked?s.brace.n:cap;
   const top=floor-rest*pitch-9;
   const teeth=mix(top,floor-5,locked?0:impact);
   const glow=locked?'#59e8d4':isTarget?'#ffe778':'#9c7b5f';
   box(c,x-114,150,228,241,12,v(150,240,'#0e0c14','#281319','#6c3219'));
   light(x,356,158,locked?'#2cd1b388':isTarget?'#ffb527c8':'#f77e1d67');
   if(!locked){
    for(let j=1;j<=cap;j++){
     const y=floor-(j-.5)*pitch;
     for(const dx of [-93,93]){
      box(c,x+dx-6,y-5,12,10,4,j<=amount?glow:'#ffe7a558');
     }
     if(j>amount&&(!isTarget||j!==target.need))ellipse(c,x,y,53,7,null,'#ffe3a22b',2.3);
    }
   }
   // Each of the three independent rows of teeth has a visible lower stop.
   box(c,x-111,112,222,Math.max(0,teeth-122),12,h(x-100,200,'#251520','#a05a2c','#5e2f23','#9c573a','#221523'),'#21121d',4);
   for(let k=161;k<teeth-46;k+=12)line(c,[x-94,k,x+94,k],'#25111b8c',5);
   box(c,x-113,teeth-58,226,55,14,'#1d0f17','#431420',4);
   for(let j=0;j<3;j++){
    const tx=x-107+j*73;
    const tint=hot&&current?'#ff8150':'#ffebb6';
    box(c,tx,teeth-57,68,56,13,v(teeth-55,53,'#9b6242','#dbc6a5','#fff8dd',tint),'#562d20',2.5);
    line(c,[tx+8,teeth-40,tx+8,teeth-18,tx+13,teeth-12],'#fffcde',3.4);
    line(c,[tx+19,teeth-5,tx+52,teeth-5],'#ffe279',3.5);
   }
   if(isTarget&&!locked&&cap>=target.need){
    const y=floor-(target.need-.5)*pitch;
    light(x,y,73,'#ffe758bd');
    if(!amount||amount<target.need){
     box(c,x-69,y-10,138,20,9,'#ffbd2069','#ffe178',2);
     star(c,x,y,20+2*Math.cos(sec*4),'#fff7bb');
    }
   }
   for(let j=1;j<=amount;j++){
    const y=floor-(j-.5)*pitch;
    const wiggle=current&&j===amount&&!warn?3*(1-(press%1)):0;
    const dx=warn&&current?Math.sin(sec*34)*j*.6:0;
    token(x+dx,y-wiggle,66,isTarget&&j>=target.need,locked);
   }
   if(locked){
    // A stamped band identifies the stack that is supporting the jaw.
    const y=floor-s.brace.n*pitch*.52;
    box(c,x-74,y-15,148,30,12,'#0e564e','#6fffdc',2.5);
    type(c,'BRACE',x,y,21,'#baffea',850);
   }
   if(isTarget&&(!current||hold.n<target.need)){
    const possible=!locked&&target.need<=cap;
    pill(c,x,teeth-30,possible?'★  '+target.need:'★  '+target.need+'  ↑','#482000',possible?'#ffe05e':'#ffb984',24,14,'#9c5a24');
   }
   if(current){
    const ok=isTarget&&hold.n>=target.need&&!hold.brace;
    const word=hold.brace?'BRACE':ok?(s.mode==='stamp'?'+'+(12+4*(hold.n-target.need)):'★  +12'):hold.n+' / '+cap;
    pill(c,x,teeth-30,word,'#161c2d',warn?'#ff9f7d':ok?'#ffdc4d':'#d9ff6e',24,12,'#9c5a24');
   }
   box(c,x-112,floor+7,224,30,6,v(floor+7,30,'#ffe386','#b66d31','#432536'),'#2a1721',3);
   box(c,x-85,floor,170,13,5,glow,'#301821',3);
  }
  // Arched iron brow and the register's eyes.
  box(c,80,-90,740,236,69,v(0,147,'#4c617a','#25334a','#131927'),'#0d0f1c',8);
  box(c,85,-113,730,240,69,null,'#748ba490',3);
  box(c,51,119,798,39,18,v(119,39,'#424766','#0e1222','#223144'),'#12101d',5);
  box(c,67,143,766,8,4,brass(143,8));
  for(const i of [0,1]){
   c.save();c.translate(i?617:283,69);if(i)c.scale(-1,1);
   c.rotate(.135);
   ellipse(c,0,0,128,63,'#101526','#bb8343',6);
   ellipse(c,0,1,119,56,'#080b17','#49291d',6);
   const open=hot?43:32+Math.sin(sec*1.9)*2;
   c.save();c.beginPath();c.ellipse(0,5,109,open,0,0,TAU);c.clip();
   box(c,-112,-45,224,100,0,v(-30,73,'#992e0b',hot?'#ff5b1c':'#ffad18','#ffe167'));
   light(0,13,65,hot?'#ff4628':'#fff084');
   const a=(i?-1:1)*(focused-1)*31;
   circle(c,a,0,hot?24:30,'#2e1518');circle(c,a-7,10,6,'#fffcd1');c.restore();
   poly(c,[-118,-28,-80,-52,30,-54,97,-30,121,-8,110,hot?-20:14,-108,hot?-35:-16],v(-45,55,'#55657a','#172238','#0e1426'),'#1f1720',5);
   line(c,[-109,hot?-35:-16,110,hot?-20:14],'#b56e33',4);c.restore();
   light(i?617:283,84,134,hot?'#f7411475':'#fc9b162f');
  }
  for(const x of [86,133,369,531,767,814])screw(x,132,7.5);
  circle(c,450,65,51,'#12121f','#5b3b2a',8);
  circle(c,450,65,44,brass(21,88),'#e8ae61',2.5);
  circle(c,450,65,34,'#342031','#743720',5);
  star(c,450,65,30,'#ffd269',Math.sin(sec*.5)*.22);circle(c,450,65,7,'#fff4ba');
  for(const x of [72,828]){
   box(c,x-23,30,46,58,19,h(x-25,51,'#751e23',hot?'#ffd593':'#fc6843','#a41e24'),'#331523',4);
   light(x,51,hot?95:54,hot?'#ff542b':'#f531205b');box(c,x-36,76,72,23,6,brass(76,23),'#15182a',4);
  }
  box(c,35,394,830,104,30,v(394,70,'#495779','#20273d','#111827'),'#0b101a',6);
  box(c,52,406,796,7,3,brass(406,7));
  for(const x of [69,326,574,831])screw(x,433,9);
  for(let i=0;i<3;i++){
   const x=centers[i],active=hold?.lane===i;
   const bar=active?1-(press%1):1,lit=active&&warn?'#ff8d68':active?'#d9ff6e':target?.lane===i?'#ffda5b':'#71889e';
   box(c,x-94,422,188,20,10,'#0e1420','#3f4b63',2);
   if(bar>.012)box(c,x-88,427,176*bar,10,5,lit);
  }
  if(fx&&time<.72){
   c.save();c.globalAlpha=clamp(2.2-time*3);
   const x=centers[fx.lane],y=305-time*175;
   pill(c,x,y,fx.kind==='bite'?'BITE':fx.kind==='prop'?'BRACED':'+'+fx.gain,'#191620',fx.kind==='bite'?'#ff805a':fx.kind==='prop'?'#80e6cf':'#ffdb5e',32,20);
   if(fx.kind==='star')for(let j=0;j<12;j++){const a=j*TAU/12;star(c,x+Math.cos(a)*time*206,y+Math.sin(a)*time*200,7,'#fff08a',time*10)}
   c.restore();
  }
 }
 return scene;
})();
