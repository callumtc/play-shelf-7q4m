/* Goal overlay and saved moves share the same 1000 × 620 pitch coordinates. */
const GoalArt=(()=>{
'use strict';
const {TAU,mix,clamp,box,poly,line,circle,ellipse,fade,type,pill,star}=ShelfDraw;
const lime='#c8ff4e',aqua='#64f8ff',navy='#112937',ivory='#fffcf0';
const row=z=>Math.floor(z/3),X=z=>226+274*(z%3),Y=z=>212.5+169*row(z);
function stadium(c){
 let t=193;
 const random=()=>((t=(Math.imul(t,1664525)+1013904223)>>>0)/4294967296);
 box(c,0,0,1000,620,0,fade(c,0,0,0,225,'#4c8beb','#7bdafa','#feebe3'));
 for(let i=0;i<42;i++){
  let x=random()*1180-100,y=30+random()*130;
  box(c,x,y,30+100*random(),4+random()*17,14,'#fff6ed69');
 }
 for(let side of [0,1]){
  c.save();if(side){c.translate(1000,0);c.scale(-1,1)}
  line(c,[113,23,125,199],'#375087',13);
  c.save();c.translate(110,39);c.rotate(-.145);
  box(c,-66,-25,132,50,9,'#364670','#1c3858',4);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)box(c,-60+17.5*i,-19+j*13.7,14,11,2,'#fffef8');
  star(c,-42,-16,28);star(c,42,14,17);c.restore();
  for(let i=0;i<4;i++){
   let x=205+i*77,y=40+i*15;
   line(c,[x,y,x,191],ivory,4);
   poly(c,[x,y,x-20,y+6,x-42,y+2,x-44,y+28,x-17,y+33,x,y+26],i%2?'#ff9747':'#f85868',ivory,1.5);
  }
  c.restore();
 }
 const slope=x=>76+81*(1-Math.pow((x-500)/500,2));
 const palette=['#ffa837','#ff7365','#c3fff7','#90c1f7','#05c6a4','#f2ebe3','#6d76eb','#303b70','#ffc459'];
 for(let n=0;n<4;n++){
  const edge=[];
  for(let x=0;x<=1000;x+=25)edge.push(x,slope(x)+n*68);
  poly(c,[...edge,1000,460,0,460],['#204879','#233b6f','#184a6f','#183b5b'][n]);
  line(c,edge,n===1?'#71f6d6':'#ebeff9',n===1?12:7);
  for(let j=0;j<(n===3?9:3);j++)for(let x=-4;x<1010;x+=11+random()*8){
   let y=slope(x)+n*68+13+j*18+random()*10;
   const skin=['#ffc09e','#8f685f','#ffe2bd','#b48169'][Math.floor(4*random())];
   const kit=palette[Math.floor(random()*palette.length)];
   box(c,x-6,y+6,13,16,3,kit);box(c,x-4,y-1,9,9,2,skin);box(c,x-4,y-2,9,3,2,'#24294b');
   if(random()<.15)line(c,[x-5,y+11,x-11,y-4],kit,4);
  }
 }
 box(c,0,371,1000,57,0,'#183767');
 for(let i=0;i<13;i++){
  let x=i*87-21;
  for(let n=0;n<3;n++)poly(c,[x+n*18,383,x+12+n*18,383,x+23+n*18,398,x+12+n*18,413,x+n*18,413,x+11+n*18,398],i%2?'#56e5d7':'#ffe752');
 }
 box(c,0,420,1000,200,0,fade(c,0,420,0,620,'#279b6b','#39c271','#57d969'));
 for(let i=-5;i<=5;i+=2)poly(c,[500+i*89,420,500+(i+1)*89,420,500+(i+1)*157,620,500+i*157,620],'#00664627');
 for(let i=0;i<560;i++){
  let x=random()*1000,y=421+random()*207;
  line(c,[x,y,x+3+8*random(),y-.8],random()<.5?'#e5fcad3d':'#006a5233',1.7);
 }
 line(c,[0,466,1000,466],ivory,7);
 line(c,[2,461,-108,598,1108,598,998,461],ivory,9);
 poly(c,[88,467,900,467,990,508,196,508],'#064f5833');
 // Tapered side net, shaded backing, fine front mesh.
 box(c,89,128,822,338,0,fade(c,0,128,0,466,'#123451d9','#124760cd','#125256ac'));
 for(let side of [0,1]){
  c.save();if(side){c.translate(1000,0);c.scale(-1,1)}
  poly(c,[88,128,151,173,151,426,88,467],'#14396880');
  for(let i=0;i<14;i++)line(c,[88,128+26*i,151,173+19.5*i],'#d0f7ff73',1.7);
  c.restore();
 }
 for(let i=0;i<=32;i++)line(c,[89+i*25.69,128,151+i*21.81,173,151+i*21.81,426,89+i*25.69,466],'#dcf6ff4f',1.55);
 for(let i=0;i<=13;i++)line(c,[151,173+19.5*i,849,173+19.5*i],'#dcf6ff4a',1.55);
 c.save();c.setLineDash([9,10]);
 line(c,[363,130,363,465],'#ffffff98',3);line(c,[637,130,637,465],'#ffffff98',3);
 line(c,[88,297,912,297],'#ffffff98',3);c.restore();
 c.lineJoin='round';
 line(c,[79,470,79,120,923,120,923,470],'#1c4266',26);
 line(c,[79,469,79,119,923,119,923,469],'#bdd5e7',20);
 line(c,[76,465,76,116,920,116,920,465],'#fffdf1',13);
 star(c,80,117,34);star(c,924,113,22);
}
function keeper(c,x,y,angle,extension,ghost,opacity=1){
 c.save();c.globalAlpha=opacity;c.translate(x,y);c.rotate(angle);
 const hair=ghost?'#1ba9c5':'#3d2630',stroke=ghost?'#86f6ff':'#142a46',skin=ghost?'#b5faff':'#bc6944';
 const top=ghost?'#2edcf5':'#ffd835',shade=ghost?'#1594b7':'#f29a18',kit=ghost?'#097eae':'#1848ad';
 const up=extension;
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  c.translate(19,30);c.rotate(-.22+up*.16);
  box(c,-14,0,29,61,5,ivory,stroke,5);
  box(c,-14,27,29,8,0,top);
  box(c,-16,-6,33,36,4,kit,stroke,5);
  box(c,-14,52,38,20,6,kit,stroke,5);
  box(c,-12,66,35,5,2,ivory);c.restore();
 }
 for(let side of [-1,1]){
  c.save();c.scale(side,1);c.translate(32,-13);c.rotate(-.52-2.51*up);
  box(c,-14,-6,31,64,5,shade,stroke,5);
  box(c,-10,-5,23,52,3,top);
  box(c,-16,34,34,20,4,kit,stroke,5);
  box(c,-20,48,43,37,9,ivory,stroke,5);
  box(c,-17,53,37,27,6,ghost?aqua:'#3777ee');
  box(c,-25,49,14,21,6,ivory,stroke,3);
  for(let j=0;j<3;j++)box(c,-13+j*11,69,8,12,4,ivory);
  c.restore();
 }
 box(c,-36,-33,72,73,7,shade,stroke,5);
 box(c,-34,-28,67,58,5,top);
 poly(c,[-34,-24,2,-7,34,-26,34,-13,0,3,-34,-12],shade);
 type(c,'1',0,14,28,stroke,900);
 box(c,-36,-89,72,64,12,skin,stroke,5);
 box(c,-31,-70,61,41,9,ghost?'#75effb':'#f39f62');
 for(let i=0;i<5;i++)box(c,-40+i*15,-93-[0,5,9,5,0][i],20,27-(i%2)*4,5,hair,stroke,3);
 for(let i of [-1,1]){
  box(c,i*15-3.6,-61,7.2,13,4,navy);line(c,[i*9,-64,i*21,-68],navy,4);
 }
 line(c,[-7,-40,0,-39,8,-42],navy,3);
 c.restore();
}
function football(c,x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/50,r/50);
 circle(c,0,0,49,fade(c,-25,-42,33,47,'#ffffff','#f3fbfc','#a1c2e1'),navy,4);
 poly(c,[0,-22,21,-7,12,17,-13,17,-21,-7],navy);
 for(let i=0;i<5;i++){
  line(c,[0,-20,0,-44],'#304460',2.5);
  poly(c,[-16,-46,0,-49,16,-46,12,-35,0,-32,-12,-35],navy);
  c.rotate(TAU/5);
 }
 c.restore();
}
function pose(c,z,ratio,ghost,alpha){
 const h=row(z),dir=(z%3)-1,d=clamp(ratio),u=1-Math.pow(1-d,2),rotation=dir*(h?1.66:1.08)*u;
 let x=mix(500,X(z)-Math.sin(rotation)*91,u),y=mix(355,Y(z)+Math.cos(rotation)*85,u);
 if(!dir&&h)y=355+20*u;
 if(dir)y-=Math.sin(d*Math.PI)*47;
 c.save();c.translate(x,y);if(!dir&&h)c.scale(1,1-u*.54);
 keeper(c,0,0,rotation,!dir&&h?0:u,ghost,alpha);c.restore();
}
function maker(canvas,k){
 const c=canvas.getContext('2d'),env=document.createElement('canvas');
 env.width=canvas.width;env.height=canvas.height;
 const bg=env.getContext('2d');bg.scale(1.6,1.6);stadium(bg);
 function target(z,colour,tag,fill){
  let x=X(z),y=Y(z);
  box(c,x-126,y-73,252,146,26,fill,colour,7);
  if(tag)pill(c,x,y-43,tag,navy,colour,29,18);
 }
 function scene(s,now,attack,readWall){
  c.setTransform(1,0,0,1,0,0);c.drawImage(env,0,0);c.scale(1.6,1.6);
  const t=s.t,bob=Math.sin(now/420),waiting=['ready','reply'].includes(s.stage),aim=s.stage==='aim',live=s.stage==='active';
  const shots=s.balls.filter(b=>t>=b.delay);
  const stand=s.kind!=='attack';
  for(let z=0;z<6;z++){
   if(waiting)pill(c,X(z)-97,Y(z)-49,'QWEASD'[z],ivory,'#0c263fbb',23,12);
  }
  if(stand)ellipse(c,500,460,104,13,'#103e4e73');
  const dive=s.dives.filter(a=>t-a.start<850).at(-1);
  if(s.stage==='ready'&&s.mode==='copies'){
   for(let z of [0,2])pose(c,z,.83+(.018*bob),true,.76);
  }else if(aim){
   for(let q of s.cards)pose(c,q.z,.95,true,.67);
  }else if(s.mode==='copies'){
   // Repeat the original timing, even when a different shot kind beats it.
   for(let a of s.incoming){
    const ball=shots.find(b=>b.z===a.z);if(!ball)continue;
    const elapsed=t-ball.delay-a.at;
    if(elapsed>=0&&elapsed<1000)pose(c,a.z,elapsed/245,true,.89*clamp((1000-elapsed)/240));
   }
  }
  if(stand){
   if(dive)pose(c,dive.z,(t-dive.start)/235,false,1);
   else keeper(c,500,354+bob*2,0,0,false);
  }
  if(waiting||aim){
   ellipse(c,500,588,63,11,'#0938485c');football(c,500,539+bob*1.8,54,-.2);
  }
  const cues=[];
  for(const b of shots){
   const z=b.z,x=X(z),y=Y(z),dt=t-b.delay,a=clamp(dt/k.FLIGHT[b.kind]);
   const when=k.windowFor(z,b.kind),covered=readWall?null:b.predicted;
   const manual=b.attempt&&k.covers(b.attempt,b);
   const stop=['copy','save'].includes(b.verdict);
   const kick=clamp((t-b.end)/570);
   const px=mix(500,x,a)+(stop?(z%3===2?-1:1)*70*kick:0),py=mix(551,y,a)-(b.kind==='L'?243:48)*4*a*(1-a)+(stop?90:20)*kick*kick;
   const size=mix(45,28,a)*(1-.3*kick);
   const can=!b.attempt&&s.kind!=='attack'&&!covered;
   let color=covered?aqua:'#ffcf62',txt=covered?'COPY':b.kind==='L'?'LOB':'DRIVE';
   if(can&&dt>=when[0]&&dt<=when[1]){
    color=t>=s.readyAt?lime:'#ffcf62';txt=t>=s.readyAt?(readWall?b.kind==='D'?'DRIVE':'LOB':'TAP'):'WAIT';
   }
   if(can&&dt>when[1]){color='#ffa599';txt='LATE'}
   if(b.attempt){color=manual?ivory:covered?aqua:'#ffa599';txt=manual?'DIVING':covered?'COPY':'MISS'}
   if(b.verdict){
    color=stop?(b.verdict==='copy'?aqua:lime):s.kind==='attack'?lime:'#ffa599';
    txt=stop?(s.kind==='attack'?'BLOCK':b.verdict==='copy'?'COPY +1':'SAVE +1'):s.kind==='attack'?'GOAL':b.verdict.toUpperCase();
   }
   if(!b.verdict||kick<1||!live)cues.push({z,color,txt});
   c.save();c.globalAlpha=1-.55*kick;
   ellipse(c,px,555-95*a,1.05*size,.21*size,'#06392d60');
   if(!b.verdict){
    line(c,[mix(500,px,.83),py+36,px,py],'#fffac358',size*1.05);
    circle(c,x,y,38+clamp(a)*6,null,color,5);
   }else if(stop){
    for(let i=0;i<6;i++)star(c,x+Math.cos(i*1.047)*(43+65*kick),y+Math.sin(i*1.047)*(43+65*kick),14*(1-kick),ivory);
   }
   football(c,px,py,size,a*6.2+kick);c.restore();
  }
  for(const q of cues)target(q.z,q.color,q.txt,q.txt==='TAP'?'#c9ff4f28':'#ffffff04');
  if(readWall&&live)for(let z=0;z<6;z++){
   const entries=s.incoming.filter(a=>a.z===z);
   if(!entries.length)continue;
   const tags=new Set(entries.map(a=>a.kind));
   pill(c,X(z),Y(z)+45,tags.size===2?'Both':tags.has('D')?'Drive':'Lob',navy,aqua,27,16);
  }
  if(aim)for(let z=0;z<6;z++)if(k.offer(s.cards,z)){
   const card=s.cards.find(q=>q.z===z);
   target(z,lime,card?(card.kind==='L'?'Lob copy':'Drive copy'):'Open','#97f49113');
   pill(c,X(z)-91,Y(z)+43,'QWEASD'[z],ivory,'#0c263fdb',23,12);
  }
  if(aim)pill(c,500,62,attack==='D'?'DRIVE':'LOB',navy,lime,28,20);
  else if(waiting)pill(c,500,61,s.stage==='reply'?'RETURN SHOT':s.mode==='copies'?'WORKING COPIES':'ALBUM ONLY',ivory,'#152e45ed',25,20);
  else if(s.stage==='complete')pill(c,500,62,s.kind==='answer'?'PAIRED SAVE':s.caught+' OF '+s.total+' SAVED',navy,lime,29,20);
  else pill(c,500,62,s.kind==='attack'?'SHOOTOUT':s.kind==='answer'?'RETURN SHOT':'WAVE '+(s.index+1),ivory,'#142e49ec',27,19);
  if(stand&&live&&s.t<s.readyAt){
   box(c,402,568,196,16,8,navy);
   box(c,406,572,188*(1-(s.readyAt-s.t)/k.RECOVER),8,4,lime);
  }
 }
 return scene;
}
return {maker};
})();
