/* Two independent crowd waves and a hand-drawn card display. */
const ArenaView=(()=>{
'use strict';
const {TAU,clamp,mix,box,poly,line,circle,ellipse,fade,type,pill,star,coin,confetti}=ShelfDraw;
const G=ShelfLab,dark='#0c2835',ivory='#fffbed';
const team=[
 {name:'Croc',main:'#a6ea40',deep:'#3d9951',pale:'#deff85'},
 {name:'Pizza',main:'#ffad3c',deep:'#d84a3a',pale:'#fff795'},
 {name:'Whale',main:'#70d6fe',deep:'#4259b2',pale:'#c9f6ff'}
];
const key={K:'#202c32',W:'#fff9d5',G:'#9be22e',g:'#35964b',Y:'#ffe333',A:'#ffb932',R:'#e84634',B:'#3d80d9',b:'#283d8b',t:'#6ae3ee',P:'#ff868e'};
const croc=[
 '....KKK...........', '...KGWGK..KKKKKK..', '..KGGKKKKKGGGGGGK.', '.KGGGGGGGGGGKKGGGK',
 'KGGGKKKKKKKKKKKKK.', 'KGGGKWWKWWKWWKWK..', 'KGGGK.K..K..K..K..', 'KgggK......K.K....',
 '.KggKKKKKWWKWK....', '..KKgggggGGGK.....','....KKKKKKKK......'];
const slice=[
 '...........KKK.', '.........KKAAK.', '.......KKYYYA K'.replace(' ',''), '.....KKYYRRYYAK',
 '...KKYYYYRRYYAK', '.KKYRRYYYYYYYAK', 'KYYYRRYYRRYYAK.', '.KKYYYYYRRYYAK.',
 '...KKYYYYYAAK..','.....KKKAAKK...','........KK.....'];
const whale=[
 '.......t.t.t......','......t.ttt.t.....','........tt........','..B.B.KKKKKKKK....',
 '...BBKttBBBBBBKK..','...KBttBBBBBBBBBK.','...KBBBBBBBWKBBBK.','....KbBBBBBKKBBBK.',
 '.....KKbBBWWWKKK..','.......KKWWWWK....','.........KKKK.....'];
const art=[croc,slice,whale];
const combined=[
 ['......KKK.........','.....KGWGK....KK..','....KGGKKKKKKKAAK.','...KGGGGGGGGGYRYAK',
  '..KGGGGKKKKKYYYYAK','..KGGGKWWKWKYRRYAK','..KGGGK...KYYYYAK.','..KgggKKKKKYRYYAK.',
  '...KgggGGGGKAAAK..','....KKgggggKKKK...','......KKKKK.......'],
 ['.G.G.G.G.G........','..GGGGGGG....G.G..','..KGGGGGKK...GGG..','.KttttBBGGKKKKK...',
  '.KttBBBWKBBKBBBK..','.KtBBBBKKBBGGGBK..','.KBBBKKKKKKKKKKK..','..KbBWKWKWKWKWK...',
  '...KbBWWWWWWWK....','....KKbBBBBBK.....','......KKKKKK......'],
 ['...........t.t....','......RR..ttttt...','...KKKAAK..tt.....','..KAAYYYKKKKKKK...',
  '..KAYRRYYYYYBBBK..','..KAYYYYRRYYBWKK..','...KAYYYRRYYBKKK..','..BBKAYYYYYWWWK...',
  '....BKKAAWWWWK....','.......KKWWKK.....','.........KK.......']
];
function drawIcon(c,rows,x,y,cell,opacity=1){
 c.save();c.globalAlpha*=opacity;
 const left=x-cell*Math.max(...rows.map(a=>a.length))/2,top=y-cell*rows.length/2;
 for(let r=0;r<rows.length;r++)for(let k=0;k<rows[r].length;k++){
  const paint=key[rows[r][k]];
  if(!paint)continue;
  c.fillStyle=paint;
  c.fillRect(left+k*cell,top+r*cell,cell*.96,cell*.96);
 }
 c.restore();
}
function size(w,h){
 const y=h*.655,dx=w*.22,rx=w*.176,ry=Math.min(h*.182,w*.151);
 return {w,h,y,dx,rx,ry,r:Math.max(18,Math.min(h*.078,w*.051)),cx:t=>w*.5+(t?dx:-dx)};
}
function position(d,team,angle){
 const rad=angle*TAU;
 return {x:d.cx(team)+(team?-1:1)*d.rx*Math.cos(rad),y:d.y+d.ry*Math.sin(rad)};
}
function seatAt(d,k,j){return position(d,k,j/4+.125)}
function choices(g){
 const k=G.activeTeam(g);
 return G.openSeats(g,k);
}
function select(g,w,h,x,y){
 if(g.phase==='meet')return undefined;
 const d=size(w,h),k=G.activeTeam(g),spots=choices(g);
 const hit=spots.map(j=>{
  const p=seatAt(d,k,j);return {seat:j,team:k,d:Math.hypot(x-p.x,y-p.y)};
 }).sort((a,b)=>a.d-b.d)[0];
 if(hit&&hit.d<=d.r*1.55)return {team:k,seat:hit.seat};
 if(g.phase==='build'&&Math.abs(x-w*.5)<Math.max(d.r*1.2,w*.05)&&Math.abs(y-d.y)<d.ry*.9)return {stairs:true};
 return null;
}
function lights(c,x,y,s,tilt){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
 line(c,[0,0,-3,145],'#252f49',8);
 box(c,-42,-23,84,46,5,'#24334b','#172137',2);
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  box(c,-38+i*13,-19+j*13,11,11,2,'#fffddd','#ffe89c',1.1);
 }
 const r=c.createRadialGradient(0,0,10,0,0,69);r.addColorStop(0,'#fffbd972');r.addColorStop(1,'#fff6c800');
 circle(c,0,0,69,r);c.restore();
}
function backdrop(c,g,d,t,quiet){
 const {w,h}=d;
 c.fillStyle=fade(c,0,0,0,h,'#2886c5','#bfefff','#ffd197');c.fillRect(0,0,w,h);
 const light=Math.min(w/730,h/470);
 lights(c,w*.085,h*.1,light,-.18);lights(c,w*.915,h*.1,light,.18);
 for(let i=0;i<9;i++){
  const x=w*(.16+i*.085),y=h*(.05+.065*Math.sin((i+1)*.31)),offset=quiet?0:Math.sin(t*3+i);
  line(c,[x,y+35*light,x,y],'#394866',Math.max(1.3,2*light));
  poly(c,[x,y,x+19*light,y+(2+offset*2)*light,x+14*light,y+7*light,x+19*light,y+(12+offset)*light,x,y+10*light],team[(i+g.seed)%3].main);
 }
 const n=clamp(Math.ceil(w/12),34,95);
 c.fillStyle='#203554';c.beginPath();c.moveTo(0,h*.13);c.quadraticCurveTo(w*.5,h*.225,w,h*.13);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
 for(let j=0;j<10;j++){
  const off=j*h*.029;
  for(let i=0;i<n;i++){
   const x=w*(i+.5)/n,one=Math.sin(i*.93+3.33*j+g.seed*13),base=h*(.148+.068*Math.sin(Math.PI*x/w))+off;
   const y=base+(quiet?0:Math.sin(t*4+i*.18+j*1.82)*2);
   const colour=['#ff705d','#ffcd6b','#d6f26c','#7dccff','#f8f8da','#ff936c'][Math.abs((i*37+j*29+Math.floor(one*2)+g.seed)%6)];
   c.fillStyle=colour;c.fillRect(x-w/n*.4,y,w/n*.78,h*.019);
   c.fillStyle=one>.38?'#f5bf83':'#a97455';c.fillRect(x-w/n*.26,y-h*.009,w/n*.52,h*.009);
  }
 }
 ellipse(c,w*.5,h*.812,w*.73,h*.465,'#315970','#1d354c',3);
 ellipse(c,w*.5,h*.812,w*.709,h*.441,'#e3af80','#fae7b2',2);
 ellipse(c,w*.5,h*.812,w*.701,h*.425,'#208e68','#1e594f',2);
 ellipse(c,w*.5,h*.812,w*.66,h*.403,'#38a16b','#75dd95',3);
 c.save();c.beginPath();c.ellipse(w*.5,h*.812,w*.66,h*.403,0,0,TAU);c.clip();
 c.fillStyle='#efffbd12';
 for(let i=-1;i<8;i+=2)c.fillRect(i*w/7,0,w/7,h);
 c.restore();
 line(c,[w*.5,h*.405,w*.5,h],'#cef5c794',1.5);
 ellipse(c,w*.5,d.y,w*.084,h*.14,'#238c6677','#dcf9cd99',1.7);
}
function board(c,g,d,t,quiet){
 const {w,h}=d;
 const cell=Math.min(w*.014,h*.0188);
 const bw=cell*41,bh=cell*13,x=w*.5-bw/2,y=h*.055;
 box(c,x-6,y-5,bw+12,bh+12,8,'#142535','#638690',2);
 box(c,x-2,y-1,bw+4,bh+3,5,'#494256','#f7c268',2);
 const hit=g.meets>0;
 const now=t-g.lastWin;
 for(let a=0;a<41;a++)for(let b=0;b<13;b++){
  const light=(b*17+a*31)%7;
  c.fillStyle=hit?['#f29a5b','#ffb356','#ffc76f','#ffb05c','#fd925b','#ffa15d','#ffd370'][light]:['#db5051','#e75454','#d24c52','#e05d54','#f16a5c','#f26f61','#dd5b62'][light];
  c.fillRect(x+a*cell,y+b*cell,cell*.94,cell*.94);
 }
 const center=y+bh*.5,left=g.colours[0],right=g.colours[1];
 if(hit){
  const id=3-left-right;
  const pulse=quiet?1:1+Math.sin(clamp(now/.66)*Math.PI)*.14;
  drawIcon(c,combined[id===2?0:id===1?1:2],w*.5,center,cell*1.08*pulse);
  for(let j of [-1,1]){
   star(c,w*.5+j*cell*14,center-1.7*cell,cell*1.9,ivory,Math.sin(t)*.19);
   star(c,w*.5+j*cell*12,center+2.2*cell,cell*.9,'#ffec40',-.1);
  }
 }else{
  drawIcon(c,art[left],w*.5-cell*10,center,cell,g.bands[0]===0?.74:1);
  drawIcon(c,art[right],w*.5+cell*10,center,cell,g.bands[1]===0?.74:1);
  type(c,'+',w*.5,center,Math.max(11,cell*2),ivory,900);
 }
 const label=hit?(['Whale pizza','Swamp whale','Croc slice'][3-left-right]):team[left].name+' + '+team[right].name;
 pill(c,w*.5,y+bh+8,label.toUpperCase(),ivory,dark,Math.max(10,Math.min(12,w/68)),11);
}

function fan(c,x,y,r,style,up,k){
 const skin=['#ffc85c','#c97a45','#ffda99','#965130'][(k+8)%4],hair=['#5d3427','#263347','#793c26','#312b20'][k%4];
 c.save();c.translate(x,y);c.scale(r/27,r/27);
 c.translate(0,-up*13);
 for(let arm of [-1,1]){
  line(c,[arm*7,1,arm*(14+up*6),-1-up*15],dark,9);
  line(c,[arm*7,1,arm*(14+up*6),-1-up*15],skin,6.7);
  box(c,arm*7-4,7,8,10,1,'#345891',dark,1);
  box(c,arm*7-5,14,10,5,1,ivory,dark,1);
 }
 box(c,-12,-6,24,17,3,style.main,dark,1.25);
 poly(c,[-5,-5,0,1,5,-5],ivory);
 box(c,-11,-24,22,20,5,skin,dark,1.4);
 if(k%2){
  box(c,-12,-27,23,8,3,hair);
  box(c,-13,-29,12,9,3,hair);box(c,6,-28,7,12,3,hair);
 }else{
  box(c,-12,-29,24,9,[7,7,2,2],style.deep,dark,1.2);
  box(c,-2,-23,18,4,2,style.main,dark,1);
 }
 circle(c,-4,-15,1.6,dark);circle(c,4,-15,1.6,dark);
 c.beginPath();c.arc(0,-12,4,0,Math.PI);c.fillStyle=dark;c.fill();
 if(up>.3){
  box(c,-17,-41-up*8,34,17,3,style.main,dark,1.4);
  box(c,-15,-39-up*8,30,4,1,style.pale);
 }
 c.restore();
}
function ring(c,g,d,k,t,quiet){
 const x=d.cx(k),y=d.y,group=team[g.colours[k]],a=g.bands[k]===4;
 const act=G.activeTeam(g)===k&&!a;
 const phase=G.waveProgress(g,k);
 const r=d.r;
 ellipse(c,x,y+5,d.rx,d.ry,null,'#17534e',Math.max(10,r*.60));
 ellipse(c,x,y,d.rx,d.ry,null,act||a?group.deep:'#205b53',Math.max(7,r*.56));
 ellipse(c,x,y,d.rx,d.ry,null,a?group.main:act?'#fff6cc':'#94bca1',Math.max(3,r*.27));
 if(a)for(let n=12;n>=0;n--){
  const v=position(d,k,phase-n*.013);
  circle(c,v.x,v.y,Math.max(1,(12-n)*r*.031),n>2?group.pale:ivory);
 }
 const label=g.bands[k]===4?(g.steps===3&&g.secondTeam===k?'2×':'AUTO'):g.bands[k]+'/4';
 const labelW=Math.max(11,Math.min(r*.52,17));
 pill(c,x,y,label,ivory,dark,labelW,r*.46);
 const order=[2,3,0,1];
 for(const j of order){
  const p=seatAt(d,k,j),occupied=g.seats[k][j];
  ellipse(c,p.x+1,p.y+r*.62,r*.92,r*.36,'#0b524c7c');
  if(occupied){
   const u=Math.pow(clamp((Math.cos((phase-(j/4+.125))*TAU)+.08)),5);
   const fresh=g.lastSeat?.team===k&&g.lastSeat?.seat===j?clamp(1-(t-g.lastSeatAt)*2):0;
   box(c,p.x-r*.74,p.y-r*.74,r*1.48,r*1.46,7,group.deep,dark,1.6);
   const raise=quiet?0:Math.max(fresh,a?u:0);
   fan(c,p.x,p.y,r*(d.w<450?.88:1),group,raise,j+4*k);
   if(a&&u>.6){
    coin(c,p.x,p.y-r*2.38,Math.min(8,r*.32),Math.cos(t*5));
   }
  }else{
   const open=choices(g)[0]===j&&act;
   if(open){
    circle(c,p.x,p.y,r*(1.19+(quiet?0:.06*Math.sin(t*5))),'#edff8140','#f4ffd7',1.5);
   }
   const width=r*1.78;
   box(c,p.x-width/2,p.y-r*.75,width,r*1.61,r*.34,act?group.deep:'#417165',dark,1.45);
   box(c,p.x-width/2,p.y-r*.85,width,r*1.39,r*.33,act?group.main:'#6ba48b',dark,1.4);
   box(c,p.x-width/2+3,p.y+r*.32,width-6,r*.27,3,act?group.pale:'#85b29b');
   if(act){
    line(c,[p.x-.28*r,p.y-.16*r,p.x+.28*r,p.y-.16*r],dark,3.2);
    line(c,[p.x,p.y-.44*r,p.x,p.y+.12*r],dark,3.2);
   }else{
    box(c,p.x-r*.25,p.y-.19*r,r*.5,r*.37,2,'#daeedb');
    c.beginPath();c.arc(p.x,p.y-.19*r,r*.16,Math.PI,TAU);c.strokeStyle='#daeedb';c.lineWidth=2;c.stroke();
   }
  }
 }
 if(a){
  const tip=position(d,k,phase);
  circle(c,tip.x,tip.y,r*.44,'#fffbd5',dark,1.5);
  star(c,tip.x,tip.y,r*.38,group.deep,t*.75);
 }
}
function stairs(c,g,d){
 const x=d.w/2,y=d.y,r=d.r;
 if(g.phase==='meet')return;
 if(g.phase==='build'&&g.bands[g.secondTeam]<=1&&g.steps<3){
  for(let i=0;i<3;i++){
   box(c,x-r*.89+(2-i)*2,y+r*.26-i*r*.59,r*1.78-(2-i)*4,r*.7,3,i<g.steps?'#ffdc49':'#ccdcd6',dark,1.8);
  }
  type(c,g.steps+'/3',x,y+r*1.32,Math.max(11,r*.5),ivory,800);
 }else{
  line(c,[x,y-d.ry*.33,x,y+d.ry*.33],ivory,2);
  circle(c,x,y,Math.max(6,r*.46),dark,ivory,1.5);star(c,x,y,Math.max(4,r*.36),'#f5ff8b');
 }
}
function gate(c,g,d,t,quiet){
 if(g.phase!=='meet')return;
 const x=d.w/2,y=d.y,r=d.r;
 const hit=G.gateOpen(g),caught=t-g.lastWin<.89;
 const proximity=1-clamp(Math.abs(G.gateInfo(g).until)/(g.period*.42));
 c.save();
 if(caught){
  circle(c,x,y,r*1.6,'#fafe7466');
  if(!quiet)confetti(c,x,y,Math.max(0,t-g.lastWin),42,Math.min(d.w*.48,190));
  star(c,x,y,r*1.21,'#fbff95',t*.6);
 }
 const R=r*(.72+proximity*.26);
 circle(c,x,y,R,hit?'#e3ff42':dark,hit?dark:ivory,2);
 c.beginPath();c.arc(x,y,R+3,-Math.PI*.5,TAU*proximity-Math.PI*.5);
 c.strokeStyle=hit?'#fffed3':'#ffde57';c.lineWidth=3.5;c.stroke();
 type(c,caught?'★':hit?'!':'×',x,y,Math.round(r*.91),hit?dark:ivory,850);
 c.restore();
}
function paint(c,g,w,h,state,dt,quiet){
 c.save();c.lineCap='round';c.lineJoin='round';
 const d=size(w,h),t=g.time;
 backdrop(c,g,d,t,quiet);
 board(c,g,d,t,quiet);
 ring(c,g,d,0,t,quiet);ring(c,g,d,1,t,quiet);
 stairs(c,g,d);
 gate(c,g,d,t,quiet);
 const label=(g.phase==='first'?'SEAT FOUR FANS':g.phase==='build'?'CLOSE THE SECOND RING':g.variant==='passive'?'AUTOMATIC GATE':G.gateOpen(g)?'OPEN NOW!':'MEET AT THE GATE');
 const active=G.gateOpen(g)&&g.variant==='gate';
 const locked=g.phase==='meet'&&G.gateInfo(g).beat===g.missBeat;
 const info=g.notice||(locked?'WAIT FOR THE NEXT WAVE':label);
 pill(c,w*.5,h*.941,info,active?dark:ivory,active?'#d7ff46':dark,Math.max(10,Math.min(14,w*.024)),14);
 if(!quiet){
  for(const e of g.effects){
   const age=t-e.at;
   if(e.kind==='goal')confetti(c,w*.50,h*.24,age,45,Math.min(w*.5,260));
   if(e.kind==='fan'&&age<.52){
    const p=seatAt(d,e.x,e.y);c.save();c.globalAlpha*=1-age/.52;
    circle(c,p.x,p.y,d.r+age*35,null,'#ecff82',3);c.restore();
   }
   if(e.kind==='jump'&&age<.8){
    const p=position(d,e.x,-.25);
    c.save();c.globalAlpha*=1-age/.8;
    type(c,'+'+e.value,p.x,p.y-7-age*32,17,'#fffe8a',900);
    c.restore();
   }
  }
 }
 c.restore();
}
return {paint,select,size,seatAt,team};
})();
