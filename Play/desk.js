'use strict'
const DATA=window.PLAY_SHELF, ideas=DATA.ideas, index=new Map(ideas.map(s=>[s.id,s])), priv=DATA.private
const $=s=>document.getElementById(s), esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))
const fmt=n=>Number(n).toLocaleString('en-GB')
const symbols={
  home:'M3 5a2 2 0 0 1 2-2h5v7H3zM14 3h5a2 2 0 0 1 2 2v5h-7zM3 14h7v7H5a2 2 0 0 1-2-2zM14 14h7v5a2 2 0 0 1-2 2h-5z',
  compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M7.8 16.2l2.8-5.6 5.6-2.8-2.8 5.6z',
  game:'M9 6h6c3.5-.5 4.4.4 5.4 4l1.2 5.1c.7 3.2-1.5 5.2-3.7 3.4L15 16H9l-2.9 2.5c-2.2 1.8-4.4-.2-3.7-3.4L3.6 10C4.6 6.4 5.5 5.5 9 6ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
  loop:'M20 5v5h-5M4 19v-5h5M5 8a8 8 0 0 1 14.8 1M4.2 15A8 8 0 0 0 19 16',
  chart:'M3 17l7-7 4 4 7-8m-6 0h6v6',
  save:'M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z',
  play:'M6 4.8q0-1.8 1.5-.9l12 7.2q1.5.9 0 1.8l-12 7.2Q6 21 6 19.2Z',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15.8 15.8l5 5',
  next:'M5 12h14m-6-6 6 6-6 6',
  left:'M19 12H5m6-6-6 6 6 6',
  select:'M4 7h15l-3-3m3 13H4l3 3',
  star:'M12 3l2.6 6 6.4 3-6.4 2.5L12 21l-2.6-6.5L3 12l6.4-3z',
  filter:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.3',
  x:'M6 6l12 12M6 18L18 6',
  more:'M6 9l6 6 6-6',
  share:'M10 13a4.5 4.5 0 0 0 6 .1l4-4a4.6 4.6 0 0 0-6.5-6.5l-2.3 2.3M14 11a4.4 4.4 0 0 0-6-.1l-4 4a4.6 4.6 0 0 0 6.5 6.5l2.3-2.3',
  check:'M4 12l5 5L20 6',
  spark:'M4 18v-4m5 4V8m5 10V4m5 14V9',blind:'M4 4l16 16M2 12s4-7 10-7q6 0 10 7l-3 4M5 8l-3 4q4 7 10 7l4-.7M10 10a3 3 0 0 0 4 4',
  ext:'M5 19 19 5M7 5h12v12', plus:'M4 12h16m-8-8v16',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="i"><path d="'+symbols[k]+'"'+(k==='play'?' fill="currentColor"':'')+'/></svg>'
const norm=s=>String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()
const slugs=a=>[...new Set(a.filter(i=>index.has(i)))]
const storeKey=priv?'play-shelf/workshop/':'play-shelf/home/'
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function keep(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{notify('Saved on this page for this visit.')}}
const array=k=>{const a=read(k,[]);return Array.isArray(a)?a:[]}
const oldSaved='play-shelf:roblox:v1',studioSaved='playshelf:trials:1'
const saved=new Set(slugs([...array(storeKey+'saved'),...priv?[]:[...array(oldSaved),...array(studioSaved)]]))
let versus=slugs(array(storeKey+'vs')).slice(0,3),blind=read(storeKey+'blind',false),feedback=read(storeKey+'votes',{}),scene=0,route='home',batch=20,sortBy='curated',genre='',filter='',phrase='',onlyGrade='',list=[],activeTab='game',selected=null
const heroCopy={
 b061:['#2c1c32','Launch from the moving cart. Can you ring one bell with the cart and the other with your flying driver?','Physics'],
 k051:['#182238','Crash your first car into a rail. Use the wreck to launch your next one.','Physics'],
 e071:['#382136','Build a bedroom for movie night. Watch guests pile in and try to reach the popcorn.','Social building'],
 r162:['#112e27','Buy a ride-on. Your clone takes your old mower and cuts the second lawn beside you.','Machinery'],
 e102:['#122439','Turn a machine the size of a desk into a tower that powers the skyline.','Machinery'],
 b113:['#231945','Paint the stands. Watch thousands of fans flip their cards in the order you painted.','Creative sim'],
}
const tabs=[['home','compass',priv?'Workshop':'Discover'],['playable','game','Arcade'],['upgrades','spark','Upgrades'],['revisions','loop','Reworks'],['charts','chart','Trends']]
function nav(){
 $('routes').innerHTML=tabs.map(([i,s,t])=>'<a href="#'+i+'" '+(route===i||i==='home'&&['find','browse','collection','recent','physics-games'].includes(route)?'aria-current="page"':'')+'>'+ic(s)+t+'</a>').join('')
 $('savedtop').innerHTML=ic('save')+'<span>Shortlist</span>'+(saved.size?'<b>'+saved.size+'</b>':'')
 $('savedtop').toggleAttribute('aria-current',route==='saved')
 $('searchlabel').innerHTML=ic('search')
}
function feat(){
 const spot=$('spotlight'), id=DATA.hero[scene],g=index.get(id)
 if(!g||route!=='home'||phrase||genre||onlyGrade||filter){spot.hidden=true;return}
 spot.hidden=false
 const [tint,copy,group]=heroCopy[id]||['#202139',g.hook,g.genre]
 spot.dataset.game=id
 spot.style.setProperty('--tint',tint)
 spot.innerHTML='<img fetchpriority="high" class="heroart" width="1000" height="562" alt="" src="'+g.art+'"><div class="veil"></div>'+
 '<div class="feature"><span class="overline">'+ic('star')+' Spotlight &nbsp;/&nbsp; '+group+'</span><h1 aria-live="polite">'+esc(g.title)+'</h1><p>'+esc(copy)+'</p>'+
 '<div class="group">'+(g.demo?'<button class="btn lime" data-play="'+id+'">'+ic('play')+'Play now</button>':'')+'<a class="btn '+(g.demo?'ghost':'lime')+'" href="#idea/'+id+'">'+ic('info')+'View idea</a></div></div>'+
 '<div class="nextrow"><div class="pages">'+DATA.hero.map((i,j)=>'<button aria-label="See '+esc(index.get(i).title)+'" aria-pressed="'+(j===scene)+'" data-slide="'+j+'"></button>').join('')+'</div>'+
 '<button id="prev" class="round" aria-label="Previous featured game">'+ic('left')+'</button><button id="next" class="round" aria-label="Next featured game">'+ic('next')+'</button></div>'
}
function action(g,mode){
 const save=mode==='save',on=save?saved.has(g.id):versus.includes(g.id),label=(save?(on?'Unsave ':'Save '):'Compare ')+g.title
 return '<button class="round" data-'+mode+'="'+g.id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-pressed="'+on+'">'+ic(save?'save':'select')+'</button>'
}
function grade(g){return blind?'':'<span class="grade '+(g.score>=77?'':g.score>=65?'b':'m')+'">'+esc(g.grade)+' '+g.score+'</span>'}
function card(g){
 return '<article class="card" data-card="'+g.id+'"><div class="artwrap"><a class="tile" href="#idea/'+g.id+'" aria-label="View '+esc(g.title)+'"><img loading="lazy" width="1000" height="562" src="'+g.art+'" alt="">'+
 '</a><div class="meta">'+(g.demo?'<button class="flag play" type="button" data-play="'+g.id+'" aria-label="Play '+esc(g.title)+'">'+ic('play')+'Play</button>':'<span></span>')+(g.hot?'<span class="flag hot" title="Related Up-and-Coming game rose since 26 December">'+ic('chart')+'</span>':'')+'</div>'+
 '<div class="tools">'+action(g,'compare')+action(g,'save')+'</div></div>'+
 '<div class="rate">'+grade(g)+esc(g.genre)+(g.kind==='revision'?' · Revised':g.status==='Archive'?' · Archive':!blind&&g.status==='Hold'?' · On hold':'')+'</div>'+
 '<h3><a href="#idea/'+g.id+'">'+esc(g.title)+'</a></h3><p class="copy">'+esc(g.hook)+'</p></article>'
}
function goSlide(n,focus){
 scene=(n+DATA.hero.length)%DATA.hero.length;feat()
 if(focus) document.querySelector(focus)?.focus({preventScroll:true})
}
$('spotlight').addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 if(btn.id==='next')goSlide(scene+1,'#next')
 if(btn.id==='prev')goSlide(scene-1,'#prev')
 if(btn.hasAttribute('data-slide'))goSlide(Number(btn.dataset.slide),'[data-slide="'+btn.dataset.slide+'"]')
})


const PUBLIC=DATA.origin
const routesMenu={upgrades:'Upgrades',read:'Picture test',home:'Studio picks',playable:'Arcade',charts:'Trends',revisions:'Reworks',saved:'Your shortlist',vs:'Compare',list:'Shared shortlist',collection:'All ideas',find:'Search results',methods:'How it works',results:'Playtest choices'}
const navHeader=(tag,name,copy,buttons='')=>`<div class="pageTitle"><div><div class="overline">${esc(tag)}</div><h1>${esc(name)}</h1><p>${esc(copy)}</p></div>${buttons?'<div class="group">'+buttons+'</div>':''}</div>`
const pill=(key,value,label,on)=>`<button class="chip" data-${key}="${esc(value)}" aria-pressed="${on}">${label}</button>`
const many=(count,singular,pl=singular+'s')=>fmt(count)+' '+(count===1?singular:pl)
const groups={
 'Physics':/ragdoll|physics|gravity|swing|fling|slide|marble|destruction|crash|launch|wreck|crushing|smash|bounce|tumble|impact|stunt/,
 'Simulators':/machinery|simulat|driving|factory|job|repair|restor|farming|shop|sim |crew|business|machine|mow|tycoon|delivery|reactor/,
 'Social':/social|party|fashion|co.?op|identity|horror|friendship|roleplay|boutique|classroom|kinship|cozy/,
 'Collecting':/collect|troph|creature|monster|animal|evol|rarity|pet |claw|swarm|fishing|hatch/,
 '+1 & idle':/\+1|\+ 1|clicker|increment|idle|evol|rebirth|afk|superpower/,
 'Action':/action|combat|shoot|defense|rescue|arena|battle|racing|competitive|attack|sports|obby/,
 'Horror':/horror|haunt|ghost|escap|creepy|anomaly|impostor|scary|monster/,
 'Delivery':/deliver|postman|taxi|truck|cargo|parcel|courier|freight/,
 'Building':/simulat|tycoon|puzzle|design|craft|create|build|mak(e|ing)|construct|sandbox|architect|room|paint/
}
const trialList=ideas.filter(g=>g.demo)
const studioList=ideas.filter(g=>g.kind==='studio')
const fresh=DATA.fresh.map(id=>index.get(id)).filter(Boolean)
const activeRows=priv?ideas:[...fresh.filter(q=>q.status!=='Hold'),...studioList,...ideas.filter(s=>s.kind==='classic'&&s.status==='Earlier pick')]
let showFilters=false,returnPage='#home',modalOrigin=null
for(let g of ideas){
 const loose=[g.title,g.formula,g.genre,g.keywords,...g.titles,g.status].filter(Boolean).join(' ')
 g.search=norm(loose+' '+g.hook+' '+[g.contrast,g.preview?.name,g.preview?.cta,g.proof?.tag,...(g.early||[]).map(s=>s.label),...(DATA.period||[]).filter(s=>s.idea===g.id).map(s=>s.label),...DATA.studies.filter(s=>s.id===g.id).map(s=>s.source),...(g.rivals||[]).map(s=>s.title),...(g.climb||[]).flat(),g.demo?'playable demo':'',g.hot?'trending':''].join(' '))
 g.facets=Object.entries(groups).filter(([k,r])=>r.test(norm(loose+' '+g.hook))).map(([k])=>k)
 if(g.genre==='Physics'||['k031','b061','e142','k051','b151'].includes(g.id))g.facets=[...new Set(['Physics',...g.facets])]
}
const official=(url,title,cls='out')=>{try{let h=new URL(url);if(h.protocol==='https:')return `<a href="${esc(h.href)}" target="_blank" rel="noopener noreferrer" class="${cls}">${esc(title)} ${ic('ext')}</a>`}catch{}return esc(title)}
const rowsFor=()=>{
 const all=route==='saved'?Array.from(saved,g=>index.get(g)):route==='list'?list.map(k=>index.get(k)):route==='playable'?trialList:route==='collection'||route==='find'||(route==='home'&&['closed','old','new','growth'].includes(filter))?ideas:activeRows
 let data=all.filter(Boolean)
 if(route==='home'&&!priv&&!genre&&!filter&&!onlyGrade&&sortBy==='curated')data=data.filter(g=>g.id!==DATA.hero[0])
 let word=norm(phrase)
 if(word){
  let terms=word.split(/\s+/)
  data=data.filter(g=>terms.every(x=>g.search.includes(x))||g.id===word)
  const relevance=g=>g.id===word?6:norm(g.title)===word?5:norm(g.title).includes(word)?4:g.titles.some(n=>norm(n).includes(word))?3:norm(g.genre).includes(word)?2:0
  data.sort((a,b)=>relevance(b)-relevance(a))
 }
 if(genre)data=data.filter(g=>g.facets.includes(genre))
 if(onlyGrade)data=data.filter(g=>g.grade===onlyGrade)
 if(filter)data=data.filter(g=>filter==='new'?DATA.fresh.includes(g.id):filter==='growth'?!!g.upgradeArt:filter==='test'?g.status==='Build a slice':filter==='trending'?g.hot:filter==='demo'?g.demo:filter==='closed'?g.status==='Hold'||g.status==='Archive':filter==='old'?g.kind==='classic':filter==='high'?g.score>=77:g.status==='Paper test')
 const scoring=(g,key)=>{let a=g.axes?.[key]||[];return a.length?a.reduce((s,x)=>s+x,0)/a.length:-1}
 if(sortBy!=='curated')data.sort((a,b)=>sortBy==='title'?a.title.localeCompare(b.title):sortBy==='rating'?b.score-a.score:scoring(b,sortBy)-scoring(a,sortBy)||b.score-a.score)
 return data
}
const stamp=(v,choices)=>choices.map(([k,t])=>`<option value="${esc(k)}"${v===k?' selected':''}>${esc(t)}</option>`).join('')
const smallLabel=(label,key,opts,v)=>`<label class="drop"><span>${esc(label)}</span><select id="${key}">${stamp(v,opts)}</select>${ic('more')}</label>`
const blindButton=()=>`<button data-blind class="btn ${blind?'lime':'soft'}" aria-pressed="${blind}">${ic('blind')}${blind?'Show grades':'Hide grades'}</button>`
const shareButton=()=>`<button class="btn lime" data-share-list>${ic('share')}${priv?'Copy titles':'Share list'}</button>`
function trialStrip(){
 if(blind||phrase||genre||filter||onlyGrade)return ''
 const games=['b061','b081','e142','e102'].map(id=>index.get(id)).filter(g=>g?.proof)
 if(!games.length)return ''
 return `<section class="trial-line"><div class="line"><h3>What changed after the upgrade?</h3><span class="counter">Interactive</span></div>
 <div class="try-strip">${games.map(g=>`<a href="#idea/${g.id}/build"><img loading="lazy" src="${esc(g.art)}" alt=""><span><b>${esc(g.proof.tag)}</b><small>${esc(g.title)}</small></span>${ic('next')}</a>`).join('')}</div></section>`
}
function movePanel(g){
 const q=g.proof
 if(!q||blind)return ''
 return `<section class="outcomes" data-check="${g.id}">
  <div class="move-head"><div><span class="overline">${esc(q.tag)} · Browser test</span><h3>${esc(q.title)}</h3></div>
    <a class="btn lime" href="#try/${g.id}">${ic('play')}Play</a></div>
  <p>${esc(q.caption)}</p>
  <div class="move-lab"><div class="move-controls">${q.controls.map(({label,opts},i)=>`<div role="group" aria-label="${esc(label)}" class="move-row"><b>${esc(label)}</b>
   <div>${Object.entries(opts).map(([key,value],j)=>`<button type="button" data-pick="${key}" data-row="${i}" aria-pressed="${!j}">${esc(value)}</button>`).join('')}</div>
   </div>`).join('')}</div>
   <div class="move-output" aria-live="polite" aria-atomic="true"></div>
  </div>
  <div class="move-learn"><p>${esc(q.explain)}</p>${q.example?`<a class="small-link" href="${esc(q.example)}">${ic('play')}${g.id==='t39'?'Race this fleet':g.id==='c40'?'Try this pair':'Face this shared set'}</a>`:''}</div>
  <details><summary>How we checked ${ic('more')}</summary>
    <p>${esc(q.again)}</p><p><b>Still to test with players</b> ${esc(q.action)}</p>
  </details>
  <small>Scripted results from the game code. No player sessions or sales measured.</small>
 </section>`
}
function bindMoves(g,container){
 const card=container.querySelector('.outcomes')
 if(!card||!g.proof)return
 const q=g.proof
 function paint(){
  const code=Array.from(card.querySelectorAll('button[aria-pressed=true]'),b=>b.dataset.pick).join('')
  card.querySelector('.move-output').innerHTML=q.rows[code].map((res,i)=>`<article class="move-result ${res.ok?'solved':''}">
   <span>${esc(q.situations[i])}</span><b>${esc(res.label)}</b>
   <div class="move-slots" aria-hidden="true">${res.marks.map(n=>`<i class="${n?'hit':''}"></i>`).join('')}</div><small>${esc(res.detail)}</small>
   </article>`).join('')
 }
 card.querySelector('.move-controls').onclick=e=>{
  const b=e.target.closest('button[data-pick]');if(!b)return
  b.parentNode.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(b===other)))
  paint()
 }
 paint()
}

function listScreen(){
 let page='',buttons='',title=routesMenu[route]||'Games',focus=route==='home'
 const arr=rowsFor(),count=arr.length
 if(route==='playable'){
  page=navHeader('Play before you score','Arcade',priv?'Browser sketches include private tests. The full designs describe what could come next.':'Short browser tests of one choice. Try a test, mark whether you would play again, then share your verdicts.',blindButton()+(!priv&&Object.keys(feedback).length?'<button class="btn soft" data-results>'+ic('share')+'Share reactions</button>':''))
  page+=fieldLead('arcade')+trialStrip()+routeBanner()
  title='Pick a test'
 }else if(route==='saved'||route==='list'){
  const self=route==='saved'
  page=navHeader(self?'Saved on this device':'From a shared link',title,self?'Use the two arrows on any card to compare up to three designs.':'Your own shortlist is unchanged. Save the ones you like.',count?shareButton()+(self?'':'<button class="btn soft" data-save-group>'+ic('save')+'Save all</button>'):'')
  title=self?'Saved ideas':'Selected ideas'
 }else if(route==='home'){
  page+=fieldLead('lead')
  title=priv?'Private workshop':'Studio picks'
  buttons=priv?'<a class="small-link" href="#methods">Sources '+ic('next')+'</a>':'<a class="small-link" href="#collection">All '+ideas.length+' designs '+ic('next')+'</a>'
 }else if(route==='collection'){
  title=priv?'Full workshop':'All designs'
  buttons=priv?'':'<a class="small-link" href="library.html#gallery">Original tools '+ic('ext')+'</a>'
 }else if(route==='find')buttons='<button class="small-link" data-clear>Clear search '+ic('x')+'</button>'
 $('page').innerHTML=page
 const filters=['',...Object.keys(groups)]
 const restrict=arr.length>0&&(route==='saved'||route==='list')&&!showFilters
 const cleanSlate=!(genre||filter||onlyGrade||phrase)
 const barshow=!restrict&&!(count===0&&cleanSlate&&route==='saved')
 const showCount=!focus||!cleanSlate||priv
 $('bar').innerHTML=`<div class="line"><div class="byline"><h2>${esc(title)}</h2>${showCount?'<span class="counter" role="status">'+fmt(count)+'</span>':''}</div>${buttons}</div>`+
 (barshow?`<div class="barrow">
 <div class="filters" aria-label="Idea types">${filters.map(t=>pill('genre',t,esc(t||(!focus||priv?'All':'All picks')),genre===t)).join('')}</div>
 <button class="chip" id="tune" aria-expanded="${showFilters}" aria-pressed="${showFilters||Boolean(onlyGrade||filter||sortBy!=='curated')}">${ic('filter')} Filter${filter||onlyGrade?' •':''}</button></div>`:'')+
 (showFilters&&barshow?`<div class="filtertray">
 ${smallLabel('Show','narrow',[['','Everything'],['new','Finalists'],['growth','Upgrade art'],['test','First builds'],['demo','Playable'],['trending','Rising reference'],['high','A and up'],['paper','On paper'],['closed','Hold or archive'],...priv?[]:[['old','Original 315']]],filter)}
 ${smallLabel('Grade','gradeFilter',[['','Any grade'],...['S+','S','A','B','C','D','F'].filter(k=>ideas.some(g=>g.grade===k)).map(k=>[k,k])],onlyGrade)}
 ${smallLabel('Order by','sorter',[['curated','Editor order'],['rating','Lowest panel grade'],['Progression','Visible growth'],['Paid value','Paid value'],['Return','Return potential'],['Build','Feasibility'],['Social','Social appeal'],['title','Name A–Z']],sortBy)}
 ${route!=='playable'?blindButton():''}<button class="chip" data-clean>Reset</button></div>`:'')
 $('grid').innerHTML=arr.slice(0,batch).map(card).join('')
 const seen=Math.min(count,batch)
 $('bottom').innerHTML=count>seen?`<button class="btn soft" id="loadmore">${ic('plus')}Show ${Math.min(20,count-seen)} more</button><p class="tiny">${seen} of ${count} designs</p>`:count? (focus&&!priv?'<a href="#collection" class="small-link">Open the full collection '+ic('next')+'</a>':''):`<section id="zero" class="blank"><h2>${route==='saved'&&!saved.size?'Your shortlist is empty':'No matching designs'}</h2><p>${route==='saved'&&!saved.size?'Use the bookmark on a game to save it here.':'Try a different title, mechanic or genre.'}</p><button class="btn soft" data-clear>${ic('loop')}Back to picks</button></section>`
 if(genre)requestAnimationFrame(()=>{const el=document.querySelector('[data-genre][aria-pressed=true]');if(el)el.parentElement.scrollLeft=Math.max(0,el.offsetLeft-el.parentElement.offsetLeft-12)})
 if(route==='playable')for(let el of $('grid').children){
  const which=el.dataset.card
  el.querySelector('.tile').href='#try/'+which
  const vote=feedback[which]
  if(['again','maybe','pass'].includes(vote))el.querySelector('.rate').insertAdjacentHTML('beforeend','<span class="myVote">'+ic('check')+vote+'</span>')
 }
}
function tools(){
 const d=$('dock')
 d.hidden=!versus.length||!['home','saved','list','collection','playable','find'].includes(route)||$('sheet').open
 if(!d.hidden)d.innerHTML=`<div class="avatars">${versus.map(k=>`<button aria-label="Remove ${esc(index.get(k).title)} from comparison" data-compare="${k}"><img alt="" src="${index.get(k).art}"></button>`).join('')}</div><button class="btn lime" data-do-compare ${versus.length<2?'disabled':''}>${versus.length===1?'Pick one more':'Compare '+versus.length}</button><button class="round" data-clear-pair aria-label="Cancel comparison">${ic('x')}</button>`
}
function updateSaved(){
 keep(storeKey+'saved',[...saved].filter(k=>priv||!['classic','studio'].includes(index.get(k)?.kind)))
 if(!priv){
  keep(oldSaved,[...saved].filter(k=>index.get(k)?.kind==='classic'))
  keep(studioSaved,[...saved].filter(k=>index.get(k)?.kind==='studio'))
 }
 nav()
 for(let b of document.querySelectorAll('[data-save]')){
  const id=b.dataset.save,is=saved.has(id);b.setAttribute('aria-pressed',String(is))
  if(!index.has(id))continue
  const msg=(is?'Unsave ':'Save ')+index.get(id).title
  b.title=msg;b.setAttribute('aria-label',msg)
 }
 if(route==='saved')listScreen()
}
function clearFields(){onlyGrade=genre=filter='';sortBy='curated';batch=20;showFilters=false}
function compareOne(id){
 if(!index.has(id))return
 if(versus.includes(id))versus=versus.filter(k=>k!==id)
 else if(versus.length===3){notify('Pick up to three. Remove one to swap it.');return}
 else versus.push(id)
 keep(storeKey+'vs',versus)
 for(let b of document.querySelectorAll('[data-compare]'))b.setAttribute('aria-pressed',String(versus.includes(b.dataset.compare)))
 tools()
 if(route==='vs'&&!$('sheet').open)location.hash=versus.length>1?'vs/'+versus.join(','):'home'
 if($('sheet').open&&versus.length)notify(many(versus.length,'game')+' selected for comparison.')
}


const labelDate=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const utc=t=>new Date(t).toISOString().slice(11,16)+' UTC'
const compact=v=>v==null?'—':Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:1}).format(v)
const gameLink=p=>'https://www.roblox.com/games/'+p
const datesNote='28 Dec 2026 · Global, all devices'
const block=(title,body,style='')=>body?`<section class="textblock ${style}"><h3>${esc(title)}</h3><p>${esc(body)}</p></section>`:''
const tags=(a,style='')=>`<div class="tagrow ${style}">${a.map(s=>'<span>'+esc(s)+'</span>').join('')}</div>`
const dataRow=(title,note,nums)=>`<div class="statrow"><span>${esc(title)}<small>${esc(note)}</small></span><b>${esc(nums)}</b></div>`
const mean=a=>a?.length?Math.round(a.reduce((n,s)=>n+s,0)/a.length):null
const stop=g=>g.veto||g.editorial||g.fatal||g.test
const levels=g=>!g.climb?'':`<div class="climb"><div class="line"><h3>Visible upgrades</h3><small>Proposed progression</small></div>
 ${g.upgradeArt?'<img src="'+g.upgradeArt+'" width="1320" height="742" alt="'+esc(g.climb.map(t=>t.join('. ')).join(' → '))+'">':''}
 <ol>${g.climb.map(([heading,why],i)=>`<li><span>0${i+1}</span><b>${esc(heading)}</b><small>${esc(why)}</small></li>`).join('')}</ol>
</div>`
function ratingRows(g,keys){
 if(!g.axes||blind)return''
 return `<div class="ratingRows">${(keys||Object.keys(g.axes)).map(t=>{
   const raw=g.axes[t];if(!raw?.length)return ''
   const lo=Math.min(...raw),hi=Math.max(...raw),avg=mean(raw)
   return `<div class="axis" title="${esc(t)} · ${raw.join(' / ')}"><span>${esc(t)}</span><span class="track" role="img" aria-label="${esc(t)} ${avg} out of 100, reviewer range ${lo} to ${hi}"><i style="width:${lo}%"></i>${lo!==hi?`<u style="left:${lo}%;width:${hi-lo}%"></u>`:''}<b style="left:${avg}%"></b></span><strong>${avg}</strong></div>`
  }).join('')}</div>`
}
const graphHint=g=>g.axes&&!blind?`<p class="tiny">${g.kind==='classic'?'Original reviewers’ averages.':'Dots show the mean. The lighter band spans the reviewers’ scores.'} AI judgements out of 100. No player metrics.</p>`:''
function criticism(g){
 if(blind)return `<div class="blank"><h3>Grades are hidden</h3><p>See the trial first, or reveal the reviews.</p>${blindButton()}</div>`
 const r=g.ratings
 return `<div data-critic>
 ${g.veto?block('Overlap review',g.veto+(g.original?' Earlier panel floor was '+g.original+'.':''),'red'):''}
 <div class="scorepair">
 <div><span class="overline">Design grade</span><div class="biggrade">${esc(g.grade)} <span>${g.score}<i>/100</i></span></div>
 ${r?`<div class="summarybars">${r.map((q,i)=>`<div>${dataRow('Panel '+(i+1),'Commercial '+q.cash+' · Practical '+q.build,q.grade+' '+q.score)}<div class="track"><i style="width:${q.score}%"></i></div></div>`).join('')}</div><p class="tiny">The lower overall score stands. A close competitor can lower it further.</p>`:g.oldPanels?`<p>Earlier panels · ${esc(g.oldPanels)}</p>`:'<p>Original commercial and practical review.</p>'}
 </div><div>${ratingRows(g)}${graphHint(g)}</div></div>
 ${block('Biggest objection',stop(g),'red')}
 ${r?r.map((v,i)=>`<details class="peer" ${i===0?'open':''}><summary>Panel ${i+1} · ${v.grade} ${v.score}<span>${esc(v.decision[0])}</span></summary>
 <p>${esc(v.decision[1])}</p><div class="duo">${v.marks.map((y,j)=>`<section class="unit"><b>Reviewer ${i*2+j+1}</b><p>${esc(y[1])}</p><p>${esc(y[3])}</p></section>`).join('')}</div></details>`).join(''):(g.comments||[]).map((s,i)=>block('Reviewer '+(i+1),s)).join('')}
 <p class="tiny">Scores describe the proposed game. Tests, trailers and player counts for other games cannot establish retention or sales here.</p></div>`
}
function playPlan(g){
 return `${g.id==='c40'?'<div class="s40 s40links" style="margin:0 0 19px"><a href="#charts/lab" class="small-link">Try the four pilot moves '+ic('next')+'</a><a class="small-link" href="#try/c40/team-1-1-2-0">Play a double shift '+ic('game')+'</a></div>':''}${g.veto&&!blind?evidenceBox(g):''}<div class="overview">
 <div>${levels(g)||block('Why play again?',g.progress)}
 ${g.climb?block('The next run',g.progress):''}
 ${g.kind==='classic'?'':block('With a friend',g.social)}
 </div>
 <div>${block('First minute',g.play)}
 ${block('What changes the formula',g.contrast)}
 ${block('In this browser test',g.slice,'tint')}
 ${tryLink(g)}
 ${g.proof&&!blind?'<button class="small-link kit-link" data-tab="build">'+ic('chart')+'Compare the moves '+ic('next')+'</button>':''}
 ${g.control?'<div class="group"><button class="btn soft" data-control="'+g.id+'">'+ic('game')+'Try auto crew</button>'+(priv?'':'<a class="small-link" href="#idea/mowcrew">Earlier build '+ic('next')+'</a>')+'</div>':''}
 <section class="textblock names"><h3>Three title options</h3>${tags(g.titles)}</section></div></div>
 ${!blind&&g.axes?'<div class="summaryrating"><div class="line"><h3>Reviewer scores</h3><button data-tab="critics" class="small-link">See all '+ic('next')+'</button></div>'+ratingRows(g,['Progression','Paid value','Social','Return'])+graphHint(g)+'</div>':''}`
}
function comparisonPrices(g,t){
 const proposed=Number(g.offer.match(/(\d+) Robux/i)?.[1]||0)
 const peak=Math.max(1,proposed,...t.passes.map(a=>a.price))
 return `<div class="kit-prices"><small>Listed prices on 28 Dec 2026 · Robux</small>${[{game:'Proposed',name:t.name,price:proposed},...t.passes].map(a=>{
  const line=`<span>${esc(a.game)} · ${esc(a.name)}${a.id?ic('ext'):''}</span><span aria-hidden="true" class="kit-scale"><i style="width:${100*a.price/peak}%"></i></span><b>${fmt(a.price)}</b>`
  return a.id?`<a href="https://www.roblox.com/game-pass/${a.id}" target="_blank" rel="noopener noreferrer">${line}</a>`:`<div>${line}</div>`
 }).join('')}</div>`
}
function tryLink(g){
 const t=g.preview
 return !t?'':`<a class="btn soft kit-link" href="#try/${g.id}/extras">${ic('game')}${esc(t.cta)}${ic('next')}</a>`
}
function showOffer(g){
 const t=g.preview
 if(!t)return ''
 return `<section class="try-offer" aria-label="Free feature test">
 <div class="kit-title"><div><span class="overline">Free browser test</span><h3>${esc(t.question)}</h3></div>${tryLink(g)}</div>
 <ol>${t.steps.map(([name,info],i)=>`<li data-preview-step><span aria-hidden="true">${i+1}</span><div><strong>${esc(name)}</strong><p>${esc(info)}</p></div></li>`).join('')}</ol>
 <div class="kit-judge"><p><b>Watch for</b> ${esc(t.signal)}</p><p><b>When to cut it</b> ${esc(t.hard)}</p></div>
 <details class="why-extra"><summary>What the listings tell us ${ic('more')}</summary><p>${esc(t.evidence)}</p>${comparisonPrices(g,t)}
 <div class="group">${official(t.source,t.label)} ${official('https://create.roblox.com/docs/production/monetization/passes#free-trials','Roblox pass trials')} <button class="small-link" data-tab="market">View sources ${ic('next')}</button></div>
 <p class="tiny">Prices are public listings. A Roblox pass trial can trigger a purchase event. Confirm permanent ownership and check trial conversions and revenue in Creator Hub.</p></details>
 <small>No checkout. Counts stay on this page until reload. Repeated free use cannot establish sales.</small></section>`
}

function business(g){
 let offers=g.examples||(g.rivals||[]).flatMap(s=>(s.passes||[]).filter(i=>i.name&&!/admin|owner|mod command|luck|[0-9]x roll|donat|limited|x[0-9]|spin|gamble|crate|permanent .* gun|x2 cash|loot/i.test(i.name)).slice(0,2).map(i=>({...i,game:s.title,checked:s.shopAt}))).slice(0,6)
 let price=g.offer?.match(/(\d{1,4})[- ]?(?:Robux|R\$)/i)
 return `${showOffer(g)}<div class="duo">
 <div>${block('Why come back?',g.progress)}
 ${block('First five minutes',g.economy)}
 ${block('Low-cost updates',g.operator)}
 ${block('A shareable moment',g.kind==='classic'?null:g.social)}</div>
 <div><div class="unit"><span class="overline">Purchase hypothesis</span>
 ${price?'<div class="price">'+esc(price[1])+' <small>Robux</small></div>':''}<p>${esc(g.offer||'No product specified.')}</p>
 <small>Proposed only. This site sells nothing.</small></div>
 ${offers.length?`<div class="textblock"><h3>Prices in nearby games</h3><p class="tiny">Sampled listings on 28 Dec 2026. Units sold are unknown.</p>
 ${offers.map(a=>`<a class="passrow" href="https://www.roblox.com/game-pass/${a.id}" target="_blank" rel="noopener noreferrer"><span><b>${esc(a.name)}</b><small>${esc(a.game)}</small></span><strong>${fmt(a.price)} R$</strong>${ic('ext')}</a>`).join('')}</div>`:''}</div></div>
 ${block('What transfers to Roblox',g.case,'tint')}
 ${g.outside?.length?official(g.outside[0],g.outside[1]+' · Outside reference'):''}
 `
}
function deckStudy(g){
 const test=g.deckTest
 if(blind||!test)return ''
 return `<section id="deck-trial" class="deck-trial">
 <div class="deck-head"><div><span class="overline">Browser simulation · Stadium</span>
 <h3>Does handing down the ride-on save time?</h3></div>
 <label>Drive route <select id="deck-path">${test.paths.map((q,i)=>`<option value="${i}">${esc(q.name)}</option>`).join('')}</select></label></div>
 <p>Keep the five-row tractor and the same driving instructions. Change only the clone’s mower. Both lawns must be clear to finish.</p>
 <div id="deck-output" aria-live="polite">${deckRow(test.paths[0])}</div>
 <details class="why-extra"><summary>How we checked ${ic('more')}</summary>
 <p>Scripts drove four routes on the 120-patch main pitch. A separate clone cut 71 patches on the right. The chart uses the 60 fps runs with the folding animation skipped. Each bar measures one driver from the same start. The longer time decides the payout.</p>
 <p>At 30, 60 and 120 fps, each route was tested with four equipment pairs, giving 48 completed jobs. The game normally hands down the ride-on. We simulated the starter mower for comparison. These are browser timings. They tell us nothing about how often players return or spend.</p></details>
 </section>`
}
function deckRow(q){
 const bar=(name,val,hue)=>`<div class="deck-pair"><span>${name}</span><span aria-hidden="true"><i style="width:${(val/15)*100}%;background:var(--${hue})"></i></span><b>${val.toFixed(2)} s</b></div>`
 const first=Math.max(q.main,q.starter),next=Math.max(q.main,q.inherit)
 return `<div class="deck-body"><div>${bar('You · five rows',q.main,'lilac')}${bar('Clone · one row',q.starter,'dim')}${bar('Clone · three rows',q.inherit,'loud')}</div>
 <div class="deck-time"><span>Time saved per job</span><b id="deck-saving">${(first-next).toFixed(2)} s</b><span>${first.toFixed(2)} s → ${next.toFixed(2)} s</span></div></div>
 <p><b>${esc(q.name)} · ${q.moves} moves.</b> ${esc(q.explain)}</p>`
}
document.addEventListener('change',e=>{
 if(e.target.id!=='deck-path')return
 const data=selected?.deckTest?.paths?.[Number(e.target.value)]
 if(data)$('deck-output').innerHTML=deckRow(data)
})

function criteria(g){
 return `${movePanel(g)}${deckStudy(g)}<div class="duo"><div>
 ${block('Start with this build',g.scope)}
 ${block('Technical limits',g.safety)}
 ${block('If the player stays',g.repeat)}
 ${block('Why run this test?',g.reason)}</div><div>
 ${block('The risk',stop(g),'red')}
 ${block('How to test it',g.watch||g.test,'tint')}
 ${block('Competitive pressure',g.pressure)}
 ${g.test&&g.watch?'<details class="peer"><summary>Original test brief</summary><p>'+esc(g.test)+'</p></details>':''}
 </div></div>
 ${g.kind==='classic'||g.kind==='studio'?'':`<section class="textblock"><h3>Ship only after a player test</h3><div class="steps"><div><b>01 · First play</b><p>Measure who finishes the first action unaided. Check quits and frame time on phones.</p></div><div><b>02 · Repeat</b><p>Offer an equally rewarded second run. Track completions, returns on days 1 and 7, and play with friends.</p></div><div><b>03 · Purchase</b><p>Offer a free preview first. Track repeat use separately from buyers, spend per payer and free-player retention.</p></div></div></section>`}
 `
}
function drawTab(tab,focus=false){
 const g=selected;if(!g)return
 activeTab=tab
 const b=$('panels')
 b.innerHTML=({game:playPlan,market:market,critics:criticism,build:criteria,business})[tab](g)
 if(tab==='build')bindMoves(g,b)
 if(tab==='business'){b.insertAdjacentHTML('beforeend',whatIf(g));estimate()}
 for(let x of document.querySelectorAll('#sheet .tabs [data-tab]'))x.setAttribute('aria-pressed',String(x.dataset.tab===tab))
 if(focus){
   const t=document.querySelector('#sheet .tabs [data-tab="'+tab+'"]')
   t.focus({preventScroll:true});t.parentElement.scrollLeft=Math.max(0,t.offsetLeft-35)
   if($('sheet').scrollTop>t.parentElement.offsetTop-5)$('sheet').scrollTop=t.parentElement.offsetTop-5
 }
}
function detail(g,tab='game'){
 selected=g
 const d=$('sheet')
 d.className='ideaWin'
 d.innerHTML=`<div data-sheet="${g.id}">
 <div class="detailTop"><img class="poster" alt="" src="${g.art}">
 <div class="intro"><div class="byline">${grade(g)}${!blind&&g.status==='Hold'?'<span class="overline" style="color:var(--red)">On hold</span>':''}<span class="overline">${esc(g.genre)}</span>${g.hot?'<span class="hotmark">'+ic('chart')+'Rising reference</span>':''}</div>
 <h2>${esc(g.title)}</h2><p>${esc(g.hook)}</p>
 <div class="group">${g.demo?'<button class="btn lime" data-play="'+g.id+'">'+ic('play')+'Play test</button>':''}${action(g,'save')}${action(g,'compare')}<button class="round" title="${priv?'Copy title':'Share this idea'}" aria-label="Share this idea" data-share-one="${g.id}">${ic('share')}</button></div></div>
 <button class="round closeSheet" data-close aria-label="Close">${ic('x')}</button></div>
 <div class="tabs">${[['game','Overview'],['business','Economy'],['market','Market'],['critics','Critics'],['build','Build & test']].map(([k,v])=>pill('tab',k,v,k===tab)).join('')}</div>
 <div id="panels"></div>
 ${g.full?`<div class="fullrow"><a href="${g.full}" class="small-link">View the original review ${ic('ext')}</a></div>`:''}
 </div>`
 drawTab(tab)
 if(!d.open)d.showModal()
 const active=d.querySelector('.tabs [aria-pressed="true"]')
 if(active){
  const row=active.parentElement
  if(row.scrollWidth>row.clientWidth)row.scrollLeft=Math.max(0,active.offsetLeft+active.offsetWidth+55-row.clientWidth)
 }
 d.scrollTop=0;d.querySelector('.closeSheet').focus({preventScroll:true})
 tools()
}


const charts=new Map(DATA.charts.map(s=>[s.place,s]))
const chartNames={'up-and-coming':'Up-and-Coming','top-trending':'Trending','top-earning':'Top earning'}
const chartURL='https://www.roblox.com/charts/'
const srcURL='https://www.rocharts.com/leaderboards'
const growth=r=>r?.was>0?(r.playing/r.was-1)*100:null
const delta=r=>growth(r)!=null?`<b class="diff ${growth(r)>=0?'up':'down'}">${growth(r)>=0?'+':''}${growth(r).toFixed(1)}%</b>`:'<b class="diff">No pair</b>'
function matchSource(row){
 const peak=Math.max(row.was||0,row.playing,1)
 return `<div class="refsignal"><div class="line"><b>${esc(row.name)}</b>${delta(row)}</div>
 ${[row.was,row.playing].map((n,i)=>`<div class="bar"><small>${i?'28 Dec':'26 Dec'}</small><span><i style="width:${(n||0)*100/peak}%"></i></span><b>${n==null?'—':fmt(n)}</b></div>`).join('')}
 <p class="tiny">Concurrent players${row.then?' on 26 Dec at '+rawWhen(row.then)+' and 28 Dec at '+rawWhen(row.at):' on 28 Dec at '+rawWhen(row.at)} UTC. ${DATA.former[row.place]?'Earlier reading only.':'This measures the reference game.'}</p>${pairLink(row)}
 <div class="group">${Object.entries(row.ranks).map(([k,v])=>official(chartURL+k,chartNames[k]+' #'+v)).join('')} ${official(gameLink(row.place),'Game')}</div></div>`
}
const studiesFor=k=>DATA.studies.filter(q=>q.id===k)
function paper(doc,withIdea=false){
 const g=index.get(doc.id)
 return `<details class="peer study"><summary>${esc(doc.source)}${ic('more')}</summary><p class="quote">${esc(doc.fact)}</p><p>${esc(doc.what)}</p><p class="tiny">${esc(doc.limit)}</p><div class="group">${official(doc.url,'Open source')}${withIdea?' <a href="#idea/'+g.id+'" class="small-link">'+esc(g.title)+' '+ic('next')+'</a>':''}</div></details>`
}
const histories=DATA.period||[]
const twoWeeks=a=>{
 const sum=q=>q.reduce((x,y)=>x+y,0),f=sum(a.daily.slice(0,7)),t=sum(a.daily.slice(7))
 return [Math.round(f/7),Math.round(t/7),f?(t/f-1)*100:null]
}
const percent=n=>n==null?'<span class="diff">No base</span>':`<b class="diff ${n>=0?'up':'down'}">${n>=0?'+':''}${n.toFixed(1)}%</b>`
const sparkline=a=>{
 const high=Math.max(...a.daily,1)
 return `<span class="tinybars" aria-hidden="true">${a.daily.map((n,i)=>`<i style="height:${Math.max(n*100/high,3)}%"></i>`).join('')}</span>`
}
function evidenceBox(g){
 const e=g.evidence
 if(!e)return ''
 return `<div class="marketNote ${g.veto&&!blind?'pause':''}"><div><span class="overline">${g.veto&&!blind?'On hold':'Closest comparison'}</span><h3>${esc(e.label)}</h3><p>${esc(e.finding)}</p>${official(e.url,e.source)}</div><div><span class="overline">What to test</span><p>${esc(e.action)}</p></div></div>`
}
function periodPanel(g){
 const rows=histories.filter(r=>r.idea===g.id)
 if(!rows.length)return ''
 return `<section class="periodPanel"><div class="line"><h3>Two complete weeks</h3><span class="counter">Dec 2026</span></div>
 <p class="tiny">Average concurrent players · 14–20 vs 21–27 Dec · RBLXStat. Open a row to check the individual days. Scales differ by game.</p>
 ${rows.map(r=>{
  const [f,t,p]=twoWeeks(r)
  return `<a class="weekmini" href="#charts/weeks/${r.id}"><div class="miniName"><b>${esc(r.label)}</b><small>${esc(r.why)}</small></div>${sparkline(r)}<div class="miniNums">${fmt(f)} → ${fmt(t)} ${percent(p)}</div>${ic('next')}</a>`
 }).join('')}</section>`
}
function recentRead(row){
 const mean=days=>days.reduce((sum,val)=>sum+val,0)/days.length
 const a=mean(row.daily.slice(-6,-3)),b=mean(row.daily.slice(-3))
 const p=a>0?(b/a-1)*100:null
 const won=row.daily.slice(7).filter((n,i)=>n>row.daily[i]).length
 const v=twoWeeks(row)[2]
 const note=p==null||v==null?'Missing a baseline':v>0&&p<0?'Up for the week, down at the end':v<0&&p>0?'Down for the week, up at the end':p>0&&v>0?'Up in both windows':p<0&&v<0?'Down in both windows':'One window was flat'
 return `<section class="recent-read" aria-label="Recent movement">
 <div class="recent-top"><strong>${note}</strong>${percent(p)}</div>
 <div class="recent-base"><span>22–24 → 25–27 Dec</span><b>${fmt(Math.round(a))} → ${fmt(Math.round(b))}</b></div>
 <div class="recent-foot"><span aria-hidden="true">${row.daily.slice(7).map((n,i)=>'<i class="'+(n>row.daily[i]?'led':n===row.daily[i]?'flat':'lag')+'"></i>').join('')}</span>
 <small>${won} of 7 days above the previous week’s matching day</small></div></section>`
}
function earlyWindow(g){
 if(!g.early)return ''
 const peak=Math.max(...g.early.flatMap(s=>s.daily)),start=g.earlyTitle?18:22
 return `<section class="periodPanel early-window"><span class="overline">${esc(g.earlyLabel||'Early readings · same name, different games')}</span>
 <h3>${esc(g.earlyTitle||'What makes a secret room grow?')}</h3>
 <p>These games have fewer than 14 days of readings. Bars show average concurrent players on one shared scale. Empty dates have no reading.</p>
 <div class="early-group">${g.early.map(s=>`<article class="early-compare">
 <h4>${esc(s.label)}</h4>
 <p>${esc(s.mechanic)}</p>
 <div class="early-bars${start===18?' extended':''}">${Array.from({length:28-start},(_,i)=>{
  const day=start+i,idx=s.dates.indexOf('2026-12-'+day),v=s.daily[idx]
  return idx<0?`<span><small>${day}</small><i></i><em>—</em></span>`:`<span data-day="${day}"><small>${day}</small><i><u style="height:${Math.max(v*100/peak,1)}%"></u></i><b>${fmt(v)}</b></span>`
 }).join('')}</div><small>${start}–27 Dec 2026 · daily average</small>
 <p>${esc(s.offer)}</p><div class="group">${official(gameLink(s.place),'Game')}${official(s.url,'Daily data')}${s.shopURL?official(s.shopURL,'Listed pass'):''}</div>
 </article>`).join('')}</div>
 <p>${g.earlyNote?esc(g.earlyNote):'<b>Test the second booking.</b> Give the host a folding bench and two more guests. See who makes space for four. A rise for these rooms cannot tell us whether players would return for a seating puzzle.'}</p></section>`
}

function showWeeks(id){
 const row=histories.find(q=>q.id===id)||histories[0]
 if(!row)return showCharts()
 const [f,t,p]=twoWeeks(row),high=Math.max(...row.daily,1),g=index.get(row.idea)
 const readDay=i=>`${14+i} Dec · ${fmt(row.daily[i])} average players`
 const related=histories.filter(q=>q.idea===row.idea&&q!==row)
 $('page').innerHTML=navHeader('Daily history · Dec 2026','Two weeks of play','See which games held their audience after a spike.','<a class="btn soft" href="#charts">'+ic('chart')+' Chart explorer</a>')+
 `<section class="weekExplorer">
 <div class="weekMain">
 <div class="weekHead"><label for="weekPick">${histories.length} games with complete records</label><select id="weekPick">${histories.map(q=>`<option value="${q.id}" ${q===row?'selected':''}>${esc(q.label)}</option>`).join('')}</select></div>
 <article class="weekPlot" id="weekPlot" data-week-id="${row.id}">
 <div class="line"><h2>${esc(row.label)}</h2>${percent(p)}</div>
 <p class="caption">Average concurrent players · daily observations</p>
 <div class="periodStats"><div><span>14–20 Dec</span><b>${fmt(f)}</b></div><div><span>21–27 Dec</span><b>${fmt(t)}</b></div></div>
 <div class="histogram" role="group" aria-label="Daily average concurrent players. Choose a date for its value.">${row.daily.map((n,i)=>`<button data-week-column="${i}" aria-label="${readDay(i)}" aria-pressed="${i===13}"><span><i style="height:${Math.max(n*100/high,1)}%"></i></span><small>${14+i}</small></button>`).join('')}</div>
 <div class="dailyLine"><b id="dailyReading" aria-live="polite">${readDay(13)}</b>${official(row.url,'RBLXStat')}</div>
 ${recentRead(row)}
 <div class="dateNote"><div><span class="overline">${esc(row.why)}</span><p>${esc(row.note)}</p></div>
 <a class="weekGame" href="#idea/${g.id}/market"><img width="84" height="50" src="${g.art}" alt=""><span>${esc(g.title)}<small>Market check</small></span>${ic('next')}</a></div>
 </article>
 ${related.length?'<div class="weekRelated"><span>Also compare</span>'+related.map(q=>`<a class="chip" href="#charts/weeks/${q.id}">${esc(q.label)} ${percent(twoWeeks(q)[2])}</a>`).join('')+'</div>':''}
 <details class="peer weekMethod"><summary>How to read the chart ${ic('more')}</summary><p>Of ${DATA.checks.periodSample} selected comparisons, ${histories.length} had a complete run of averages for 14–27 December. We excluded every game with a missing day. Each column starts at zero and the scale adapts to the selected game. The short comparison uses 22–24 and 25–27 December. It is sensitive to holidays and day of the week. The seven small marks compare each day with the same weekday one week earlier. Both full weeks contain seven days, with equal weight for each daily average from RBLXStat. Changes use the original values before rounding.</p><p>This holiday window includes releases and updates. The sample favours games with available history. A change in concurrent players cannot tell us how many individuals came back, paid or played because of one feature.</p></details>
 </div>
 <aside class="weekPeers"><h3>Compare games</h3><p class="tiny">Week over week · each chart has its own scale</p>
 ${histories.map(q=>`<a class="weekItem" href="#charts/weeks/${q.id}" ${row===q?'aria-current="page"':''}><span>${esc(q.label)}</span>${sparkline(q)}${percent(twoWeeks(q)[2])}</a>`).join('')}</aside></section>`
 $('weekPick').onchange=e=>navigate('#charts/weeks/'+e.target.value)
 const buttons=Array.from(document.querySelectorAll('[data-week-column]'))
 const select=col=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===col)))
  $('dailyReading').textContent=readDay(Number(col.dataset.weekColumn))
 }
 buttons.forEach((col,i)=>{
  col.onpointerenter=col.onfocus=col.onclick=()=>select(col)
  col.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();buttons[(i+(e.key==='ArrowRight'?1:13))%14].focus()}}
 })
}

function actionsPanel(g){
 if(!g.observed)return ''
 return `<section class="periodPanel badgePanel"><span class="overline">Roblox badges · 28 Dec 2026 · ${esc(g.observed[0].at.slice(11,16))} UTC</span>
 <h3>What other players completed</h3><p>${esc(g.observedTake)}</p>
 <div class="duo">${g.observed.map(s=>`<article><div class="line"><strong>${esc(s.title)}</strong>${official(s.url,'Data')}</div>
 ${s.rows.map(v=>`<a href="https://www.roblox.com/badges/${v.id}" rel="noopener noreferrer" target="_blank" class="medal"><span>${esc(v.action)}<small>${esc(v.name)}</small></span><b>${fmt(v.count)}</b></a>`).join('')}</article>`).join('')}</div>
 <p class="tiny">Awards in Roblox’s past-day field. Badge rules and player groups differ. Each number counts one kind of award. Dividing the rows would give a misleading completion rate. In-game purchases can use earned currency.</p></section>`
}

function market(g){
 const rival=g.rivals||[],peak=Math.max(...rival.map(q=>q.playing||0),1),pulse=charts.get(g.signal)||DATA.former[g.signal],docs=studiesFor(g.id)
 return `${evidenceBox(g)}${periodPanel(g)}${earlyWindow(g)}${actionsPanel(g)}<div class="duo">
 <div><h3>Closest Roblox games</h3>
 ${rival.some(k=>k.at)?'<p class="tiny">Active players when checked on 28 Dec. Bars share a scale within this idea.</p>':''}
 ${rival.length?rival.map(r=>`<section class="rival"><div class="line">${official(gameLink(r.place),r.title)}${r.playing!=null?'<b>'+fmt(r.playing)+'</b>':''}</div>${r.playing!=null?`<div class="track"><i style="width:${100*r.playing/peak}%"></i></div>`:''}<p>${esc(r.summary)}</p>${r.at?'<small>'+fmt(r.visits)+' total visits · '+utc(r.at)+'</small>':''}</section>`).join(''):block('Review notes',g.contrast||'See the original review for the market research.')}</div>
 <div>${pulse?`<h3>Related chart snapshot</h3>${matchSource(pulse)}${g.connection?block(g.connection[0],g.connection[1]):''}`:''}
 ${g.outside?`<section class="unit"><small>Outside Roblox</small><h3>${esc(g.outside[1])}</h3><p>${esc(g.outside[2])}</p>${official(g.outside[0],'Check source')}</section>`:''}
 ${g.contrast?block('The difference to prove',g.contrast):''}</div></div>
 ${docs.length?'<section class="textblock"><h3>Research that changes the test</h3>'+docs.map(d=>paper(d)).join('')+'</section>':''}
 <p class="tiny">The comparison uses public listings and sampled rankings. A search can miss similar games. No exclusivity or sales are implied.</p>`
}
const joins=new Map()
for(let g of ideas){if(g.signal){if(!joins.has(g.signal))joins.set(g.signal,[]);joins.get(g.signal).push(g.id)}}
let trendMode='rising', trendTerm='',trendLimit=20,relatedOnly=false
const matches=row=>joins.get(row.place)||[]
const pairedRows=DATA.charts.filter(x=>x.pace).sort((a,b)=>Math.min(...b.pace)-Math.min(...a.pace))
const pairFlag={Both:'Both checks',One:'One check',Neither:'Neither'}
const changeText=(a,b)=>{let n=100*(b/a-1);return (n>0?'+':'')+n.toFixed(1)+'%'}
const rawWhen=at=>at?at.slice(11,16):'—'
const pairURL=r=>'#charts/checks/'+r.place
const pairLink=r=>r?.pace?`<a class="check-link" href="${pairURL(r)}">${ic('chart')}${pairFlag[r.growthClass]} ${ic('next')}</a>`:''
function sourceCheck(){
 const rows=DATA.watchCheck
 return `<section id="sourcePair"><header class="line"><h3>Same minute, different counts</h3><span class="counter">28 Dec · ${rawWhen(rows[0].at)} UTC</span></header>
 <p>The RoCharts leaderboard supplied these five names. We also read each game directly from Roblox. The two sources disagreed on every count. We use Roblox for changes and retain both readings here.</p>
 <div class="compareSources"><small>Game</small><small>RoCharts</small><small>Roblox</small>
 ${rows.map(s=>`<b>${esc(s.label)}</b><span>≈ ${fmt(s.shown)}</span><strong>${fmt(s.playing)}</strong>`).join('')}</div>
 <p>RoCharts rounded its figures to thousands with one decimal place. The cause of the difference is unknown. ${official(srcURL,'RoCharts')}${official('https://games.roblox.com/v1/games?universeIds='+DATA.watch.map(q=>q.id).join(','),'Roblox feed')}</p></section>`
}
function pairedSpot(place){
 const row=charts.get(place),id=matches(row)[0]
 return `<article class="pace-card"><div class="line"><span class="overline">${ic('chart')} ${pairFlag[row.growthClass]}</span><span class="slot-rank">#${row.ranks['up-and-coming']} rising</span></div>
 <a class="pace-title" href="${pairURL(row)}">${esc(row.name)} ${ic('next')}</a>
 ${[[row.first,row.morning],[row.was,row.playing]].map(([x,y],i)=>`<div class="pace-line"><small>${i?'Midday':'Morning'}</small><b>${fmt(y)}</b><strong>${changeText(x,y)}</strong></div>`).join('')}
 <div class="pace-action">${id?`<a class="small-link" href="#idea/${id}/market">${esc(index.get(id).title)} ${ic('next')}</a>`:official(gameLink(place),'View on Roblox')}</div>
 </article>`
}
let pairedQuery='',pairKind='All',paOnly=false
function showChecks(place){
 const row=pairedRows.find(q=>q.place===place)||pairedRows[0],meta=DATA.checks
 const related=matches(row),peer=meta.medians
 const groups={All:'All',Both:'Both',One:'Once',Neither:'Neither'}
 const detail=[[row.first,row.morning,row.firstAt,row.morningAt],[row.was,row.playing,row.then,row.at]].map(([a,b,at,bt],i)=>{
  const peak=Math.max(a,b),gain=b/a,better=gain>1&&gain>peer[i]
  return `<div class="pair-window"><div class="line"><b>${i?'Midday':'Morning'}</b><b class="pair-delta ${better?'faster':''}">${changeText(a,b)}</b></div>
  ${[[a,at],[b,bt]].map(([n,time],j)=>`<div class="pair-bar"><small>${j?'28':'26'} Dec · ${rawWhen(time)}</small><span><i style="width:${n*100/peak}%"></i></span><b>${fmt(n)}</b></div>`).join('')}
  <p>${better?'Beat the median':'Below the cutoff'} · group median ${changeText(1,peer[i])}</p></div>`
 }).join('')
 const labels=related.map(k=>`<a class="chip" href="#idea/${k}/market">${esc(index.get(k).title)} ${ic('next')}</a>`).join('')
 $('page').innerHTML=navHeader('Up-and-Coming · 26 → 28 Dec 2026','Who beat the median twice?',`${meta.counts.Both} of ${meta.eligible} measured games beat the median growth rate at both times. The two checks use separate times on the same holiday dates.`, '<a href="#charts" class="btn soft">'+ic('left')+' Trends</a><a href="#charts/weeks" class="btn soft">'+ic('chart')+' Two weeks</a>')+
 `<section id="compareReading" class="pair-frame" data-id="${row.place}">
   <div class="reading-line"><div><span class="overline">${pairFlag[row.growthClass]} · Global · UTC</span><h2>${esc(row.name)}</h2></div>
   ${official(gameLink(row.place),'Roblox game','btn soft')}</div>
   <div class="pair-band">${detail}</div>
   <div class="reading-line"><p>Up-and-Coming rank on 28 Dec <b>#${row.amRank} → #${row.ranks['up-and-coming']}</b></p><div class="group">${labels}</div></div>
 </section>
 <details class="peer pair-method"><summary>How the two checks work ${ic('more')}</summary>
 <p>Roblox returned ${meta.current} unsponsored entries at midday. ${meta.present} also appeared on the morning Up-and-Coming chart. ${meta.eligible} had player counts above zero at all four times. The remaining ${meta.current-meta.eligible} are outside this comparison.</p>
 <p>Each check divides the concurrent players on 28 December by the corresponding count on 26 December. A game passes if it grew and that ratio beat the median for the same ${meta.eligible} games. Each pair of bars starts at zero and shares a scale within its time slot. The midday checks are about half an hour apart on the clock.</p>
 <p>Sorted by the weaker of the two ratios relative to its median. A holiday, an update or a small starting audience can move either ratio. Both comparisons span the same two dates. They cannot measure repeat play, sales or the cause of a rise.</p></details>
 <div class="line pairs-pick"><div class="filters">${Object.entries(groups).map(([k,label])=>`<button type="button" class="chip" data-group="${k}" aria-pressed="${pairKind===k}">${label} <b>${k==='All'?meta.eligible:meta.counts[k]}</b></button>`).join('')}</div>
 <div class="group"><label class="searchbox">${ic('search')}<input type="search" placeholder="Find a game" id="pairSearch" aria-label="Find a game or related idea" value="${esc(pairedQuery)}"></label><button type="button" class="chip" id="paOnly" aria-pressed="${paOnly}">With ideas</button></div></div>
 <div id="pairedTable"></div>`
 const table=()=>{
  const q=norm(pairedQuery),filtered=pairedRows.filter(r=>(pairKind==='All'||pairKind===r.growthClass)&&(!paOnly||matches(r).length)&&(!q||norm(r.name).includes(q)||matches(r).some(k=>index.get(k)?.search.includes(q))))
  $('pairedTable').innerHTML=`<div class="line"><span class="caption" aria-live="polite">${many(filtered.length,'match','matches')} · ordered by the weaker result</span></div>
   <div class="pairs-list"><div class="pair-item pair-head"><span>Game</span><span>Morning</span><span>Midday</span><span>Grew faster</span></div>
   ${filtered.map(r=>`<div class="pair-item" data-pair-id="${r.place}" ${r.place===row.place?'aria-current="true"':''}><div><a data-detail href="${pairURL(r)}">${esc(r.name)} ${ic('next')}</a>
   ${matches(r).length?`<a class="pair-related" href="#idea/${matches(r)[0]}/market">${esc(index.get(matches(r)[0]).title)}</a>`:''}</div>
   ${[[r.first,r.morning],[r.was,r.playing]].map(([a,b],i)=>`<b class="pair-delta ${b>a&&b/a>peer[i]?'faster':''}">${changeText(a,b)}</b>`).join('')}
   <span>${groups[r.growthClass]}</span></div>`).join('')}</div>
   ${!filtered.length?'<p class="blank">No games match these filters.</p>':''}`
 }
 $('pairSearch').oninput=e=>{pairedQuery=e.target.value;table()}
 $('paOnly').onclick=e=>{paOnly=!paOnly;e.currentTarget.setAttribute('aria-pressed',String(paOnly));table()}
 document.querySelectorAll('.pairs-pick [data-group]').forEach(b=>b.onclick=()=>{pairKind=b.dataset.group;document.querySelectorAll('.pairs-pick [data-group]').forEach(s=>s.setAttribute('aria-pressed',String(s===b)));table()})
 table()
}
function fieldLead(which){
 const game=index.get('c40')
 if(!game||phrase||genre||onlyGrade||filter)return ''
 const mini=which==='lead'
 return `<section class="s40 s40lead ${mini?'mini':''}" data-field="${which}">
  <a class="s40art" href="#try/c40" aria-label="Play Save the Plushies"><img src="${esc(mini?game.art:game.upgradeArt)}" alt="" width="460" height="259"><span>${ic('play')}</span></a>
  <div class="s40leadcopy"><div class="s40meta"><span class="s40chip mint">${ic('game')} New test</span>${!blind?grade(game):''}<span class="s40tiny">5 shifts · Solo or pass a puzzle</span></div>
   <h2><a href="#idea/c40">Save the Plushies!</a></h2>
   <p>Pull a bunny off the belt. It takes the second claw. Send a friend a toy and see if they send a harder rescue back.</p></div>
  <div class="s40leadlinks"><a href="#try/c40" class="btn lime">${ic('play')}Play now</a><a href="#charts/lab" class="small-link">${blind?'See the controls':'Why this one?'} ${ic('next')}</a></div>
 </section>`
}
function fieldChart(){
 if(!DATA.screen)return ''
 return `<a class="s40 s40chart" data-field="chart" href="#charts/lab"><span class="s40chip mint">${ic('spark')} From the chart</span><strong>60 thumbnails, four playable tests${blind?'':' and one finalist'}</strong><span>See the decisions ${ic('next')}</span></a>`
}
const cuePlan={
 'Fright or suspicion':['eye','Can you spot danger in time?','A familiar room only needs one thing out of place. We tried a warning at the classroom door. It became a reaction drill.'],
 'A job or vehicle to operate':['game','Can that load get through?','A truck makes the job obvious. Packing and spilling cargo are already well covered. Route choice would have to carry the whole game.'],
 'Taste, fit or a visible fix':['spark','What changes after one touch?','A player can see what needs to fit. The toy-shop sketch had a satisfying pop, but the shop itself did too little.'],
 'Mechanical power or a growing collection':['loop','Can you see what the upgrade does?','Make the first thing the player rescues operate the next machine. If the extra arm only multiplies points, there is little reason to change the next move.'],
 'A public mistake or challenge':['share','What will a friend try next?','Return a playable puzzle with a different claw pairing. Track whether a friend plays and replies after their first win.'],
 'Impact or loss of control':['play','What could go wrong on camera?','A press at the end of the belt gives failure a visible cause. It should be possible to predict the loss and avoid it.'],
 'Combat, adventure or conquest':['star','Which part of the fantasy transfers?','Bigger forces read quickly. An established world, story or character can also be doing the selling. A new team should test the action with its own art.']
}
const littleRoles=[['Bunny','Copies the aim','Two on top'],['Bear','Mirrors the lane','Two on top'],['Chick','Copies the aim','Two below'],['Cat','Mirrors the lane','Two below']]
function pilotPanel(){
 return `<section class="s40room">
  <div class="s40steps">
   <span class="overline">Try the upgrade</span>
   <h2>One tap. Two claws.</h2>
   <p>Pick a pilot, then a starting slot. The lit boxes show exactly which toys a single scoop will rescue.</p>
   <div role="group" aria-label="Choose a pilot" class="s40pilot">${littleRoles.map(([n,r,b],i)=>`<button type="button" data-toy="${i}" aria-pressed="${!i}"><b>${n}</b><span>${r} · ${b.toLowerCase()}</span></button>`).join('')}</div>
   <a class="small-link" href="#try/c40/team-1-1-2-0">${ic('game')} Try the six-toy challenge ${ic('next')}</a>
  </div>
  <div class="s40viewer">
   <div id="littleBelt"></div>
   <div class="s40aim" role="group" aria-label="Aim the claw">${[1,2,3,4].map((v,i)=>`<button type="button" aria-pressed="${!i}" data-grab="${i}">${v}</button>`).join('')}</div>
   <p class="s40livelabel" id="aimResult" aria-live="polite"></p>
  </div></section>`
}
function pilotDiagram(root){
 let pilot=0,x=0
 function paint(){
  const twin=pilot>=2,mirror=pilot%2===1
  const upper=twin?[x]:[x,x+1],lower=(twin?[x,x+1]:[x]).map(n=>mirror?4-n:n)
  $('littleBelt').innerHTML=[upper,lower].map((a,n)=>`<div class="s40lane"><div><span>${n?'Lower belt':'Top belt'}</span><b>${n?'← Left':'Right →'}</b></div><div class="s40slots">
   ${Array.from({length:5},(_,i)=>`<span class="${a.includes(i)?'armed':''}" data-mark="${n?'b':'a'}${i+1}">${i+1}</span>`).join('')}</div></div>`).join('')+'<div class="s40label">Aim at a top slot</div>'
  const count=arr=>arr.map(i=>i+1).join(' and ')
  $('aimResult').textContent=littleRoles[pilot][0]+' lifts '+count(upper)+' above and '+count(lower)+' below.'
 }
 root.querySelectorAll('[data-toy],[data-grab]').forEach(b=>b.onclick=()=>{
  const role=b.hasAttribute('data-toy')
  if(role)pilot=+b.dataset.toy
  else x=+b.dataset.grab
  b.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
  paint()
 })
 paint()
}
function screenPanel(){
 let d=DATA.screen,cols=['#d9b6ff','#8cceff','#f9bf6e','#77e0c2','#ff9483','#e8eb78','#efb0df']
 return `<section class="s40block" id="screenStudy">
  <div class="s40heading"><div><div class="overline">Reading the Top Trending grid</div><h2>What does the picture promise?</h2></div>${official('https://www.roblox.com/charts/top-trending','Roblox chart')}</div>
  <p>We gave each of 60 thumbnails one likely reason to click. Choose a row to see the design question it raised. These are editorial readings of one grid.</p>
  <div class="s40reading">
   <div class="s40cue">${d.groups.map(({label,count},i)=>`<button type="button" data-cue="${i}" style="--cue:${cols[i]};--fill:${100*count/13}%" aria-pressed="${i===0}"><span>${esc(label)}</span><b>${count}</b><i></i></button>`).join('')}</div>
   <article class="s40slice" id="cueReading" aria-live="polite"></article>
  </div>
  <p class="s40fn">At 16:50 UTC on 28 Dec 2026, ${d.readings} of 60 titles also appeared by name in a global read of 99 unsponsored results. The original time and filters are unknown. The other 25 may reflect timing or personalisation. No growth rate follows from the image.</p>
 </section>`
}
function attachScreen(root){
 const bts=[...root.querySelectorAll('[data-cue]')]
 function paint(i){
  let slot=DATA.screen.groups[i],m=cuePlan[slot.label],v=bts[i]
  bts.forEach(a=>a.setAttribute('aria-pressed',String(a===v)))
  const box=$('cueReading')
  box.style.setProperty('--cue',v.style.getPropertyValue('--cue'))
  box.innerHTML=`<span class="s40cueicon">${ic(symbols[m[0]]?m[0]:'spark')}</span><div class="s40tiny">${slot.count} of 60 · ${esc(slot.label)}</div><h3>${esc(m[1])}</h3><p>${esc(m[2])}</p><div class="s40meta">${slot.samples.map(v=>`<span class="s40chip">${esc(v)}</span>`).join('')}</div>`
 }
 bts.forEach((a,i)=>a.onclick=()=>paint(i))
 paint(0)
}
function privateJury(){
 const checks=DATA.screen.jury
 if(!priv||!checks)return ''
 return `<section id="jury" class="s40block">
  <div class="s40heading"><div><span class="overline">Private workshop</span><h2>All 25 initial pitches</h2></div></div>
  <p>Each scout ranked five other ideas. First place earns four points, last place earns zero. Votes measure preference. The initial grade uses the median marks on each criterion and can differ from a review of the finished test.</p>
  <div class="s40filters"><span class="s40meta">${[['all','All 25'],['kept','Tested 4'],['cut','Set aside 21']].map(([v,n])=>`<button type="button" data-jury-filter="${v}" aria-pressed="${v==='all'}">${n}</button>`).join('')}</span>
  <label>Order <select id="jurySort"><option value="points">Preference</option><option value="score">Initial score</option><option value="spend">Paid value</option><option value="first">First votes</option></select></label></div>
  <div id="juryBody"></div>
 </section>`
}
function bindJury(){
 if(!priv||!$('juryBody'))return
 const data=DATA.screen.jury
 let filter='all'
 function paint(){
  const sort=$('jurySort').value
  $('juryBody').innerHTML=[...data].sort((a,b)=>b[sort]-a[sort]||b.points-a.points||a.n.localeCompare(b.n)).map(q=>`<details data-verdict="${q.n}"${(filter==='kept'&&!q.id||filter==='cut'&&q.id)?' hidden':''}>
  <summary><span class="s40tiny">${q.n}</span><strong>${esc(q.title)}</strong>${!blind?grade(q):''}<span class="s40tiny">${!blind?q.points+' / 20 · '+q.first+' first':''}</span>${ic('next')}</summary>
  <div class="s40file"><div class="s40meta"><span class="s40chip ${q.id?'mint':''}">${q.id?'Test built':'Set aside'}</span><span class="s40tiny">${esc(q.ref)}</span></div>
  <h3>${esc(q.pitch)}</h3>
  ${q.id?`<div class="group"><a class="btn lime" href="#try/${q.id}">${ic('play')}Play revision</a><a href="#idea/${q.id}" class="btn soft">Current decision ${!blind?grade(index.get(q.id)):''}</a></div>`:''}
  <div class="s40split"><div><h4>What changes</h4><p>${esc(q.upgrade)}</p><h4>Offer</h4><p>${esc(q.offer)}</p></div><div><h4>Closest competition</h4><p>${esc(q.closest)}</p><h4>Stop if</h4><p>${esc(q.kill)}</p></div></div>
  ${!blind?`<div class="s40meta"><b>Five outside reads</b><small>${q.fund} backed a test · Paid value ${q.spend}/4</small></div>
  <ul>${q.reviews.map(x=>`<li data-review><span>#${x.rank}</span>${esc(x.risk)}</li>`).join('')}</ul>`:''}
  <div class="s40refs">${q.source.map(s=>official(s.url,s.title)).join('')}</div></div></details>`).join('')
 }
 document.querySelectorAll('[data-jury-filter]').forEach(b=>b.onclick=()=>{
  filter=b.dataset.juryFilter
  document.querySelectorAll('[data-jury-filter]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));paint()
 })
 $('jurySort').onchange=paint;paint()
}
function researchLab(){
 const s=DATA.screen,g=index.get('c40')
 if(!s||!g)return showCharts()
 const links=`<div class="group"><a href="#try/c40" class="btn lime">${ic('play')}Play a rescue</a><a class="btn soft" href="#idea/c40${blind?'':'/critics'}">${ic('info')}${blind?'View idea':'Read the critics'}</a></div>`
 const trend=data=>data.map(([n,v])=>`<div><span>${esc(n)}</span><strong>${esc(v)}</strong></div>`).join('')
 const back=priv?'<button class="small-link" data-tojury>See all pitches '+ic('next')+'</button>':''
 $('page').innerHTML=`<div class="s40 s40lab" id="fieldStudy">
  <div class="s40path"><a href="#charts" class="small-link">${ic('left')}Trends</a><span> / </span><span>Studio review · 28 Dec 2026</span>${back}</div>
  <section class="s40hero">
   <div class="s40panel"><div class="s40meta"><span class="s40chip mint">${ic('game')} Field test 40</span>${grade(g)}${blind?'':'<span class="s40tiny">Hold for player feedback</span>'}</div>
    <h1>Would you send<br>a toy back?</h1>
    <p>Rescue a toy and it takes over a claw. Send one to a friend and they can return a six-toy rescue that needs both of your pilots.</p>${links}</div>
   <img alt="A pink toy rabbit operates its own crane while the larger scoop lifts two bears." width="790" height="444" src="${esc(g.upgradeArt)}">
  </section>
  <div class="s40signals">${trend([['Thumbnail reads','60'],['Pitches','25'],['Peer rankings','125'],['Playable tests','4'],['Finalist','1']])}</div>
  ${pilotPanel()}
  ${!blind?`<section class="s40split">
   <article class="s40block"><div class="overline">Where it fell short</div><h2>One rescue is easy to sell.</h2>
   <p>The original hook took ${s.votes} of 5 first votes. A two-grab puzzle has to earn more than a first click. One funding reviewer would test in Roblox. The other wants to see real friends reply first.</p>
   <div class="s40scales">${[[g.before.score,'One pilot action'],[g.score,'Four specialist pilots'],[87,'S threshold']].map(([v,n])=>`<div><span>${n}</span><b>${v}</b><i style="--fill:${v}%"></i></div>`).join('')}</div>
   <p class="s40fn">The two versions had different AI reviewers. The score change cannot tell us whether the redesign helped. Neither version has player or sales data.</p>
   <a class="small-link" href="#idea/c40/build">Compare the moves ${ic('next')}</a></article>
   <article class="s40block"><div class="overline">What we would pay to test</div><h2>Does a free pair do enough?</h2>
    <p>Everyone can earn every pilot and return a suggested pairing. A proposed <b>149 Robux</b> pass lets the sender choose the partner and match their costumes. Every preview is free.</p>
    <div class="s40offers"><a href="https://apis.roblox.com/game-passes/v1/game-passes/2034260328/product-info" target="_blank" rel="noopener">Twin Claw <b>849 Robux ${ic('ext')}</b></a><a href="https://apis.roblox.com/game-passes/v1/game-passes/1582148573/product-info" target="_blank" rel="noopener">Prize Creator <b>299 Robux ${ic('ext')}</b></a></div>
    <p class="s40fn">Other games already offer another claw and customisation parts. The 28 Dec listings tell us what is for sale. They reveal no sales volume.</p>
    <a class="small-link" href="#idea/c40/market">See the competitors ${ic('next')}</a>
   </article></section>`:''}
  ${screenPanel()}
  <section class="s40block">
   <div class="overline">Selection process</div><h2>Why only one made the public shelf</h2>
   <p>All 25 scouts initially wanted to test their own idea. Each then ranked five others. Four tests covered rescue, timing, delivery and horror. The shortlist includes a low-ranked horror control. Only the toy rescue earned a second version.</p>
   ${!blind?`<p>Initial screens gave ${s.graded.B} B grades, ${s.graded.C} C grades and ${s.graded.D} D grades. The release review uses two practical and commercial panels and keeps the lower score. No S grade was awarded.</p>`:''}
   <p>This pass ran ${s.q} searches and returned ${fmt(s.found)} distinct experiences, including ${fmt(s.new)} new to this research. We checked ${s.stores} pass catalogues with ${fmt(s.passes)} priced listings. Results can miss games.</p>
   <div class="s40links"><a href="#methods" class="small-link">Scoring method ${ic('next')}</a>${!priv?'<a href="#idea/claws" class="small-link">Compare Win More Claws! '+ic('next')+'</a>':''}<a href="#charts/checks" class="small-link">The separate 83-game study ${ic('next')}</a></div>
  </section>
  ${!blind?`<section class="s40test"><div><div class="overline">Next decision · 6 friend pairs</div><h2>Wait for the return trip.</h2><p>The browser records your collection locally. Nobody is being tracked across links. Observe willing pairs directly.</p></div>
  <div><b>8 / 12</b><span>Clear a new two-grab belt unaided.</span></div><div><b>3 / 6</b><span>Send, clear and reply without a prompt.</span></div><div><b>Then</b><span>Watch the third exchange after both own every ability.</span></div></section>`:''}
  ${privateJury()}
 </div>`
 const root=$('fieldStudy')
 pilotDiagram(root);attachScreen(root);bindJury()
 let jump=root.querySelector('[data-tojury]')
 if(jump)jump.onclick=()=>$('jury').scrollIntoView({block:'start'})
}

function routeBanner(){
 if(!index.has('t39')||phrase||genre||filter||onlyGrade)return ''
 const taxi=index.get('t39')
 return `<section id="routeBanner" class="route-offer"><img src="${esc(taxi.art)}" alt="Matching cabs leaving a blue duplicator"><div><span class="overline">New playtest · 4 fares</span><h3>${esc(taxi.title)}</h3><p>Drive a fare. Watch a copy of you run it. Which cab will you retrain when the night shift starts?</p>
 <div class="group"><a href="#try/t39" class="btn lime">${ic('play')}Drive a shift</a><a href="#try/t39/fleet-R2013" class="btn soft">${ic('game')}Race a fleet</a>${!blind?'<a class="small-link" href="#idea/t39/critics">Read the critique '+ic('next')+'</a>':''}</div></div></section>`
}

function chartRows(){
 const feed=window.shelfLive?.current
 let active=(feed?.charts||DATA.charts).filter(s=>trendMode==='rising'?s.ranks['up-and-coming']&&growth(s)>0:s.ranks[trendMode])
 if(trendMode==='watch')active=(feed?.watch||DATA.watch).map((v,i)=>({place:String(v.rootPlaceId),name:v.name,playing:v.playing,was:null,ranks:{watch:i+1}}))
 if(relatedOnly)active=active.filter(row=>matches(row).length)
 if(trendTerm)active=active.filter(row=>norm(row.name).includes(norm(trendTerm))||matches(row).some(i=>index.get(i)?.search.includes(norm(trendTerm))))
 const rise=trendMode==='rising',watch=trendMode==='watch'
 active.sort((a,b)=>rise?(b.playing-b.was)-(a.playing-a.was):a.ranks[trendMode]-b.ranks[trendMode])
 let list=active.slice(0,trendLimit)
 $('trendGrid').innerHTML=`<p class="caption">${feed?watch?(feed.watch.length?'Fixed RoCharts selection, sorted by Roblox counts at '+feed.at+'.':'No fresh watchlist reading is available.'):(rise?'Up-and-Coming games with more players than in the 28 Dec study.':chartNames[trendMode]+' at the local reading. Changes compare player counts with 28 Dec.'):watch?'Five games from the RoCharts watchlist. Player counts from Roblox at '+utc(DATA.pulseDate)+'. The ordering follows the saved RoCharts selection.':rise?'Games on Up-and-Coming with more people playing than on 26 Dec. Sorted by extra players.':chartNames[trendMode]+' order on Roblox. Colour indicates the change in player counts.'} ${many(active.length,'match','matches')}.</p>
 ${watch&&!feed?sourceCheck():''}<div class="ranked">
   <div class="trHead"><span>#</span><span>Game</span><span>Playing</span><span>${watch?'':'Change'}</span><span>Related designs</span></div>
   ${list.map((t,i)=>{
     const pair=matches(t)
     return `<div class="trRow">
      <span class="position">${rise?i+1:t.ranks[trendMode]}</span>${official(gameLink(t.place),t.name,'gameName')}
      <strong title="${fmt(t.playing)} players">${fmt(t.playing)}</strong><span class="trDelta">${watch?'':delta(t)}</span>
      <div class="related">${pair.length?`<a href="#idea/${pair[0]}">${esc(index.get(pair[0]).title)} ${ic('next')}</a>`+(pair.length>1?`<a href="#list/${pair.join(',')}" aria-label="View all ${pair.length} related designs">+${pair.length-1}</a>`:''):'<small>—</small>'}</div>
     </div>`
   }).join('')}
 </div>${active.length>trendLimit?'<button id="moretrends" class="btn soft">Show more games</button>':''}${!active.length?'<p class="blank">No related matches on this chart.</p>':''}`
}
function showCharts(){
 const s=DATA.stats, feed=window.shelfLive?.current
 $('page').innerHTML=navHeader('Market research · 28 Dec 2026','Trends','Morning and midday player counts on 28 December, compared with the same time slots two days earlier. Open a game to check both readings.',(histories.length?'<a class="btn lime" href="#charts/weeks">'+ic('chart')+' Two weeks of play</a>':'')+official(chartURL+'up-and-coming','Roblox charts','btn soft')+official(srcURL,'RoCharts','btn soft'))+
 `${fieldChart()}<div id="trends"><div class="trendHero">${['137507173301352','84695591591923','94630599769845'].map(pairedSpot).join('')}</div>
 <div class="pace-call"><p><b>${DATA.checks.counts.Both} of ${DATA.checks.eligible}</b> games grew faster than the group median twice. A fast weekend can flag a formula to investigate. It cannot tell us whether people return.</p>
 <a href="#charts/checks" class="btn lime">${ic('chart')} Compare both checks ${ic('next')}</a></div>
 <div class="line"><h2>Chart explorer</h2><span class="counter">${feed?feed.charts.length:DATA.charts.length} games · ${feed?feed.charts.filter(t=>t.was!==null).length:s.bridge} matched</span></div>
 <p class="caption">${feed?'Your local reading is compared with the saved 28 December sample. The paired study above stays fixed.':'Global · all devices · 26 Dec around 13:03 and 28 Dec around 12:32 UTC. The arrow on an idea means its reference rose between the midday readings and appeared on Up-and-Coming.'}</p>
 ${window.shelfLive?'<div id="pulse" class="unit" style="margin:15px 0"></div>':''}
 <div class="ctrlbar"><div class="filters">${Object.entries({rising:'Rising',...chartNames,watch:'RoCharts picks'}).map(([k,v])=>pill('chart',k,v,k===trendMode)).join('')}</div>
 <div class="group"><label class="searchbox">${ic('search')}<input id="trendSearch" aria-label="Filter the current chart" type="search" placeholder="Find a game" value="${esc(trendTerm)}"></label>${pill('linked','1','With ideas',relatedOnly)}</div></div>
 <div id="trendGrid"></div>
 <section class="cross"><div class="line"><h2>Beyond Roblox</h2><a class="small-link" href="#methods">Method and limits ${ic('next')}</a></div>
 <p class="caption">Open a comparison to see what it changes about the design. Findings from other platforms remain hypotheses here.</p>
 ${[...new Set(DATA.studies.map(doc=>doc.section))].map(t=>`<details class="peer"><summary>${esc(t)}${ic('more')}</summary>${DATA.studies.filter(doc=>doc.section===t).map(d=>paper(d,true)).join('')}</details>`).join('')}</section></div>`
 chartRows()
 window.shelfLive?.activate()
 $('trendSearch').oninput=e=>{trendLimit=20;trendTerm=e.target.value;chartRows()}
}


function whatIf(g){
 const offer=Number(g.offer?.match(/(\d{1,4})[- ]?(?:Robux|R\$)/i)?.[1]||0)
 if(!offer||!g.axes)return''
 const adjust=(k,label,low,high,step,value,u)=>`<label class="slide"><span>${label} <b id="n-${k}"></b></span><input data-assume="${k}" id="a-${k}" type="range" min="${low}" max="${high}" step="${step}" value="${value}" data-unit="${u}"></label>`
 return `<details class="peer scenario">
 <summary>What would the numbers need to be? ${ic('more')}</summary><p>Change these invented daily inputs to explore a single offer. They are not benchmarks or forecasts.</p>
 <div class="duo"><div>
 ${adjust('people','Unique players',100,100000,100,10000,'')}
 ${adjust('minutes','Minutes per player',1,120,1,15,' min')}
 ${adjust('eligible','Still eligible to buy',0,100,1,70,'%')}
 ${adjust('buy','Buyers among eligible players',0,10,0.1,1,'%')}
 ${adjust('price','Pass price',1,Math.max(999,offer),1,offer,' R$')}
 </div>
 <div class="unit"><small>Average concurrent players</small><b class="statnum" id="demo-ccu"></b>
 <small>Whole buyers in the example</small><b class="statnum" id="demo-sales"></b>
 <small>Gross Robux from this pass</small><b class="statnum" id="demo-rev"></b></div></div>
 <p class="tiny">Average concurrency = total player minutes ÷ 1,440. Gross = rounded buyers × price. Assumes one purchase per eligible buyer, before any fees, regional pricing or taxes. Peak concurrency, retention and real cash income are unknown.</p></details>`
}
function estimate(){
 const ranges=[...document.querySelectorAll('[data-assume]')];if(!ranges.length)return
 const v={}
 for(let el of ranges){
  const k=el.dataset.assume;v[k]=Number(el.value)
  $('n-'+k).textContent=fmt(v[k])+el.dataset.unit
  el.style.setProperty('--fill',((v[k]-Number(el.min))/(Number(el.max)-Number(el.min))*100)+'%')
 }
 const buyers=Math.round(v.people*v.eligible*v.buy/10000)
 $('demo-ccu').textContent=fmt(Math.round(v.people*v.minutes/1440*10)/10)
 $('demo-sales').textContent=fmt(buyers)
 $('demo-rev').textContent=fmt(v.price*buyers)
}
function methods(){
 let m=DATA.stats,cols=[['S+',95],['S',87],['A',77],['B',65],['C',50],['D',35],['F',0]]
 const rubric=[['First click',20],['Ambition',15],['Visible progress',25],['Social appeal',15],['Paid value',25]]
 $('page').innerHTML=navHeader('28 Dec 2026 · Study notes','How we choose a game','An illustrated design is a hypothesis. A working browser test is a reason to try it with people. Neither tells us that players will come back or buy anything.')+
 `${fieldChart()}<div class="statgrid">${[[m.fresh,'New pitches'],[m.revised,'Reworks'],[m.found,'Roblox matches'],[m.shops,'Pass catalogues'],[m.products,'Listed passes']].map(([n,t])=>`<div class="unit"><strong class="statnum">${fmt(n)}</strong><p>${t}</p></div>`).join('')}</div>
 <section class="duo notearea">
 <div><h2>All ${m.count} decisions</h2><p>Each new pitch and each revision is counted once, even if it stayed private. Four earlier controls were rescored. The toy rescue had a separate follow-up review after the controls changed.</p>
 ${cols.map(([letter,min])=>`<div class="dist"><b>${letter}</b><small>${min}+</small><div class="track"><i style="width:${(m.grades[letter]||0)*100/m.count}%"></i></div><strong>${m.grades[letter]||0}</strong></div>`).join('')}
 </div><div><h2>Commercial criteria</h2>
 ${rubric.map(([name,n])=>`<div class="axis"><span>${name}</span><span class="track"><i style="width:${n*4}%"></i></span><strong>${n}%</strong></div>`).join('')}
 <p>Four AI reviewers score each of these factors from 0 to 4 in two pairs. Each pair also scores clarity, feasibility, return value, paid appeal, social play and market fit from 0 to 5. A third reviewer in each panel recommends a test, hold or rejection.</p></div></section>
 <div class="duo notearea"><div>
 ${block('A score can fall','The lower commercial score in a pair is checked against its practical grade and hard limits for weak criteria, scope or overlap. The lower panel result stands. An editorial overlap veto can cut a higher grade to 64. Reviewers used related AI models. Human voting could produce a different result.')}
 ${block('A test is a small bet','A score of 87 opens S for design quality. The funding case still needs evidence that players return and buy. A weak concept can still contain a mechanic worth a short test. No game here is cleared for full production.')}
 ${block('What is on this site',priv?'This local research edition includes weak and rejected designs. The same codes identify the public finalists, but the rest of this file should stay private.':'The latest selection is mixed with earlier Studio tests and the original 315 designs. The latter retain the original concept grades and older assessment methods. Scores across groups are approximate comparisons.')}
 </div><div>
 ${block('The market check',fmt(m.queries)+' Roblox searches across '+fmt(m.terms)+' distinct phrases returned '+fmt(m.found)+' different games. Direct checks brought the total to '+fmt(m.details)+'. We matched public listings to their game identifiers, sampled pass catalogues and used public evidence from other markets. No search can establish that an idea is unique.')}
 ${block('Two complete weeks','RBLXStat had 14 consecutive daily readings for '+histories.length+' of '+DATA.checks.periodSample+' selected games. Weekly means include every day from 14 to 27 December 2026. Missing days were never filled with zero. The two midday Roblox counts and Up-and-Coming placement determine the rising indicator.')}
 ${block('What to measure first','Compare equally rewarding versions with new players. Track first-action success, immediate exits, voluntary second tasks and intentional play with friends. Check days 1 and 7 by cohort. Measure unique buyers, repeat usage and free-player retention before projecting revenue.')}
 ${block('Art and data','Original AI-generated concept art illustrates the target fantasy. Browser sketches use simpler shapes and may simulate the physics. Market data are dated public observations. Saved picks and test reactions stay in this browser until you copy a link.')}
 </div></div>
 <div class="group">${official('https://create.roblox.com/docs/discovery','Roblox discovery','btn soft')}${official('https://create.roblox.com/docs/production/analytics/retention','Retention','btn soft')}${official('https://create.roblox.com/docs/production/analytics/monetization','Monetization','btn soft')}${official('https://www.roblox.com/charts','Roblox charts','btn soft')}
 ${priv?'':'<a href="library.html#discovery" class="btn soft">Original research '+ic('ext')+'</a>'}</div>`
}
function reworks(){
 let variants=ideas.filter(q=>q.before)
 $('page').innerHTML=navHeader('Same idea, different choice','Reworks','A new version has to earn its place. The original comparisons used shuffled pitches. Save the Plushies! used different panels before and after the change. Scores refer to proposals, not player results.')+
 variants.map(g=>{
  const before=g.before,delta=g.score-before.score
  return `<article class="revision" data-revision="${g.id}"><div class="line"><h2>${esc(g.title)}</h2>${blind?'':`<span class="flag ${delta>0?'up':'down'}">${delta>0?'+':''}${delta} points</span>`}</div>
  <div class="duo">${[before,g].map((v,i)=>`<div class="unit"><div class="line"><b>${i?'Revision':'Earlier version'}</b>${grade(v)}</div>
  <p>${esc(v.hook)}</p><p>${esc(v.play)}</p>
  <details class="peer"><summary>Proposed purchase ${ic('more')}</summary><p>${esc(v.offer)}</p></details></div>`).join('')}</div>
  ${block('What changed',g.change,'tint')}
  ${g.id==='r162'?'<p class="copy">A one-point change is effectively a tie. The stronger test is whether players choose to switch on a fresh lawn once the tutorial is gone.</p>':''}
  <div class="group">${g.control?'<button class="btn soft" data-control="'+g.id+'">'+ic('play')+'Auto crew</button>':''}${g.demo?'<button class="btn lime" data-play="'+g.id+'">'+ic('play')+(g.id==='c40'?'Play rescue':'Switch seats')+'</button>':''}<a class="btn soft" href="#idea/${g.id}">Full review ${ic('next')}</a></div></article>`
 }).join('')+
 (!priv?`<h2>Other decisions</h2><div class="decisionlist">
 ${[['claws','Win More Claws!','73 → 73','The control change tied. Keep the simpler version.'],['power','Pull Cars From Mud!','49 → 64','Improved, but below the prototype threshold. Keep the original tug test for comparison.'],['race3','Race for Parts!','64 → 60','The revised purchase did not strengthen the race. Keep the earlier driving test.']].map(([k,n,gradeText,t])=>`<a class="decision" href="Play/${k}.html"><div><b>${n}</b><p>${t}</p></div>${blind?'':'<strong>'+gradeText+'</strong>'}${ic('next')}</a>`).join('')}</div>`:'')
}
function comparison(){
 let selected=versus.map(id=>index.get(id)).filter(Boolean)
 if(selected.length<2){$('page').innerHTML=navHeader('Compare','Choose two games','Use the two arrows on any two or three cards to compare them.','<a class="btn lime" href="#home">Find games</a>');return}
 const fields=[['The loop',g=>g.play],['What gets bigger',g=>g.climb?g.climb.map(c=>c[0]).join(' → '):g.progress],['Why return?',g=>g.progress],['Monetization',g=>g.offer],['The biggest risk',stop],['First test',g=>g.watch||g.test],['Smallest build',g=>g.scope]]
 $('page').innerHTML=navHeader('Two or three at once','Compare games','Look for changes in player decisions, return value and commercial risks.',(priv?'':'<button data-share-vs class="btn lime">'+ic('share')+'Share comparison</button>')+'<button data-clear-pair class="btn soft">Clear</button>')+
 `<div class="compare" style="--count:${selected.length}">${selected.map(g=>`<div data-column="${g.id}"><div class="cTop"><a href="#idea/${g.id}"><img src="${g.art}" alt=""><h3>${esc(g.title)}</h3></a><div class="line">${grade(g)}${action(g,'compare')}</div>${ratingRows(g,['Progression','Return','Paid value','Social','Build'])}</div>
 ${fields.map(([title,s])=>block(title,s(g)||'See the original review.')).join('')}</div>`).join('')}</div>
 <p class="caption">Judgements out of 100 from the available review. Original Studio trials have no separate axis scores. A low mark is a question to test, not a forecast.</p>`
}


const readTests={
 t39:['Automation','The cab runs your actual turns. Does someone watching realise that taking a detour can change what the new driver earns?'],
 r162:['Crew size','Can a spectator point to the old mower and name who is using it now? Keep both cutting trails on screen.'],
 b113:['Reach','The tools get bigger. Can anyone see that the crowd also remembers the order of your brush strokes? Replay a crooked stripe.'],
 k051:['New routes','The roof jump reads well. The hard part is making it obvious that the last car became the next ramp. Keep its paint and dents.'],
 e102:['World change','Turn the lights off, aim the beam, then start the tram under it. A bigger illuminated ring alone tells half the story.'],
 b061:['New move','The spring reads instantly. The low seat looks weaker until it skips beneath a ceiling the spring cannot clear. Show both shots together.'],
 e071:['Capacity','The den looks cosier. Let two more guests sit down the instant the bench unfolds, then show what blocks the popcorn.'],
 k031:['Reach','A longer slide is obvious. Leave the first basket in shot so a new player can see that the banked corner reaches a different shelf.'],
 e092:['World change','The first swarm lights a path. Make the last swarm hold up a real crossing and show a friend walk on it.'],
 f131:['Reach','Pan out only as each new floor opens. A player should see which level loses cover when the lift moves.'],
 b151:['New move','The extra passenger is clear. A friend needs to see where the short rope can turn that the long one cannot.'],
 e141:['Capacity','Counting carriages is easy. The return loop needs a fork in view so the driver can see a different way down.'],
 f191:['New move','The spread shot reads. Keep the same wall on each court to show a lob flying over it and the straight shot sticking to it.'],
 b032:['Audience','A larger crowd is obvious. Give the raincoat and concert audiences recognisable silhouettes so you can see who the clothes attracted.'],
 e142:['Mastery','The track looks richer. Show the saved ghost take the old fork, then let the improved run overtake it.'],
 b081:['Collection','The prize rack fills up. The shot a keeper catches must be the same one they can demonstrate at the other end.'],
 f071:['Collection','The showroom grows. Keep the first pickup in view beside a much harder ramp so skill and ownership stay connected.'],
 e192:['Reach','A longer line reads clearly. Freeze the pulse at a fork before it fans out so a friend can trace the route.'],
 b013:['New move','The camera is easy to recognise. One moving guest and one frozen copy should share a frame or the rule disappears.']
}
let blindReads=new Map()
const powerKeys=()=>Object.keys(readTests).filter(k=>index.get(k)?.upgradeArt)
function showPower(mode){
 const ids=powerKeys(),test=mode==='blind'
 const actions=test?'<a class="btn soft" href="#upgrades">'+ic('info')+'Show all</a>':'<a href="#upgrades/blind" class="btn lime" data-blind-art>'+ic('blind')+'Test blind</a>'
 $('page').innerHTML=navHeader(many(ids.length,'design')+' · Concept art',test?'What changed?':'Visible upgrades',test?'Look at each picture. Can you tell what the player can do at the end that they couldn’t do at the start? Pick an answer to see the pitch.':'Follow the same player through three proposed upgrades. Test blind to see how much the pictures explain on their own.',actions+(!priv?'<button class="btn soft" data-share-art>'+ic('share')+(test&&blindReads.size?'Share answers':'Share test')+'</button>':''))+
 (test?'<div class="line powerHead"><b id="powerCount" aria-live="polite"></b><button class="small-link" data-reset-art>Start over '+ic('loop')+'</button></div>':'')+
 '<div class="powerGrid">'+ids.map((id,i)=>{
   let g=index.get(id),[axis,note]=readTests[id]
   return `<article class="powerCard" data-power="${id}">
    <div class="climb"><div class="line"><span class="overline">${String(i+1).padStart(2,'0')} <span data-explain> · ${axis}</span></span><span data-explain>${action(g,'save')}</span></div>
    <img loading="${i<2?'eager':'lazy'}" src="${g.upgradeArt}" width="1320" height="742" alt="${esc(g.climb.map(p=>p[0]).join(' → '))}">
    <ol data-explain>${g.climb.map(([k,t],n)=>'<li><span>0'+(n+1)+'</span><b>'+esc(k)+'</b><small>'+esc(t)+'</small></li>').join('')}</ol></div>
    ${test?'<div class="powerRead group"><button class="chip" data-read="clear">I get it</button><button class="chip" data-read="unclear">Unclear</button></div>':''}
    <div class="verdictArt" data-explain><h2><a href="#idea/${id}">${esc(g.title)} ${ic('next')}</a></h2><p>${esc(note)}</p></div>
   </article>`
 }).join('')+'</div>'
 if(test)syncReads()
}
function syncReads(){
 for(let c of document.querySelectorAll('[data-power]')){
  let id=c.dataset.power
  for(let d of c.querySelectorAll('[data-explain]'))d.hidden=!blindReads.has(id)
  for(let d of c.querySelectorAll('[data-read]'))d.setAttribute('aria-pressed',String(blindReads.get(id)===d.dataset.read))
 }
 $('powerCount').textContent=blindReads.size+' of '+powerKeys().length+' judged · '+[...blindReads.values()].filter(x=>x==='clear').length+' clear'
 if(!priv)document.querySelector('[data-share-art]').innerHTML=ic('share')+(blindReads.size?'Share answers':'Share test')
}
function powerResult(data){
 const pairs=new Map(data.split(',').slice(0,30).map(v=>v.split('.')).filter(([i,v])=>powerKeys().includes(i)&&['clear','unclear'].includes(v)))
 $('page').innerHTML=navHeader('Shared answers','Visible upgrades',many(pairs.size,'picture')+' judged by one viewer. These responses describe how clear a picture was. They do not predict demand.', '<a class="btn lime" href="#upgrades/blind">Try it yourself '+ic('next')+'</a>')+
 '<div class="decisionlist">'+[...pairs].map(([k,v])=>{let g=index.get(k);return `<a class="decision" href="#idea/${k}"><img src="${g.upgradeArt}" alt="" width="98"><b>${esc(g.title)}</b><strong>${v}</strong>${ic('next')}</a>`}).join('')+'</div>'
}


const sheet=$('sheet'),popup=$('popup')
const search=$('searchfield')
let toastTimer=0,activeTrial=null,routeStamp='',lastMap='',listPosition=0
const normalizeIds=txt=>slugs(String(txt||'').split(',')).slice(0,500)
function notify(text){
 clearTimeout(toastTimer)
 for(let a of document.querySelectorAll('.notice'))a.remove()
 const modal=popup.open?popup:sheet.open?sheet:null
 const el=modal?document.createElement('div'):$('toast')
 if(modal){el.className='notice';el.setAttribute('role','status');modal.append(el)}
 el.textContent=text;el.hidden=false
 toastTimer=setTimeout(()=>{if(modal)el.remove();else el.hidden=true},2500)
}
function pageURL(fragment){
 return ((location.protocol==='https:'||location.protocol==='http:')?location.origin+location.pathname:PUBLIC)+fragment
}
function share(fragment,heading,local=''){
 popup.innerHTML=`<div class="line"><h2>${esc(heading)}</h2><button class="round" data-pop-close aria-label="Close share panel">${ic('x')}</button></div>
 <p>${priv?'The research file is private. Only the selected titles are copied.':'Anyone with the link can open this view. Their own saved picks will stay unchanged.'}</p>
 <label class="copyurl"><textarea readonly id="shareURL" aria-label="Link or titles to copy" spellcheck="false">${esc(priv?local:pageURL(fragment))}</textarea></label>
 <button id="copyURL" class="btn lime">${ic('share')} ${priv?'Copy titles':'Copy link'}</button>`
 popup.showModal();$('shareURL').focus();$('shareURL').select()
 $('copyURL').onclick=async()=>{
  let f=$('shareURL'),valid=false;f.select()
  try{await navigator.clipboard.writeText(f.value);valid=true}catch{try{valid=document.execCommand('copy')}catch{}}
  if(valid){$('copyURL').innerHTML=ic('check')+' Copied'}else{f.focus();f.select();notify('Copy the selected text from this box.')}
 }
}
function showTrial(g,control=false,extras=false,code=''){
 if(!g?.demo)return
 let src=extras?g.demo+'#extras':control&&g.control?g.control:g.demo
 if(g.id==='b081'&&/^[LRAB]{3}$/.test(code)&&new Set(code).size===3)src=g.demo+'#set-'+code
 if(['c40','p40','h40','t40'].includes(g.id)&&/^job-[1-9]\d{0,2}-[01]$/.test(code))src=g.demo+'#'+code
 if(g.id==='c40'&&/^(?:(?:team|parcel)-[1-9]\d{0,2}-[0-3]-[0-3](?:-[0-3])?|crew-[0-3]-[1-9]\d{0,2})$/.test(code))src=g.demo+'#'+code
 if(g.id==='t39'&&/^N?R?[0-3]{4}$/.test(code))src=g.demo+'#fleet-'+code
 const pilot=g.id==='t39'&&/^[ABC][12]$/.test(code)
 if(pilot)src=g.demo+'#pilot-'+code
 selected=g;activeTrial={id:g.id,control:!!control,extras,pilot}
 sheet.className='playerWin'
 sheet.innerHTML=`<div class="pToolbar"><b>${esc(pilot?'Cab Shift':extras?g.preview.name:g.title)}${control?' · Automatic':''}</b><div class="group"><a target="_blank" rel="noopener" class="round" href="${src}" aria-label="Open full screen">${ic('ext')}</a><button class="btn lime" data-end-play>Finish ${ic('check')}</button></div></div>
 <iframe id="player" title="Play ${esc(pilot?'Cab Shift':g.title)}" src="${src}" allow="fullscreen"></iframe>`
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;tools()
 $('player').addEventListener('load',()=>{const p=$('player');if(!p)return
  if(location.protocol!=='file:'){try{
   if(new URL(p.contentWindow.location).pathname===location.pathname&&!p.contentWindow.location.hash.startsWith('#play/')){endTrial();return}
  }catch{}}
  p.focus({preventScroll:true})
 })
}
function endTrial(){
 if(!activeTrial)return
 const g=index.get(activeTrial.id)
 if(activeTrial.pilot){history.replaceState(null,'','#playable');resolve();return}
 if(activeTrial.extras){history.replaceState(null,'','#idea/'+g.id+'/business');resolve();return}
 sheet.className='voteWin'
 const ctl=activeTrial.control
 sheet.innerHTML=`<button class="round closeSheet" aria-label="Close trial" data-close>${ic('x')}</button>
 <img src="${g.art}" alt=""><div class="modalpad"><span class="overline">${esc(g.title)}${ctl?' · Auto':''}</span>
 <h2>Would you play again?</h2><p>Your answer stays on this device. No account or purchase needed.</p>
 <div class="group"><button class="btn lime" data-vote="again">Again</button><button class="btn soft" data-vote="maybe">Maybe</button><button class="btn soft" data-vote="pass">Pass</button></div>
 <div class="group"><button class="small-link" data-${ctl?'control':'play'}="${g.id}">${ic('loop')} Retry</button><a class="small-link" href="#idea/${g.id}">See the idea ${ic('next')}</a></div></div>`
 sheet.querySelector('[data-vote]').focus({preventScroll:true})
}
window.addEventListener('message',e=>{if(e.source&&e.source===$('player')?.contentWindow&&e.data?.endTrial===activeTrial?.id)endTrial()})
const getRoute=()=>location.hash||'#home'
function popTo(){
 if(!sheet.open)return
 const prev=returnPage&& !/^#(try|idea)\//.test(returnPage)?returnPage:'#home'
 history.replaceState(null,'',prev)
 sheet.close();sheet.innerHTML='';selected=null;activeTrial=null
 if(!routeStamp||routeStamp!==prev)resolve()
 else{document.title=routesMenu[route]+' · Play Shelf';tools();if(route==='playable'||route==='saved')listScreen()}
 if(modalOrigin?.isConnected)modalOrigin.focus({preventScroll:true})
 modalOrigin=null
}
sheet.addEventListener('cancel',e=>{e.preventDefault();popTo()})
sheet.addEventListener('click',e=>{if(e.target===sheet){
 let b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popTo()
}})
function pending(){
 $('foot').innerHTML=priv?'Local workshop · Private research · AI review':'Play Shelf · Illustrated pitches &amp; AI reviews · <a href="library.html#gallery">Original gallery</a> · <a href="Play/studio.html">Earlier trials</a>'
}
function refresh(){
 nav();feat()
 const board=['home','playable','saved','find','collection','list'].includes(route)
 $('library').hidden=!board
 if(board)listScreen()
 else if(route==='charts'){const [,mode,id]=routeStamp.split('/');if(mode==='weeks'&&histories.length)showWeeks(id);else if(mode==='checks')showChecks(id);else if(mode==='lab')researchLab();else showCharts()}
 else if(route==='vs')comparison()
 else if(route==='revisions')reworks()
 else if(route==='methods')methods()
 else if(route==='results')showResults()
 else if(route==='upgrades')showPower(lastMap)
 else if(route==='read')powerResult(lastMap)
 tools()
}
function showResults(){
 const votes=lastMap.split(',').slice(0,100).map(v=>v.split('.')).filter(([i,v])=>index.has(i)&&['again','maybe','pass'].includes(v))
 $('page').innerHTML=navHeader('Shared feedback','Playtest choices','One person’s reactions, encoded in this link. These do not count as measured retention.')+`<div class="decisionlist">${votes.map(([id,v,ctl])=>{
  const g=index.get(id);return `<a class="decision" href="#idea/${id}"><img src="${g.art}" width="95" alt=""><b>${esc(g.title)} ${ctl==='auto'?'· Auto':''}</b><strong>${v}</strong>${ic('next')}</a>`}).join('')}</div>`
}
function resolve(){
 let hash=getRoute(), [key,arg='',variant='']=hash.slice(1).split('/')
 if(popup.open)popup.close()
 if(key==='idea'||key==='try'){
  const g=index.get(arg)
  if(!g||key==='try'&&!g.demo){history.replaceState(null,'','#home');resolve();notify('This game is missing from this edition.');return}
  if(!routeStamp){route='home';refresh();routeStamp='#home'}
  if(!sheet.open){modalOrigin=document.activeElement;returnPage=routeStamp}
  if(key==='try')showTrial(g,variant==='auto'&&!!g.control,variant==='extras'&&!!g.preview,hash.match(/^#try\/b081\/set-([LRAB]{3})$/)?.[1]||hash.match(/^#try\/t39\/fleet-(N?R?[0-3]{4})$/)?.[1]||hash.match(/^#try\/t39\/pilot-([ABC][12])$/)?.[1]||(['c40','p40','h40','t40'].includes(g.id)?variant:''))
  else{activeTrial=null;detail(g,['market','business','critics','build'].includes(variant)?variant:'game')}
  document.title=g.title+' · Play Shelf';return
 }
 if(sheet.open){sheet.close();sheet.innerHTML='';selected=null;activeTrial=null}
 if(key==='panel'){history.replaceState(null,'','#home');$('panel').focus();return}
 if(!Object.hasOwn(routesMenu,key)){
  if(!priv&&hash!=='#home'){location.replace('library.html'+location.search+hash);return}
  key='home';hash='#home'
 }
 if(hash!==routeStamp)clearFields()
 if(key==='list')list=normalizeIds(arg)
 if(['results','upgrades','read'].includes(key))lastMap=arg
 if(key==='vs'){versus=normalizeIds(arg).slice(0,3);keep(storeKey+'vs',versus)}
 phrase=''
 if(key==='find'){try{phrase=decodeURIComponent(arg).slice(0,180)}catch{phrase=''}}
 search.value=phrase
 route=key;routeStamp=hash;refresh()
 document.title=routesMenu[key]+' · Play Shelf'
 window.scrollTo(0,0)
}
function navigate(hash){
 if(getRoute()===hash)resolve()
 else location.hash=hash
}
search.oninput=()=>{
 phrase=search.value.slice(0,180)
 clearFields()
 route=phrase.trim()?'find':'home';routeStamp=phrase.trim()?'#find/'+encodeURIComponent(phrase):'#home'
 history.replaceState(null,'',routeStamp)
 document.title=routesMenu[route]+' · Play Shelf'
 refresh();window.scrollTo(0,0)
}
function toggleBlind(){
 blind=!blind;keep(storeKey+'blind',blind)
 if(blind){onlyGrade='';if(filter==='high')filter='';if(sortBy==='rating')sortBy='curated'}
 refresh()
 if(sheet.open&&selected&&!activeTrial)detail(selected,activeTab)
}
document.addEventListener('change',e=>{
 if(!['narrow','gradeFilter','sorter'].includes(e.target.id))return
 const {id,value}=e.target
 if(id==='narrow')filter=value
 if(id==='gradeFilter')onlyGrade=value
 if(id==='sorter')sortBy=value
 batch=20;feat();listScreen()
 $(id)?.focus({preventScroll:true})
})
document.addEventListener('input',e=>{if(e.target.hasAttribute('data-assume'))estimate()})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b)return
 const x=b.dataset,id=b.id,key=k=>Object.hasOwn(x,k)
 if(key('read')){blindReads.set(b.closest('[data-power]').dataset.power,x.read);syncReads();return}
 if(key('resetArt')){blindReads.clear();syncReads();return}
 if(key('shareArt')){const has=blindReads.size&&lastMap==='blind';share(has?'#read/'+[...blindReads].map(pair=>pair.join('.')).join(','):'#upgrades/blind',has?'Share your answers':'Share the blind test');return}
 if(key('popClose')){popup.close();return}
 if(key('close')){popTo();return}
 if(key('tab')){drawTab(x.tab,true);return}
 if(key('save')){
  if(saved.has(x.save))saved.delete(x.save);else saved.add(x.save)
  updateSaved();notify(saved.has(x.save)?'Saved to your shortlist.':'Removed from your shortlist.');return
 }
 if(key('saveGroup')){list.forEach(k=>saved.add(k));updateSaved();notify('Added to your shortlist.');return}
 if(key('compare')){compareOne(x.compare);return}
 if(key('doCompare')&&versus.length>1){navigate('#vs/'+versus.join(','));return}
 if(key('clearPair')){versus=[];keep(storeKey+'vs',[]);if(route==='vs')navigate('#home');else refresh();return}
 if(key('blind')){toggleBlind();return}
 if(key('shareOne')){share('#idea/'+x.shareOne,'Share a game',index.get(x.shareOne).title);return}
 if(key('shareVs')){share('#vs/'+versus.join(','),'Share comparison');return}
 if(key('shareList')){let ids=route==='saved'?[...saved]:list;share('#list/'+ids.join(','),priv?'Copy selected titles':'Share shortlist',ids.map(i=>index.get(i).title).join('\n'));return}
 if(key('results')){
  const groups=Object.entries(feedback).filter(([k,v])=>index.has(k.split(':')[0])&&['again','maybe','pass'].includes(v)).map(([k,v])=>k.split(':')[0]+'.'+v+(k.includes(':')?'.auto':''))
  share('#results/'+groups.join(','),'Share your reactions');return
 }
 if(key('play')||key('control')){navigate('#try/'+(x.play||x.control)+(x.control?'/auto':''));return}
 if(key('endPlay')){endTrial();return}
 if(key('vote')&&activeTrial){feedback[activeTrial.id+(activeTrial.control?':auto':'')]=x.vote;keep(storeKey+'votes',feedback);popTo();notify('Reaction saved here.');return}
 if(key('genre')){genre=x.genre;batch=20;feat();listScreen();return}
 if(key('clear')){clearFields();search.value=phrase='';navigate('#home');return}
 if(key('clean')){clearFields();feat();listScreen();return}
 if(id==='tune'){showFilters=!showFilters;listScreen();return}
 if(id==='loadmore'){batch+=20;listScreen();return}
 if(key('chart')){trendMode=x.chart;trendLimit=20;showCharts();return}
 if(key('linked')){relatedOnly=!relatedOnly;trendLimit=20;showCharts();return}
 if(id==='moretrends'){trendLimit+=25;chartRows();return}
 if(b.tagName==='A'&&b.getAttribute('href')===getRoute()&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();clearFields();resolve()
 }
})
window.addEventListener('keydown',e=>{
 if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&!sheet.open&&!popup.open&&!e.ctrlKey&&!e.metaKey){e.preventDefault();search.focus();search.select()}
 if(e.key==='Escape'&&search===document.activeElement&&!search.value)search.blur()
})
window.addEventListener('hashchange',resolve)
window.addEventListener('pageshow',e=>{if(e.persisted&&!priv){
 for(const k of [...saved])if(['classic','studio'].includes(index.get(k)?.kind))saved.delete(k)
 for(const k of slugs([...array(oldSaved),...array(studioSaved)]))saved.add(k)
 refresh()
}})
pending();resolve()
