'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
c.scale(2,2);
const art=window.TinArt,initial=()=>({i:0,x:115,y:310,score:0,streak:0});
let state=initial(),chain=[],mode='aim',skin=0,clock=0,elapsed=0,shot=null,queue=[],inbox=false,miss=false,aim=0;

function plan(s,a){
 const i=s.i;
 const pads=[{x:335+[0,28,-24,10][i%4],y:310+[0,23,-17,30][i%4],w:142-i*4},
             {x:553+[12,-31,18,-8][i%4],y:255+[4,23,48,12][i%4],w:94-i*3}];
 const vx=95+6.5*a,vy=-586,g=1160;
 const time=y=>(-vy+Math.sqrt(vy*vy+2*g*(y-s.y)))/g;
 const point=t=>({x:s.x+vx*t,y:s.y+vy*t+g*t*t/2});
 let hit=-1,duration=time(483);
 for(const [j,p]of pads.entries()){
  const t=time(p.y);
  if(Math.abs(point(t).x-p.x)<=p.w/2-5&&t<duration){hit=j;duration=t}
 }
 return {pads,point,hit,duration,a};
}
function finish(s,p){
 const pad=p.pads[p.hit],streak=p.hit===1?s.streak+1:0;
 return {i:s.i+1,x:115+p.point(p.duration).x-pad.x,y:pad.y,score:s.score+(streak?2+streak:1),streak};
}
function encode(){return chain.map(x=>x.skin+x.a.toString(36).padStart(2,'0')).join('')}
function decode(raw){
 if(!/^(?:[0-3][0-2][0-9a-z]){1,8}$/.test(raw))return [];
 const parts=[];let st=initial();
 for(let i=0;i<raw.length;i+=3){
  const a=parseInt(raw.slice(i+1,i+3),36),p=plan(st,a);
  if(a>100||p.hit<0)return [];
  parts.push({a,skin:Number(raw[i])});st=finish(st,p);
 }
 return parts;
}
function ui(){
 const aiming=mode==='aim',landed=mode==='landed',end=state.i===8;
 $('stage').textContent=end?'Complete':landed?state.i+'/8 landed':(inbox||queue.length?'Replay ':'Jump ')+(state.i+1)+'/8';
 $('score').textContent=state.score+' pt'+(state.score===1?'':'s');
 $('stamps').innerHTML=Array.from({length:8},(_,i)=>chain[i]?'<i data-skin="'+chain[i].skin+'"></i>':'<i></i>').join('');
 $('launch').hidden=landed;$('actions').hidden=!landed;$('next').hidden=end;
 $('pass').textContent=end?'Share the run ↗':'Pass the tin ↗';
 $('again').disabled=!chain.length||mode==='fly';$('skins').hidden=!aiming;
 $('copy').hidden=true;$('launch').disabled=!aiming;
 $('launch').textContent=aiming?'Launch duck':inbox||queue.length?'Opening tin…':'In flight…';
 $('hint').textContent=aiming?(miss?'Splash! Keep your earlier jumps. Tap when the dots touch a spring.':state.i?'Your turn. Land on the wide spring for 1 or chain the gold stars for '+(3+state.streak)+'.':'Tap when the dots reach a spring. The wide one scores 1. The star scores 3.'):landed?(end?'Eight jumps! Send the whole ride to your crew.':(state.streak?'Star landing! +'+(state.streak+2):'Safe landing! +1')+' · Pass your exact landing to a friend or keep playing.'):'Watch where the wheels land.';
 for(const b of $('skins').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.skin===skin);
}
function launch(a,theme=skin){
 if(mode!=='aim')return;
 mode='fly';elapsed=0;shot={...plan(state,a),skin:theme};ui();
}
function replay(parts,received){
 state=initial();chain=[];miss=false;queue=[...parts];inbox=received&&queue.length>0;mode='aim';elapsed=0;
 if(queue.length){const x=queue.shift();launch(x.a,x.skin)}else ui();
}
function tick(dt){
 clock+=dt;elapsed+=dt;
 if(mode==='fly'&&elapsed>=shot.duration+.36){
  elapsed=0;miss=shot.hit<0;
  if(!miss){state=finish(state,shot);chain.push({skin:shot.skin,a:shot.a,w:shot.pads[shot.hit].w})}
  mode='aim';
  if(queue.length){const x=queue.shift();launch(x.a,x.skin);return}
  if(!miss&&!inbox||state.i===8)mode='landed';
  inbox=false;ui();
 }
}
function draw(){
 const flying=mode==='fly',s=state;
 aim=Math.round(48+46*Math.sin(elapsed*(2.2+.13*s.i)-.45));
 const p=flying?shot:plan(s,aim),theme=flying?p.skin:skin;
 const t=flying?Math.min(elapsed,p.duration):0;
 const after=flying?Math.max(0,elapsed-p.duration):0,land=p.pads[p.hit];
 const shift=land&&after?(land.x-115)*(.5-.5*Math.cos(Math.PI*Math.min(1,after/.36))):0;
 art.scene(c,clock,s.i*300+shift);
 c.save();c.translate(-shift,0);
 if(mode!=='landed'){
  for(const [j,d]of p.pads.entries()){
   art.pad(c,d.x,d.y,d.w,theme,0,false);
   if(j===1&&!(land===d&&after))art.star(c,d.x,d.y-58+4*Math.sin(clock*4),clock);
  }
 }
 art.pad(c,115,s.y,chain.at(-1)?.w||145,chain.at(-1)?.skin??skin,mode==='aim'?(aim-50)*.002:0,false);
 if(mode==='aim'){
  for(let k=1;k<=20;k++){
   const dot=p.point(k*p.duration/20);
   c.beginPath();c.arc(dot.x,dot.y, k===20?9:4.2,0,Math.PI*2);
   c.fillStyle=k===20?'#ffde53':'#fff';c.strokeStyle='#18405e';c.lineWidth=2.2;c.fill();c.stroke();
  }
 }
 const pos=p.point(t);
 if(!after||land)art.rider(c,pos.x,pos.y,flying&&p.hit===1?Math.PI*2*t/p.duration:0,clock);
 if(after)for(let j=0;j<16;j++){
  c.fillStyle=land?['#e53f47','#ffd74d','#88d077','#895ec7'][j%4]:'#e0ffff';
  c.fillRect(pos.x+Math.cos(j*3)*after*310,pos.y-20-(210+j*23)*after+850*after*after,7,11);
 }
 c.restore();
 if(mode==='landed')art.box(c,453,283,221,chain.at(-1).skin,clock);
}
function openRun(){replay(decode(location.hash.startsWith('#run=')?location.hash.slice(5):''),true)}
function play(){if(mode==='aim')launch(aim)}
$('launch').onclick=play;canvas.onpointerdown=play;
$('skins').onclick=e=>{const b=e.target.closest('button');if(b){skin=Number(b.dataset.skin);ui()}};
$('again').onclick=()=>replay(chain,false);
$('reset').onclick=()=>{history.replaceState(null,'',location.href.split('#')[0]);replay([],false)};
$('next').onclick=()=>{mode='aim';elapsed=0;ui()};
$('pass').onclick=async()=>{
 const link=(location.protocol==='file:'?'https://callumtc.github.io/play-shelf-7q4m/Play/tin.html':location.href.split('#')[0])+'#run='+encode();
 $('url').value=link;$('copy').hidden=false;
 $('notice').textContent='Select this link to copy it.';
 try{await navigator.clipboard.writeText(link);$('notice').textContent='Copied! Send this link to pass the tin.'}
 catch{$('url').focus();$('url').select();$('notice').textContent='Copy the selected link to pass the tin.'}
};
$('url').onclick=e=>e.target.select();
window.addEventListener('hashchange',openRun);
openRun();let last=performance.now();
function frame(now){tick(Math.max(0,Math.min(.05,(now-last)/1000)));last=now;draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
