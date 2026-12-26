'use strict';
const $=k=>document.getElementById(k), byId=id=>BOOK.games.find(g=>g.id===id);
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pairs=TRIALS.pairs, games=['245','246','247'].map(byId);
const copy=[
 ['Pull once to toss a cake. Bank it off the bell and send the next throw to a friend.','A playable handoff','A second browser can replay the shot and take the next turn. Try changing the ending with the spring-loaded prop.','Guests can perform the best gags for free. Will enough of them ever want to direct their own scene?'],
 ['Give a bowling ball’s flight to a bathtub. Your exit angle becomes a friend’s opening shot.','237 of 441 setups changed','With the same timing and tub position, switching the incoming pass changed the second room’s outcome in 54% of the test grid.','One person can host both kits for the crew. Friends may be happy to play without ever buying their own.'],
 ['Steal the mask at the cyan flash. Dodge as the giant charges through the lock.','169 of 200 bot wins','Timed rescues won 169 fresh starts. Keeping one carrier won 43. Constant tapping won none. These were scripted runs.','Reading the rescue window on a phone is hard. A crew that lets bots handle it has less reason to invite friends.']
];
$('tests').innerHTML=games.map((g,j)=>{
 const [intro,result,proof,risk]=copy[j],href=g.trial.play+'/index.html';
 return `<article id="play-${g.id}"><a class="visual" href="${href}" aria-label="Play ${e(g.title)}"><img src="../Previews/${g.id}.webp" alt="${e(g.alt)}"><span class="score">${g.grade} <em>${g.score}</em></span></a>
 <div class="body"><div class="meta"><span>${['Early pick','Early pick','Horror experiment'][j]}</span><span>${['Pass & play','Stunt relay','Solo or two players'][j]}</span></div><h2>${e(g.title)}</h2>
 <p class="what">${intro}</p><div class="measure"><strong>${result}</strong><p>${proof}</p></div><p class="caution"><b>Biggest risk</b> · ${risk}</p>
 <div class="buttons"><a class="ink" href="${href}">▶ Play now</a><a href="../index.html#${g.id}">Pitch ↗</a><a href="#${g.trial.key}">Versions</a></div></div></article>`
}).join('');
const axes={market:'Market',spend:'Spend',viral:'Viral',gameplay:'Play'};
function more(v){
 const d=v.design;
 return `<details><summary>Full pitch, offer and test</summary>${[['First minute',d.round],['Returning',d.progress],['Sharing',d.spread],['Purchase proposal',d.shop],['Main risk',d.risk],['Test',d.kill]].map(([a,t])=>`<p><b>${a}</b> · ${e(t)}</p>`).join('')}<p><b>Titles</b> · ${d.alts.map(e).join(' · ')}</p></details>
 <details><summary>24 archived critic notes</summary>${v.votes.map((panel,i)=>`<p><b>Panel ${i+1}</b></p>${Object.entries(panel).map(([a,votes])=>votes.map(([score,note])=>`<p><b>${axes[a]} ${score}</b> · ${e(note)}</p>`).join('')).join('')}`).join('')}</details>
 <details><summary>Rival games</summary>${d.rivals.map(x=>`<p><a href="${e(x.url)}" target="_blank" rel="noopener">${e(x.name)} ↗</a> · ${e(x.overlap)} ${e(x.difference)}</p>`).join('')}</details>`;
}
function drawPair(k){
 const v=pairs[k],g=byId(v.id);$('choose').value=k;
 const diff=v.current-v.old;
 const panel=rev=>{
  const alt=v.main===rev;
  const images=alt?[0,1,2].map(n=>'Art/'+k+'-'+n+'.webp'):['../Previews/'+g.id+'.webp','../Views/'+g.id+'-board.webp','../Views/'+g.id+'-story.webp'];
  const d=alt?v.design:g;
  return `<div><div class="gallery">${images.map((url,i)=>`<a target="_blank" rel="noopener" href="${url}"><img alt="${e(d.title)} · ${['Cover','Play','Payoff'][i]}" src="${url}"></a>`).join('')}</div>
  <div class="pad"><span class="mark">${rev?'Rewrite':'First version'}　${rev?v.currentGrade+' '+v.current:v.oldGrade+' '+v.old}</span>
  <h3>${e(d.title)}</h3><p>${e(d.hook)}</p><p><b>Risk</b> · ${e(alt?d.risk:g.challenge?.downside||g.critics[g.weakest].note)}</p>
  ${alt?more(v):`<a class="link" href="../index.html#${g.id}">Full gallery card ↗</a>`}</div></div>`
 };
 $('pair').innerHTML=`<div class="strip"><b class="${diff>0?'up':diff<0?'down':'same'}">${diff>0?'+':''}${diff} ${Math.abs(diff)===1?'point':'points'}</b><b>${v.oldGrade} ${v.old} → ${v.currentGrade} ${v.current}</b><b>№ ${v.id}</b></div>
 <div class="compare">${panel(false)}${panel(true)}</div>`;
}
for(const [k,v]of Object.entries(pairs))$('choose').add(new Option(v.newTitle+'  ·  '+v.old+' → '+v.current,k));
function route(){
 const k=location.hash.slice(1),key=Object.hasOwn(pairs,k)?k:Object.hasOwn(pairs,k.slice(1))&&k[0]==='r'?k.slice(1):'show';
 drawPair(key);
 if(k&&k!=='evidence'&&!k.startsWith('play-'))$('changes').scrollIntoView();
 else if(k==='evidence')$('evidence').scrollIntoView();
}
$('choose').onchange=()=>{location.hash=$('choose').value};
window.addEventListener('hashchange',route);
$('offers').innerHTML=games.map(g=>`<div class="offer"><h3>${e(g.title)}</h3>${TRIALS.shops[g.trial.key].map(r=>`<a href="${e(r.url)}" target="_blank" rel="noopener">${e(r.name)} ↗<span>${e(r.offer)} · ${r.price} Robux</span></a>`).join('')}</div>`).join('');
$('send').onclick=async()=>{
 const u=location.protocol==='file:'?'https://callumtc.github.io/play-shelf-7q4m/#list=245,246,247':new URL('../#list=245,246,247',location.href).href;
 try{await navigator.clipboard.writeText(u);$('copyState').textContent='Link copied'}
 catch{$('url').hidden=false;$('url').value=u;$('url').select();$('copyState').textContent='Copy the selected link'}
};
route();
