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
 d44:['#122337','Drag the truck. Release the cable. Can you knock over a whole street with one pull?','Physics · New playtest'],
 v44:['#301c3c','Grab the tip of a gold seam. Feed the whole thing into your drill and grow 21 saws.','Free Dig · New version'],
 s44:['#103141','Each swimmer you save makes your rescue line longer. Reach the raft before the wave hits.','Survival · New playtest'],
 f43:['#41243a','Cut rock to grow your drill. Take every saw you earn straight into the next mine.','One drill · Playtest'],
 t43:['#203932','Drop a whole branch with one cut. Save the amber heart to grow a golden tree.','New · Branch test'],
 b43:['#203447','Roll up whole cars. Aim at a toy city and launch every last one.','New · Crash test'],
 p42:['#102d47','Paint its arm by number. Aim the roller to finish the rest of the robot.','Colouring test'],
 g42:['#402413','Collect gold in the tank. Use the gravel under your tracks to reach the next ledge.','Digging test'],
 s41:['#0b2c32','Eat a support. Chase falling floors. Catch the orange roof to keep the building in your skyline.','Physics test'],
 j41:['#362516','Crush one car into a bridge. Get the other across. How many can you bring home?','Machinery test'],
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
 '<div class="group">'+(id==='f43'?'<a class="btn lime" href="#try/f43/keep">'+ic('play')+'Play now</a>':g.demo?'<button class="btn lime" data-play="'+id+'">'+ic('play')+'Play now</button>':'')+'<a class="btn '+(g.demo?'ghost':'lime')+'" href="'+(id==='f43'?'#charts/drill':'#idea/'+id)+'">'+ic('info')+'View idea</a></div></div>'+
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
 '<div class="rate">'+grade(g)+esc(g.genre)+(g.kind==='revision'?' · Revised':g.status==='Archive'?' · Archive':!blind&&g.status==='Hold'&&!g.trialDecision?' · On hold':'')+'</div>'+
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
const activeRows=priv?ideas:[...fresh.filter(q=>q.status!=='Hold'||(q.trialDecision&&q.demo)),...studioList,...ideas.filter(s=>s.kind==='classic'&&s.status==='Earlier pick')]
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
  <div class="move-learn"><p>${esc(q.explain)}</p>${q.example?`<a class="small-link" href="${esc(q.example)}">${ic('play')}${g.id==='t39'?'Race this fleet':g.id==='c40'?'Try this pair':g.id==='s41'?'Play the jet tower':g.id==='j41'?'Try road 248':g.id==='d44'?'Play street 265':g.id==='v44'?'Play mine 265':g.id==='s44'?'Play beach 265':g.id==='f43'?'Try cave 265':g.id==='t43'?'Try tree 265':g.id==='b43'?'Try road 265':g.id==='p42'?'Paint robot 333':g.id==='g42'?'Try the compactor':'Face this shared set'}</a>`:''}</div>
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
  page+=mini43('arcade')+trialStrip()+routeBanner()
  title='Pick a test'
 }else if(route==='saved'||route==='list'){
  const self=route==='saved'
  page=navHeader(self?'Saved on this device':'From a shared link',title,self?'Use the two arrows on any card to compare up to three designs.':'Your own shortlist is unchanged. Save the ones you like.',count?shareButton()+(self?'':'<button class="btn soft" data-save-group>'+ic('save')+'Save all</button>'):'')
  title=self?'Saved ideas':'Selected ideas'
 }else if(route==='home'){
  page+=mini43('lead')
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
 ${r?`<div class="summarybars">${r.map((q,i)=>`<div>${dataRow('Panel '+(i+1),(g.rule43?'Design '+q.raw+' · Build '+q.build:'Commercial '+q.cash+' · Practical '+q.build),q.grade+' '+q.score)}<div class="track"><i style="width:${q.score}%"></i></div></div>`).join('')}</div><p class="tiny">${g.rule43?'The lower design score stands. Build feasibility and funding votes are separate.':'The lower overall score stands. A close competitor can lower it further.'}</p>`:g.oldPanels?`<p>Earlier panels · ${esc(g.oldPanels)}</p>`:'<p>Original commercial and practical review.</p>'}
 </div><div>${ratingRows(g)}${graphHint(g)}</div></div>
 ${block('Biggest objection',stop(g),'red')}
 ${r?r.map((v,i)=>`<details class="peer" ${i===0?'open':''}><summary>Panel ${i+1} · ${v.grade} ${v.score}<span>${esc(v.decision[0])}</span></summary>
 <p>${esc(v.decision[1])}</p><div class="duo">${v.marks.map((y,j)=>`<section class="unit"><b>Reviewer ${i*v.marks.length+j+1}</b><p>${esc(y[1])}</p><p>${esc(y[3])}</p></section>`).join('')}</div></details>`).join(''):(g.comments||[]).map((s,i)=>block('Reviewer '+(i+1),s)).join('')}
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
 ${offers.length?`<div class="textblock"><h3>Prices in nearby games</h3><p class="tiny">Sampled listings on ${(eat41.tests[g.id]||['d44','v44','s44','f43','t43','b43','p42','g42'].includes(g.id))?'29':'28'} Dec 2026. Units sold are unknown.</p>
 ${offers.map(a=>`<a class="passrow" href="https://www.roblox.com/game-pass/${a.id}" target="_blank" rel="noopener noreferrer"><span><b>${esc(a.name)}</b><small>${esc(a.game)}</small></span><strong>${fmt(a.price)} R$</strong>${ic('ext')}</a>`).join('')}</div>`:''}</div></div>
 ${block('What transfers to Roblox',g.case,'tint')}
 ${g.outside?.length?official(g.outside[0],g.outside[1]+' · Outside reference'):''}
 `
}
function deckStudy(g){
 const test=g.deckTest
 if(blind||!test)return ''
 return `<section id="deck-trial" class="deck-trial">
 <a class="small-link f40raceLink" href="#charts/switch">${ic("play")}Compare the two drivers ${ic("next")}</a>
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
 if(g.rule44)b.insertAdjacentHTML('afterbegin',nav44(g.id))
 if(active43.includes(g.id))b.insertAdjacentHTML('afterbegin','<div class="b41 b41nav"><a class="small-link" href="#charts/drill">'+ic('chart')+' Machine tests</a><a class="small-link" href="#charts/drill/test">'+ic('blind')+' Try all three</a>'+related43(g.id)+'</div>')
 if(['p42','g42'].includes(g.id))b.insertAdjacentHTML('afterbegin','<div class="b41 b41nav"><a class="small-link" href="#charts/paint">'+ic('chart')+'Colouring market</a><a class="small-link" href="#charts/paint/decision">Compare both offers '+ic('next')+'</a></div>')
 if(eat41.tests[g.id])b.insertAdjacentHTML('afterbegin','<div class="b41 b41nav"><a class="small-link" href="#charts/bites/'+(g.id==='s41'?'9351498585':'10172744706')+'">'+ic('chart')+'Compare the closest game</a>'+info41('tests','Two finalist tests')+(g.id==='s41'?info41('width','Try five widths'):'')+'</div>')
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
 <div class="intro"><div class="byline">${grade(g)}${reviewAnchor(g)}${!blind&&g.status==='Hold'&&!g.trialDecision?'<span class="overline" style="color:var(--red)">On hold</span>':''}<span class="overline">${esc(g.genre)}</span>${g.hot?'<span class="hotmark">'+ic('chart')+'Rising reference</span>':''}</div>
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
 ${rival.some(k=>k.at)?'<p class="tiny">Active players when checked on '+((eat41.tests[g.id]||['d44','v44','s44','f43','t43','b43','p42','g42'].includes(g.id))?'29':'28')+' Dec. Bars share a scale within this idea.</p>':''}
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
   ${DATA.forward?.labels[row.place]?`<a class="small-link" href="#charts/follow/${row.place}">${ic("chart")} See the next day</a>`:""}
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
function switchLead(){
 if(!DATA.screen?.mowing||!index.has('r162'))return ''
 return `<a class="s40chart f40study" href="#charts/switch"><span class="s40chip mint">${ic('play')} Mow With Your Clones!</span><strong>When did taking over save time?</strong><span>Watch 12 matchups ${ic('next')}</span></a>`
}
function reviewAnchor(g){
 if(g.rule44&&!blind)return '<a href="#charts/moves/jury" class="s40recheck">'+ic('chart')+' See all seven rankings '+ic('next')+'</a>'
 if(g.rule43&&!blind)return '<a href="#charts/drill/jury" class="s40recheck">'+ic('chart')+' Compare the reviews '+ic('next')+'</a>'
 if(g.trialDecision&&!blind)return '<a href="#charts/paint/decision" class="s40recheck">'+ic('chart')+' '+esc(g.trialDecision)+' '+ic('next')+'</a>'
 if(blind)return ''
 const r=DATA.screen?.trial?.ranks.find(v=>v.id===g.id)
 if(!r)return ''
 return `<a href="#charts/decide/${g.id}" class="s40recheck">${ic('chart')} Follow-up · ${r.grades[0]}${r.scores[0]} / ${r.grades[1]}${r.scores[1]} ${ic('next')}</a>`
}
function railCheck(train){
 const labels={S:'Summit',L:'Lake',LS:'Either'}
 const set=train.gallery
 const codes=['LS','SS','LL']
 const boxes=codes.map((code,i)=>`<div class="st40chartbox"><b>${['One pair for each','Both for Summit','Both for Lake'][i]}</b><div class="st40train">
 <span>Lake ↓</span><span>0</span><span>1</span><span>2</span>${[0,1,2].map(l=>`<span>${l}</span>`+set.filter(j=>j[1]===code&&j[2]===l).map(([n,,lake,summit,first,x,y])=>`<a data-job="${n}" data-top="${first}" href="#try/e141/trip-${n}" aria-label="Play charter ${n+1}. ${lake} pairs waiting at Lake and ${summit} at Summit. ${labels[first]} first.">${labels[first]}<small>${x} / ${y}</small></a>`).join('')).join('')}</div></div>`).join('')
 return `<div data-board="train">
  <div class="overline">27 passenger lists · Two seats per coach</div>
  <h3>Four departures make the queue matter</h3>
  <p>With everyone heading to the same station, go there first on all 18 trips. With a split group, five routes tie and only four reward reading the queues. One trick could solve the whole railway.</p>
  <div class="s40links"><a class="small-link" href="#try/e141/trip-12">${ic('play')} Play the lake transfer</a><a class="small-link" href="#try/e141/trip-10">${ic('play')} Reverse the queues</a><a class="small-link" href="#try/e141/guided">${ic('play')} Watch the route choices</a></div>
  <p class="s40fn">Pick any tile to drive. Across is the number of pairs waiting at Summit. Down is the queue at Lake. Tiles show the best first stop and pairs delivered going Lake first / Summit first. Fewer stops win ties.</p>
  <div class="st40trainset">${boxes}</div>
  <p><b>Offer to test</b> · Try the glass roof, three views and bell for free. Both trains earn the same credits on all 54 routes. Would a guest pick the view twice? Until then, keep the proposed 149 Robux car out of production.</p>
  <p class="s40fn">The screenshot featured British Railway. Its <a href="https://apis.roblox.com/game-passes/v1/game-passes/2133402321/product-info" target="_blank" rel="noopener noreferrer">399 Robux Timetable Editor</a> sells control over departures. Run a Train! lists a <a href="https://apis.roblox.com/game-passes/v1/game-passes/2089679664/product-info" target="_blank" rel="noopener noreferrer">99 Robux Luxury Car</a> with higher fares. Neither listing tells us what a view alone will sell. The trip counts come from a model of this browser game.</p>
 </div>`
}

function showDecisions(focus){
 const trial=DATA.screen?.trial
 if(!trial)return showCharts()
 const set=trial.ranks
 const compare=id=>set.find(r=>r.id===id)
 let order='first',selection=compare(focus)||set[0]
 const sum=r=>r.ranks.reduce((n,q)=>n+q,0)
 const by={first:(a,b)=>b.first-a.first||sum(a)-sum(b)||b.low-a.low,test:(a,b)=>b.fund-a.fund||b.low-a.low,floor:(a,b)=>b.low-a.low,old:(a,b)=>b.old-a.old}
 const plans={
 c40:['Test first','The same toy is a prize and a new control. Does the recipient design a return puzzle after they can earn every pilot for free?','Give six pairs no reply prompt. Look for eight of twelve unaided second rescues and three completed voluntary exchanges. Then check for a third.'],
 r162:['Change the offer','The first upgrade makes two machines work. The automatic helper can handle the entire second lawn. A third mower saved a median of one tap.','Keep the handover free. Show players a new venue, then watch whether they invite the same friend back without a reward.'],
 e141:['Second test','Even a guest can change which group gets a seat. A short loop may lose people who came for a long journey.','Compare an identical ride with a fixed itinerary. Only build booking systems if route choice earns an extra voluntary departure.'],
 b113:['Test the second show','Painting a stadium has a strong reveal. A border pack depends on players wanting to show a second design.','Give both versions the same picture. Only one lets the player change the reveal order. Count voluntary replays.'],
 e071:['Check the guest role','A fold-out bench visibly changes the room. The host may be the only person making decisions.','Watch whether a guest returns for the next event and whether the host chooses the preview lights again.'],
 b081:['Check the fifth save','A saved penalty becomes a shot to share. Players who came to score goals may leave before they get it.','Offer a first shot within one session. Count the players who voluntarily play keeper again after they have shared.'],
 b061:['Hold the album','Two bells can create a good first crash. One memorised timing could remove the reason to save alternate runs.','Watch whether anyone reopens an older path to solve a new target before investing in an album.'],
 e142:['Hold the replay board','Guests can start a race from the saved finish. It may be easier to press rematch.','Let players try both for free. Look for a friend choosing to start a new race from a replay.']
 }
 const owner=(id,eyebrow,body,action,caption)=>{
  const g=index.get(id)
  return `<a class="st40feature" href="${action}"><img src="${esc(g.upgradeArt||g.art)}" alt=""><div class="st40caption"><span>${eyebrow}</span><h2>${esc(g.title)}</h2><p>${body}</p><b>${ic('play')}${caption} ${ic('next')}</b></div></a>`
 }
 $('page').innerHTML=navHeader('Studio review · 8 games','Which game gets two days?','Two groups of six AI reviewers compared the new crane game with seven earlier A picks. All twelve chose the same first test. Both groups gave it a C.',`<a href="#charts/lab" class="btn soft">${ic('left')}Research</a><a href="#charts/crew" class="btn soft">${ic('game')}Mower test</a>`)+
 `<div class="s40" id="studioCall">
  <section class="st40pair">
   ${owner('c40','12 / 12 first choices','A bunny you save takes over the second claw. A friend can return a puzzle you need two pilots to solve.','#try/c40','Start at the first belt')}
   ${owner('e141','4 / 4 would test','Let swimmers off by the lake to make room for hikers. Then take a longer train up to the lookout.',trial.train?'#try/e141':'#idea/e141',trial.train?'Drive the train':'See the second test')}
  </section>
  <div class="s40block st40board">
   <div class="s40heading"><div><div class="overline">Original grades · Two new reviews</div><h2>What held up?</h2></div>
    <div role="group" class="st40tools" aria-label="Order designs">${[['first','Test order'],['test','Fund votes'],['floor','Lower score'],['old','Original']].map(([key,label])=>`<button type="button" data-sequence="${key}">${label}</button>`).join('')}</div></div>
   <p class="s40fn">Each group gave a score out of 100. The four funding votes ask whether two development days are justified. Tap a game for the objections.</p>
   <div id="st40table"></div>
   <div id="st40inspect"></div>
  </div>
  <details class="s40block f40method"><summary>Why the grades changed ${ic('more')}</summary>
   <p>The catalogue preserves the review each game received when it was added. Here, two new groups each saw all eight written briefs in a shuffled order with grades removed. Several reviewers had worked on earlier parts of the research. The results are related AI judgements. No player behaviour was measured.</p>
   <p>Each group has four critics and two funding votes, split into two panels. One weak commercial or practical assessment can cap the panel. The lower of the two panels gives the group’s score. S starts at 87 for a concept. The separate funding grade also needs repeat play and purchase evidence. Neither group awarded an S.</p>
   <p>First choices decide test order. Ties use the sum of all twelve ranks, then the lower new score. “Fund votes” counts TEST responses. “Lower score” orders by the weaker of the new reviews. An offer can deserve a cheap test while its case for production remains poor.</p>
   <p>The game and proposal wording, review context and critics can all affect a mark. A lower score does not measure a decline in real players or revenue. The examples and test thresholds here are design judgements.</p>
   <a class="small-link" href="#methods">See scoring rules ${ic('next')}</a>
  </details>
 </div>`
 function paint(scroll=false){
  const marker=s=>blind?'–':s
  const r=selection,g=index.get(r.id),p=plans[r.id]
  document.querySelectorAll('[data-sequence]').forEach(b=>b.setAttribute('aria-pressed',String(order===b.dataset.sequence)))
  $('st40table').innerHTML=`<div class="st40row st40head"><span>Game</span><span>Original</span><span>Group 1</span><span>Group 2</span><span>Fund</span></div>`+
   [...set].sort(by[order]).map(v=>{
    const q=index.get(v.id)
    return `<button type="button" class="st40row" aria-pressed="${r.id===v.id}" data-candidate="${v.id}"><span class="st40game"><img src="${esc(q.art)}" alt=""><b>${esc(q.title)}</b></span><span class="st40old">${marker(q.grade+v.old)}</span>${v.scores.map((n,i)=>`<span class="st40val" data-quality="${v.grades[i]}">${marker(v.grades[i]+n)}</span>`).join('')}<span class="st40fund" aria-label="${v.fund} of 4 would give it two days">${v.fund}/4</span></button>`
   }).join('')
  $('st40inspect').innerHTML=`<section data-issued="${r.id}"><div class="st40sub">
    <div><div class="overline">${p[0]} · ${r.first} first choices · Original ${marker(g.grade+r.old)}</div><h3>${esc(g.title)}</h3></div>
    <div class="s40links"><a class="small-link" href="#idea/${r.id}">Full idea ${ic('next')}</a>${r.id==='r162'?'<a class="small-link" href="#charts/crew">Test three machines '+ic('next')+'</a>':''}${g.demo||r.id==='e141'&&trial.train?`<a class="btn lime" href="#try/${r.id}">${ic('play')}Play</a>`:''}</div>
   </div>
   <p>${p[1]}</p><p><b>Next test</b> · ${p[2]}</p>
   ${r.id==='e141'&&trial.train?railCheck(trial.train):''}
   <div class="st40ranks"><span>Ranks</span>${r.ranks.map((n,i)=>`<i class="${n===1?'top':''}" aria-label="Reader ${i+1} ranked it ${n}">${n}</i>`).join('')}</div>
   <div class="st40votes">${r.panels.map((item,i)=>`<details data-funder><summary>Group ${1+(i>>1)} · ${i%2?'B':'A'} <b>${item.decision[0]} ${marker(item.score)}</b></summary>
    <p>${esc(item.decision[1])}</p><p>${esc(item.decision[2])}</p><p class="s40fn">Commercial score ${marker(item.cash)} · Practical score ${marker(item.build)} · Final ${marker(item.score)}</p>
    ${item.marks.map((z,j)=>`<p><b>Critic ${j+1}</b> · ${esc(z[1])} ${esc(z[3])}</p>`).join('')}
   </details>`).join('')}</div>
   </section>`
  $('st40table').querySelectorAll('[data-candidate]').forEach(b=>b.onclick=()=>{
   selection=compare(b.dataset.candidate)
   paint(true)
  })
  if(scroll)$('st40inspect').scrollIntoView({block:'start'})
 }
 document.querySelectorAll('[data-sequence]').forEach(b=>b.onclick=()=>{order=b.dataset.sequence;paint()})
 paint(!!focus)
}

function showCrew(){
 const x=DATA.screen?.trial?.crew
 if(!x)return showCharts()
 const charge=x.charge,matrix=x.shapes.comparison,paths=['Orchard','Harbour','Moon Cup','Moved obstacle'],prices=x.price
 const n=v=>(v/60).toFixed(2)+'s',c=charge.results.find(v=>v.mode==='charge')
 const ref=(i,title)=>official(prices[i].url,title+' · '+prices[i].price+' R$')
 $('page').innerHTML=navHeader('Mow With Your Clones! · Paid value','Would you keep a third mower?','The starter mower sits idle after the stadium upgrade. We put it back to work. Every new patch you cut gives it one step toward the nearest remaining grass.',`<a href="#charts/decide/r162" class="btn soft">${ic('left')}Both reviews</a><a class="btn lime" href="#try/r162/crew">${ic('play')}Try three mowers</a>`)+
 `<div class="s40" id="crewProof">
 <section class="s40block st40case">
 <div class="st40sub"><div><div class="overline">Stadium · 32 routes and delays</div><h2>What does 149 Robux buy?</h2></div><span class="s40chip mint">Proposed price · Free trial</span></div>
 <div class="st40stats">
  <div><strong>${c.faster} / 32</strong><span>Faster runs</span></div><div><strong>${n(c.gain[1])}</strong><span>Median saving</span></div><div><strong>${c.taps[1]} tap</strong><span>Median reduction</span></div>
 </div>
 <p>With two mowers you steer the tractor and a clone takes the side pitch. Adding the starter on the main lawn made almost every script faster, but the gain was often small. The fully automatic version can clear both lawns in ${n(charge.idle[1][2])} with no steering at all.</p>
 <div class="st40tools" role="group" aria-label="Choose time between taps">${[0,6,15,30].map(d=>`<button type="button" data-pace="${d}">${Math.round(d/60*1000)} ms</button>`).join('')}</div>
 <div class="st40legend"><span>Two mowers</span><span>Third · powered by cuts</span></div>
 <div id="trackPad"></div>
 <p class="s40fn">Each pair follows the same driving rule. The route can adapt to grass that the extra mower has already cut. A shorter bar means a faster stadium finish. These are scripts running on the game clock.</p>
 <div class="s40links"><a href="#try/r162/crew" class="btn lime">${ic('game')}Test all three crews</a><a href="#charts/switch" class="small-link">Compare seat changes ${ic('next')}</a></div>
 </section>
 <section class="s40block st40case" id="pathList">
  <div class="overline">Club grounds · 99 Robux proposal</div><h2>Two away pitches, one opening</h2>
  <p>Six reviewers preferred selling extra venues to selling a third mower. There’s a problem. Start on the right, mow down the middle, then finish on the left. That same plan tied the best result we found on both away grounds.</p>
  <div class="st40maps"><div class="st40maphead"><span>Pitch</span><span>Plan 1</span><span>Plan 2</span><span>Plan 3</span></div>${matrix.map((row,i)=>`<div data-path><strong>${paths[i]}</strong>${row.map(v=>`<span class="${Math.min(...row.map(q=>q.moves))===v.moves?'top':''}">${v.moves}</span>`).join('')}</div>`).join('')}</div>
  <p class="s40fn">Moves to clear the main pitch. Fewer wins. Each plan taps six waypoints and then clears missed patches. Plans 1 and 2 led the original Orchard and Harbour tests. Plan 3 won on the altered Moon Cup.</p>
  <p>We moved one obstacle in ${x.shapes.count} ways. Among layouts with a best finish within seven moves of the original or faster, the strongest change gave a new opening just two moves of advantage. Changing the scenery alone would be a weak reason to charge.</p>
  <div class="s40links"><a href="#try/r162/extras" class="btn soft">${ic('play')}Try the original three</a><a href="#idea/r162/business" class="small-link">Read the offer ${ic('next')}</a></div>
  <details><summary>See the route test</summary>
  <p>The three plans are the best of ${x.attempts} straight-lane sequences on their target pitches. We tried every order of three full vertical lanes or five full horizontal lanes that would cover an empty pitch, starting from either end. The automatic clean-up heads toward the closest remaining patch by walking distance.</p>
  ${x.shapes.routes.map((route,i)=>`<p><b>Plan ${i+1}</b> · ${route.map(([x,y])=>'('+x+', '+y+')').join(' → ')}</p>`).join('')}
  <p>Coordinates count from zero at the top left. On Moon Cup the horizontal obstacle moves from (1, 9) and (2, 9) to (3, 2) and (4, 2). Only the diagnostic uses that edit. Other routes may do better. This cannot tell us whether friends will invite each other.</p>
  </details>
 </section>
 <div class="st40pair">${[['Crew Trailer','X','Let the first machine help when the player cuts fresh grass. Remove the paid slot if the free preview ends and people never ask for it again.'],['Club Grounds','Y','Give every host one free course. Offer more only after an unprompted return invitation and a new route choice.']].map(([label,k,caption])=>{
  const v=x.crew[k]
  return `<section class="s40block st40case"><div class="overline">${x.crew.choices[k]||0} of 6 choices · ${v.grade}${v.score}</div><h3>${label}</h3><p>${caption}</p>${v.panels.map(t=>`<p class="s40fn"><b>${t.decision[0]}</b> · ${esc(t.decision[1])}</p>`).join('')}</section>`
 }).join('')}</div>
 <section class="s40block st40case"><h3>What nearby games charge</h3>
 <p>Mow a Million Grass sells room for five extra hires and an option that directs workers toward thicker grass. Cut Grass on Mars sells another mower pad. The first handover here should be free. These offers show what competitors list, with no sales figures.</p>
 <div class="s40links">${ref(0,'Extra Workers')}${ref(1,'Worker Supervisor')}${ref(2,'+1 Mowbot Pad')}</div>
 <p class="s40fn">Other studios offer colour or finish options. Changing the whole crew’s appearance is worth a look only if people notice their earlier machines. Listings checked 28 December 2026 UTC.</p>
 <div class="s40links">${ref(3,'Grass Cutting Simulator Pro')}${ref(4,'Clean The Ice')}${ref(5,'Cut To Fit')}</div>
 <details><summary>Study limits</summary><p>The stadium comparison has eight routes and four delays at sixty steps per second. Motion effects were disabled. The main lawn needs 120 patches. All versions give the side helper the same nearest-patch rule. The trial has a separate link so the earlier seat study still uses its original driver.</p><p>Putting the extra mower on the small lawn helped just ${x.first.faster} times with the older helper. A better route for the free helper matched that gain. The main-lawn test moves the starter onto the large field. The two AI reviews of each offer use a narrower brief than the eight-game comparison.</p></details>
 </section></div>`
 const names=['Along the pitch','Reverse','Across','Edges','Two lanes','Nearest grass','Longest cut','Best rate']
 function draw(t){
  document.querySelectorAll('[data-pace]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pace===t)))
  const rows=charge.pairs.filter(p=>p.think===t),extent=Math.max(...rows.flatMap(q=>q.cases.map(s=>s.time)))
  $('trackPad').innerHTML=rows.map(q=>{
   const [a,,b]=q.cases
   const line=(v,i)=>`<div><i style="width:${v.time/extent*100}%"></i><b>${n(v.time)}</b></div>`
   return `<div data-tracks><strong>${names[q.num]}</strong><div class="st40bars">${line(a,0)}${line(b,1)}</div><span>${a.time===b.time?'Tie':'−'+n(a.time-b.time)}</span></div>`
  }).join('')
 }
 document.querySelectorAll('[data-pace]').forEach(b=>b.onclick=()=>draw(+b.dataset.pace))
 draw(15)
}

function showSwitchTest(){
 const study=DATA.screen?.mowing
 if(!study||!index.has('r162'))return showCharts()
 const maps=['Tiger Park','Orchard','Stadium'],timing=[0,6,15,30]
 const diff=n=>(Math.abs(n)/60).toFixed(2)+'s'
 const info=study.cases.reduce((a,v)=>{a[Math.sign(v.saved)+1]++;return a},[0,0,0])
 const btn=(path,text,ico)=>`<a href="${path}" class="small-link">${ic(ico)}${text} ${ic('next')}</a>`
 const ref=(id,t)=>official(`https://www.roblox.com/game-pass/${id}`,t)
 $('page').innerHTML=navHeader('Mow With Your Clones! · Prototype','Is it worth switching?',`In the first two jobs the fastest scripted run stayed in the big mower or tied. Taking over the small lawn helped only in the stadium.`,
 `<a href="#try/r162" class="btn lime">${ic('play')}Drive it</a><a href="#charts/follow" class="btn soft">${ic('chart')}Market check</a>`)+
 `<div class="s40" id="lawnStudy">
 <a class="s40chart" href="#charts/crew"><span class="s40chip mint">Next experiment</span><strong>Is there a job for the third mower?</strong><span>Try it ${ic("next")}</span></a><div id="twoLawns" class="s40block">
  <div class="s40heading"><div><div class="overline">Two runs · Same lawn · Scripted controls</div><h2>Watch the handover</h2></div><span class="s40chip mint">${ic('loop')}12 comparisons</span></div>
  <div class="raceFilters">
   <div role="group" aria-label="Choose a lawn">${maps.map((m,i)=>`<button type="button" data-venue-pick="${i+1}">${m}</button>`).join('')}</div>
   <div role="group" aria-label="Delay between commands">${timing.map(t=>`<button type="button" data-beat="${t}">${Math.round(t*1000/60)} ms</button>`).join('')}</div>
  </div>
  <p class="s40fn">Choose the delay before the next tap. The ring marks the mower under player control. In the second run it moves to the small lawn.</p>
  <div class="racePair">${['stay','swap'].map((k,i)=>`<section class="lawnTrace" data-trace="${k}">
   <div class="raceTime"><strong>${i?'Switch once':'Stay put'}</strong><b data-time></b></div>
   <canvas width="540" height="574" aria-label="${i?'One change of driver':'Keep the main mower'} on the selected lawn"></canvas>
   <div class="raceLabels"><b data-seat></b><span data-cover></span></div>
  </section>`).join('')}</div>
  <div class="raceScrub"><button class="btn" type="button" id="raceWatch"></button><input id="lawnClock" type="range" min="0" max="900" step="1" value="0" aria-label="Replay position"><output for="lawnClock" id="raceLabel">0.00s</output></div>
  <div class="raceBottom"><div><div class="overline">Fastest of the scripts tried</div><h3 aria-live="polite" id="raceReadout"></h3></div><p id="raceTip"></p></div>
 </div>
 <div class="raceCards s40split"><article class="s40block">
  <div class="overline">Across all 12 matchups</div><h2>When switching helped</h2>
  <div class="raceDots" aria-label="Comparisons by map, then delay">${maps.map((m,i)=>`<div><b>${m}</b>${study.cases.filter(t=>t.job===i+1).map(t=>`<button type="button" class="result${Math.sign(t.saved)+1}" data-which="${t.job}-${t.think}" aria-label="${m}, ${Math.round(t.think*1000/60)} milliseconds, ${t.saved===0?'draw':diff(t.saved)+(t.saved>0?' faster with a switch':' slower with a switch')}">${t.saved===0?'=':t.saved>0?'✓':'×'}</button>`).join('')}</div>`).join('')}</div>
  <div class="raceLegend"><b>✓ ${info[2]} faster</b><b>= ${info[1]} tied</b><b>× ${info[0]} slower</b></div>
  <p>Every win came in the stadium after the clone inherited a ride-on. The largest saving was ${diff(Math.max(...study.cases.map(t=>t.saved)))} among these fastest runs. Watch whether players choose to switch when the game gives them no prompt.</p>
 </article>
 <article class="s40block">
  <div class="overline">Why this matters</div><h2>A helper is familiar</h2>
  <p>Clean the Driveway! already offers a helper for 149 Robux, twin jets for 69 and a truck for 999. Let the player see their old striped mower changing hands. Test whether they recognise it and want a second job.</p>
  <div class="s40links">${ref('2128768913','Friend Helper')}${ref('2132802529','Twin Turbo')}${ref('2129078711','Wash Truck')}</div>
  <p>Keep the handover free. Try a second venue only if people invite someone back to a free one. The listings tell us nothing about sales.</p>
  <div class="s40links">${btn('#charts/follow/94630599769845','Compare the cleaning game','chart')}${btn('#idea/r162/business','Hosting test','star')}</div>
 </article></div>
 <details class="s40block f40method"><summary>What counts as a fair run? ${ic('more')}</summary>
  <p>We used the playable build’s 60-step clock with motion reduced. All runs start once the two mowers are available. Both plots must be fully cut. The same upgrade, obstacles and automatic driver apply in both modes.</p>
  <p>For each map and delay we tried eight ways to drive the main lawn. We kept the fastest finish without switching. For the other mode we tested a single handover at seven points in the job and three ways to finish the small lawn. The second driver had to cut at least one new patch manually for the run to qualify. We kept the fastest eligible finish. A tie went to fewer commands.</p>
  <p>Of ${fmt(study.attempts)} switch attempts, ${fmt(study.stats.reduce((n,x)=>n+x.moved,0))} reached the handover with some side work left. Waiting for the whole main lawn saved no time. The two fastest routes can differ. This measures the opportunity to save time under these scripts. People may still switch for fun.</p>
  <p>The paths and finish times were replayed in the browser. You can see where each command took a mower. The map above redraws that path and the exact tiles cut at each tick. The upgrade test in the idea sheet changes which mower the clone inherits.</p>
  <div class="s40links">${btn('#idea/r162/build','Compare inherited mowers','loop')}${btn('#try/r162','Play the prototype','play')}</div>
 </details>
 </div>`
 const root=$('twoLawns'),bar=$('lawnClock'),play=$('raceWatch')
 let job=3,think=15,state,action=0,start=0,elapsed=0,tick=0,run
 const decode=s=>[...s.matchAll(/.{4}/g)].map(x=>{let v=parseInt(x[0],36);return [v>>8,v%256]})
 const cells=34,coord=k=>[(k%14)*cells+17,Math.floor(k/14)*cells+17]
 function prepare(k){
  const area=study.jobs[job-1],v=state[k],node=root.querySelector(`[data-trace="${k}"]`)
  const cv=node.querySelector('canvas'),ctx=cv.getContext('2d')
  const cuts=new Map(area.cut.map(n=>[n,0]))
  for(const [t,i]of decode(v.tiles))cuts.set(i,t)
  const motions=['ride','reel'].map((r,i)=>[[-20,area.rigs[i]],...decode(v[r])])
  node.dataset.length=String(v.cost)
  node.querySelector('[data-time]').textContent=diff(v.cost)
  return function draw(t){
   const time=Math.min(t,v.cost),side=v.switchTime!==null&&v.switchTime<=time
   let done=0
   ctx.setTransform(1,0,0,1,0,0)
   ctx.fillStyle='#1c4038';ctx.fillRect(0,0,540,574)
   ctx.translate(32,32)
   ctx.strokeStyle='#948069';ctx.lineWidth=5;ctx.strokeRect(-4,-4,484,518)
   ctx.fillStyle='#876951';ctx.fillRect(0,0,476,510)
   ctx.fillStyle='#d4b891';ctx.fillRect(276,0,26,510)
   for(let i=0;i<210;i++){
    const x=i%14,y=Math.floor(i/14),left=x*cells,top=y*cells
    if(x===8)continue
    if(!cuts.has(i)){
     ctx.fillStyle='#41644d';ctx.fillRect(left,top,cells,cells)
     ctx.fillStyle='#263f34';ctx.fillRect(left+4,top+7,26,24)
     ctx.fillStyle='#97735b';ctx.fillRect(left+4,top+2,26,24)
     ctx.fillStyle='#e9c495';ctx.fillRect(left+4,top+4,26,5)
     continue
    }
    const mown=cuts.get(i)<=time
    if(mown)done++
    ctx.fillStyle=mown?(x%2?'#abdb66':'#c1e889'):(x%2?'#1d7857':'#217e57')
    ctx.fillRect(left,top,cells,cells)
    if(mown){
     ctx.fillStyle='#fff4';ctx.fillRect(left+3,top,cells-26,cells)
    }else{
     ctx.beginPath();ctx.strokeStyle='#95cf8577';ctx.lineWidth=2
     ctx.moveTo(left+11,top+14);ctx.lineTo(left+15,top+20);ctx.lineTo(left+18,top+11);ctx.stroke()
    }
   }
   for(let i=0;i<2;i++){
    const paths=motions[i]
    let pos=0
    while(pos+1<paths.length&&paths[pos+1][0]<=time)pos++
    const t0=paths[pos][0],a=coord(paths[Math.max(0,pos-1)][1]),b=coord(paths[pos][1])
    const f=Math.max(0,Math.min(1,(time-t0)/(i?8:9)))
    const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f
    const span=i?(job===3?3:1):(job===3?5:3)
    ctx.save()
    ctx.translate(x,y)
    if(pos)ctx.rotate(Math.atan2(b[0]-a[0],a[1]-b[1]))
    ctx.fillStyle='#102d4099';ctx.fillRect(-span*15,-9,span*30,17)
    ctx.fillStyle=i?'#ffae49':'#70d4ff';ctx.fillRect(-span*15,-12,span*30,14)
    ctx.fillStyle='#142a3c';for(const n of [-1,1])ctx.fillRect(n*15-6,-7,12,27)
    ctx.fillStyle=i?'#f8852d':'#138be9';ctx.fillRect(-14,-17,28,36)
    ctx.fillStyle='#fff';ctx.fillRect(-12,-12,23,5)
    ctx.fillStyle='#263e5a';ctx.fillRect(-10,-2,20,14)
    if(Number(side)===i){
     ctx.strokeStyle='#101923';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,0,26,0,Math.PI*2);ctx.stroke()
     ctx.strokeStyle='#fffaf1';ctx.lineWidth=5;ctx.stroke()
    }
    ctx.restore()
   }
   const active=side?'Side lawn':'Main lawn'
   node.querySelector('[data-seat]').textContent=time===v.cost?'Finished':active
   node.querySelector('[data-cover]').textContent=Math.floor(100*done/cuts.size)+'%'
   cv.setAttribute('aria-label',`${k==='stay'?'Stay put':'Switch once'} · ${time===v.cost?'Finished':active} · ${done} of ${cuts.size} patches`)
  }
 }
 function draw(){
  bar.value=tick
  $('raceLabel').textContent=diff(tick)
  bar.setAttribute('aria-valuetext',diff(tick)+' of '+diff(+bar.max))
  run.forEach(fn=>fn(tick))
 }
 function stop(){
  cancelAnimationFrame(action);action=0
  play.innerHTML=ic('play')+(tick>=+bar.max?'Replay':'Play')
 }
 function frame(now){
  if(!root.isConnected){stop();return}
  tick=Math.min(+bar.max,elapsed+Math.floor((now-start)*.06))
  draw()
  if(tick>=+bar.max)stop()
  else action=requestAnimationFrame(frame)
 }
 function choose(){
  state=study.cases.find(t=>t.job===job&&t.think===think)
  $('lawnStudy').querySelectorAll('[data-venue-pick],[data-beat],[data-which]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.venuePick===job||+el.dataset.beat===think||el.dataset.which===`${job}-${think}`)))
  run=[prepare('stay'),prepare('swap')]
  bar.max=Math.max(state.stay.cost,state.swap.cost)
  tick=Math.floor(state.swap.switchTime*.8)
  stop();draw()
  const n=state.saved
  $('raceReadout').dataset.gain=n
  $('raceReadout').textContent=n===0?'A tie at '+diff(state.stay.cost):'Switching '+(n>0?'saved ':'cost ')+diff(n)
  $('raceTip').textContent=`The second run switched at ${diff(state.swap.switchTime)}. It took ${state.swap.taps} commands, including the switch. Staying put took ${state.stay.taps}.`
 }
 bar.oninput=()=>{tick=+bar.value;stop();draw()}
 play.onclick=()=>{
  if(action)return stop()
  if(tick>=+bar.max)tick=0
  elapsed=tick;start=performance.now();play.textContent='Pause'
  action=requestAnimationFrame(frame)
 }
 $('lawnStudy').querySelectorAll('[data-venue-pick],[data-beat],[data-which]').forEach(el=>el.onclick=()=>{
  if(el.dataset.which){
   [job,think]=el.dataset.which.split('-').map(Number)
   root.scrollIntoView({block:'start'})
  }else if(el.dataset.venuePick)job=+el.dataset.venuePick
  else think=+el.dataset.beat
  choose()
 })
 choose()
}

function followLink(){
 const f=DATA.forward
 if(!f?.observations?.length)return ''
 return `<a href="#charts/follow" class="s40 s40chart trail"><span class="s40chip mint">${ic('chart')} ${f.primary?'Next-day result':'Incomplete study'}</span><strong>Did fast growth beat chart rank?</strong><span>83 games · 24 from the grid ${ic('next')}</span></a>`
}
function showFollow(place){
 const f=DATA.forward
 if(!f?.observations?.length)return showCharts()
 const entries=f.observations, select=f.selection, grid=f.graphic
 const all=Object.keys(f.labels),groupKeys=['growth','rank','size','added']
 const groups={...select,common:select.growth.filter(p=>select.rank.includes(p)),rankOnly:select.rank.filter(p=>!select.growth.includes(p)),growthOnly:select.growth.filter(p=>!select.rank.includes(p)),graphic:Object.keys(grid),all}
 const terms={growth:'Growth rate',rank:'Chart rank',size:'Player count',added:'Players added',graphic:'From the grid',common:'Both lists',growthOnly:'Growth only',rankOnly:'Rank only',all:'All games'}
 const dates=Object.fromEntries(entries.map(q=>[q.key,q]))
 const byGame=Object.fromEntries(entries.map(q=>[q.key,new Map(q.rows.map(v=>[v.place,v]))]))
 const days=s=>`${Number(s.slice(8,10))} Dec`,when=s=>days(s)+' · '+rawWhen(s)
 const link=(path,txt)=>`<a class="small-link" href="${esc(path)}">${esc(txt)} ${ic('next')}</a>`
 const pct=v=>changeText(1,v)
 const label=p=>grid[p]?.name||f.labels[p]
 const detail=p=>all.includes(p)?p:null
 let selected=detail(place)||'111608858745844'
 let slice=grid[selected]?'graphic':'all'
 let wave=f.primary?'both':entries.at(-1).key
 const active=()=>wave==='both'?[dates.am,dates.noon]:[dates[wave]]
 function classify(p){
  const rows=active().map(q=>byGame[q.key].get(p))
  return rows.includes(undefined)?null:rows.every(v=>v.hit)
 }
 const settled=f.primary
 const firstTime=entries[0].first,latest=entries.at(-1).last
 const seal=`<span class="s40chip mint">${ic('pin')} ${settled?'Both checks complete':'Incomplete'}</span>`
 const note=settled?'Each list had 25 picks. How many grew faster than the median twice on 29 December?':'We missed both required readings on 29 December. The two earlier observations describe individual time slots and cannot decide which ranking worked best.'
 $('page').innerHTML=navHeader('Roblox · 28–29 December 2026','Did the momentum last?',note,
  `<a class="btn soft" href="#charts">${ic('left')}Trends</a><a class="btn soft" href="#charts/lab">${ic('game')}Field test</a>`)+
 `<section id="followStudy" class="s40">
  <div class="s40block f40score">
   <div class="s40heading"><div><div class="overline">83 games · Global · UTC</div><h2>Growth vs chart rank</h2></div>${seal}</div>
   <div class="f40waves" role="group" aria-label="Choose an observation">
    ${settled?'<button type="button" data-wave="both"><b>Both</b><span>29 Dec</span></button>':''}
    ${Object.entries(f.due).map(([k,t])=>`<button type="button" data-wave="${k}" ${dates[k]?'':'disabled'}><b>${dates[k]?rawWhen(dates[k].first):rawWhen(t)}</b><span>${dates[k]?days(t):'Missed'}</span></button>`).join('')}
   </div>
   <div id="followResult" aria-live="polite"></div>
   <div class="f40key"><span><i></i>Passed</span><span><i></i>Below target</span><span><i></i>No reading</span><small>One square per game</small></div>
   <div id="followBoard" class="f40board" role="group" aria-label="See a shortlist"></div>
   <p id="followRule" class="s40fn"></p>
  </div>
  <section class="s40block f40explore" id="followExplore">
   <div class="s40heading"><div><div class="overline">Explore the games</div><h2>Open the evidence</h2></div><span id="followCount" class="s40chip mint" aria-live="polite"></span></div>
   <div class="f40cuts" role="group" aria-label="Choose a comparison">${['graphic','growthOnly','common','rankOnly','all'].map(k=>`<button type="button" data-cut="${k}">${terms[k]} <span>${groups[k].length}</span></button>`).join('')}</div>
   <div class="f40inputs"><label>${ic('search')}<input id="followSearch" type="search" autocomplete="off" placeholder="Find a game" aria-label="Filter the chosen games"></label>
    <div><button type="button" data-step="-1" aria-label="Previous game">${ic('left')}</button><select aria-label="Game" id="followSelect"></select><button type="button" data-step="1" aria-label="Next game">${ic('next')}</button></div>
   </div>
   <div id="followDetail"></div>
   <p class="s40fn">We matched 35 of 60 thumbnail titles to the global Top Trending chart on 28 Dec. Of those, ${groups.graphic.length} also had a matching place ID among these 83 Up-and-Coming games. Their ${fmt(Object.values(grid).reduce((n,u)=>n+u.items.length,0))} priced passes show what was listed. Sales, retention and conversion remain unknown.</p>
  </section>
  <a href="#charts/decide" class="s40chart"><span class="s40chip mint">Studio review</span><strong>What did two new groups pick?</strong><span>Eight games ${ic("next")}</span></a>${switchLead()}
  ${followExamples()}
  <details class="s40block f40method"><summary>How we chose the games and scored them ${ic('more')}</summary>
    <p>Roblox’s global Up-and-Coming chart supplied 83 games with four usable player counts across 26 and 28 Dec. We kept the same games even if they left the chart later. All four lists were fixed on ${when(f.locked)} UTC, before this follow-up began.</p>
    <p><b>Growth rate</b> ranked each game by its weaker result across the two earlier comparisons. We divided its change ratio by the group median ratio for each time of day first. <b>Chart rank</b> used the best positions at midday on 28 Dec. <b>Player count</b> ranked the same group by concurrent players at midday. <b>Players added</b> used the change in headcount from midday on 26 Dec. Ties went by chart rank and then game ID.</p>
    <p><b>Pass rule.</b> At each reading, divide the concurrent player count by the count one day before. It has to exceed 1 and the median of the available ratios. The main test requires a pass at both times on 29 Dec. Each reading must have at least 75 games. We score only games with both observations and show the denominator.</p>
    <p>We accepted samples within 15 minutes of the previous day’s time. The final check was scheduled ten minutes early. Four scheduled readings were missed. We have no morning or midday result for 29 December. Each game’s chart position comes from a separate chart request. A missing rank says nothing about how many people were playing.</p>
    <p>The two main lists share ${f.shared} games. Only ${25-f.shared} picks on each side differ. A busy holiday and an unusually high starting count can change the comparison. This small sample cannot tell us which game to build or how much it will earn.</p>
    <p>Measured from ${when(firstTime)} to ${when(latest)} UTC. The dates for the first two comparisons are available under each game.</p>
    <div class="s40links">${official('https://www.roblox.com/charts/up-and-coming','Roblox Up-and-Coming')}${link('#charts/checks','26–28 Dec comparison')}${link('#charts/lab','Thumbnail study')}</div>
  </details>
 </section>`
 const host=$('followStudy'),input=$('followSearch'),list=$('followSelect')
 const options=()=>Array.from(list.options,v=>v.value)
 function drawScore(){
  const q=dates[wave],pair=wave==='both',tot=pair?settled:q.summary
  const counts=ids=>ids.map(classify).filter(c=>c!==null)
  const passed=ids=>counts(ids).filter(Boolean).length
  const short=ids=>passed(ids)+' of '+counts(ids).length
  const g=tot.growth.hit,r=tot.rank.hit,change=g-r
  const equalN=tot.growth.count===tot.rank.count
  const verdict=equalN?(change===0?'Both lists had '+r+' passes.':(change>0?'Growth':'Chart rank')+' found '+Math.abs(change)+' more '+(Math.abs(change)===1?'game':'games')+(pair?' that passed twice.':' that passed.')):'The two lists have different coverage.'
  const description=(pair?'29 Dec · Both readings':when(q.first)+' UTC · '+q.cover+'/83 games')
  const subset=pair?`Of the games picked by only one main list, ${short(groups.growthOnly)} passed for growth and ${short(groups.rankOnly)} for rank.`:`Group median ${pct(q.median)}. ${q.hits} of ${q.cover} grew and beat it. ${q.ranked} were still on the chart.`
  $('followResult').innerHTML=`<div><div class="overline">${description}</div><h3>${verdict}</h3></div><p>${subset}</p>`
  host.querySelectorAll('[data-wave]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wave===wave)))
  $('followBoard').innerHTML=groupKeys.map(k=>{
   const mark=tot[k]
   return `<button data-pool="${k}" type="button" aria-label="${terms[k]}, ${mark.hit} of ${mark.count} passed. Explore these picks."><b>${terms[k]}</b>
    <span aria-hidden="true">${groups[k].map(id=>{const ok=classify(id);return `<i data-matrix="${id}" ${ok===true?'data-win':ok===null?'data-gap':''} title="${esc(label(id))}"></i>`}).join('')}</span>
    <strong>${mark.hit} / ${mark.count}</strong>${ic('next')}</button>`
  }).join('')
  $('followRule').textContent='A game passes if its player count rises and its growth beats the group median '+(pair?'at both readings. '+short(all)+' passed twice.':'against the same time a day earlier.')+' Growth and rank share '+f.shared+' picks. Choose a list to inspect the games.'
  host.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{choose(b.dataset.pool);$('followExplore').scrollIntoView({block:'start'})})
 }
 function drawDetails(){
  const ids=options()
  host.querySelectorAll('[data-step]').forEach(b=>b.disabled=ids.length<2)
  if(!ids.length){
   $('followDetail').innerHTML=`<div class="f40empty"><p>No match in ${terms[slice].toLowerCase()}.</p><button class="small-link" id="f40Reset">Show all games ${ic('next')}</button></div>`
   $('f40Reset').onclick=()=>choose('all')
   return
  }
  list.value=selected
  const p=selected,a=grid[p],y=pairedRows.find(v=>v.place===p)
  const row=entries.map(q=>{
    const v=byGame[q.key].get(p),on=active().some(t=>t.key===q.key)
    if(!v)return `<div class="f40data"><span>${when(q.first)}</span><strong>Missing</strong></div>`
    return `<div class="f40data ${on?'focus':''}" data-pass="${v.hit}">
     <span>${when(v.at)}</span><b>${fmt(v.prior)} → ${fmt(v.players)}</b>
     <strong>${pct(v.ratio)}</strong><span>${pct(q.median)}</span><span>${v.rank?'#'+v.rank:'Off chart'}</span><em>${v.hit?'Pass':'Below'}</em></div>`
   }).join('')
  const menu=a?`<details data-ledger><summary><b>${a.items.length?`${a.items.length} priced passes`:'No priced passes returned'}</b> <span>${when(a.at)} UTC</span>${ic('more')}</summary>
   ${a.items.length?`<div class="f40offers">${a.items.slice().sort((a,b)=>a.price-b.price).map(v=>`<a href="https://www.roblox.com/game-pass/${v.id}" target="_blank" rel="noopener noreferrer"><span>${esc(v.name)}</span><b>${fmt(v.price)} R$</b>${ic('ext')}</a>`).join('')}</div>`:'<p>Roblox returned no priced passes in this read. Other forms of monetisation may still be available.</p>'}
   </details>`:''
  const attached=y?matches(y).filter(id=>index.has(id)):[]
  $('followDetail').innerHTML=`<article data-read="${p}">
   <div class="s40heading"><div><div class="overline">${a?'Grid #'+a.position+' · '+esc(a.cue):'Up-and-Coming · 28 Dec'}</div><h3>${esc(label(p))}</h3></div>${official(gameLink(p),'Roblox game','btn soft')}</div>
   <div class="s40meta">${groupKeys.filter(k=>groups[k].includes(p)).map(k=>`<span class="s40chip ${k==='growth'||k==='rank'?'mint':''}">${terms[k]}</span>`).join('')}</div>
   <div class="f40table">
    <div class="f40data f40labels"><span>UTC</span><span>Day before → Now</span><span>Change</span><span>Median</span><span>Rank</span><span>Target</span></div>${row}
   </div>
   ${menu}
   <div class="s40links">${link('#charts/checks/'+p,'Earlier counts')}${attached.map(i=>link('#idea/'+i+'/market',index.get(i).title)).join('')}${link('#charts/follow/'+p,'Open game report')}</div>
  </article>`
 }
 function renderGames(){
  host.querySelectorAll('[data-cut],[data-pool]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.cut||b.dataset.pool)===slice)))
  const q=input.value.trim().toLocaleLowerCase('en')
  const found=groups[slice].filter(id=>[label(id),f.labels[id]].some(n=>n.toLocaleLowerCase('en').includes(q)))
  $('followCount').textContent=terms[slice]+' · '+found.length
  list.innerHTML=found.map(id=>`<option value="${id}">${esc(label(id))}</option>`).join('')
  list.disabled=!found.length
  selected=found.includes(selected)?selected:found[0]
  drawDetails()
 }
 function choose(k){
  slice=k;input.value='';selected=groups[k][0];renderGames()
 }
 host.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>choose(b.dataset.cut))
 host.querySelectorAll('[data-wave]:enabled').forEach(b=>b.onclick=()=>{wave=b.dataset.wave;drawScore();renderGames()})
 host.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  const values=options()
  selected=values[(values.indexOf(selected)+Number(b.dataset.step)+values.length)%values.length]
  drawDetails()
 })
 input.oninput=renderGames
 list.onchange=()=>{selected=list.value;drawDetails()}
 drawScore();renderGames()
 if(detail(place))requestAnimationFrame(()=>{if(host.isConnected)$('followExplore').scrollIntoView({block:'start'})})
}
function followExamples(){
 const examples=[
  ['111608858745844','Thrift Off!','Choice over a finished look','Dye Kit',149,'2108551096','Players can recolour the pieces on their boards. Test whether players using a free colour tool choose a favourite design and show it to somebody.'],
  ['84695591591923','Drive An Uber','Control over the next job','Dispatch Pro',59,'2132805065','Two extra job choices and a destination filter leave the regular jobs available. In a claw game, watch whether players actively choose who operates the next rescue.'],
  ['77232387362321','PorePop!','Earlier access to another mode','Endless Mode',299,'2130245895','Players can also unlock the repeating mode by finishing 20 patients. A comparable free path lets us see whether players actually return for the mode.']
 ]
 return `<section class="s40block f40lessons"><div class="overline">Shop research · 28 December</div><h2>What could a player buy?</h2><p>Three offers we checked against the Roblox product descriptions. The prices are examples. These tests would still need players.</p>
 <div>${examples.map(([p,t,h,item,r,id,why])=>`<article><a href="#charts/follow/${p}" class="small-link">${esc(t)} ${ic('next')}</a><h3>${esc(h)}</h3><p>${esc(why)}</p>${official('https://www.roblox.com/game-pass/'+id,item+' · '+r+' R$')}</article>`).join('')}</div></section>`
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
  <div class="s40leadlinks"><a href="#try/c40" class="btn lime">${ic('play')}Play now</a><a class="small-link" href="#charts/decide">Compare 8 picks ${ic('chart')}</a><a href="#charts/lab" class="small-link">${blind?'See the controls':'Why this one?'} ${ic('next')}</a></div>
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
  <a class="s40chart" href="#charts/decide"><span class="s40chip mint">${ic('star')} Studio decision</span><strong>New finalist vs seven A picks</strong><span>See the votes ${ic('next')}</span></a>${followLink()}${privateJury()}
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
 $('page').innerHTML=navHeader('Market research · Roblox','Trends','Fresh charts compare consecutive readings. The earlier 26–28 December study below compares counts from the same time of day.',(histories.length?'<a class="btn lime" href="#charts/weeks">'+ic('chart')+' Two weeks of play</a>':'')+official(chartURL+'up-and-coming','Roblox charts','btn soft')+official(srcURL,'RoCharts','btn soft'))+
 `${followLink()}${chart43()}${chart42()}${chart41()}${fieldChart()}<div id="trends"><div class="trendHero">${['137507173301352','84695591591923','94630599769845'].map(pairedSpot).join('')}</div>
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
 $('page').innerHTML=navHeader('29 Dec 2026 · Study notes','How we choose a game','An illustrated design is a hypothesis. A working browser test is a reason to try it with people. Neither tells us that players will come back or buy anything.')+
 `${chart43()}${chart42()}${chart41()}${fieldChart()}<div class="statgrid">${[[m.fresh,'New pitches'],[m.revised,'Reworks'],[m.found,'Roblox matches'],[m.shops,'Pass catalogues'],[m.products,'Listed passes']].map(([n,t])=>`<div class="unit"><strong class="statnum">${fmt(n)}</strong><p>${t}</p></div>`).join('')}</div>
 <section class="duo notearea">
 <div><h2>All ${m.count} decisions</h2><p>Each formal decision is counted once, including private designs. These totals include the eat-and-grow, paint, excavation, machinery, demolition and rescue tests. Four earlier controls were rescored. The toy rescue had a separate follow-up review after the controls changed.</p>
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
 if(moves44.includes(g.id)&&/^(?:map-[1-9]\d{0,2}|race-[1-9]\d{0,2}-\d{1,8}-[1-9]\d{0,5})$/.test(code))src=g.demo+'#'+code
 if(g.id==='v44'&&/^(?:loose-[1-9]\d{0,2}|full-[1-9]\d{0,2}(?:-\d{1,8}-[1-9]\d{0,5})?)$/.test(code))src=g.demo+'#'+code
 if(g.id==='d44'&&/^spire-[1-9]\d{0,2}$/.test(code))src=g.demo+'#'+code
 if(g.id==='d44'&&/^yard-[1-9]\d{0,2}(?:-[1-9]\d{0,2})?$/.test(code))src=g.demo+'#'+code
 if(g.id==='f43'&&/^(?:keep|gold|(?:ridge|seed|gold)-[1-9]\d{0,2}|(?:shaft|gold)-[1-9]\d{0,2}-(?:0|[123]{1,2})-[1-9]\d{0,5}-[1-9]\d{0,5})$/.test(code))src=g.demo+'#'+code
 if((g.id==='t43'||g.id==='b43')&&/^seed-[1-9]\d{0,2}$/.test(code))src=g.demo+'#'+code
 if(g.id==='p42'&&/^R-[123]{3}$/i.test(code))src=g.demo+'#'+code
 if(g.id==='g42'&&/^(?:[123]-[AB]{2}|drive)$/i.test(code))src=g.demo+'#'+code
 if(g.id==='s41'&&/^drop-[012]{3}(?:-[0-6]-[01])?$/.test(code))src=g.demo+'#'+code
 if(g.id==='j41'&&/^run-[1-9]\d{0,2}-[0-8]-[0-3]$/.test(code))src=g.demo+'#'+code
 if(g.id==='r162'&&code==='crew')src='Play/crew40.html'
 if(g.id==='e141'&&/^(?:guided|trip-(?:[0-9]|1[0-9]|2[0-6]))$/.test(code))src=g.demo+'#'+code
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
const eat41=DATA.bites
const eatRows=[...eat41.sample,...eat41.extra]
const read41=id=>eatRows.find(x=>x.id===String(id))
const rel41=g=>'#charts/bites/'+g.id
const info41=(slug,t,icon='next')=>`<a href="#charts/bites${slug?'/'+slug:''}" class="small-link">${esc(t)} ${ic(icon)}</a>`
const rate41=n=>n===null?'—':(n>0?'+':'')+n.toLocaleString('en-GB',{maximumFractionDigits:1})+'%'
const num41=n=>n===null?'—':fmt(Math.round(n))
const money41=p=>'https://apis.roblox.com/game-passes/v1/game-passes/'+p+'/product-info'
function little41(g){
 const daily=g.daily,high=Math.max(...daily.filter(x=>x!==null),1)
 return `<span class="b41spark" aria-hidden="true">${daily.map((x,i)=>`<i class="${x===null?'missing':i<7?'base':g.context?.delta<0?'down':'up'}" style="--height:${x===null?6:Math.max(4,Math.round(x*100/high))}%"></i>`).join('')}</span>`
}
function mini41(mode){
 if(phrase||genre||onlyGrade||filter)return ''
 const modeA=mode==='arcade'
 const city=read41('9351498585')
 const pair=(k,note,to,label)=>{
  const g=index.get(k)
  return `<article class="b41mini"><a href="#try/${k}" class="b41tile" aria-label="Play ${esc(g.title)}"><img alt="" src="${esc(g.art)}" width="360" height="203"><i>${ic('play')}</i></a>
   <div><span class="b41kicker">${esc(note)}</span><strong><a href="#idea/${k}">${esc(g.title)}</a></strong><a href="${to}" class="small-link">${esc(label)} ${ic('next')}</a></div></article>`
 }
 const first=pair('j41','New test','#try/j41','Play a crossing')
 const second=pair('c40','Crew test','#charts/lab','Study the claw')
 return `<section class="b41 b41lead" data-field="${mode}" data-bites-lead>
  ${modeA?pair('s41','New test','#try/s41','Play the diner'):''}
  <a href="#charts/bites" class="b41mini b41read"><span class="b41blast">${little41(city)}<b>Eat The City</b></span><div><span class="b41kicker">Market study</span><strong>Eat the World &amp; rivals</strong><span class="small-link">Compare 56 games ${ic('next')}</span></div></a>
  ${first}${!modeA?second:''}
 </section>`
}
function chart41(){
 return `<a href="#charts/bites" class="s40 s40chart b41call"><span class="s40chip mint">${ic('chart')} Eat &amp; grow</span><strong>Which games grew last week?</strong><span>56 games · 392 pass prices ${ic('next')}</span></a>`
}
function chip41(x,glyph=''){
 return `<span class="b41chip">${glyph?ic(glyph):''}${esc(x)}</span>`
}
function miniTrend41(uid,title,insight){
 const g=read41(uid),v=g.context
 return `<a class="b41panel b41brief" href="${rel41(g)}">
  <div class="b41row"><strong>${esc(title)}</strong>${ic('next')}</div>
  <div class="b41row">${little41(g)}<span class="b41change ${v.delta<0?'fall':''}">${rate41(v.delta)}</span></div>
  <div class="b41metric"><b>${num41(v.a)}</b> ${ic('next')} <b>${num41(v.b)}</b> <span>avg. players</span></div><p>${esc(insight)}</p>
 </a>`
}
function lead41(){
 const chart=read41('9351498585')
 const stories=[['City holes','Five games sell the same fantasy','Two games accounted for 1,708 of 1,733 players in the 02:04 UTC check. The middle game had 19.'],['Food chains','A big fish and a long tail','Fish Evolve alone accounted for 7,429 of the 9,630 concurrent players in these nine results.'],['Click & clear','The clicker rose, too','Every Click +1 Eat grew 50.8% on its second weekly average. Both grocery games slipped.']]
 return `<section class="b41headline">
   <div class="b41take"><span class="b41kicker">What to test first</span>
    <h2>Make the last bite a choice.</h2>
    <p>In ${official(gameLink('16480898254'),'Eat the World')}, a chunk can feed you or hit a rival. In our test you can chase one more floor or turn back for the roof. Miss it and the building stays off your street.</p>
    <div class="group"><a class="btn lime" href="#try/s41">${ic('play')} Play the first collapse</a><a class="btn ghost" href="#idea/s41">Open the pitch</a></div>
   </div><a class="b41poster" href="#try/s41"><img src="${index.get('s41').art}" width="800" height="450" alt="A blue skyscraper tipping towards a green sinkhole"><span>${ic('play')} Eat the Skyscraper!</span></a>
  </section>
  <section class="b41proofLink"><div><strong>Two games held 96.8% of the players in 21 city-hole games.</strong><p>We looked down to rank 40 for 15 searches. Then we tried another 20 searches and removed the repeats.</p></div><div class="group">${info41('competition','325 games')}${info41('food','282 more')}</div></section>
  <div class="b41line"><div><h2>Who actually grew?</h2><p>Mean concurrent players by day, 15–21 vs 22–28 December 2026, UTC. Each chart has its own scale.</p></div>${info41('market','All 56 games')}</div>
  <div class="b41trio">${miniTrend41('9351498585','Eat The City!','Higher on every matched weekday. Still up 67.9% with both Mondays removed.')}${miniTrend41('5677613211','Eat the World','The larger audience of the two, despite falling on six of seven matched days.')}${miniTrend41('10775510971','Fish Evolve','The biggest food chain in this sample. A bigger audience can still be shrinking.')}</div>
  <div class="b41split">
   <section class="b41panel"><span class="b41kicker">Crowding</span><h2>One hit can hide four quiet streets.</h2>
    <p>Use the bands to see where each family’s players were at 02:04 UTC on 29 December. Each segment represents one result. The bars show share within a family.</p>
    <div data-families>${stories.map(([family,name,desc])=>{
     let group=eat41.sample.filter(t=>t.type===family).sort((a,b)=>b.playing-a.playing)
     const total=group.reduce((s,t)=>s+t.playing,0)
     return `<article class="b41share"><div class="b41row"><strong>${esc(family)}</strong><span>${fmt(total)} players · ${group.length} games</span></div><div class="b41stack" aria-hidden="true">${group.map(t=>`<i style="flex-grow:${t.playing}" title="${esc(t.title)} · ${t.playing}"></i>`).join('')}</div><p>${esc(desc)}</p></article>`
    }).join('')}</div>
   </section>
   <section class="b41panel b41buy"><span class="b41kicker">What players can buy</span><h2>Do you sell a bigger bite?</h2>
    <p>${official(gameLink(chart.place),'Eat The City!')} lists six size multipliers. Select any price to check the Roblox product record.</p>
    <div class="b41costs">${chart.listings.filter(s=>/size/i.test(s.name)).sort((a,b)=>a.price-b.price).map(p=>`<a class="b41money" href="${money41(p.id)}" target="_blank" rel="noopener"><small>${esc(p.name)}</small><b>${fmt(p.price)} R$</b>${ic('ext')}</a>`).join('')}</div>
    <p>At 25% wider, a late turn can still catch the roof. At 50% wider, two towers have a higher possible score.</p><div class="group">${info41('width','Test five widths')}${info41('growth','Compare upgrades')}</div>
    <p class="b41foot">Listings checked 29 December. The store reveals neither units sold nor the price any individual paid.</p>${info41('tests','Compare the proposed offers')}
   </section>
  </div>
  <div class="b41line"><div><h2>Try both finalists</h2><p>Free browser tests. Neither game has player retention or revenue data.</p></div>${info41('tests','Mechanics and reviews')}</div>
  <div class="b41split">${['s41','j41'].map(k=>shortTest41(index.get(k))).join('')}</div>
  <div class="b41line"><div><h2>Search can fool you</h2><p>Only 29 of 56 results have both full weeks. The busiest result at 02:04 UTC lets people record eating sounds. It offers little evidence for a size-growth game.</p></div>${info41('notes','Method and sources')}</div>`
}
function shortTest41(g){
 return `<article class="b41panel b41test"><a href="#try/${g.id}"><img src="${g.upgradeArt}" alt="${esc(g.climb.map(a=>a[0]).join(' → '))}" width="800" height="450"></a>
  <div class="b41row"><h3><a href="#idea/${g.id}">${esc(g.title)}</a></h3>${grade(g)}</div>
  <p>${esc(g.hook)}</p><div class="group"><a href="#try/${g.id}" class="btn lime">${ic('play')}Play</a><a href="#idea/${g.id}/build" class="small-link">Compare moves ${ic('next')}</a>${action(g,'save')}</div></article>`
}
function showBites(id){
 let game=read41(id)
 const modes={overview:'Overview',market:'Game database',competition:'Competition',growth:'Upgrades',tests:'Tests & grades',notes:'Sources'}
 if(priv)modes.queue='25 initial pitches'
 const key=game?'market':String(id).startsWith('growth-')?'growth':id==='width'?'width':id==='food'||String(id).startsWith('food-')?'food':Object.hasOwn(modes,id)?id:'overview'
 const active=key==='width'?'growth':key==='food'?'competition':key
 const title={overview:'Eat the World & rivals',market:'Explore the market',competition:'How crowded is it?',food:'Food tools or city holes?',growth:'What makes growth visible?',width:'Would you sell a bigger bite?',tests:'Two bets on a bigger bite',notes:'What counts as evidence?',queue:'First round of reviews'}[key]
 const salutation={overview:'One family of games, two new prototypes and a closer look at who is growing.',market:'Check the dates, compare seven-day averages and inspect listed passes.',competition:'See who holds the audience as you dig deeper into the search results.',food:'What happens when the best-known games are removed from the search?',growth:'Explore six games through the targets they set and the tools they sell.',width:'Compare a free upgrade with standard width on the same 54 falling buildings.',tests:'Four pitches faced the same reviewers. Two different offers tested the business case on paper.',notes:'Compare the original Roblox listings, third-party time series and the design choices they informed.',queue:'Private workshop. Five other reviewers scored each of 25 early pitches.'}[key]
 $('page').innerHTML=`<div class="b41 b41desk" data-bites="${key}">
 <div class="b41crumb"><a class="small-link" href="#charts">${ic('left')} Trends</a><span>29 Dec 2026</span>${chip41('Eat & grow','chart')}</div>
 ${navHeader('Play Shelf research',title,salutation,blindButton())}
 <div role="navigation" aria-label="Eat and grow study" class="b41nav">${Object.entries(modes).map(([k,label])=>`<a class="b41tab" data-b41-nav="${k}" href="#charts/bites${k==='overview'?'':'/'+k}" ${active===k?'aria-current="page"':''}>${ic(({overview:'home',market:'chart',competition:'select',growth:'star',tests:'game',notes:'info',queue:'star'})[k])}${label}</a>`).join('')}</div>
 <div id="b41body"></div></div>`
 const dest=$('b41body')
 if(key==='overview')dest.innerHTML=lead41()
 if(key==='market')market41(dest,game||read41('9351498585'))
 if(key==='tests')dest.innerHTML=tests41()
 if(key==='competition')competition41(dest)
 if(key==='food')more41(dest,id)
 if(key==='growth')growth41(dest,id)
 if(key==='width')width41(dest)
 if(key==='notes')dest.innerHTML=notes41()
 if(priv&&key==='queue')dest.innerHTML=queue41()
}

function clock41(t){return t.slice(11,16)+' UTC'}
function market41(root,game){
 const first=eat41.reads[0],list=eat41.reads
 const categories=eat41.categories
 const source=eat41.extra.includes(game)
 const collection=['All 56 results',...categories,'19 comparisons']
 root.innerHTML=`<div class="b41filter">
  <label class="b41q"><span>Search games, products and keywords</span><div>${ic('search')}<input type="search" id="b41q" autocomplete="off" placeholder="Title, pass or search term"></div></label>
  <label><span>Family</span><select id="b41type">${collection.map((name,i)=>`<option value="${i}" ${source&&i===collection.length-1?'selected':''}>${esc(name)}</option>`).join('')}</select></label>
  <label><span>Order</span><select id="b41sort"><option value="size">Most playing</option><option value="rise">Fastest growth</option><option value="fall">Biggest decline</option><option value="name">Title A–Z</option><option value="recent">Newest listed</option></select></label>
  <button type="button" class="b41tab" aria-pressed="false" id="b41complete">${ic('chart')}Full weeks</button>
  <button type="button" class="b41tab" id="b41reset">Reset</button>
 </div>
 <div class="b41row b41hints">
  <div class="b41when" id="b41when">${list.length>1?`<label>29 Dec · compare by time<select id="b41read" aria-label="Player count time">${list.map((t,i)=>`<option value="${i}">${clock41(t.at)}</option>`).join('')}</select></label>`:'29 December · '+clock41(first.at)}
  <span id="b41count" role="status"></span></div>
  <button id="b41jump" class="small-link">Browse results ${ic('next')}</button>
  ${info41('notes','Sample rules','info')}
 </div>
 <div class="b41browse"><section id="b41results" aria-label="Matching games"></section><section id="b41detail" class="b41panel" aria-label="Game details"></section></div>`
 const q=$('b41q'),type=$('b41type'),order=$('b41sort'),btn=$('b41complete'),detail=$('b41detail'),result=$('b41results')
 let chosen=game,scoped=[],full=false,at=0
 const current=g=>g.matches.length?(list[at].all[g.id]??null):g.playing
 function pick(row,send=false){
  if(!row){
   detail.innerHTML='<div class="b41empty"><h3>No results here</h3><p>Clear the filters or try another keyword. The additional 19 comparisons are a separate group.</p></div>'
   return
  }
  chosen=row
  if(send){
   routeStamp=rel41(row)
   if(location.hash!==routeStamp)history.replaceState(null,'',routeStamp)
  }
  document.title=row.title+' · Play Shelf'
  const key=row.id,coverage=row.daily.filter(r=>r!==null).length
  const context=row.context,h=row.daily,peak=Math.max(...h.filter(x=>x!==null),1)
  const checks=new Map(eat41.checks.filter(p=>p.uid===row.id).map(p=>[p.id,p]))
  const full=!!context,captured=row.matches.length>0
  result.querySelectorAll('[data-place41]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place41===key)))
  let price=row.listings.slice().sort((a,b)=>a.price-b.price)
  const link='https://rblxstat.com/games/'+key
  const connected=['s41','j41'].filter(k=>index.get(k).rivals.some(a=>a.place===row.place))
  const extra=captured?'':'Added comparison · '
  let when=captured?list[at].atGame[key]||list[at].at:row.at
  detail.innerHTML=`<div data-view41="${key}" class="b41row"><span class="b41kicker">${extra}${captured?esc(row.type):'Outside the 56'}</span>${official(gameLink(row.place),'Roblox')}</div>
   <h2>${esc(row.title)}</h2><p>${esc(row.read)}</p>
   <div class="b41numbers">
    <div><small>Playing · ${clock41(when)}</small><strong>${current(row)===null?'—':fmt(current(row))}</strong></div>
    <div><small>Visits · ${clock41(row.at)}</small><strong>${fmt(row.visits)}</strong></div>
    <div><small>Listed passes</small><strong>${price.length}${row.partial?'+':''}</strong></div>
   </div>
   ${captured&&list.length>1?`<div class="b41readings"><b>29 Dec</b>${list.map((t,i)=>`<button type="button" data-sample="${i}" aria-pressed="${i===at}"><small>${t.at.slice(11,16)}</small><strong>${t.all[key]===undefined?'—':fmt(t.all[key])}</strong></button>`).join('')}</div>`:''}
   <div class="b41pair"><div><span class="b41kicker">Two weekly averages</span>
    <h3>${full?`${num41(context.a)} → ${num41(context.b)}`:'Incomplete · '+coverage+' / 14 days'}</h3></div>
    ${full&&context.delta!==null?`<strong class="b41change ${context.delta<0?'fall':''}">${rate41(context.delta)}</strong>`:''}</div>
   <div class="b41bars" id="b41days" aria-label="Daily average concurrent players">${h.map((v,i)=>`<button data-day="${i}" title="${i+15} Dec · ${v===null?'No reading':fmt(v)}" aria-label="${i+15} December, ${v===null?'missing':fmt(v)+' average players'}" class="${v===null?'absent':i<=6?'early':'later'}" type="button"><i style="height:${v===null?6:Math.max(v===0?1:4,Math.round(v*100/peak))}%"></i><small>${i+15}</small></button>`).join('')}</div>
   <div class="b41row b41legend"><span id="b41value" role="status"></span>${official(link,'RBLXStat')}</div>
   <p>${full?`${context.up}/7 weekdays beat the same day a week earlier. ${context.without===null?'The first six-day average was zero.':'Exclude both Mondays and the change is '+rate41(context.without)+'.'}`:'Missing daily means stay blank. Growth requires both seven-day runs.'}</p>
   <p class="b41foot">Daily mean players, 15–21 and 22–28 Dec UTC. The colours separate weeks. Select a day for its reading.</p>
   <details class="b41fold"><summary>${ic('select')} Pass prices · ${price.length} <small>29 Dec, ${clock41(row.shopAt)}</small></summary>
   <div class="b41passes">${price.map(s=>{
    let checked=checks.get(s.id)
    let ref=checked?money41(s.id):'https://www.roblox.com/game-pass/'+s.id
    return `<a href="${ref}" rel="noopener" target="_blank"><div><b>${esc(s.name)}</b><small>${checked?'Product checked · '+clock41(checked.at):'Store listing'}</small></div><strong>${fmt(s.price)} R$</strong>${ic('ext')}</a>`
   }).join('')||'<p>No priced passes were visible here. Other products can exist.</p>'}
   <p class="b41foot">Public asking prices in Robux. The store provides no sales figures. ${row.partial?'More listings may exist.':''}</p></div></details>
   ${count41(row.id)}
   ${captured?`<div class="b41matches"><strong>Found under</strong>${row.matches.map(([term,r])=>`<span>${esc(term)} · #${r}</span>`).join('')}</div>`:'<p class="b41foot">Chosen by name to check overlap. Kept out of the 56-game totals.</p>'}
   <div class="b41row b41meta"><span>Created ${esc(row.created)}</span><span>Updated ${esc(row.updated)}</span><span>Place ${esc(row.place)}</span></div>
   ${connected.map(k=>`<a href="#idea/${k}/market" class="small-link">Compare ${esc(index.get(k).title)} ${ic('next')}</a>`).join('')}`
  function day41(i){
   for(let b of $('b41days').children)b.setAttribute('aria-pressed',String(Number(b.dataset.day)===i))
   $('b41value').textContent=(15+i)+' Dec · '+(h[i]===null?'No reading':fmt(h[i])+' avg. players')
  }
  day41(13)
  $('b41days').onclick=e=>{const b=e.target.closest('[data-day]');if(b)day41(+b.dataset.day)}
  for(let m of detail.querySelectorAll('[data-sample]'))m.onclick=()=>{at=+m.dataset.sample;$('b41read').value=String(at);apply()}
 }
 function apply(resetLink=false){
  const family=Number(type.value),extended=family===collection.length-1
  const values=extended?eat41.extra:eat41.sample
  const search=norm(q.value).trim().split(/\s+/).filter(Boolean)
  scoped=values.filter(g=>{
   if(full&&!g.context)return false
   if(family&&!extended&&g.type!==collection[family])return false
   const text=norm([g.id,g.place,g.title,g.type,...g.listings.map(p=>p.name),...g.matches.map(m=>m[0])].join(' '))
   return search.every(x=>text.includes(x))
  })
  if($('b41read'))$('b41read').disabled=extended
  const s=order.value
  scoped.sort((a,b)=>{
   if(s==='name')return a.title.localeCompare(b.title)
   if(s==='rise'||s==='fall'){
    let a1=a.context?.delta,b1=b.context?.delta
    if(a1==null||b1==null)return Number(a1==null)-Number(b1==null)
    return (s==='rise'?1:-1)*(b1-a1)
   }
   if(s==='recent')return b.created.localeCompare(a.created)
   return (current(b)??-1)-(current(a)??-1)
  })
  if(!scoped.includes(chosen))chosen=scoped[0]
  $('b41count').textContent=scoped.length+' / '+values.length+(extended?' comparisons':' games')+' · '+scoped.filter(o=>o.context).length+' with both weeks'
  $('b41jump').hidden=!scoped.length
  btn.setAttribute('aria-pressed',String(full))
  result.innerHTML=scoped.map(row=>`<button type="button" data-place41="${row.id}" class="b41pick">
   <span><b>${esc(row.title)}</b><small>${esc(row.type)}</small></span>
   ${little41(row)}<span><b>${current(row)===null?'—':fmt(current(row))}</b>
    <small class="${row.context?.delta>0?'up':row.context?.delta<0?'down':''}">${row.context?rate41(row.context.delta):'—'}</small></span></button>`).join('')||'<p class="b41foot b41empty">Nothing matched.</p>'
  pick(chosen,resetLink)
 }
 result.addEventListener('click',e=>{
  const n=e.target.closest('[data-place41]')
  if(n){
   pick(read41(n.dataset.place41),true)
   if(innerWidth<=910)detail.scrollIntoView({block:'start'})
  }
 })
 $('b41jump').onclick=()=>result.scrollIntoView({block:'start'})
 for(let f of [type,order])f.onchange=()=>apply(true)
 q.oninput=()=>apply(true)
 btn.onclick=()=>{full=!full;apply(true)}
 if($('b41read'))$('b41read').onchange=e=>{at=Number(e.target.value);apply()}
 $('b41reset').onclick=()=>{q.value='';type.value='0';order.value='size';full=false;chosen=read41('9351498585');apply(true)}
 apply()
}

const badge41=k=>eat41.growth.observations[k]
const prize41=k=>eat41.growth.lessons.find(q=>q.uid===k)
function count41(k){
 const a=badge41(k),detail=prize41(k)
 return `<section id="b41awards"><div class="b41row"><b>${a.count?`${a.count} enabled badge${a.count===1?'':'s'}`:'No enabled badges found'}</b>${official(a.url,'Roblox badges')}</div>
 <span>29 Dec · ${clock41(a.at)} · public listing</span>${detail?info41('growth-'+k,'Compare milestones & passes'):''}</section>`
}
function growth41(el,route){
 const list=eat41.growth.lessons
 let key=String(route).slice(7)
 let row=prize41(key)||list[0]
 el.innerHTML=`<div class="b41tools">
 <label class="b41field41"><span>Compare a game</span><select id="biteGame">${list.map(q=>`<option value="${q.uid}"${q.uid===row.uid?' selected':''}>${esc(q.name)}</option>`).join('')}</select></label>
 <a class="btn ghost" href="#charts/bites/width">${ic('select')} Test a wider bite ${ic('next')}</a>
 </div><div id="biteCompare"></div>
 <div class="b41line"><div><h2>What the badges can tell us</h2><p>These six examples illustrate different ways to show progress. Click a product to inspect its Roblox record. Posted prices reveal what is on offer. They cannot establish what sold.</p></div></div>
 <div class="b41split"><article class="b41panel"><span class="b41kicker">Coverage</span><h3>29 of 56 had enabled badges</h3>
 <p>Those games listed 234 badges. Nine of the 19 direct comparisons listed 74 more. We selected 35 milestones across six examples. Some games may track progress privately.</p>
 <div class="group">${info41('market','All games')}${info41('notes','Method')}</div></article>
 <article class="b41panel"><span class="b41kicker">Different people can earn each award</span><h3>One reason to avoid a retention claim</h3>
 <p>Eat the World recorded 88,638 holiday awards and 54,790 welcome awards in a day. A returning player could earn only the holiday badge. No player histories were collected.</p>
 ${info41('5677613211','See the Roblox listing and passes')}</article></div>`
 function draw(){
  const record=badge41(row.uid),max=Math.max(1,...row.steps.map(q=>q.day))
  const product=i=>{
   const sku=eat41.checks.find(g=>g.id===i)
   return `<a href="${money41(i)}" rel="noopener" target="_blank"><b>${esc(sku.name)}</b><span>${fmt(sku.price)} R$ ${ic('ext')}</span></a>`
  }
  $('biteCompare').innerHTML=`<div class="b41split b41skills" data-guide="${row.uid}">
   <section class="b41panel">
    <div class="b41row"><span class="b41kicker">Past-day badge awards</span>${chip41(row.uid==='10777397124'?'Comparison':'In sample','chart')}</div>
    <h2>${esc(row.name)}</h2>
    <p>${esc(row.how)}</p>
    <div class="b41goals" role="list" aria-label="Awards by milestone">${row.steps.map((r,i)=>`<div role="listitem" data-award="${r.day}">
     <div class="b41row"><b>${esc(r.label)}</b><strong>${fmt(r.day)}</strong></div>
     <span aria-hidden="true"><i style="width:${Math.round(10000*r.day/max)/100}%"></i></span>
    </div>`).join('')}</div>
    <p class="b41foot">Counts cover different players. Each bar is relative to this game’s largest displayed count. Read 29 Dec at ${clock41(record.at)}.</p>
    <div class="group">${official(record.url,'Badge data')}${info41(row.uid,'Market record')}</div>
   </section>
   <section class="b41panel b41story"><span class="b41kicker">What players see</span><h2>${esc(row.topic)}</h2><p>${esc(row.take)}</p>
    <div class="b41try"><b>Try this in a prototype</b><p>${esc(row.tryThis)}</p></div>
    <span class="b41kicker">What is for sale?</span>
    <p>${esc(row.paid)}</p><div class="b41receipts">${row.products.map(product).join('')}</div>
    <p class="b41foot">Selected passes · prices in Robux · checked 29 Dec 2026</p>
   </section>
  </div>`
 }
 $('biteGame').onchange=e=>{
  row=prize41(e.target.value)||list[0]
  const nextRoute='#charts/bites/growth-'+row.uid
  if(location.hash!==nextRoute)history.replaceState(null,'',nextRoute)
  draw()
 }
 draw()
}
function width41(el){
 const options=eat41.growth.widths
 let width=125
 el.innerHTML=`<div class="b41split" id="b41width">
  <section class="b41panel b41config"><div class="b41row"><span class="b41kicker">Scripted tower test</span>${chip41('54 falls','game')}</div>
   <h2>How wide is too wide?</h2>
   <p>Eat the Earth lists a ${official(money41('2130151371'),'25% wider tunnel')} for 99 Robux. What would a similar boost do to a score in Eat the Skyscraper?</p>
   <div><span class="b41setting">Extra catch width</span><div class="b41pills" role="group" aria-label="Extra catch width">${options.map(q=>`<button type="button" data-rule="${q.width}" aria-pressed="${q.width===width}">${q.width===100?'None':q.width===200?'2×':'+'+(q.width-100)+'%'}</button>`).join('')}</div></div>
   <div class="b41controlrow">
    <label class="b41field41"><span>Frame rate</span><select id="b41fps"><option value="60">60 fps</option><option value="30">30 fps</option></select></label>
    <label class="b41field41"><span>Turn delay</span><select id="b41wait"><option value="0">Instant</option><option value="100" selected>100 ms</option><option value="200">200 ms</option></select></label>
   </div>
   <p class="b41foot">A script waits near the centre until the minimum floor count is due. After the chosen delay, it heads for the exact roof landing point. Only the catch width changes between the two runs.</p>
  </section>
  <section class="b41panel b41out" id="b41out" aria-live="polite"></section>
 </div>
 <div class="b41line"><div><h2>Keep friend challenges on equal terms</h2><p>At 25% extra width the script can pick up late catches. At 50% extra width, two tower designs allow a score that no one can match at normal width. A shared challenge needs the same ceiling for both players.</p></div></div>
 <div class="b41split">
 <article class="b41panel"><span class="b41kicker">What to try next</span><h3>Earn the rim. Preview the lights.</h3>
  <p>Test a 25% wider rim as a free solo upgrade after the first diner clear. Keep friend scores on standard width. See whether players still come back for taller buildings before testing a paid night look.</p>
  <p class="b41foot">This is a design proposal. The playable game still uses standard width and has no sales.</p>
  <div class="group"><a class="btn lime" href="#try/s41">${ic('play')} Play the diner</a>${info41('growth-10772616501','Compare Eat the Earth')}</div></article>
 <article class="b41panel"><span class="b41kicker">What we measured</span><h3>Two different questions</h3>
  <p>How often does a late turn work? The two rows replay the same inputs at the selected frame rate. A perfect catch here means saving the most floors possible on that side.</p>
  <p>Can the best player get a higher score? For this we calculated how far the hole can move between impacts, then reproduced the maximum for every tower, side and width. That ceiling is independent of the delay selector.</p>
  <p class="b41foot">27 towers × two supports × five widths · 270 verified maxima · 1,620 timed replays. No observed players or purchase data.</p>
  ${info41('tests','Playtest and critic decisions')}</article></div>`
 function respond(){
  const v=options.find(s=>s.width===width)
  const f=$('b41fps').value+'-'+$('b41wait').value
  const a=options[0].frames[f],c=v.frames[f]
  const delta=c.caught-a.caught
  const row=(tag,m,color)=>`<div data-wins="${m.caught}" class="b41win ${color}"><div class="b41row"><b>${esc(tag)}</b><strong>${m.caught} / 54</strong></div>
  <div class="b41blocks" aria-hidden="true">${Array.from({length:54},(_,i)=>`<i class="${i<m.caught?'on':''}"></i>`).join('')}</div>
  <p>${m.perfect} perfect catches · ${m.banked} floors kept</p></div>`
  for(const b of el.querySelectorAll('[data-rule]'))b.setAttribute('aria-pressed',String(+b.dataset.rule===width))
  const label=width===100?'No extra width':width===200?'Double width':(width-100)+'% wider'
  $('b41out').innerHTML=`<span class="b41kicker">Roof catches</span>
   <h2>${delta===0?'Same number of roofs':Math.abs(delta)+(delta>0?' more roofs caught':' fewer roofs caught')}</h2>
   ${row('Standard',a,'base')}${row(label,c,'boost')}
   <div class="b41try" data-top="${v.tower}"><b>${v.tower} / 27 tower records change</b><p>${v.side?`${v.side} of the 54 approaches allow a taller skyline with this boost. ${v.tower} buildings have a higher maximum even after choosing the better side.`:'With perfect movement the same heights are possible from either starting choice as before.'}</p></div>`
 }
 for(const b of el.querySelectorAll('[data-rule]'))b.onclick=()=>{width=+b.dataset.rule;respond()}
 $('b41fps').onchange=$('b41wait').onchange=respond
 respond()
}

const deep41=eat41.crowd
const competitionIndex41=new Map(deep41.games.map(g=>[g.uid,g]))
const deepPick41=(id,label,items,selected)=>`<label class="b41field41"><span>${esc(label)}</span><select id="${id}">${items.map(([k,s])=>`<option value="${k}"${k===selected?' selected':''}>${esc(s)}</option>`).join('')}</select></label>`
function range41(q){const [a,b]=q.map(x=>x.slice(11,16));return a===b?a+' UTC':a+'–'+b+' UTC'}
function mid41(list){
 const a=list.slice().sort((a,b)=>a-b),n=a.length
 return n?(a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2:null
}
const game41=n=>competitionIndex41.get(n)
const capReviews41=(g,code,mode)=>mode==='either'?g.labels.includes(code):g.labels===code
const snapshot41=(g,t)=>g.read[t][1]
const fixed41=n=>Number(n).toLocaleString('en-GB',{maximumFractionDigits:1})
const share41=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
function deepLine41(g,idx,small){
 let isRelated=read41(g.uid),inMenu=deep41.food.concat(deep41.shops).some(q=>q.uid===g.uid)
 const dest=inMenu?'#charts/bites/food-'+g.uid:isRelated?rel41(isRelated):''
 const time=g.read[idx][0].slice(11,19)
 const clicks=g.matches.reduce((a,b)=>a[1]<=b[1]?a:b)
 return `<div class="b41item" data-universe="${g.uid}" data-num="${snapshot41(g,idx)}">
 <div><div class="b41itemTitle">${official(gameLink(g.place),g.title)}</div>
 <small>${esc(clicks[0])} · #${g.rank}${g.labels.length>1?' · disputed':''}</small>
 ${dest?`<a class="b41explore" href="${dest}">${inMenu?'Offers':'Market'} ${ic('next')}</a>`:''}</div>
 <div class="b41itemCount">${small?g.read.map(([at,n])=>`<div><small>${at.slice(11,16)}</small><b>${fmt(n)}</b></div>`).join(''):`<div><b>${fmt(snapshot41(g,idx))}</b><small>${time} UTC</small></div>`}</div></div>`
}
function competition41(root){
 const pick=deepPick41,day=deep41.sessions,groups=deep41.groups
 let cap=40
 const glossary={
  C:'The player controls a hole that can eat street furniture, vehicles, buildings or a whole town.',
  H:'Players steer a hungry hole. The listing gives no clear street-scale target. Space games can land here.',
  W:'The player eats the terrain, blocks or large structures. The description need not mention a hole.',
  F:'An animal or monster eats to grow or evolve.',
  T:'Eating feeds a repeatable upgrade, currency, win or training loop. Includes clickers and shop-based games.',
  A:'Eating makes you larger or stronger. Includes blob and player-eating games without a clearer category.',
  R:'A moving body collects material and grows as it rolls. This group is very small.'
 }
 root.innerHTML=`<div class="b41tools b41way"><div><span class="b41kicker">15 searches · 325 games</span><h2>Go past the first five</h2></div><a class="btn ghost" href="#charts/bites/food">Check 282 more ${ic('next')}</a></div>
 <div class="b41deepControls">
  ${pick('deepGroup','Game formula',groups.map(g=>[g.code,g.title]),'C')}
  <div><span class="b41setting">Results per search</span><div class="b41pills" role="group" aria-label="Results per search">${[5,10,20,40].map(n=>`<button type="button" data-depth="${n}" aria-pressed="${n===cap}">${n}</button>`).join('')}</div></div>
  ${pick('deepTime','29 Dec · capture',day.map((s,i)=>[i,range41(s.first)]),0)}
  ${pick('deepInclusion','Matching reviewers',[['both','Both reviewers'],['either','At least one']],'both')}
 </div>
 <div id="deepResult"></div>
 <div class="b41line"><div><h2>What changes the conclusion?</h2><p>We checked how the verdict holds up when discovery goes deeper or the reviewers disagree.</p></div></div>
 <div class="b41split">
  <section class="b41panel"><span class="b41kicker">City holes · first capture</span><h3>Two leaders, 19 others</h3>
   <p>The two busiest games held 96.8% of players across 21 agreed matches. Even counting Grow a Hole, an alien colony with domes and vehicles, the same two held 94.3%.</p>
   <p>Eat the World belongs under World eating. Its player tears off chunks and can throw them. The two biggest world-eating games held 98.4% in the same check.</p>
   <div class="group">${info41('5677613211','Inspect Eat the World')}${info41('food','Find other examples')}</div></section>
  <section class="b41panel"><span class="b41kicker">How we counted</span><h3>Two AI classifications per game</h3>
   <p>25 AI researchers saw the title and description, with search rank and player totals removed. They agreed on 296 of 325 labels, including 156 outside these formulas. A keyword can be incidental. Ambiguous matches may belong to more than one group when either reviewer counts.</p>
   <p class="b41foot">We kept games showing zero players. The first sweep used 02:03–02:05 UTC across all results. The original 56 listings had a separate reading at 02:04. Counts can change within seconds. The searches are a convenience sample.</p>
   <details class="b41note"><summary>Show the 15 searches</summary><p>${deep41.terms.slice(0,15).map(esc).join(' · ')}</p></details>
  </section>
 </div>`
 function update(){
  const mode=$('deepInclusion').value,group=$('deepGroup').value,t=+$('deepTime').value
  const candidates=deep41.games.filter(r=>r.pool==='first'&&r.rank<=cap)
  const rows=candidates.filter(r=>capReviews41(r,group,mode)).sort((a,b)=>snapshot41(b,t)-snapshot41(a,t))
  const values=rows.map(r=>snapshot41(r,t)),total=values.reduce((v,a)=>v+a,0),pair=values.slice(0,2).reduce((v,a)=>v+a,0)
  let m=mid41(values),over=values.filter(n=>n>=100).length
  for(let b of root.querySelectorAll('[data-depth]'))b.setAttribute('aria-pressed',String(+b.dataset.depth===cap))
  const title=groups.find(g=>g.code===group).title
  $('deepResult').innerHTML=`<div class="b41split b41spread">
   <section class="b41panel b41duo"><span class="b41kicker">${esc(title)} · ${rows.length} of ${candidates.length} results</span><h2>Share held by the top two</h2>
    <strong id="deepTop2">${share41(pair,total)}</strong>
    <div class="b41meter" aria-hidden="true">${[values[0]||0,values[1]||0,total-pair].map(v=>`<i style="width:${total?100*v/total:0}%"></i>`).join('')}</div>
    <div class="b41listpair">${[...rows.slice(0,2).map(r=>[r.title,snapshot41(r,t)]),['All others',total-pair]].map(([name,n])=>`<div><span>${esc(name)}</span><b>${fmt(n)}</b></div>`).join('')}</div>
    <p>${esc(glossary[group])}</p>${rows.length<5?'<p class="b41warn">Only a handful of titles qualify. Treat this percentage with care.</p>':''}
   </section>
   <section class="b41panel"><span class="b41kicker">Snapshot · ${range41(day[t].first)}</span>
    <div class="b41kpis">
    <div><small>Total players</small><b id="deepPlayers" data-n="${total}">${fmt(total)}</b></div>
    <div><small>Median players</small><b>${m===null?'—':fixed41(m)}</b></div>
    <div><small>Games at 100+</small><b>${over} / ${rows.length}</b></div>
    <div><small>Creator IDs</small><b>${new Set(rows.map(r=>r.studio)).size}</b></div>
    </div>
    <p>${rows.filter(r=>r.visits>=1e6).length} of these games had at least a million total visits when first checked. That covers the game’s lifetime. Player counts cover one moment.</p>
    <p class="b41foot">The two leaders are recalculated for the selected time. Compare different times to see if the order changes.</p>
   </section>
  </div>
  <div class="b41line"><div><h2>All ${rows.length} matches</h2><p>Sorted by player count. The rank shown is the best position across the 15 searches.</p></div></div>
  <div id="deepTable" class="b41roster">${rows.map(r=>deepLine41(r,t,false)).join('')||'<p>No matching games at this depth.</p>'}</div>`
 }
 for(let b of root.querySelectorAll('[data-depth]'))b.onclick=()=>{cap=+b.dataset.depth;update()}
 for(let e of root.querySelectorAll('select'))e.onchange=update
 update()
}

function more41(root,route){
 const d=deep41,byGame=game41,db=d.food.concat(d.shops)
 const requested=String(route).slice(5)
 const item=db.find(v=>v.uid===requested)||d.food.find(q=>q.uid==='10782331009')
 const option=(r)=>`<option value="${r.uid}"${r.uid===item.uid?' selected':''}>${esc(byGame(r.uid).title)}</option>`
 const totals=skip=>{
  const x=d.food.filter(r=>r.weeks&&(!skip||r.uid!==d.outlier))
  const sum=offset=>x.reduce((acc,q)=>acc+q.days.slice(offset,offset+7).reduce((n,a)=>n+a,0),0)/7
  const before=sum(0),after=sum(7)
  return `<div class="b41cook"><div><b>${skip?'Without the cookie game':'All seven histories'}</b><small>${num41(before)} → ${num41(after)} avg. players</small></div><strong id="${skip?'restCookie':'bigCookie'}">${rate41(100*(after/before-1))}</strong></div>`
 }
 root.innerHTML=`<div id="menuStudy">
 <div class="b41tools b41way"><div><span class="b41kicker">A second search · 20 phrases</span><h2>Can we find more than one hit?</h2></div>${info41('competition','Original 325 games','left')}</div>
 <div class="b41split">
  <section class="b41panel"><span class="b41kicker">The first clue</span><h3>One cookie game flips the trend</h3>
   <p>We picked 14 games that advertise improved tools for clearing a giant food target. Seven had both complete weeks. Compare their combined daily averages with and without the largest one.</p>
   ${totals(false)}${totals(true)}
   <p class="b41foot">15–21 vs 22–28 Dec · Does not include the seven missing histories. These examples were selected after seeing player counts.</p>
   <div class="group">${official('https://rblxstat.com/games/'+d.outlier,'Eat 1 Million Cookies history')}</div>
  </section>
  <section class="b41panel b41story"><span class="b41kicker">A second sample</span><h3>Remove the original 325</h3>
   <p>After 20 additional searches we removed all 117 games that appeared in both samples. Of the 282 left, AI reviewers agreed on 14 with upgradeable food tools and five with a controllable hole eating street objects.</p>
   <p>Before collecting these 20 searches we set a target of three additional creators with a game at 100+ players at all three checks. The winning group also needs two more qualifying creators than the other group.</p>
   <div class="b41try"><b>Check the biggest example</b><p>${official(gameLink(byGame(d.exception).place),'Eat the Cake Mountain')} describes digging and selling cake. Whether players actually eat it is unclear. Try excluding it below.</p></div>
  </section>
 </div>
 <div class="b41line"><div><h2>Who clears the bar?</h2><p>One game must clear the chosen count every time. A creator is counted once.</p></div></div>
 <div class="b41controlrow b41newSelect">
  ${deepPick41('newInclude','What counts?',[['both','Both reviewers'],['audit','Exclude Cake Mountain'],['either','At least one reviewer']],'both')}
  ${deepPick41('newThreshold','Minimum concurrent players',[[25,'25 players'],[100,'100 players · original rule'],[500,'500 players']],100)}
 </div><div id="newResult"></div>
 <div id="menuFocus" class="b41line"><div><h2>Check the offer in a specific game</h2><p>14 original references and 21 new matches, including two disputed listings.</p></div></div>
 <label class="b41field41 b41menuchoice"><span>Game</span><select id="caseGame"><optgroup label="Original food references">${d.food.map(option).join('')}</optgroup><optgroup label="New matches and disputed cases">${d.shops.map(option).join('')}</optgroup></select></label>
 <div id="menuCard"></div>
 <div class="b41line"><div><h2>What could a machine pass sell?</h2><p>Product descriptions show different ways to sell the next upgrade. There are no sales or conversion figures here.</p></div></div>
 <div class="b41trio">
 <article class="b41panel"><h3>Start with it</h3><p>Feed Your FAT Friend offers a permanent spoon for 29 Robux. At 1,199, an excavator and driver are already at work when you spawn.</p>${official(money41('2133527350'),'Excavator and driver')}</article>
 <article class="b41panel"><h3>Earn more per bite</h3><p>Eat Tiramisu lists gold versions of its drill, claw and vacuum at 149, 199 and 299 Robux. Each mentions the same 40% extra cash.</p>${official(money41('2130292962'),'Gold drill')}</article>
 <article class="b41panel"><h3>Skip the return trip</h3><p>Eat Everything In A Grocery Store sells relief from a full stomach. Before copying this, test whether the treadmill is a chore or the part people enjoy.</p>${official(money41('2057358950'),'Bottomless stomach')}</article>
 </div>
 <div class="b41line"><div><h2>How this search can be wrong</h2></div></div>
 <div class="b41split"><article class="b41panel">
  <p>Each game had two AI readers. They agreed on 268 of 282 categories. They saw the title and description without player counts or search positions. The tool rule requires a named food job and an upgradeable implement or machine. A number or pet alone does not qualify.</p>
  <p>All 282 were new to this comparison. Of those, ${d.oldOverlap} had already appeared elsewhere in the wider research. Reviewers can share the same biases.</p>
 </article><article class="b41panel"><p>Roblox search is ranked. Some phrases overlap actual game names. The results describe what surfaced, and do not estimate the chance that a new release will succeed. We counted distinct creator IDs. One team could use multiple IDs.</p>
 <details class="b41note"><summary>Show the 20 phrases</summary><p>${d.terms.slice(15,25).map(esc).join(' · ')}</p><p>${d.terms.slice(25).map(esc).join(' · ')}</p></details>
 </article></div></div>`
 function test(){
  const threshold=+$('newThreshold').value,mode=$('newInclude').value,t=d.sessions.length-1
  const choices=(k,m=mode)=>d.games.filter(r=>r.pool==='fresh'&&capReviews41(r,k,m)&&!(m==='audit'&&r.uid===d.exception)).sort((a,b)=>snapshot41(b,t)-snapshot41(a,t))
  const clear=(r,n=threshold)=>r.read.every(([,p])=>p>=n)
  const tally=(group,n)=>new Set(group.filter(g=>clear(g,n)).map(q=>q.studio)).size
  const promised=d.sessions.length===3
  const left=tally(choices('T'),threshold),right=tally(choices('C'),threshold)
  const comparison=left>=3&&left-right>=2?'Food tools pass':right>=3&&right-left>=2?'City holes pass':'Neither group passes'
  const panel=(k,ct)=>{
   const s=choices(k),values=s.map(x=>snapshot41(x,t)),total=values.reduce((a,b)=>a+b,0)
   return `<section class="b41panel" data-pool41="${k}" data-creators="${ct}">
    <div class="b41row"><h3>${k==='T'?'Food tools':'City holes'}</h3>${chip41(s.length+' games')}</div>
    <div class="b41threshold"><b>${ct}</b><span>creator${ct===1?'':'s'} at ${threshold}+<br>on every check so far</span></div>
    <p class="b41foot">Most recent check · ${fixed41(mid41(values))} median · ${fmt(total)} players · ${share41((values[0]||0)+(values[1]||0),total)} in the two largest</p>
    <div class="b41timeline"><small>Player counts by time · UTC</small>${s.map(g=>deepLine41(g,t,true)).join('')}</div>
   </section>`
  }
  const regular=mode==='both'&&threshold===100
  $('newResult').innerHTML=`<div class="b41checkresult"><b>${regular?'Original rule':'Alternative scenario'} · ${!promised?`${t+1} of 3 checks recorded`:comparison}</b>
   <p>${d.sessions.map(s=>range41(s.fresh)).join(' · ')} on 29 Dec</p>
   <p>${promised?'Removing the cake digging game leaves '+tally(choices('T','audit'),100)+' qualifying food creators at the original 100-player threshold.':'The first check sets an upper limit. A title that missed once cannot pass the three-check rule.'}</p></div>
   <div class="b41split b41fresh">${panel('T',left)}${panel('C',right)}</div>`
 }
 function display(){
  const sel=$('caseGame').value
  const v=db.find(o=>o.uid===sel),g=byGame(sel),checks=new Map(d.receipts.map(r=>[r.id,r]))
  const n=v.days.filter(r=>r!==null).length,high=Math.max(1,...v.days.filter(a=>a!==null))
  $('menuCard').innerHTML=`<div class="b41split">
   <section class="b41panel"><span class="b41kicker">${g.pool==='first'?'Original example':g.labels.length===2?'Disputed listing':'Additional comparison'}</span>
    <h3>${official(gameLink(g.place),g.title)}</h3>
    <div class="b41row b41timechips">${g.read.map(([t,n])=>`<div><small>${clock41(t)}</small><b>${fmt(n)}</b></div>`).join('')}</div>
    <p>${v.weeks?`Daily averages changed from ${num41(v.weeks.a)} to ${num41(v.weeks.b)} (${rate41(v.weeks.delta)}).`:`Only ${n} of 14 complete daily readings were available. No weekly comparison.`}</p>
    ${n?`<div class="b41diet">${v.days.map((val,i)=>`<i title="Dec ${15+i} · ${val===null?'Unavailable':fmt(val)}" style="height:${val===null?0:Math.max(1,Math.round(val/high*100))}%" class="${i<7?'':'new'}"></i>`).join('')}</div>
     <div class="b41row"><small>Daily averages · 15–28 Dec</small>${official('https://rblxstat.com/games/'+sel,'RBLXStat')}</div>`:''}
    <p class="b41foot">Best search position · ${esc(g.matches.find(r=>r[1]===g.rank)[0])} #${g.rank}. The chart uses its own scale. Missing days are blank.</p>
   </section>
   <section class="b41panel"><div class="b41row"><span class="b41kicker">Passes · ${v.offers.length}</span><small>29 Dec · ${clock41(v.at)}</small></div>
    <p class="b41foot">Links marked ✓ led to matching individual product records. Other prices came from the public store.</p>
    <div class="b41receipts b41offers">${v.offers.slice().sort((a,b)=>a.price-b.price).map(z=>`<a data-offer="${z.id}" href="${checks.has(z.id)?money41(z.id):'https://www.roblox.com/game-pass/'+z.id}" rel="noopener" target="_blank"><b>${checks.has(z.id)?'✓ ':''}${esc(z.name)}</b><span>${fmt(z.price)} R$ ${ic('ext')}</span></a>`).join('')||'<p>No priced passes were visible. Other ways to pay may exist.</p>'}</div>
   </section>
  </div>`
 }
 $('newInclude').onchange=$('newThreshold').onchange=test
 $('caseGame').onchange=()=>{
  const route='#charts/bites/food-'+$('caseGame').value
  if(location.hash!==route)history.replaceState(null,'',route)
  display()
 }
 test();display()
 if(item.uid===requested)requestAnimationFrame(()=>$('menuFocus')?.scrollIntoView({block:'start'}))
}

function tests41(){
 const sheet=eat41.offers
 const compare=x=>`<article class="b41panel b41compare" data-crit41="${x.id}">
  <div class="b41row"><a class="small-link" href="#idea/${x.id}">${esc(x.title)} ${ic('next')}</a>${chip41(x.first+' / 12 first')}</div>
  <div class="b41bar" aria-hidden="true"><i style="width:${100*x.first/12}%"></i></div>
  ${['A','B'].map((tag,i)=>{
   const a=x.arms[tag],swap=!!eat41.tests[x.id],name=swap?i?'Host tools':'Cosmetics':i?'Repeat panel':'Baseline'
   return `<div class="b41arm"><div><small>${name}</small><b>${a.grade} ${Math.min(...a.scores)}</b></div>
    <div><small>Paid appeal · / 4</small><div class="b41votes">${a.spend.map(v=>`<i>${v}</i>`).join('')}</div></div><div><small>Would test</small><b>${a.votes.filter(q=>q==='TEST').length} / 2</b></div></div>`
  }).join('')}
 </article>`
 const job=(code)=>{
  const r=eat41.tests[code],g=index.get(code),sink=code==='s41'
  return `<article class="b41panel b41study"><div class="b41row"><span class="b41kicker">${sink?'How much can you keep?':'Can a shortcut win?'}</span>${grade(g)}</div>
   <h2>${esc(g.title)}</h2><p>${esc(r.note)}</p>
   <div class="b41exercise">${sink?['212','222'].map((id,n)=>{
    const angles=r.angles.filter(t=>t.t===id)
    return `<a href="#try/s41/drop-${id}"><span>${n?'Wind →':'← Wind'}</span>${angles.map(t=>`<strong>${t.d<0?'Left':'Right'} · ${t.top}</strong>`).join('')}${ic('play')}</a>`
   }).join(''):r.moves.map((m,i)=>`<a href="#try/j41/run-248-${m.want}-0"><span>${['Pickup','Van','Engine'][i]}</span>${m.outcomes.map(h=>`<b class="${h.top===5?'gold':''}">${h.top||'–'}</b>`).join('')}${ic('play')}</a>`).join('')}</div>
   <p class="b41foot">${sink?'Choose a jet tower. The numbers give the most floors you can rescue by biting either support.':'Pick a rescue on road 248. Numbers show the best convoy if you save both at stop 2, 3 or 4. A dash means the order fails.'}</p>
   <div class="b41counter"><div class="b41row"><strong>${esc(r.counter)}</strong><b>${fmt(r.count)} / ${fmt(r.total)}</b></div>
   <div class="b41bar"><i style="width:${100*r.count/r.total}%"></i></div></div>
   <p>${sink?'Hold just off centre and turn the instant the last required floor lands. That script catches 46 of 54 roofs but reaches the maximum height only six times. Would you replay the other 40 wins?':'Protect the requested car. Crush the bigger alternative. Wait until stop four to use spares on both. That rule still maximises the convoy on most jobs.'}</p>
   <details class="b41fold"><summary>How the test works</summary><p>${sink?'Across 27 designs and two directions, simply waiting at the gold ring gets zero roofs. A script aiming at every floor first wins 44. Six directions force a sacrifice at any speed the game allows. We calculated reachable intervals between landings and replayed an optimal path in all 54 cases.':'We enumerated 91,945 paths on 1,616 orders. Spending at the first opportunity maximises 1,335 orders. Waiting until the last stop maximises 1,425. Changing the order can force a different first double rescue on seven of 256 roads. A second implementation checked the totals.'}</p></details>
   <div class="group"><a class="btn lime" href="#try/${code}">${ic('play')} Play</a><a class="small-link" href="#idea/${code}/build">Try other moves ${ic('next')}</a></div></article>`
 }
 const spend=(k)=>{
  let g=index.get(k)
  return `<article class="b41panel b41study"><span class="b41kicker">${esc(g.title)}</span>
   <h3>${k==='s41'?'Light the skyline or build a challenge?':'Paint a convoy or host a tour?'}</h3>
   <p><b>A · </b>${esc(g.offer.replace('[Hypothesis] ',''))}</p><p><b>B · </b>${esc(eat41.tests[k].offer.replace('[Hypothesis] ',''))}</p>
   <div class="b41note"><b>Stop rule for the test</b><p>${esc(g.watch)}</p></div>
   <a class="small-link" href="#idea/${k}/business">Inspect the economy ${ic('next')}</a>
  </article>`
 }
 return `<section id="b41tests">
  <div class="b41split">${job('s41')}${job('j41')}</div>
  <p class="b41foot b41space">These are programmed inputs against game rules. They measure what is possible. There are no observed players in these counts.</p>
  ${blind?`<div class="b41line"><h2>Grades hidden</h2>${blindButton()}</div>`:`<div class="b41line"><div><h2>Where the critics disagree</h2><p>The tower won 7 of 12 first choices. The truck got all four votes for a small test. Neither cleared the paid value hurdle.</p></div>${info41('notes','Scoring method')}</div>
   <div class="b41split">${sheet.map(compare).join('')}</div>
   <p class="b41foot b41space">Each row shows the lower of two panels, four individual spending marks, and two funding votes. The two older designs ran unchanged as controls. Their original catalogue grades remain separate.</p>`}
  <div class="b41line"><div><h2>Would the paid feature matter twice?</h2><p>Both offers are proposals. The demos let everyone try the relevant looks and sharing controls without checkout. Hosting and in-server play would need a Roblox build.</p></div></div>
  <div class="b41split">${spend('s41')}${spend('j41')}</div>
  <div class="b41line"><div><h2>How to run a fair phone test</h2><p>Give each person the same clean start. Say only “Try this game”. After the first successful catch or delivery let them choose what to do. Record hints, retries and requests to play with a friend separately.</p></div><a href="#playable" class="btn soft">${ic('game')} More tests</a></div></section>`
}
function notes41(){
 const e=eat41
 const stories=[
  ['What did the screenshot add?','Cut To Fit pairs a tool with a visible obstacle. Crash Down a Hill puts the vehicle in danger before the click. Our covers use a hungry rim under a tilting tower and a truck chewing a car beside a gap. The screenshot guided how to show the action. It cannot tell us how many people will play.',`<a class="small-link" href="#charts/lab">Open the 60-game review ${ic('next')}</a>`],
  ['How were the 56 chosen?','We selected 15 phrases after seeing search returns. We kept the first five Roblox game results per phrase, taking each universe once. Off-topic games and tiny audiences stayed in. The 19 named comparisons are outside these totals. Search rank depends on the search and time. This is an exploratory sample.',`<div class="b41matches">${e.lookup.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`],
  ['How was growth calculated?','Use 14 daily averages from RBLXStat. Compare the mean from 22–28 Dec with the mean from 15–21 Dec 2026. Blank days never become zeroes. Only 29 of 56 have all 14 readings. Compare the same weekdays, then remove both Mondays to see sensitivity to the last day. These are holiday weeks. An update or holiday can move both.',info41('9351498585','Check every day for Eat The City!')],
  ['Where do the numbers come from?',`Roblox supplied public game details and listings. The 56-game player counts were read on 29 Dec 2026 at ${e.reads.map(r=>clock41(r.at)).join(', ')}. The 19 comparisons were checked separately. We matched 392 visible priced passes to the 56. Across both groups ${e.checks.length} prices were also checked against individual Roblox product records. Regional prices and sales can differ.`,`${official('https://games.roblox.com/v1/games?universeIds=5677613211,9351498585','Roblox game details')} ${official('https://rblxstat.com/games/5677613211','Eat the World history')}`],
  ['What did we exclude?','We do not have revenue, return rates or comparable playtime for these games. A listing describes a pitch and may be stale. One bite-sound pass even names a different tower game. We kept its price out of the offer examples. A weak result warns against copying a formula without proving why players would switch.',official(money41('2075818979'),'Check the conflicting description')],
  ['How did two games get through?','Twenty-five research assignments led to 23 proposals and two negative findings. We added two internal options and rotated five AI critics per pitch. The strongest truck and fence ideas both converted objects into road. We combined them. The sinkhole survived because an actual falling target could distinguish it from five city holes. A higher early score alone did not guarantee a build.',info41('tests','See both stress tests')],
  ['How did you compare the offers?','Twelve AI reviewers who had not rated the three original pitches received one of two versions. Each version had four critics and two funding votes. We kept the cosmetic offer unless host tools improved spending appeal in both pairs, kept utility at least level in each and held the lower overall score. Neither alternative cleared all three conditions.',`<a class="small-link" href="#methods">Overall rubric ${ic('next')}</a>`],
  ['How far did this search reach?',`The broader round covered ${fmt(e.thisRun.queries)} Roblox searches, ${fmt(e.thisRun.terms)} distinct terms and ${fmt(e.thisRun.found)} game IDs. Including direct checks we read ${fmt(e.thisRun.details)} game listings and ${fmt(e.thisRun.shops)} stores. A match can be incidental. Family labels describe the public pitch. The absence of an exact duplicate in this search cannot establish exclusivity.`,info41('market','Explore the selected sample')]
 ]
 return `<section id="b41notes"><div class="b41split">${stories.map(([name,why,extra])=>`<section class="b41panel"><h3>${esc(name)}</h3><p>${esc(why)}</p><div class="group">${extra}</div></section>`).join('')}</div>
 <div class="b41line"><div><h2>What to borrow from outside Roblox</h2><p>Each source suggests a rule worth testing. The commercial interpretation is ours.</p></div></div>
 <div class="b41trio">${e.playbook.map(([title,url,hook,read])=>`<article class="b41panel">${official(url,title)}<h3>${esc(hook)}</h3><p>${esc(read)}</p></article>`).join('')}</div></section>`
}
function queue41(){
 if(!priv)return ''
 return `<section id="b41queue"><p>Provisional AI screen. Five AI reviewers assessed each pitch. A first choice earned four points and a fifth earned zero. The displayed screen uses median marks. Revised finalists keep the lower of two panel scores.</p>
 ${eat41.screening.map(v=>`<details class="b41note"><summary><span>${esc(v.title)}</span>${blind?'':`<b>${v.grade}${v.score} · ${v.points}/20</b>`}</summary>
 <p>${esc(v.plan.loop)}</p><p><b>Upgrade · </b>${esc(v.plan.power)}</p><p><b>Offer · </b>${esc(v.plan.paid)}</p><p><b>Collision · </b>${esc(v.plan.rival)}</p>
 <div class="group">${v.plan.sources.map(x=>official(x.url,x.name)).join('')}</div>
 ${blind?'':v.ballots.map(r=>`<p data-vote41><b>${esc(r.decision)} · #${r.rank} </b>${esc(r.reason)}</p>`).join('')}
 </details>`).join('')}</section>`
}

function chart42(){
 return `<a href="#charts/paint" class="s40 s40chart b41call"><span class="s40chip mint">${ic('chart')} Paint by number</span><strong>Would players paint a second robot?</strong><span>2 new tests · 13 price checks ${ic('next')}</span></a>`
}
function mini42(mode){
 if(phrase||genre||onlyGrade||filter)return ''
 const item=(key,eyebrow,heading,link,sub,play=false)=>{
  const g=index.get(key)
  return `<article class="b41mini"><a class="b41tile" href="${link}" aria-label="${esc(sub)}"><img alt="" src="${esc(g.art)}" width="360" height="203">${play?`<i>${ic('play')}</i>`:''}</a><div><span class="b41kicker">${eyebrow}</span><strong><a href="${play?'#idea/'+key:link}">${esc(heading)}</a></strong><a class="small-link" href="${link}">${sub} ${ic('next')}</a></div></article>`
 }
 return `<section class="b41 b41lead" data-field="${mode}" data-colour-lead>
 ${mode==='arcade'?item('p42','Paint test',index.get('p42').title,'#try/p42','Wake the arms',true):item('p42','Market study','Is colouring worth making?','#charts/paint','Compare 12 games')}
 ${item('g42','Free Dig test',index.get('g42').title,'#try/g42/drive','Drive the drill',true)}
 ${item('s41','Previous study','Eat the World & rivals','#charts/bites','Explore 56 games')}</section>`
}
function showColour(id){
 const z=DATA.colour, pages={market:'Market',offers:'Passes',decision:'Critics',play:'Play the tests'}
 if(priv)pages.drafts='Early ideas'
 const tab=Object.hasOwn(pages,id)?id:'market'
 const link=(url,s)=>`<a class="small-link" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(s)} ${ic('next')}</a>`
 const game=(place,s)=>link('https://www.roblox.com/games/'+place,s)
 const section=(title,s)=>`<div class="b41line"><div><h2>${title}</h2><p>${s}</p></div></div>`
 const tile=(k,why,note)=>`<article class="b41panel x42tile"><a href="#try/${k}"><img src="${index.get(k).art}" alt="Play ${esc(index.get(k).title)}" width="650" height="366"></a><div><div class="b41row"><h3><a href="#idea/${k}">${esc(index.get(k).title)}</a></h3>${grade(index.get(k))}</div><p>${why}</p><p><b>Risk</b> ${note}</p><div class="group">${k==='g42'?'<a class="btn soft" href="#try/g42/drive">Free Dig</a>':''}<a class="btn lime" href="#try/${k}">${ic('play')}Play</a><a class="small-link" href="#idea/${k}/build">Test the moves ${ic('next')}</a>${action(index.get(k),'save')}</div></div></article>`
 const pair=()=>`<div class="b41split">${tile('p42','Paint a giant robot by number. Finish its arm and aim the roller yourself.','A good upgrade might remove the fun of painting.')}${tile('g42','Drive through gold. Pack the leftover rock into a ramp to the next seam.','The prettiest seam might make every choice obvious.')}</div>`
 const intro={
 market:['Is paint by number worth making?','There’s an audience for colouring. Give the player a reason to care about the picture after the last square.'],
 offers:['What can players already buy?','Compare public Roblox pass listings with two proposals for turning a finished build into a game for a friend.'],
 decision:['What survived the reviews?','25 AI researchers proposed a game each. Two reached a browser test. No player or purchase data went into the grades.'],
 play:['Which upgrade earns another run?','Two free browser tests. No sign-in, shop or real purchases. Save a favourite to send in a shortlist.'],
 drafts:['All 25 starting points','Private working notes. Two or three other reviewers scored each draft on five dimensions. The short screen is separate from the full grades.']
 }[tab]
 $('page').innerHTML=`<div class="b41 b41desk x42" data-x42="${tab}">
 <div class="b41crumb"><a class="small-link" href="#charts">${ic('left')} Trends</a><span>29 Dec 2026</span>${chip41('Paint & dig','chart')}</div>
 ${navHeader('Play Shelf research',intro[0],intro[1],blindButton())}
 <div role="navigation" aria-label="Paint and dig study" class="b41nav">${Object.entries(pages).map(([k,n])=>`<a class="b41tab" href="#charts/paint/${k}" ${tab===k?'aria-current="page"':''}>${ic(({market:'chart',offers:'star',decision:'select',play:'game',drafts:'info'})[k])}${n}</a>`).join('')}</div>
 <div id="paint42"></div></div>`
 const el=$('paint42')
 const bench=`<div class="b41nav"><a class="b41tab" href="#charts/paint/decision">Read the grades ${ic('next')}</a><a class="b41tab" href="#charts/paint/play">${ic('play')} Try both games</a><a href="#charts/bites" class="small-link">Eat the World study ${ic('next')}</a></div>`
 if(tab==='market'){
  el.innerHTML=`<section class="b41panel x42hero"><a href="#try/p42"><img alt="Play Paint a Giant Robot" src="${index.get('p42').art}" width="680" height="382"></a><div><span class="b41kicker">Studio call · small test</span>
  <h2>Paint the arm. Then use it.</h2><p>A blue stripe wakes the visor. Finish the roller arm and it paints seven panels in one pass. The sprayer fills tight clusters. Your last robot can start the next one.</p><p>${game('117280955150978','Paint The World')} already offers bigger tools and a robot helper. The bet here is that players want to assemble a picture a friend can play.</p><div class="group"><a class="btn lime" href="#try/p42">${ic('play')}Try the robot</a><a class="small-link" href="#charts/paint/decision">See the comparison ${ic('next')}</a></div></div></section>
  ${section('Who has the players?','A single count for each Roblox game, collected between 05:17 and 05:20 UTC on 29 December. Widen the match to see how much the wording matters.')}
  <div class="b41nav" aria-label="Matching rule" role="group"><button class="b41tab" data-scope="titles" aria-pressed="true">Title only · 12</button><button class="b41tab" data-scope="wider" aria-pressed="false">Title or description · 22</button></div>
  <div id="paint42bars" aria-live="polite"></div>
  ${section('How we counted','We used 77 Roblox searches across colouring, machines, salvage, digging and growth. We removed duplicates by universe ID. From 1,305 results, we matched the English phrases “paint by number” or “color by number”, allowing plurals, colouring, painting, hyphens and British spelling. This misses themed games that describe the same activity differently.')}
  <p>History comes from RblxStat daily averages. The same games must have all fourteen days to enter the weekly comparison. A missing day stays blank. Holiday traffic, search ranking and the size of the sample all limit the conclusion. Neither count measures revenue.</p>
  ${section('The harder comparison','Happy Color advertises over 50,000 pictures. Our three heads, three arm sets and three bodies make 27 combinations. The important test is whether changing the arms makes somebody want to paint again.')}
  <div class="b41nav">${link('https://apps.apple.com/us/app/happy-color-color-by-number/id1407852246','Happy Color on the App Store')}${game('136055963655040','Paint ANYTHING')}${game('15458578861','Avatar colouring')}</div>${bench}`
  function compare(k){
   const rows=z[k].map(u=>({u,...z.byId[u]})),sum=a=>a.reduce((x,y)=>x+y,0),total=sum(rows.map(t=>t.playing)),top=sum(rows.slice(0,4).map(t=>t.playing)),full=rows.filter(t=>t.history.every(n=>n!=null))
   const week=i=>sum(full.flatMap(t=>t.history.slice(i,i+7)))/7
   const pct=(week(7)/week(0)-1)*100
   const report=(n,t)=>`<div><strong>${n}</strong><span>${t}</span></div>`
   $('paint42bars').innerHTML=`<div class="x42metrics">${report(fmt(total),'Playing across '+rows.length+' games')}${report((top/total*100).toFixed(1)+'%','Share in the top four')}${report((pct>0?'+':'')+pct.toFixed(1)+'%','Week over week · '+full.length+' complete')}</div>
    <p>Combined daily average for ${full.length} games with full histories ${week(7)>=week(0)?'rose':'fell'} from <b>${fmt(Math.round(week(0)))}</b> on 15–21 Dec to <b>${fmt(Math.round(week(7)))}</b> on 22–28 Dec.</p>
    <div class="b41panel x42bars">${rows.map(r=>`<div class="x42game">${game(r.place,r.title)}<span class="x42track"><span style="width:${r.playing/rows[0].playing*100}%"></span></span><b>${fmt(r.playing)}</b>${link('https://rblxstat.com/games/'+r.u,r.history.filter(v=>v!==null).length+' / 14 days')}</div>`).join('')}</div>`
   el.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===k)))
  }
  el.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>compare(b.dataset.scope))
  compare('titles')
 }else if(tab==='offers'){
  el.innerHTML=`${section('A robot helper already costs 299 Robux','Paint The World lists a Paint Buddy that can work while you are away. A different game offers a halfway head start. Both can shorten the very activity players came for.')}
  <div class="b41panel">${z.records.map(q=>`<div class="x42game x42price">${game(q.place,q.game)}${link('https://apis.roblox.com/game-passes/v1/game-passes/'+q.id+'/product-info',q.name)}<b>${fmt(q.price)} R$</b></div>`).join('')}</div><p>Prices and sale status checked against Roblox product records on 29 Dec. Prices can vary. Listings do not disclose sales.</p>
  ${section('What we would test for free','Both 149 Robux offers are hypotheses. The playable editors cost nothing. Check that somebody else actually uses the result before building a purchase flow.')}
  <div class="b41split">${['p42','g42'].map(k=>`<div class="b41panel"><h3>${esc(index.get(k).title)}</h3><p>${esc(index.get(k).offer.replace('[Hypothesis] ',''))}</p><p>${esc(index.get(k).case)}</p><a href="#try/${k}" class="btn soft">Try the editor ${ic('next')}</a></div>`).join('')}</div>${bench}`
 }else if(tab==='decision'){
  el.innerHTML=`${blind?'<p>Turn off blind mode above to see the comparison.</p>':`<div class="b41panel x42votes"><div class="x42vote"><b>Concept</b><span>Group A</span><span>Group B</span><span>First / 12</span><span>Last / 12</span></div>${z.rank.map(v=>`<div class="x42vote"><strong>${v.id==='n42'?'Plain colour by number':`<a href="#idea/${v.id}">${esc(v.name)}</a>`}</strong><b>${v.marks[0]}</b><b>${v.marks[1]}</b><b>${v.first}</b><b>${v.last}</b></div>`).join('')}</div>`}
  ${section('Gold won the first impression','Seven of twelve reviewers put the digger first across both offers. The robot scored higher with its workshop. Two points are too close to pick a studio project on that basis.')}
  <div class="b41split">${z.rank.slice(0,2).map(v=>`<article class="b41panel"><h3>${esc(v.name)}</h3>${v.offers.map((o,i)=>`<p><b>${i?'B · Create':'A · Customize'}</b> ${esc(o.replace('[Hypothesis] ',''))}</p>`).join('')}<p><b>Kill it if</b> ${v.id==='p42'?'players stop after one reveal or let the machine play the whole thing.':'everyone can follow the same route without checking the next seam.'}</p></article>`).join('')}</div>
  ${section('How the comparison worked','Thirteen AI reviewers assessed 25 uncredited first pitches, with 52 reviews in total. We combined related ideas and developed two. Twelve AI reviewers who had neither written nor scored the two starting pitches ranked the finalists against the same claw game and a conventional co-op colouring book.')}
  <p>Each offer group had four critics and two funding reviewers. We used the lower of two panel scores. Group B replaced a cosmetic with a creation tool. We chose B only when both critic pairs gave it stronger spending marks, no lower utility and no lower overall score. This compares different reviewers, so the offers may not explain the difference.</p>
  <p>The ordinary colouring proposal came last on all twelve ballots. It featured shared pictures, better brushes and a paid display wall. Its grade applies to that pitch. These are AI opinions, with no measured player behaviour or spending. All four funding votes for each finalist recommended a small test. Full production stays on hold.</p>
  ${section('Would our rubric have picked the hits?','Six AI reviewers from the same team assessed four short summaries with titles, visits and player counts removed. We used the same two-panel rule. These are scores for the summaries, alongside a separate Roblox snapshot.')}
  <div class="b41panel x42checks">${z.known.map(r=>{const g=z.byId[r.u];return '<div class="x42game x42price">'+game(g.place,g.title)+'<span>'+fmt(g.playing)+' playing · '+fmt(g.visits)+' visits</span><b>'+(blind?'Hidden':r.grade+' '+r.score)+'</b></div>'}).join('')}</div>
  <p><b>Dig the Desert exposed a scoring problem.</b> A snapshot counted 5,067 players in Dig the Desert. The short pitch left out the shared save, processing line and full-clear goal. After we added those, both funding reviewers backed a test. The panels scored 49 and 64. One estimate of 2/5 for building a slice in four weeks held the overall score to 49.</p>
  <p>These reviewers may recognise a familiar game. Four examples cannot estimate forecast accuracy. Visits are cumulative and do not establish profits. We now show the vote to run a small test separately from the score. A production risk is a reason to shrink the build.</p>${bench}`
 }else if(tab==='play'){
  el.innerHTML=pair()+section('Run the same challenge twice','Try Free Dig for a continuous run, then play the six-move version. Only the six-move proposal was graded. Try robot 333 with the regular brush and again with powered arms. On the compactor, compare 3-AA and 3-AB. Does changing the far side of the quarry change when you climb?')+`<div class="b41nav"><a href="#try/g42/drive" class="btn lime">Free Dig</a><a href="#try/p42/R-333" class="btn soft">Robot 333</a><a href="#try/g42/3-AA" class="btn soft">Quarry AA</a><a href="#try/g42/3-AB" class="btn soft">Quarry AB</a></div>`+bench
 }else if(priv){
  el.innerHTML=z.drafts.map(r=>`<details class="b41panel"><summary>${esc(r.idea.title)} · ${r.mean.toFixed(1)} / 20</summary><p>${esc(r.idea.hook)}</p><p>${esc(r.idea.gap)}</p>${r.reviews.map(v=>`<p>${esc(v.critique)}</p>`).join('')}</details>`).join('')
 }
}

const active43=['f43','t43','b43']
const links43={
 d44:['117141287453995','124363529152986','70432589633670'],
 v44:['71731359089772','97355502968762','104614902386415','107879051897586','16480898254'],
 s44:['103768140718781','87976997054785','84432630817424'],
 f43:['71731359089772','116790130327036','97355502968762','101906032112547','104539468250551','76538847395763','83591035318004','94630599769845'],
 t43:['86473586185495','101765469309530','115080437808566','98572303171584'],
 b43:['117141287453995','101693721656489','136552669312905','134507741892512','98313927058465','111923474147184','77116428570225']
}
const t43clock=a=>new Date(a).toLocaleTimeString('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit'})
const t43stamp=a=>new Date(a).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})+' · '+t43clock(a)
const t43num=n=>n==null?'—':n.toLocaleString('en-GB',{maximumFractionDigits:2})
const t43diff=n=>n==null?'—':(n>0?'+':'')+t43num(n)
const d43out=(url,title)=>`<a class="small-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${ic('ext')}</a>`
const d43game=(k,t)=>d43out('https://www.roblox.com/games/'+k,t)
const d43go=(url,label,icon='next',style='soft')=>`<a href="${url}" class="btn ${style}">${ic(icon)}${esc(label)}</a>`
const d43summary=(heading,sub)=>`<div class="b41line"><div><h2>${esc(heading)}</h2><p>${esc(sub)}</p></div></div>`
function rank43(v){return v>0?'d43up':v<0?'d43down':''}
function d43metrics(pairs){
 return `<div class="d43metrics">${pairs.map(([label,big,note,color])=>`<div><span>${esc(label)}</span><strong class="${color||''}">${esc(String(big))}</strong><small>${esc(note)}</small></div>`).join('')}</div>`
}
function spark43(vals,support,label){
 let arr=vals.filter(Number.isFinite)
 if(!arr.length)return ''
 if(arr.length===1)return `<span class="d43faint">1 reading</span>`
 const lo=Math.min(...arr),hi=Math.max(...arr)
 const pts=vals.map((v,i)=>Number.isFinite(v)?[2+i*124/(vals.length-1),hi===lo?18:31-27*(v-lo)/(hi-lo)]:null)
 let path=''
 pts.forEach((p,i)=>{if(p)path+=(!i||!pts[i-1]?'M':'L')+p[0].toFixed(2)+' '+p[1].toFixed(2)+' '})
 return `<svg class="d43spark ${support||''}" viewBox="0 0 128 36" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><path d="M2 33 H126" stroke="currentColor" opacity=".2"/><path d="${path}" fill="none" stroke-width="2.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>${pts.map(p=>p?`<circle cx="${p[0]}" cy="${p[1]}" r="${arr.length>7?1.6:2.8}" fill="currentColor"/>`:'').join('')}</svg>`
}
function d43strong(){
 const rows=DATA.drilling.fast.points
 const older=rows[rows.length-2]['up-and-coming'][1],recent=rows.at(-1)['up-and-coming'][1]
 const old=new Map(older.map(a=>[a[0],a]))
 return {newest:rows.at(-1)['up-and-coming'][0],entered:recent.filter(r=>!old.has(r[0])).length,both:recent.filter(r=>old.has(r[0])&&r[1]<old.get(r[0])[1]&&r[2]>old.get(r[0])[2]).length}
}
function chart43(){
 const pitch='<a href="#charts/moves" class="s40 s40chart b41call"><span class="s40chip mint">'+ic('game')+' Three playtests</span><strong>Which one is worth a second run?</strong><span>Demolition, mining and rescue '+ic('next')+'</span></a>'
 const z=d43strong()
 return pitch+`<a href="#charts/drill/fast" class="s40 s40chart b41call"><span class="s40chip mint">${ic('chart')} Fresh charts</span><strong>Which games are picking up players?</strong><span>${t43stamp(z.newest)} UTC · ${z.entered} entered Up &amp; Coming ${ic('next')}</span></a>`
}
function mini43(mode){
 if(phrase||genre||onlyGrade||filter)return ''
 const f=d43strong(),isPlay=mode==='arcade',tag='Blind test'
 const tile=(k,url,heading,label)=>{
  const g=index.get(k)
  return `<a class="b41mini" href="${url}"><span class="b41tile"><img alt="" width="360" height="203" src="${g.art}"><i>${ic('play')}</i></span><div><span class="b41kicker">${esc(heading)}</span><strong>${esc(g.title)}</strong><span class="small-link">${esc(label)} ${ic('next')}</span></div></a>`
 }
 return `<div class="d43short" data-rigs="${mode}"><a href="#charts/drill/fast" class="d43fresh">${ic('chart')} Fresh charts <b>${t43stamp(f.newest)} UTC</b><span>${f.entered} entries · ${f.both} gained rank and players</span>${ic('next')}</a>
 <div class="group">${d43go('#charts/moves','Compare games','info')}${d43go('#charts/moves/listing','Gold tower','spark')+d43go('#charts/moves/streets','Crown shots','spark')}${d43go('#charts/moves/test',tag,'blind')}</div></div>
 <section class="b41 b41lead d43lead" data-field="${mode}">
 ${tile('d44','#try/d44','Tow truck','Topple the block')}
 ${tile('v44','#try/v44','Gold rush','Eat the whole vein')}
 ${tile('s44','#try/s44','Lifeguard','Reach the raft')}</section>`
}
const d43chips=(place)=>[...moves44,...active43].filter(k=>links43[k].includes(String(place))).map(k=>`<a class="d43pill" href="#idea/${k}">${ic('spark')}${esc(index.get(k).title)}</a>`).join('')
function related43(key){
 const d=DATA.drilling.fast,p=d.points.at(-1),v=d.points.at(-2)
 const refs=[]
 for(const k of ['up-and-coming','top-trending','top-earning']){
  const a=new Map(v[k][1].map(i=>[i[0],i]))
  for(const [u,pos,count] of p[k][1]){
   if(!links43[key].includes(d.games[u][0]))continue
   let y=a.get(u)
   refs.push({u,pos,count,k,old:y,score:y&&pos<y[1]&&count>y[2]?2:y&&count>y[2]?1:0})
  }
 }
 let q=refs.sort((a,b)=>b.score-a.score||a.pos-b.pos)[0]
 return q?`<a href="#charts/drill/fast/${q.k}/${q.u}/${d.points.length-1}" class="d43pill">${ic('chart')}${esc(d.games[q.u][1])} · #${q.pos} ${q.k==='up-and-coming'?'Up &amp; Coming':q.k==='top-trending'?'Trending':'Top Earning'}${q.old?' · '+t43diff(q.count-q.old[2])+' playing':' · New entry'}</a>`:''
}
let dispose43=null
function showDrill(id){
 const z=DATA.drilling,m=z.fast
 const pages={picks:'Games',fast:'Fresh charts',week:'New games',market:'Market',play:'Play tests',pass:'Passes',jury:'Critics',test:'Blind test'}
 if(priv)pages.drafts='Drafts'
 const tab=['day','shops'].includes(id)?id:Object.hasOwn(pages,id)?id:'picks'
 const intro={
 shops:['What are these games selling?','Compare 15 public offers with the three playable concepts. Pick a concept to see which purchase might make sense and what could ruin the game.'],
 day:['Did two gains last?','Four ways to pick eight games from Up & Coming. We fixed each list before the next morning and kept the same game IDs, including any that left the chart.'],
 picks:['Keep the drill you built','Try a shorter version of Free Dig. Every upgrade changes your next cut. The three earlier games and their reviews are below.'],
 fast:['What’s moving on Roblox?','Compare chart rank with active players. A game can move up while losing players. Each reading is a dated snapshot.'],
 week:['Created within a week','A fixed group of recent Roblox places found in the gallery’s searches. Creation date can precede launch. The sample favours the formulas we looked for.'],
 market:['Is there room for another digger?','Compare two weeks of player counts and inspect the games most like these concepts. Two ambiguous rivals change the size of the opportunity.'],
 play:['What does steering change?','All three games ran on 36 common layouts. The separate Gold Rig experiment used 96 further caves. Scripted controls test the mechanics. Player appeal is still open.'],
 pass:['Would a second socket earn its place?','Try both cores free. The prices below come from public Roblox offers. Listings tell us what developers ask, with no sales figures.'],
 jury:['Which game deserves two days?','Four critics graded each design. Two more reviewers decided whether to fund a small Roblox test. All are AI judgements.'],
 test:['Which one would you play again?','Three short games in shuffled order. No grades or hints about the favourites. Try each, then pick one to play again or finish.'],
 drafts:['The 25 starting ideas','Private research notes. Only the finalists received the full gameplay and commercial review.']
 }[tab]
 const ico=['game','chart','spark','compass','loop','star','select','blind','info']
 $('page').innerHTML=`<div class="b41 b41desk d43" data-d43="${tab}">
 <div class="b41crumb"><a href="#charts" class="small-link">${ic('left')} Trends</a><span>Last chart read ${t43stamp(m.points.at(-1)['up-and-coming'][0])} UTC</span></div>
 ${navHeader('Play Shelf',intro[0],intro[1],['picks','jury'].includes(tab)?blindButton():'')}
 <div class="b41nav" role="navigation" aria-label="Machine study">${Object.entries(pages).map(([k,n],i)=>`<a href="#charts/drill/${k}" class="b41tab" ${(tab===k||tab==='day'&&k==='fast'||tab==='shops'&&k==='pass')?'aria-current="page"':''}>${ic(ico[i])}${n}</a>`).join('')}</div>
 <section id="drill43"></section></div>`
 const el=$('drill43')
 if(tab==='test'){test43(el);return}
 if(tab==='shops'){shops43(el,m);return}
 if(tab==='day'){matched43(el,m.matched);return}
 if(tab==='fast'||tab==='week'){rapid43(el,tab,m);return}
 if(tab==='drafts'){
  el.innerHTML=z.drafts.map(q=>`<details class="b41panel"><summary>${esc(q.title)}</summary><p>${esc(q.action)}</p><p>${esc(q.objection)}</p><p>${esc(q.probe)}</p></details>`).join('')
  return
 }
 const next=`<div class="b41nav d43last">${d43go('#charts/drill/test','Try all three blind','blind','lime')}${d43go('#charts/drill/fast','Latest movers','chart')}<a class="small-link" href="#charts/paint">Paint by number ${ic('next')}</a><a class="small-link" href="#charts/bites">Eat the World ${ic('next')}</a></div>`
 if(tab==='picks'){
  const panel=(k,copy,risk,note)=>{
   const g=index.get(k)
   return `<article class="b41panel d43tile"><a href="#try/${k}"><img width="600" height="338" src="${g.art}" alt="Play ${esc(g.title)}"><b>${ic('play')}</b></a><div>
   <div class="b41row"><h2><a href="#idea/${k}">${esc(g.title)}</a></h2>${grade(g)}</div>
   <p>${esc(copy)}</p><span class="d43key">${ic('loop')}${esc(note)}</span>
   ${blind?'':`<p class="d43risk"><b>Biggest risk</b> ${esc(risk)}</p>`}
   <div class="group">${d43go('#try/'+k,'Play','play','lime')}${d43go('#idea/'+k+'/build','Build plan','info')}${action(g,'save')}</div>
   </div></article>`
  }
  el.innerHTML=`<article class="d43compare b41panel" data-one-drill><img width="840" height="472" src="${index.get('f43').upgradeArt}" alt="Concept art of the orange drill growing a much wider cutting head"><div>
   <span class="b41kicker">Free Dig · New playtest · Ungraded</span><h2>One saw to 21</h2>
   <p>Drag through the mountain. Every bite of rock powers the reactor on your drill. Gold grows saws faster. Clear 80% and drive that same machine into the next mine.</p>
   <div class="group">${d43go('#try/f43/keep','Play One Drill','play','lime')}${d43go('#charts/drill/play','See the test','chart')}</div>
   <p>Gold Rig made you leave your best machine on the surface. Now you can feel the difference on the very next cut.</p>
   <p class="d43caption">Concept art. Progress saves in this browser when storage is available. Growth stops at 21 saws.</p>
   </div></article>
   ${d43summary('The original three','These grades and the blind comparison cover the earlier games. One Drill has no player results yet.')}
   <div class="d43tiles">
   ${panel('f43','Bolt six buried saws to your rig. Break the core, unfold the cutter and tear back through the tiny hole you made.','Digging points you to six pickups. After the best cut, the next cave shrinks you back to one saw.','1 saw → 7 saws → 21-saw rig')}
   ${panel('t43','Saw through a fork. Everything it supports falls. Save the amber heart to grow the next tree.','The quickest way to fell the tree breaks its heart. The reward for careful cutting gives you another tree, not a better saw.','Hand saw → climbing sawmill')}
   ${panel('b43','Roll up the traffic. The cars become your ammunition. Aim the ball and scatter them through fifteen toy towers.','The cars really do become ammunition. But just as your ball gets huge, you stop steering it, and shooting straight works too often.','Magnet → car shell → chain reaction')}
   </div>
   ${blind?'':`<section class="d43note"><strong>Which one holds together?</strong> Try a second mine once the saws stop growing. If driving the drill has lost its appeal, extra currencies will not fix it. ${d43go('#charts/drill/jury','Original reviews','select')}</section>`}
   ${next}`
  return
 }
 detail43(el,tab,z,next)
}

function pace43(rows){
 const eligible=rows.filter(({arr})=>arr.length>=3&&arr.slice(-3).every(Number.isFinite))
 const positive=eligible.filter(({arr})=>arr.at(-3)>0&&arr.at(-2)>0)
 const rising=eligible.filter(({arr})=>arr.at(-3)<arr.at(-2)&&arr.at(-2)<arr.at(-1))
 const change=(row,j)=>(row.arr.at(j)-row.arr.at(j-1))/row.arr.at(j-1)
 const middle=l=>{l.sort((a,b)=>a-b);const k=l.length>>1;return l.length%2?l[k]:(l[k-1]+l[k])/2}
 const med=positive.length>=3?[-2,-1].map(i=>middle(positive.map(r=>change(r,i)))):null
 const faster=new Set()
 if(med)for(const row of rising)if(row.arr.at(-3)>0&&change(row,-2)>med[0]&&change(row,-1)>med[1])faster.add(row.id)
 const gain=r=>r.arr.at(-1)-r.arr.at(-3)
 rising.sort((a,b)=>gain(b)-gain(a))
 return {full:eligible.length,positive:positive.length,rising,med,faster}
}
function rapid43(el,mode,m){
 const young=mode==='week', boards={'up-and-coming':'Up & Coming','top-trending':'Top Trending','top-earning':'Top Earning'}
 let board='up-and-coming',which=m.points.length-1,category=young?'size':'gain',take=12,find=''
 let pinned=''
 if(!young){
  const [target,game,when]=location.hash.split('/').slice(3)
  if(Object.hasOwn(boards,target)){
   board=target
   if(Number.isInteger(+when)&&+when>0&&+when<m.points.length)which=+when
   if(game==='twice'&&which>1)category='twice'
   if(game&&m.points[which][board][1].some(row=>row[0]===game)){pinned=game;find=m.games[game][1]}
  }
 }
 const stat=(k,v,caption='')=>`<div class="d43cell"><small>${esc(k)}</small><strong>${v}</strong>${caption?`<span>${esc(caption)}</span>`:''}</div>`
 const button=(a,b,c)=>`<button data-rapid="${a}" class="b41tab" aria-pressed="${c}">${esc(b)}</button>`
 const slots=m.points.map((p,j)=>j?`<option value="${j}" ${j===which?'selected':''}>${t43stamp(p[board][0])} UTC</option>`:'').reverse().join('')
 const intervalText=n=>n<90?n+' minutes':Math.floor(n/60)+'h '+n%60+'m'
 const names=young?{size:'Playing now',gain:'Biggest gains',twice:'Up twice',newest:'Newest',tie:'Related'}:{gain:'Player gains',twice:'Up twice',size:'Rank',jump:'Rank gains',both:'Both up',entries:'New entries',tie:'Related'}
 el.innerHTML=`<div class="d43nav"><div class="b41nav" id="d43boards"></div>
 ${!young?`<label class="d43select">Snapshot <select id="d43when" aria-label="Chart snapshot">${slots}</select></label>`:`<span class="d43pill">Cohort fixed ${t43stamp(m.base)} UTC</span>`}</div>
 <div id="d43stats"></div><div class="d43nav d43ctrl"><div class="b41nav" id="d43filters"></div>
 <label class="d43find">${ic('search')}<input type="search" id="d43query" placeholder="Search these games" aria-label="Search this chart"></label></div>
 <div id="d43body"></div><div id="d43foot"></div>`
 $('d43query').value=find
 const unpin=()=>{if(pinned){pinned='';find='';$('d43query').value=''}}
 const display=()=>{
  const old=m.points[which-1][board],current=m.points[which][board],base=m.points[0][board]
  const lo=old[0],hi=current[0]
  if(!young)for(const opt of $('d43when').options)opt.textContent=t43stamp(m.points[Number(opt.value)][board][0])+' UTC'
  const ago=new Map(old[1].map(([u,r,v])=>[u,[r,v]])),ago0=new Map(base[1].map(([u,r,v])=>[u,[r,v]]))
  const deltaMin=Math.round((Date.parse(hi)-Date.parse(lo))/6e4)
  let rows=[]
  if(!young)rows=current[1].map(([id,r,v])=>{
   const [place,title]=m.games[id],q=ago.get(id),b=ago0.get(id),tags=d43chips(place)
   const arr=m.points.slice(0,which+1).map(pt=>pt[board][1].find(t=>t[0]===id)?.[2]??null)
   return {id,r,v,place,title,tags,arr,prior:q?.[1],was:q?.[0],delta:q?v-q[1]:null,change:q?q[0]-r:null,start:b?v-b[1]:null}
  })
  else rows=Object.entries(m.first).map(([id,[place,title,made,stats]])=>{
   const table=m.windows.map((d,i)=>stats.find(([at])=>Date.parse(at)>=Date.parse(d)&&(!m.windows[i+1]||Date.parse(at)<Date.parse(m.windows[i+1])))?.[1]??null)
   const v=table.at(-1),b=table[0],prior=table.at(-2)
   return {id,place,title,made,tags:d43chips(place),v,prior,arr:table,delta:prior!=null&&v!=null?v-prior:null,start:b!=null&&v!=null?v-b:null}
  }).filter(r=>r.v!=null)
  const dates=young?m.windows:m.points.slice(0,which+1).map(pt=>pt[board][0])
  const pace=pace43(rows)
  const trio=dates.length>=3
  const pair=category==='twice'
  const range=dates.slice(-3).map(v=>t43stamp(v)).join(' → ')
  const typical=pace.med?pace.med.map(v=>t43diff(Math.round(v*1000)/10)+'%').join(' then '):''
  const hint=pair&&trio?`<div class="d43note" id="d43pace"><div><b>${pace.rising.length} of ${pace.full} gained players twice</b>
  <p>${range} UTC. Ranked by total gain over both intervals. Each row shows all three counts.</p>
  ${pace.med?`<p>${pace.faster.size} grew faster than the median percentage in both gaps. The median across ${pace.positive} games was ${typical}. We exclude gaps and zero starting counts from percentages.</p>`:''}</div></div>`:''
  const moved=rows.filter(r=>r.change>0),falseRise=moved.filter(v=>v.delta<0),newcomers=rows.filter(v=>v.was==null)
  const best=rows.filter(v=>v.delta>0).sort((a,b)=>b.delta-a.delta)[0]
  const recent=m.windows.at(-1)
  $('d43boards').innerHTML=young?'<a class="small-link" href="#charts/drill/fast">Open all charts '+ic('next')+'</a>':Object.entries(boards).map(([a,b])=>button(a,b,board===a)).join('')
  let metrics=young?[
   ['Fresh counts',rows.length+' / '+m.selected,'Missing games stay uncounted'],
   ['Under 72 hours',rows.filter(r=>Date.parse(m.base)-Date.parse(r.made)<72*36e5).length,'Age when the list was fixed'],
   ['Latest increase',best?t43diff(best.delta):'—',best?.title||(m.windows.length===1?'One reading so far':'No gains in the last interval'),'d43up']
  ]:[
   ['Gained players',rows.filter(r=>r.delta>0).length+' / '+(rows.length-newcomers.length),'Games in both snapshots'],
   ['Entered this chart',newcomers.length,'Absent in the previous sample'],
   ['Higher rank, fewer players',moved.length?falseRise.length+' / '+moved.length:'—',moved.length?'Of games that rose in rank':'No rank gains this interval','d43amber']
  ]
  $('d43stats').innerHTML=d43metrics(metrics)+`<div class="d43context">${young?`<b>${t43stamp(recent)} UTC</b> · ${m.windows.length} ${m.windows.length===1?'reading':'readings'}. Of ${t43num(m.all)} experience records reviewed, ${m.selected} were created in the seven days ending ${t43stamp(m.base)} UTC. Some games may be re-releases. ${m.windows.length>1?'Counts compared with '+t43stamp(m.windows.at(-2))+' UTC.':''}`:`<b>${t43stamp(lo)} → ${t43stamp(hi)} UTC</b> · ${intervalText(deltaMin)}. ${deltaMin>90?'This spans different times of day. ':''}${current[1].length} organic positions. ${best?esc(best.title)+' gained the most players ('+t43diff(best.delta)+').':'No verified positive change.'} ${d43out('https://www.roblox.com/charts/'+board,'Roblox chart')} · <a class="small-link" href="#charts/drill/day">Next-day test ${ic('next')}</a> · <a class="small-link" href="#charts/drill/shops">9 shops ${ic('next')}</a>`}</div>`
  $('d43filters').innerHTML=Object.entries(names).filter(([a])=>a!=='twice'||trio).map(([a,b])=>button(a,b,a===category)).join('')
  if(pair)rows=pace.rising
  else if(category==='tie')rows=rows.filter(q=>q.tags)
  else if(category==='entries')rows=newcomers
  else if(category==='both')rows=moved.filter(q=>q.delta>0)
  else if(category==='jump')rows=moved
  if(pinned)rows=rows.filter(r=>r.id===pinned)
  else if(find.trim())rows=rows.filter(r=>r.title.toLowerCase().includes(find.toLowerCase().trim()))
  if(category==='size'||category==='entries'||category==='tie')rows.sort((a,b)=>young?b.v-a.v:a.r-b.r)
  else if(category==='newest')rows.sort((a,b)=>Date.parse(b.made)-Date.parse(a.made))
  else if(category==='jump')rows.sort((a,b)=>b.change-a.change||b.delta-a.delta)
  else if(!pair)rows.sort((a,b)=>(b.delta??-1e12)-(a.delta??-1e12)||b.v-a.v)
  const item=r=>{
   let delta=r.delta==null?'—':t43diff(r.delta),rate=r.prior>0?t43diff(Math.round(r.delta*1000/r.prior)/10)+'%':''
   const ranking=r.change==null?'Entry':r.change===0?'Unchanged':r.change>0?'↑ '+r.change:'↓ '+Math.abs(r.change)
   const progress=r.arr.some((n,i)=>i!==r.arr.length-1&&n!=null)?spark43(r.arr,rank43(r.start||r.delta),'Players by snapshot · '+r.arr.map(v=>v??'gap').join(', ')):''
   const flag=young?'<span>'+t43stamp(r.made).split(' ·')[0]+'</span>':'#'+r.r
   const mark=pair?(pace.faster.has(r.id)?'<small class="d43up">Beat the median twice</small>':''):r.change>0&&r.delta>0?'<small class="d43up">Rank and players up</small>':r.change>0&&r.delta<0?'<small class="d43amber">Rank up, audience down</small>':''
   return `<article class="d43row" data-rapid-game="${r.id}"><div class="d43pos">${flag}</div><div class="d43name">${d43game(r.place,r.title)}<div class="group">${mark}${r.tags}</div></div>
    <div class="d43linechart">${progress}</div>
    ${pair?stat('Earlier',t43num(r.arr.at(-3))):stat(young?'At first read':'Rank change',young?t43num(r.arr[0]):`<span class="${rank43(r.change)}">${ranking}</span>`,young?'':r.was?'was #'+r.was:'')}
    ${stat('Playing',t43num(r.v),r.prior!=null?'was '+t43num(r.prior):'')}
    ${pair?stat('Total gain','<span class="d43up">'+t43diff(r.v-r.arr.at(-3))+'</span>',r.arr.at(-3)>0?t43diff(Math.round((r.v-r.arr.at(-3))*1000/r.arr.at(-3))/10)+'%':''):stat('Players ±',`<span class="${rank43(r.delta)}">${delta}</span>`,rate)}</article>`
  }
  $('d43body').innerHTML=hint+`<div class="d43table">${rows.slice(0,take).map(item).join('')||'<p class="d43caption">No games match this view. Try a different category.</p>'}</div><div class="d43nav d43more"><span>${Math.min(take,rows.length)} of ${rows.length} games</span>${take<rows.length?'<button id="more43" class="btn soft">Show more '+ic('plus')+'</button>':''}</div>`
  $('more43')?.addEventListener('click',()=>{take+=18;display()})
  const cross=m.check.at(-1)
  $('d43foot').innerHTML=young?`<section class="b41panel"><h3>What to borrow</h3><p>Car Durability Test makes the crash the point. Robot Ragdoll shows the damage by changing how the robot moves. In Roll Up Traffic, cars should peel off in sequence and the last tower should fall after the player has stopped steering.</p><div class="group">${d43go('#charts/drill/shops','Compare 9 shops','star')}${d43go('#try/b43','Try the chain reaction','play','lime')}${d43game(134507741892512,'Car Durability Test')}${d43game(126514698358828,'Robot Ragdoll')}</div></section><p class="d43caption">Created means the Roblox experience record was created. A missing count is not zero. This cohort stays fixed across checks. Lines show consecutive reads at equal spacing. The newest gap is ${m.windows.length>1?Math.round((Date.parse(recent)-Date.parse(m.windows.at(-2)))/60000)+' minutes':'not available yet'}.</p>`:
  `<div class="d43note"><strong>Look for a usable mechanic.</strong> Custom Tank Combat puts the parts you chose into the fight. Roll Up Traffic spends the exact cars you picked up. In Free Dig, look for a saw that visibly changes the next cut. ${d43go('#charts/drill/week','Explore new games','spark')}</div>
  <details class="b41panel d43source"><summary>Source check · RoCharts and Roblox</summary><p>The ${d43out('https://www.rocharts.com/leaderboards','RoCharts leaderboard')} supplied these six names at ${t43stamp(cross[0].when)} UTC. Roblox returned the following concurrent counts at ${t43stamp(cross[0].at)} UTC. The providers disagree, so chart changes above use Roblox on both sides.</p>
  <div class="d43table">${cross.map(q=>`<div class="d43row d43price">${d43game(q.place,q.title)}${stat('RoCharts',esc(q.provider))}${stat('Roblox',t43num(q.roblox))}</div>`).join('')}</div></details>
  <p class="d43caption">We compare consecutive worldwide Roblox chart snapshots by universe ID across all devices. Paid positions are excluded and Roblox rank numbers are preserved. New entries need a second reading before we assign a change. Lines show each game’s available counts at equal spacing. Gaps indicate missing positions. Related ideas are editorial links. A rank move or an earning-chart position does not reveal revenue.</p>`
 }
 el.addEventListener('click',e=>{
  let b=e.target.closest('[data-rapid]');if(!b)return
  unpin();let key=b.dataset.rapid
  if(Object.hasOwn(boards,key)){board=key;category='gain'}else category=key
  take=12;display()
 })
 $('d43when')?.addEventListener('change',e=>{unpin();which=Number(e.target.value);if(which<2&&category==='twice')category='gain';take=12;display()})
 $('d43query').oninput=e=>{pinned='';find=e.target.value;take=12;display()}
 display()
 if(pinned)requestAnimationFrame(()=>{if(el.isConnected)$('d43body').scrollIntoView({block:'center'})})
}

function matched43(el,study){
 const groups={twice:'Up twice',gain:'Most added',rank:'Top ranks',size:'Most playing'}
 const detail={twice:'The count went up both times.',gain:'The largest absolute gains across 72 minutes.',rank:'The eight highest positions at the last reading.',size:'The eight biggest audiences at the last reading.'}
 const labels=['05:56','06:42','07:08']
 const status=study.valid?`${study.wins} of ${study.got} games beat both tests.`:study.got?'Incomplete comparison. Some counts are missing.':'No next-day counts in this snapshot.'
 const stamp=study.valid?`The median change was ${t43diff(study.median)}%.`:'These are the original charts, with the lists fixed in advance.'
 const tick=(txt,value)=>`<div class="d43cell"><small>${esc(txt)}</small><strong>${value}</strong></div>`
 const percent=n=>n===null?'—':`<span class="${rank43(n)}">${t43diff(n)}%</span>`
 let method='twice'
 el.innerHTML=`<section class="d43note"><b>${esc(status)}</b> ${esc(stamp)} Each game needs more players than a day earlier and faster growth than the median of this group. ${d43go('#charts/drill/fast/up-and-coming/twice/2','See the first 72 minutes','chart')}</section>
 <div class="d43day">${Object.entries(groups).map(([k,label])=>{
  const g=study.method[k]
  return `<button data-matched="${k}" type="button" aria-pressed="false"><span>${label}</span><strong>${study.valid?g.won+' / '+g.n:'8 picks'}</strong><small>${study.valid?`Median ${t43diff(g.median)}%`:'Explore list'} ${ic('next')}</small></button>`
 }).join('')}</div><div id="matchedRows"></div>
 <details class="b41panel"><summary>Timing and scoring</summary>
 <p>We used the same ${study.n} games on Roblox’s worldwide Up &amp; Coming chart at ${study.chart.map(t43clock).join(', ')} UTC on 29 December. The four lists overlap and contain ${Object.keys(study.items).length} distinct games. We set the rules at ${t43stamp(study.locked)} UTC, after seeing activity that day.</p>
 <p>For the next-day score, we use Roblox’s game details service on both days, within ten minutes of ${t43clock(study.target)} UTC. The chart and the game details can refresh at slightly different times. We require at least 80 matched games and all eight in every list. Missing data stays missing.</p>
 <p>One small comparison can point to a useful filter. It cannot predict a hit. The <a class="small-link" href="#charts/follow">earlier 83-game comparison</a> missed both required readings and remains incomplete.</p></details>`
 const display=()=>{
  for(const b of el.querySelectorAll('[data-matched]'))b.setAttribute('aria-pressed',String(b.dataset.matched===method))
  const items=study.method[method].ids
  $('matchedRows').innerHTML=d43summary(groups[method],detail[method]+(study.got?' The sparkline shows the original chart. Counts compare 29 and 30 December.':' Concurrent players on 29 December, UTC.'))+
  `<div class="d43table">${items.map(u=>{
   const t=study.items[u]
   const mark=study.got?(t.later==null?'Missing':t.win?'Passed':'Below target'):'Rank #'+t.rank
   const cells=study.got?tick('29 Dec',t43num(t.base))+tick('30 Dec',t43num(t.later))+tick('Change',percent(t.pct)):t.src.map((n,i)=>tick(labels[i],t43num(n))).join('')
   return `<div class="d43row d43hist" data-day-game="${u}"><div>${d43game(t.place,t.title)}<div class="group"><small class="${t.win?'d43up':'d43faint'}">${mark}</small>${d43chips(t.place)}</div></div>${spark43(t.src,rank43(t.src.at(-1)-t.src[0]),'Chart counts · '+t.src.join(', '))}${cells}</div>`
  }).join('')}</div>`
 }
 el.addEventListener('click',e=>{let b=e.target.closest('[data-matched]');if(!b)return;method=b.dataset.matched;display()})
 display()
}

function shops43(el,m){
 const values=m.products
 const cards={'all':'All 9',f43:'Free Dig',t43:'Tree Shredder',b43:'Roll Up Traffic'}
 let game='all'
 function trend(x){
  if(m.first[x.u]){
   const r=m.first[x.u][3].at(-1)
   return `<a class="d43pill" href="#charts/drill/week">${ic('chart')}${t43num(r[1])} playing · ${t43stamp(r[0])} UTC</a>`
  }
  for(let i=m.points.length-1;i>0;i--)for(const b of ['up-and-coming','top-trending']){
   const [at,list]=m.points[i][b],hit=list.find(r=>r[0]===x.u)
   if(hit)return `<a class="d43pill" href="#charts/drill/fast/${b}/${x.u}/${i}">${ic('chart')}${t43num(hit[2])} playing · ${t43stamp(at)} UTC</a>`
  }
  return ''
 }
 const spot=x=>`<article class="b41panel d43store" data-daypass="${x.u}">
 <div class="d43nav">${d43game(x.place,x.title)}${trend(x)}</div>
 <h3>${esc(x.type)}</h3><p>${esc(x.what)}</p>
 <div class="d43receipts">${x.refs.map(([id,title,price])=>`<a href="https://www.roblox.com/game-pass/${id}" target="_blank" rel="noopener noreferrer"><span>${esc(title)} ${ic('ext')}</span><b>${t43num(price)} Robux</b></a>`).join('')||'<small>No priced passes returned</small>'}</div>
 <div class="d43advice"><a class="small-link" href="#idea/${x.game}">${ic('spark')} ${esc(cards[x.game])} ${ic('next')}</a><p>${esc(x.lesson)}</p></div></article>`
 el.innerHTML=`<div class="d43note"><strong>Try two cores first.</strong> Offer two earned cores together in Free Dig. Keep the gold rail the same width for everyone. In Roll Up Traffic, make copper earnable before asking anyone to pay for it. ${d43go('#charts/drill/pass','Core tests','play')}</div>
 <div class="b41nav" id="store43picks"></div><div id="store43grid"></div>
 <p class="d43caption">Nine handpicked games. We counted ${values.reduce((t,x)=>t+x.n,0)} priced passes on ${t43stamp(values[0].at)} UTC and matched 15 against Roblox product records. Each price links to its listing. Counts use each title’s most recent available sample. These examples give no sales or conversion figures. They exclude purchases outside the pass catalogue.</p>`
 function show(){
  $('store43picks').innerHTML=Object.entries(cards).map(([k,n])=>`<button class="b41tab" data-storepick="${k}" aria-pressed="${game===k}">${n}</button>`).join('')
  $('store43grid').innerHTML=values.filter(r=>game==='all'||r.game===game).map(spot).join('')
 }
 el.addEventListener('click',e=>{const key=e.target.closest('[data-storepick]')?.dataset.storepick;if(key){game=key;show()}})
 show()
}

function detail43(el,tab,z,next){
 const note=(tag,copy,link='')=>`<div class="d43note"><strong>${esc(tag)}</strong> ${esc(copy)} ${link}</div>`
 const link=(k,label)=>d43go('#try/'+k,label,'play','lime')
 const field=(k,t)=>`<div class="d43cell"><small>${esc(k)}</small><strong>${esc(String(t))}</strong></div>`
 const picture=(k,tag,t,p,link='')=>`<article class="b41panel d43compare"><a href="#try/${k}"><img width="660" height="371" alt="Try ${esc(index.get(k).title)}" src="${index.get(k).upgradeArt}"></a><div><span class="b41kicker">${esc(tag)}</span><h2>${esc(t)}</h2><p>${esc(p)}</p><div class="group">${d43go('#try/'+k,'Try it','play','lime')}${d43go('#idea/'+k+'/build','Compare moves','chart')}${link}</div></div></article>`
 if(tab==='market'){
  const x=z.taxonomy,h=x.rows.find(r=>r.place==='97355502968762')
  const pct=i=>(h.playing*100/x.totals[i]).toFixed(1)+'%'
  const ticks=z.signals,latest=ticks.at(-1)
  const pick=(a,b,up)=>`<span class="${rank43(b-a)}">${t43diff(up)}%</span>`
  const row=r=>`<div class="d43row d43hist"><div>${d43game(r.place,r.title)}<div class="group">${d43chips(r.place)}${d43out('https://rblxstat.com/games/'+r.id,'History')}</div></div>${spark43(r.q,rank43(r.second-r.first),'Daily average · '+r.q.join(', '))}${field('15–21 Dec',t43num(Math.round(r.first)))}${field('22–28 Dec',t43num(Math.round(r.second)))}<div class="d43cell"><small>Change</small><strong>${r.pct==null?'—':pick(r.first,r.second,r.pct)}</strong><span>${r.up}/7 days up</span></div></div>`
  const pulse=(u)=>{
   const r=z.trendNames[u],c=ticks.map(a=>a.rows[u][0]),b=c.at(-1),diff=c.length>1?b-c[0]:null
   return `<div class="d43row d43hist"><div>${d43game(r[1],r[0])}<div>${d43chips(r[1])}</div></div>${spark43(c,rank43(diff),'Playing · '+c.join(', '))}${field('First',t43num(c[0]))}${field('Latest',t43num(b))}${field('Players ±',t43diff(diff))}</div>`
  }
  el.innerHTML=d43metrics([['Roblox queries',t43num(z.terms.queries),z.terms.terms+' distinct phrases'],['Games returned',t43num(z.terms.found),'Ranked results, deduplicated'],['Pass listings',t43num(z.terms.products),z.terms.shops+' public catalogues']])+
  d43summary('Which formulas are gaining players?','We compared two matching weeks of daily average concurrent players. These are the largest absolute increases among '+z.series.length+' complete histories from '+z.observed+' selected games. The other histories had gaps. Each line has its own scale.')+
  `<div class="d43table">${z.series.slice(0,5).map(row).join('')}</div><details class="b41panel"><summary>See the other ${z.series.length-5} histories</summary><div class="d43table">${z.series.slice(5).map(row).join('')}</div></details>`+
  note('The opportunity is the transformation.','Mine a Mountain 2 already offers a wider hole for Robux. Another game sells more drill arms. Put the huge finished machine back through the actual opening it made when it was tiny.',link('f43','Play Free Dig'))+
  d43summary('How crowded is vehicle digging?','Two independent AI labels per result covered the first eight results for 51 digging searches. We found 201 distinct games. The 17 explicit vehicle-digging matches are a sample, not a category total.')+
  d43metrics([['Explicit matches',17,'Both reviewers agreed'],['Share for Dig the Desert',pct(0),t43num(h.playing)+' of '+t43num(x.totals[0])+' simultaneous players'],['Including two disputed games',pct(1),t43num(h.playing)+' of '+t43num(x.totals[1])+' players']])+
  `<details class="b41panel"><summary>See the 17 matches and 2 disputed cases</summary><p>Dirt Fest and Peel The Earth changed the denominator. The readings come from the initial search, before the later checks below. We counted a game once even if it appeared in several searches.</p><div class="d43table">${x.rows.map(q=>`<div class="d43row d43price">${d43game(q.place,q.title)}${field(q.tag==='VV'?'Agreed':'Disputed',t43num(q.playing))}${field('UTC',t43clock(q.at))}</div>`).join('')}</div></details>`+
  d43summary('Follow the same games','A fixed watchlist at '+ticks.map(a=>t43stamp(a.at)).join(', ')+' UTC. The first and latest observations may cover different times of day. A short rise does not establish a trend.')+
  `<div class="d43table">${z.mountains.slice().sort((a,b)=>latest.rows[b][0]-latest.rows[a][0]).map(pulse).join('')}</div>
  <div class="d43note"><strong>Paint by number follow-up</strong> The original 12 titles had ${t43num(latest.paint)} players at the latest check. The wider group of ${Object.keys(latest.rows).length-z.mountains.length} had ${t43num(latest.wider)}. ${d43go('#charts/paint','See the original study','chart')}</div>${next}`
 }else if(tab==='play'){
  const base=z.power
  el.innerHTML=`<section class="b41panel" data-drill-trial><span class="b41kicker">One Drill · Scripted test</span><h2>Is sweeping enough?</h2>
  <p>Fresh rock gives one charge per tile. Gold adds two more per unit. At each threshold the cutting head gets wider on the spot. The next mine keeps the whole machine.</p>
  <div class="group">${d43go('#try/f43/keep','Play One Drill','play','lime')}${d43go('#try/f43/gold-265','Compare Gold Rig','loop')}</div>
  <p>Across 36 layouts, holding one point cleared none in three minutes. Simple side-to-side sweeps cleared all 36. Changing direction every two seconds brought the median first clear down to 23.9 seconds, from 39.5 with slower turns. The slower pattern hit 21 saws in mine two on every layout.</p>
  <p><b>Weak spot</b> The same motion works everywhere. The drill looks stronger, but you can ignore where the gold is. These are simulations, with no evidence of player demand.</p>
  <p><b>Next test</b> Offer a fresh mine once the drill reaches full width. Watch who takes it without a reward. Only then test a visible reactor finish that stays on that drill.</p></section>
  <section class="b41panel" data-gold-rig><span class="b41kicker">Earlier experiment · Free Dig</span><h2>Keep what you catch</h2>
  <p>Dig down with one saw. Collect six more and crack the core. On the way up, catch gold bars on the green rail. Each bar bolts a permanent saw onto a second machine. Drive it from your first return and grow it to 21 saws.</p>
  <div class="group">${d43go('#try/f43/gold-265','Play Gold Rig','play','lime')}${d43go('#try/f43/seed-265','Same cave · Original','loop')}</div>
  <p>Test the change on cave 265. The original keeps the surface machine locked until you find three different cores. The two versions have separate saves. Only the original has been graded.</p>
  ${d43metrics([['Aimed vs hands off','96 / 96','Caves with more bars caught'],['Aimed vs fixed swipe','94 / 96','Caves with more bars caught'],['Extra blades','+4','Median gain vs hands off']])}
  <details><summary>How the gold test changed</summary>
  <p>In our first version the machine earned blades from leftover ore. Volt was so effective on the way down that its median reward dropped from 167g to 83g. We switched to six fresh bars. Then a wider paid setup could collect every bar in all 96 caves while holding the centre.</p>
  <p>All players now get the same collection rail. On 96 further layouts the centred rig collected zero bars with every setup. A script aiming four times a second caught all six on 88 layouts without powers. Holding the steering in the middle of the surface run cut a median of 491 blocks with seven saws and 1,482 with 21. Both widths could earn the gold cab. The next question is whether people steer for one more blade or just ride to the surface.</p></details></section>`+
  note('Original Free Dig.','The old machine reached full size after 2.33 seconds under both a fixed hold and a guided route. Over a minute at 60 Hz the two runs collected 656 kg and 1,416 kg. The new version scores a different game.',d43go('#try/g42/drive','Original control','loop'))+
  d43metrics([['First new saw',z.tests.f43.first+'s','Median with guided steering'],['On the way back',base.end+'%','Median share of all rock cut'],['Surface rig',base.two+' / 36','Gold cab with aimed steering']])+
  picture('f43','01 · Free Dig','Do you use the extra width?','A single move on identical rock removed 7 cells with one saw and 59 with seven. In 36 surface runs, aiming for emeralds won all 36 gold cabs. Holding the centre won none.',d43go('#try/f43/ridge-3','Try the 21-saw rig','spark'))+
  picture('t43','02 · Tree Shredder','Is the heart worth a detour?',`Cutting the lowest available wood finished in ${z.tree.low.time}s at the median and missed every amber heart. The closest cut took ${z.tree.near.time}s and saved all 36. A planted golden tree grew two hearts.`)+
  picture('b43','03 · Roll Up Traffic','Does the last turn matter?',`A centre launch averaged ${z.ball.middle} of 15 towers. Aiming to the right edge averaged ${z.ball.right}. Piercing shots at the centre averaged ${z.ball.pierce}. A good first aim is worth more than the upgrade.`)+
  d43summary('Could blind movement finish the run?','The graded games use the original rules. Each cell shows successful finishes out of 36 within a minute. The time is the median guided finish. “Fixed” counts layouts cleared by any of nine held positions.')+
  `<div class="d43table">${active43.map(k=>{
   const r=z.tests[k]
   return `<div class="d43row d43actions"><a class="small-link" href="#try/${k}">${esc(index.get(k).title)}</a>${field('Time',r.finish+'s')}${field('Guided',r.clear)}${field('4 Hz',r.slow)}${field('Fixed',r.park)}${field('Zigzag',r.sweep)}${field('Circle',r.circle)}${field('Random',r.random)}</div>`
  }).join('')}</div>
  <p class="d43caption">Guided steering uses a rule written for each game. The 4 Hz version waits a quarter second between decisions. Zigzag, circle and random follow the same movements in each game. Without input none finished. These are deterministic checks, not player completion rates.</p>${next}`
 }else if(tab==='jury'){
  if(blind){el.innerHTML=`<div class="b41panel"><h2>Reviews hidden</h2><p>Try all three before you reveal the scores.</p>${blindButton()}</div>${next}`;return}
  el.innerHTML=note('The score and the first choice disagree.','Free Dig led on design score. Tree Shredder won four first places on the detailed pitches. Roll Up Traffic won three from a separate group reading 49–51 words per game. A short pitch may influence the vote. The reviewers also changed.')+
   `<div class="d43table">${z.ranking.map((r,j)=>{
   const bars=(arr,title)=>`<div class="d43cell"><small>${title} · 1st to 6th</small><div class="d43votes" aria-label="Positions ${arr.join(', ')}">${arr.map(n=>`<b style="--pos:${(7-n)*14}%">${n}</b>`).join('')}</div></div>`
   return `<div class="d43row d43rank"><div><span class="d43faint">${j<3?'Finalist':j===3?'Previous pitch':'Shipped reference'}</span>${j<3?`<a href="#idea/${r.key}/critics" class="small-link">${esc(r.title)} ${ic('next')}</a>`:`<strong>${esc(r.title)}</strong>`}</div>${field('Design',r.grade+' '+r.score)}${bars(r.rank,'Long')}${bars(r.short,'Short')}${field('Test votes',r.tests+' / 2')}</div>`
   }).join('')}</div>`+
   d43summary('Would a better reason to return be enough?', 'Free Dig scored 78. All four critics gave replay value 4 out of 5. The median for paid value was 3. Change only those scores on paper and keep everything else fixed.')+
   d43metrics([['Replay set to 5/5','82','Paid value unchanged'],['Paid value set to 5/5','84','Replay unchanged'],['Both set to 5/5','88','Best case for these two changes']])+
   note('The scores above are hypothetical.','Gold Rig lets you use your second machine sooner. Watch for someone who starts another cave to earn one more saw, then uses two cores a second time when the free choice is available. Either result can still fail a price test.',d43go('#try/f43/gold-265','Play Gold Rig','play'))+
   note('The references are a warning.','The short summaries of Dig the Desert and Eat the World scored poorly despite established audiences. They left out parts of live games. No letter predicts concurrent users or sales. The ramp puzzle is a new assessment of the earlier pitch. Its original gallery grade is unchanged.')+
   d43summary('How the design grade works','Two panels each averaged two critics. Immediate action, visible power and repeat appeal count 20% each. Paid value and social pull count 15% each. Distinction counts 10%. The lower panel sets the grade. The two separate investment votes and build estimates cannot raise or lower it.')+
   `<p>S starts at 87. It also requires median marks of at least four out of five on visible progression, repeat play and paid appeal, and at least four of the six long-pitch reviews to prefer it over at least one shipped reference. S+ needs 95 and medians of four or higher in all six areas.</p>
   <p>The titles and player counts were withheld. Reviewers could recognise a familiar loop. The 25 AI agents had different jobs across idea generation, competitor checks, prototypes, art and review. Six ranked the detailed descriptions and six others ranked the short pitches. Older games keep their earlier grading rules.</p>${next}`
 }else if(tab==='pass'){
  el.innerHTML=note('Twin Socket · 149 Robux proposed','Every player can earn every core. Try the second socket after two different cores. A shared challenge loans the same loadout, so a faster rig confers no exclusive advantage on that run.',link('f43','Earn both cores')+d43go('#charts/drill/shops','Compare 9 shops','star'))+
  d43summary('Two powers needed a visible payoff','Originally no pair beat Magma alone on median haul. Two fitted cores now extend a side saw at either end of the face on ascent. Across 36 simulated caves, Magnet helped speed while Volt helped collect gold.')+
  `<div class="d43table">${z.perks.map(r=>`<div class="d43row d43load" data-cores="${r.id}"><strong>${esc(r.label)}</strong>
   <div class="d43bars"><i style="width:${r.coverage}%"></i><span>${r.coverage}% cleared</span></div>
   ${field('Time',r.seconds+'s')}${field('Before',t43num(r.before))}${field('Haul now',t43num(r.points))}${field('Beat Magma',r.over+' / 36')}</div>`).join('')}</div>
   <p class="d43caption">Time, coverage and points are medians across the same layouts. A pair can win on speed or score. More points in a simulation say nothing about willingness to pay. All trials are free.</p>`+
   d43summary('What other games sell',z.listings.length+' individual public Roblox product records checked. A listing cannot verify delivery, sales or revenue. The Water Minigun described a future update, so we excluded it from feature comparisons.')+
   `<div class="d43table">${z.listings.slice().sort((a,b)=>a.game.localeCompare(b.game)).map(x=>`<div class="d43row d43price">
    <div>${d43game(x.place,x.game)}<div>${d43out('https://apis.roblox.com/game-passes/v1/game-passes/'+x.id+'/product-info',x.name)}</div></div>
    ${field('Listed',t43num(x.price)+' R$')}${field('Checked UTC',x.id==='2104054459'?'Future update':t43stamp(x.checked))}</div>`).join('')}</div>${next}`
 }
}

function test43(el){
 const order=active43.slice()
 for(let k=order.length-1;k>0;k--){
  const n=Math.floor(Math.random()*(k+1));[order[k],order[n]]=[order[n],order[k]]
 }
 let i=0,playing=null,frame=null,phase='intro',started=false,counts=[],chosen=null,replayed=null
 const name=id=>index.get(id).title
 const btn=(id,title,icon='next',primary=false)=>`<button data-round43="${id}" class="btn ${primary?'lime':'soft'}">${ic(icon)}${esc(title)}</button>`
 const mount=html=>{el.innerHTML=html}
 const tell=()=>{
  const stamp=order.map((k,j)=>name(k)+' '+(counts[j]||'skipped')).join(' · ')
  const replay=replayed?name(replayed):chosen?'Selected '+name(chosen)+' without starting':'None'
  return 'Play Shelf · '+stamp+' · Replay · '+replay
 }
 const clipboard=async s=>{
  let n=$('context43')
  if(!n)return
  n.hidden=false
  try{await navigator.clipboard.writeText(s);n.textContent='Copied'}catch{
   let q=document.createElement('textarea');q.readOnly=true;q.value=s;q.setAttribute('aria-label','Copy this text');n.replaceChildren(q);q.select()
  }
 }
 function play(){
  playing=phase==='replay'?chosen:order[i];started=false
  const game=index.get(playing)
  const source=game.demo+'?round=1#seed-'+(phase==='replay'?'405':'265')
  mount(`<div class="d43stage">
   <div class="d43stagehead"><b>${phase==='replay'?'Replay':'Game '+(i+1)+' of 3'}</b><span id="state43">Ready</span>${btn('next',phase==='replay'?'Finish':'Skip')}</div>
   <iframe title="${esc(game.title)}" src="${esc(source)}" allow="fullscreen" id="roundFrame"></iframe>
   </div>`)
  frame=$('roundFrame')
  requestAnimationFrame(()=>{if(frame?.isConnected)frame.parentElement.scrollIntoView({block:'center'})})
 }
 function listen(e){
  if(!frame||e.source!==frame.contentWindow||(e.origin!==location.origin&&!(location.protocol==='file:'&&e.origin==='null'))||e.data?.game!==playing)return
  if(e.data.shelfRound==='start'&&!started){
   started=true
   if(phase==='replay')replayed=chosen
   else counts[i]='started'
   $('state43').textContent='Playing'
   if(phase!=='replay')el.querySelector('[data-round43=next]').innerHTML=ic('next')+'Move on'
  }
  if(e.data.shelfRound==='clear'&&started){
   if(phase!=='replay')counts[i]='cleared'
   $('state43').textContent='Cleared'
   if(phase!=='replay')el.querySelector('[data-round43=next]').innerHTML=ic('check')+(i===2?'Choose':'Next')
  }
 }
 function decide(){
  frame=null;phase='choose'
  mount(`<section class="b41panel d43choice"><h2>Another run?</h2><p>Pick a game for a fresh layout, or finish here.</p>
   <div class="d43tiles">${order.map(k=>`<button data-round43="${k}" class="d43pick"><img width="620" height="349" src="${index.get(k).art}" alt=""><span>${ic('play')}${esc(name(k))}</span></button>`).join('')}</div>
   ${btn('stop','Finish without a replay','check')}</section>`)
  el.scrollIntoView({block:'center'})
 }
 function stop(){
  phase='end';frame=null
  mount(`<section class="b41panel d43choice"><h2>Games tried</h2>
   <p id="round43text">${esc(tell())}</p><div class="group">${btn('copy','Copy my result','share',true)}${d43go('#charts/drill','See the ideas','compass')}${btn('restart','Start over','loop')}</div>
   <p>Nothing is submitted. Copy the result to send it yourself. A replay counts once you start steering the extra game.</p><div id="context43" class="d43context" role="status" hidden></div></section>`)
  el.scrollIntoView({block:'center'})
 }
 function intro(){
  mount(`<section class="b41panel d43choice"><span class="b41kicker">Three rounds · About two minutes</span><h2>Go in blind</h2>
   <p>Tap or drag to play. Move on whenever you like. You can skip a game and you can stop without a replay.</p>
   <div class="group">${btn('go','Start playing','play',true)}${btn('send','Copy blind test link','share')}</div>
   <div id="context43" class="d43context" role="status" hidden></div>
   <p class="d43caption">The test keeps starts, finishes and a replay choice on this page until you leave. The games may save your unlocks on this device. No names, purchases or automatic reporting.</p></section>`)
 }
 addEventListener('message',listen)
 dispose43=()=>{removeEventListener('message',listen);frame=null}
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-round43]')
  if(!b)return
  const key=b.dataset.round43
  if(key==='go'&&phase==='intro'){phase='round';play()}
  else if(key==='send')clipboard(DATA.origin+'#charts/drill/test')
  else if(key==='next'&&phase==='round'){
   counts[i]=counts[i]||'skipped'
   if(++i===3)decide();else play()
  }else if(key==='next'&&phase==='replay'||key==='stop'&&phase==='choose')stop()
  else if(phase==='choose'&&order.includes(key)){chosen=key;phase='replay';play()}
  else if(key==='copy'&&phase==='end')clipboard(tell())
  else if(key==='restart'&&phase==='end'){dispose43();showDrill('test')}
 })
 intro()
}

function near45(d){
  const a=d.rivals
  const forms=['Train strength and drag heavier objects along a runway.','Take buildings apart, sell the pieces and upgrade tools.','Drive through buildings and upgrade from a hatchback.']
  return `<article class="b41panel"><span class="b41kicker">Pull Down a City · Who got there first?</span><h2>Three games already sell part of this idea</h2>
  <div class="g45journey">${a.rows.map((v,i)=>`<div data-competitor45><small>${t43num(v.ccu)} playing · ${t43num(v.visits)} visits</small><b>${d43game(v.place,v.name)}</b><p>${forms[i]}</p></div>`).join('')}</div>
  <p><b>The opening we would test</b> · Steer one truck to tip a whole row onto a marked tower. A friend should be able to set the challenge in a few seconds. Pulling a heavier object or adding another demolition tool would leave us too close to these games.</p>
  <p class="d43caption">Selected from the search pool. Roblox counts sampled ${t43stamp(a.at)} UTC. Small audiences in one reading do not establish a market gap. A listing search cannot rule out every similar game.</p>
  <div class="group">${d43go('#charts/moves/listing','Play both endings','play','lime')}${d43go('#try/d44/yard-265','Set a challenge','game')}</div></article>`
 }
function listing45(d){
  const {stats:t,example:g}=d
  const go=(dest,name,loud=false)=>d43go(dest,name,'play',loud?'lime':'soft')
  const panel=(small,title,stuff,mark='')=>`<article class="b41panel" ${mark}><span class="b41kicker">${esc(small)}</span><h2>${esc(title)}</h2>${stuff}</article>`
  const cover=(label,art,alt,title,body,url,cta,loud)=>`<div class="g45cover"><img src="${art}" width="1672" height="941" alt="${alt}"><div class="g45text"><span class="b41kicker">${label}</span><h3>${title}</h3><p>${body}</p></div><div class="group">${go(url,cta,loud)}</div></div>`
  const lead=`<article class="b41panel" data-listing45><div class="g45covers">
   ${cover('A · Chain reaction','Play/art-d44.webp','A lime truck tips a row of blue buildings.','How many can you drop?','Drag to line up your cables. Knock down 3, then 7, then 10 buildings in a single pull per block. Try to beat your score.','#try/d44/map-265','Play original')}
   ${cover('B · Gold tower','Play/tower-d44.webp','A small tow truck pulls a turquoise building beside a giant golden skyscraper.','Can you reach the gold tower?','Start on the same two blocks. On the third, knock the gold tower over with the buildings in front of it. Keep the three-cable truck.','#try/d44/spire-265','Play tower',true)}
   </div><p class="g45mobile">Drag the truck sideways and release. Drop 3 buildings, then 7. On the last street, drop 10 in the original or topple the gold tower to keep your truck.</p><p class="d43caption">Concept art · Both links open street 265 in a 2D browser game. The three-cable upgrade saves in this browser when storage is available. After your first win, use “Next tower” to resume the eight challenges.</p>
  </article>`
  const market=`<div class="g45journey"><div><small>01 · Spot</small><b>See the next catch</b><p>A small animal is close. A dinosaur sits 999 m away in the featured image.</p></div><div><small>02 · Keep</small><b>Build a pen</b><p>Catches stay on display and earn money. The next upgrade has a visible source.</p></div><div><small>03 · Reach</small><b>Aim further</b><p>Buy better equipment and train range to reach rarer animals.</p></div></div>`
  const a=g.pair,delta=a?(a[1].ccu/a[0].ccu-1)*100:null
  const pct=v=>(v>0?'+':'')+v.toFixed(1)+'%'
  const figures=a?`<p>At about 06:43 UTC on 29 and 30 December, ${t43num(a[0].ccu)} → ${t43num(a[1].ccu)} people were playing (${pct(delta)}). Visits rose by ${t43num(a[1].visits-a[0].visits)}. The same person can visit more than once.</p>`:`<p>At ${t43stamp(g.at)} UTC, Roblox showed ${t43num(g.ccu)} people playing.</p>`
  const sources=`<div class="group">${d43out('https://www.instagram.com/reel/DhGravqqWad/','ClipClip’s reel')}${d43game(g.place,g.name)}${d43out('https://games.roblox.com/v2/games/'+g.uid+'/media','Roblox media')}${d43out('https://apis.roblox.com/game-passes/v1/universes/'+g.uid+'/game-passes?passView=Full&pageSize=100','Public pass list')}${d43out('https://create.roblox.com/docs/production/publishing/thumbnails','Roblox thumbnail guidance')}</div>`
  const study=panel('Case study · Marde Studios',g.name,market+`<div class="g44test"><div><h3>What Roblox shows</h3><p>${g.images} approved images and one preview video. Two passes listed for sale at 149 Robux each when checked on 30 December. Range and money both help you reach the next catch.</p><div class="group" data-shops45>${g.prices.map(p=>d43out('https://www.roblox.com/game-pass/'+p.id,p.name+' · '+p.price+' R$')).join('')}</div></div><div><h3>What remains unknown</h3><p>The game ranked #${g.ranks['top-earning']} on Top Earning in the 29 December sample. Public counts and pass prices cannot verify the reel’s monthly revenue estimate, conversion or profit.</p></div></div>`+figures+sources)
  const list=[['all','Chart pool'],['top-trending','Top Trending'],['up-and-coming','Up & Coming'],['top-earning','Top Earning'],['young','Recently created'],['higher','Most played 22'],['lower','Least played 22']]
  const cell=(v,n,k)=>`<span role="cell" class="g45datum" data-col="${k}"><b>${v}/${n}</b><i><u style="width:${n?100*v/n:0}%"></u></i></span>`
  const line=([k,name])=>{
   const v=t[k]
   return `<div class="g45data" role="row" data-compare45><strong role="rowheader">${name}</strong>${cell(v.short,v.n,'≤4 words')}${cell(v.many,v.media,'2+ images')}${cell(v.video,v.media,'Video')}${cell(v.both,v.media,'5 + video')}</div>`
  }
  const grid=`<div role="table" aria-label="Titles and approved media" class="g45table"><div class="g45data g45head" role="row">${['Group','≤4 words','2+ images','Video','5 + video'].map(h=>`<span role="columnheader">${h}</span>`).join('')}</div>${list.map(line).join('')}</div>`
  const notes=`<details class="g44method"><summary>How we counted · ${d.read} distinct listings</summary>
  <p>On 29 December 2026 we combined two public readings of three Roblox charts at 05:56 and 06:42 UTC. The second reading had ${t.current.n} distinct games. The combined pool had ${t.all.n}. Chart rows show the second reading and overlap. A separate set covered 87 of 88 tracked experiences created within the preceding seven days with an available player count. Creation can precede launch. One game appears in both sets.</p>
  <p>We ranked the 87 by concurrent players at 06:44 UTC. Ties use the universe ID. “Most” and “least” refer only to this sample. A word is a space-separated part with a letter or number, after removing leading square-bracket labels. This works unevenly across languages. With the labels left in, ${t['top-trending'].raw}/99 trending and ${t.young.raw}/87 recent names were short.</p>
  <p>We checked public media from ${t43stamp(d.fromAt)} to ${t43stamp(d.toAt)} UTC. Each listing counts once for video. The last column means exactly five approved images plus a video. We cannot tell which pictures were active on Home or whether they contained text. ClipClip’s sample and counting method are unknown.</p></details>`
  const compare=panel('Public listings · December 2026','Short titles were common at both ends',`<p>ClipClip reports 93% of top new games used at most four words. In our separate sample, ${t['top-trending'].short} of ${t['top-trending'].n} trending titles fit. Every one of the least-played 22 recent games also fit. Use the shortest title that still explains the action.</p>${grid}${notes}`,'data-sample45')
  const test=panel('Playtest · Eight more towers','The shortcut that nearly spoiled it',`<p>Parking directly under the crown worked on ${d.press[0].direct} of ${d.press[0].total} street codes in the first version. We kept that simple first win. Your saved truck now takes you to eight selected streets where that shortcut misses. Orange dots mark the last chain you tried.</p><p>On street 619, lining up under the gold tower drops 12 buildings and leaves it standing. A different angle drops only 11 and hits the prize. A smaller collapse can be the better pull.</p><div class="group">${go('#try/d44/spire-619','Play street 619')}${go('#charts/moves/streets','See the layout')}</div><p class="d43caption">Scripted checks on selected challenges. The same shortcut still works on ${d.press[1].direct} of 999 codes overall. Some codes reuse layouts. We haven’t measured player results.</p>`)+panel('First studio test','What would make City worth building?',`<div class="g44test"><div><h3>Measure the next pull</h3><p>Give each new player one version at random, with identical cover art. Count how many start another street without a prompt and use their truck the next day. Count everyone who started, including early exits.</p><p>Drop the tower route if it makes aiming harder and fails to improve repeat play. Count returning players separately from clicks.</p></div><div><h3>Sell the saved creation</h3><p>Keep all three winches and the first shareable street free. If players actually send challenges, test extra saved layouts and matching truck paint. If nobody edits a street twice, cut the paid slots.</p><div class="group">${go('#try/d44/yard-265','Move a tower')}${go('#charts/moves/streets','Try three challenges')}</div></div></div>
   <p class="d43caption">These links change both the illustration and the final objective. They demonstrate two pitches. A fair cover test would run both images against the same build. A fair gameplay test would keep the cover constant.</p>`)
  const dig=panel('Free Dig! · Same question','Can the first saw hint at the last cut?',`<p>Show a giant connected gold vein beside the first loose nugget. Make it obvious what a 21-saw drill could eat. Compare both versions of the same mine before adding more upgrades.</p><div class="group">${go('#try/v44/map-265','Linked gold')}${go('#try/v44/loose-265','Loose gold')}${go('#charts/moves/final','See the rankings')}</div>`)
  const data=d.paired
  let day=''
  if(data){
   const names={short:'≤4 words',many:'2+ images',five:'5 images',video:'Video',both:'5 + video'}
   const band=b=>`<section class="g45band" data-band45><h3>${t43num(b.start)}–${t43num(b.end)} players</h3><div class="g45pair"><b>Feature</b><b>With</b><b>Without</b></div>${Object.entries(b.rows).map(([k,v])=>`<div class="g45pair"><span>${names[k]}</span>${[v.yes,v.no].map(([n,v])=>`<span>${pct(v)}<small>${n} games</small></span>`).join('')}</div>`).join('')||'<p>Too few in each group.</p>'}</section>`
   day=panel('24 hours · '+data.n+' matched games','How did player counts move?',`<p>Median change in concurrent players from 29 to 30 December around 06:43 UTC. We grouped games by their starting player counts. These are two snapshots. Rising counts could reflect an update, promotion or timing.</p><details class="g44method"><summary>Compare three starting sizes</summary><div class="g45bands">${data.bands.map(band).join('')}</div><p class="d43caption">We only show comparisons with at least ten games on each side. We measured media near the end of the day. A public listing can change during the interval. These figures cannot establish an effect on traffic, sales or retention.</p></details>`)
  }
  const y=d.colour,before=y.before,after=y.after,at=DATA.drilling.fast.points.findIndex(p=>p['up-and-coming'][0]===after[0])
 const paint=panel('Up & Coming · Same hour','Color Mix climbed from #92 to #2',`<div class="g44test"><div><h3>${d43game(y.place,y.name)}</h3><p>Match a target swatch using nine paints. Compare your mix with the target, save your best result or duel another player. The result is easy to judge.</p></div><div class="g44signal"><span class="b41kicker">29 → 30 Dec 2026 · 05:56 UTC</span><h3>#${before[1]} → #${after[1]} on Up & Coming</h3><b class="d43up">${t43num(before[2])} → ${t43num(after[2])} playing</b><p>When checked separately, the listing had ${y.images} approved images and no preview video.</p></div></div><p>We don’t know which media players saw during the climb. The useful lesson for City is a simple way to judge a pull. Did the gold tower fall?</p><div class="group">${d43go('#charts/drill/fast/up-and-coming/'+y.uid+'/'+at,'Read the chart','chart')}${d43out('https://games.roblox.com/v2/games/'+y.uid+'/media','Check public media')}</div>`,'data-color45')
  return lead+study+compare+paint+day+test+dig
 }

function dayMarket44(z){
 const a=z.day
 if(!a)return ''
 const pct=v=>v==null?'Incomplete':(v>0?'+':'')+v+'%'
 const row=v=>`<div class="g44day" data-pair44="${esc(v.place)}">${d43game(v.place,v.name)}<span>${t43num(v.base)} → ${t43num(v.now)}</span><b class="${v.pct>0?'d43up':v.pct<0?'d43down':''}">${pct(v.pct)}</b></div>`
 const title=g=>g.median==null?'Incomplete · '+g.read+' of '+g.n+' matched':`${pct(g.median)} median · ${g.rising} of ${g.n} grew`
 const detail=(g,name,open)=>`<details class="g44method" ${open?'open':''}><summary>${esc(name)} · ${title(g)}</summary>${g.rows.map(row).join('')}</details>`
 return `<article class="b41panel" data-tomorrow44>
 <span class="b41kicker">Roblox · 29–30 Dec 2026 · 06:43 UTC</span><h2>One day later, at the same hour</h2>
 <p>We matched ${a.read} of ${a.all} titles from the first morning. The median change in concurrent players was <b>${pct(a.median)}</b>. A game stayed in the comparison even if it fell off the chart.</p>
 ${detail(a.impact,'Crash and destruction titles',true)}
 ${detail(a.ragdoll,'Ragdoll titles',false)}
 <details class="g44method"><summary>Two other references</summary>${a.refs.rows.map(row).join('')}</details>
 <p class="d43caption">The starting pool came from three Roblox charts. We fixed the groups before the second reading. The first two use English title matches for “crash”, “destroy” or “destruction”, and “ragdoll”. The final two games are named comparisons. A snapshot counts players online, so it cannot tell us who came back or spent Robux. Last check ${t43stamp(a.at)} UTC.</p>
 <div class="group">${d43go('#charts/drill/day','Did early gains last?','chart')}${d43go('#charts/moves/streets','Try the demolition test','play')}</div></article>`
}

function cityStreets44(z){
 const y=z.yard,s=y.stress,t=y.angles
 const diagram=row=>{
  const town=row.body.slice().sort((a,b)=>a[1]-b[1]).map(([x,y,i])=>{
   const color=['#a38af1','#1fcdb6','#32a6ff','#ffbe27'][i],h=[31,44,53,34][i]
   return `<g transform="translate(${x} ${y})"><rect x="-14" y="${4-h}" width="30" height="${h}" rx="4" fill="#0b1324" opacity=".7"/><rect x="-13" y="${-h}" width="26" height="${h}" rx="3" stroke="#0a1b31" stroke-width="2" fill="${color}"/><rect x="-9" y="${4-h}" width="18" height="${h-9}" fill="url(#win${row.seed})"/>${i===2?`<path stroke="#ff6d43" stroke-width="6" d="M-14 ${13-h}h28"/>`:i===3?`<g transform="translate(0 ${-h-13})"><circle r="18" fill="#172137" stroke="#ffe070" stroke-width="3"/><path d="M-12 -5L-6 0L0 -9L6 0L12 -5L9 8H-9Z" fill="#ffd52c"/></g>`:''}</g>`
  }).join('')
  return `<svg class="g44street" viewBox="0 0 420 406" role="img" aria-label="Street ${row.seed}. Crown ${row.x<170?'on the left':row.x>250?'on the right':'near the middle'}"><defs><pattern id="win${row.seed}" patternUnits="userSpaceOnUse" width="7" height="9"><rect width="5" height="6" fill="#fff" opacity=".59" /></pattern></defs>
  <rect width="420" height="406" fill="#234158"/><g transform="translate(0 -60)">
  ${[140,209,278,347].map(y=>`<path stroke="#172c40" stroke-width="22" d="M0 ${y+14}H420"/><path stroke="#a6cee0" opacity=".6" stroke-dasharray="12 11" stroke-width="1.8" d="M0 ${y+14}H420"/>`).join('')}
  <path d="M0 394H420" stroke="#ffd235" stroke-width="4"/><path d="M0 436H420" stroke="#0f1c2b" stroke-width="77"/><path d="M0 438H420" stroke-dasharray="18 15" stroke="#ebf2ff" stroke-width="4"/>
  ${town}
  <g transform="translate(210,431)"><rect x="-22" y="-25" width="44" height="50" rx="10" fill="#131b32" stroke="#6d8093" stroke-width="3"/>
  ${[-12,0,12].map(x=>`<rect x="${x-5}" y="-20" width="10" height="12" rx="3" fill="#dae0ea"/>`).join('')}
  <rect x="-18" y="-4" width="36" height="24" rx="5" fill="#cffb46"/><path d="M-12 3H12" stroke="#28334e" stroke-width="7"/></g>
  </g></svg>`
 }
 const cards=y.shots.map((row,j)=>`<a class="g44pick" href="#try/d44/yard-${row.seed}-${row.x}" data-street44="${row.seed}"><span class="b41kicker">0${j+1} · Street ${row.seed}</span>${diagram(row)}<strong>${ic('play')} ${['The wrong twelve','Split the row','Seven is enough'][j]}</strong></a>`).join('')
 const report=(name,num,n)=>`<div class="g44grade"><span>${name}</span><i><u style="width:${100*num/n}%"></u></i><b>${t43num(num)} / ${t43num(n)}</b></div>`
 return `<article class="b41panel"><span class="b41kicker">Three tries per street</span><h2>Which building can hit the crown?</h2>
 <p>On street 619 you can take down twelve buildings and still lose. Drag the truck sideways to change the angle of all three cables. Each falling tower can tip another.</p>
 <div class="g44choices">${cards}</div><div class="group">${d43go('#try/d44','Learn to pull','game')}${d43go('#try/d44/yard-265','Build a challenge','spark')}</div></article>
 <article class="b41panel"><span class="b41kicker">Test results · Scripts only</span><h2>How often does the obvious shot work?</h2>
 <div class="g44test"><div>${report('Aim at the crown',s.straight,s.n)}${report('Try either side too',s.three,s.n)}${report('Repeat the normal route',s.original,s.n)}<p class="d43caption">A position test uses the same release timing and a 12-unit aiming grid. The two extra tries move the truck 36 units left and right. The normal route follows the last full row.</p></div>
 <div><p>Aiming at the gold tower works in ${Math.round(100*s.straight/s.n)}% of placements. These three were chosen because a direct pull and both nearby attempts miss. Each has a winning angle with room for error.</p>
 <p>We checked ${t43num(s.n)} placements across ${s.seeds} street codes. Some codes reuse a layout to keep the puzzle solvable. There are ${s.uniqueLayouts} different layout seeds. Only ${y.offAxis} shots on ${y.layouts} distinct streets passed the stricter selection.</p></div></div>
 <details class="g44method"><summary>How the three streets were selected</summary>
 <p>Start with unique layouts. Reject a placement if the direct shot, a nearby pull, a centred truck or the last-row route wins. Require a working angle at least 56 units from the crown, with a margin of at least 11 units on each side and five falling buildings. Prefer wider margins, bigger chains and less obvious angles. The three examples are deliberately difficult.</p></details></article>
 <article class="b41panel"><span class="b41kicker">Main game · ${t.n} other maps</span><h2>Keep the first block easy</h2>
 <div class="g44test"><div>${report('Line up the last row',t.visual,t.n)}${report('Preset pulls per block',t.fixed,t.n)}${report('Repeat a five-shot sweep',t.sweep,t.n)}${report('Keep one truck position',t.repeated,t.n)}</div>
 <div><p>We set aside the starting map, 24 practice maps and the original 96 comparison maps. Across the remaining ${t.n} sets, extending a line through the last row cleared ${t.visual}. Even a fixed plan per block, learned from practice layouts, cleared ${t.fixed}.</p>
 <p>Give players the easy cascade first. Then offer a crown shot as an optional rematch. If players leave after seeing the city fall once, stop before building more streets.</p></div></div><div class="group">${d43go('#charts/moves/final','Compare the finalists','star')}${d43go('#charts/moves/play','Original tests','loop')}</div></article>`
}

const moves44=['d44','v44','s44']
const moveLinks44={
 d44:['#try/d44/yard-265','Move a tower','Topple the whole street','Your truck gets another cable after each block. Make the buildings fall into one another.','Without a reason to play another street, a paid yard buys very little.'],
 v44:['#try/v44/loose-265','Try loose gold','Feed the entire vein to your drill','One bite sucks in all the connected gold. Grow from one saw to 21 and come back for the giant nugget.','A simple loop finished every mine. Better steering only saved time.'],
 s44:['#try/s44/map-405','Another beach','Reach the yellow raft','Each swimmer joins hands with the next and extends your reach. Race the breaker to a raft worth five.','A slow automatic sweep often rescued more people than a fast trip to the raft.']
}
function nav44(k){
 const [link,copy]=k==='d44'?['#charts/moves/streets','Crown shots']:moveLinks44[k]
 return `<div class="b41 b41nav"><a class="small-link" href="#charts/moves">${ic('game')} Compare games</a>${k==='d44'?'<a class="small-link" href="#charts/moves/listing">'+ic('spark')+' Gold tower</a>':''}<a class="small-link" href="${link}">${ic('play')} ${esc(copy)}</a><a class="small-link" href="#charts/moves/test">${ic('blind')} Play blind</a>${related43(k)}</div>`
}
function showMoves44(id){
 const el=$('page'),m=DATA.drilling.fast,z=DATA.round44
 const pages={picks:['Games','game','Three games, one decision','Play all three on your phone. Each starts with one action, then gives you more reach, a wider cut or a bigger collapse.'],
 listing:['Gold tower','spark','Two pitches for the same tow truck','Do players want a bigger collapse or a bigger prize? Try both endings, then see what Snipe For Animals can teach us about the first screen.'],
 streets:['Crown shots','spark','Three tricky streets','The gold tower is your only target. Pull the buildings in front of it like dominoes. You get three tries.'],
 play:['Play tests','loop','What did aiming change?','We set aside 96 layouts for each game. Scripts tried to finish them in one minute. These tests measure what the controls can do. They say nothing about how many people would come back.'],
 market:['Market','chart','Where could players spend?','Compare nearby games, what their shops list and what we would offer free first. All proposed prices are hypotheses.'],
 final:['All A grades','star','The best game to build first','All nine A-grade designs in the gallery entered one comparison. Eight AI reviewers ranked the same six parts of each pitch in shuffled order, with titles and previous scores removed.'],
 jury:['Critics','select','Who got a second look?','Eight AI reviewers ranked seven unnamed pitches in different orders. Six scored each pitch and two voted on whether to test it. No players or sales data went into these grades.'],
 test:['Play blind','blind','Which one would you replay?','Try all three in a shuffled order with the grades hidden. Choose one more game or stop. Your result stays on this page unless you copy it.']}
 const tab=Object.hasOwn(pages,id)?id:'picks',intro=pages[tab]
 el.innerHTML=`<div class="b41 b41desk d43" data-moves="${tab}"><div class="b41crumb"><a href="#home" class="small-link">${ic('left')} Play Shelf</a><a href="#charts/drill/fast" class="small-link">${ic('chart')} ${t43stamp(m.points.at(-1)['up-and-coming'][0])} UTC</a></div>
 ${navHeader('Play Shelf',intro[2],intro[3],['picks','jury','final'].includes(tab)?blindButton():'')}
 <div class="b41nav" role="navigation" aria-label="Compare three games">${Object.entries(pages).map(([k,v])=>`<a href="#charts/moves/${k}" class="b41tab" ${tab===k?'aria-current="page"':''}>${ic(v[1])}${v[0]}</a>`).join('')}</div>
 <section id="moves44"></section></div>`
 const box=$('moves44')
 if(tab==='test')return test44(box)
 const panel=(key,heading,body)=>`<article class="b41panel"><span class="b41kicker">${esc(key)}</span><h2>${esc(heading)}</h2>${body}</article>`
 const link=(k,title,ico='play',primary=false)=>d43go(k,title,ico,primary?'lime':'soft')
 const other=`<div class="group">${link('#charts/moves/final','Compare all nine A grades','star')}${link('#charts/drill','Earlier machine tests','loop')}${link('#charts/drill/fast','All charts','chart')}${link('#list/d44,v44,s44','Open shortlist','star')}</div>`
 const per=(v,cap)=>Math.round(100*v/cap)
 const bar=(name,num,label,tone='')=>`<div class="g44grade ${tone}"><span>${esc(name)}</span><i><u style="width:${Math.min(100,num)}%"></u></i><b>${esc(String(label))}</b></div>`
 const foot=s=>`<p class="d43caption">${s}</p>`
 const city=()=>`<article class="d43compare b41panel"><img width="840" height="472" src="${index.get('d44').upgradeArt}" alt="Three in-game streets showing one cable, two cables, then a three-way collapse"><div>
 <span class="b41kicker">Make a challenge</span><h2>Move one gold tower</h2><p>Slide the gold tower across the street. Find the pull that knocks it over. Copy a link so a friend gets three tries at your exact layout. Your angle stays hidden.</p>
 <div class="group">${link('#charts/moves/listing','Play the gold tower','spark',true)}${link('#try/d44/yard-265','Set a challenge','game')}${link('#charts/moves/streets','Three tricky streets','spark')}</div>
 ${foot(`${t43num(z.yard.checks)} checked tower positions across ${z.yard.streets} street codes. All had a winning shot.`)}</div></article>`
 if(tab==='listing'){box.innerHTML=listing45(z.listing);return}
 if(tab==='streets'){box.innerHTML=cityStreets44(z);return}
 if(tab==='picks'){
  const tiles=moves44.map(k=>{
   const g=index.get(k),[, ,label,copy,risk]=moveLinks44[k]
   return `<article class="b41panel d43tile"><a href="#try/${k}"><img width="600" height="338" src="${g.art}" alt="Play ${esc(g.title)}"><b>${ic('play')}</b></a><div>
   <div class="b41row"><h2><a href="#idea/${k}">${esc(g.title)}</a></h2>${grade(g)}</div>
   <span class="d43key">${ic('spark')}${esc(label)}</span><p>${esc(copy)}</p>${blind?'':`<p class="d43risk"><b>Risk</b> · ${esc(risk)}</p>`}
   <div class="group">${link('#try/'+k,'Play','play',true)}${link('#idea/'+k+'/build','Build plan','info')}${action(g,'save')}</div></div></article>`
  }).join('')
  box.innerHTML=`<div class="d43tiles">${tiles}</div>${city()}${panel('Free Dig · Same map','Does linked gold feel better?',`<p>Mine 265 starts with one saw either way. Switch off the chain, keep the layout, then try the older cave where you collect blades on the way down.</p><div class="group">${link('#try/v44/map-265','Linked seams')}${link('#try/v44/loose-265','Loose gold')}${link('#try/f43/seed-265','Old cave')}</div>`)}${other}`
  return
 }
 if(tab==='final'){
  if(blind){box.innerHTML=panel('Blind mode','Rankings are hidden','<p>Turn off blind mode to compare the nine recommendations.</p>');return}
  const rows=z.runoff.map(r=>{
   const g=index.get(r.key)
   return `<div class="g44rank g44final"><strong><a class="small-link" href="#idea/${r.key}">${esc(g.title)}</a></strong><span><small>Avg rank</small>${(r.total/8).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}</span><span><small>First</small>${r.first} / 8</span><span><small>Hook</small>${r.hook} / 8</span><span><small>Spend</small>${r.business} / 8</span></div>`
  }).join('')
  box.innerHTML=panel('Studio choice · First prototype','Pull Down a City!',`<p>Four first picks and six votes for the best five-second hook. The truck lets you see why a second cable matters immediately. Give it one street to prove the action, then two more streets to test the upgrade.</p><p><b>The closest rival is the original Free Dig.</b> It split the direct vote 4–4 and finished in the top three on every ballot. It edged City by one ranking point across the eight reviews. Mow With Your Clones won five votes for potential repeat spending.</p>
  <div class="group">${link('#try/d44','Play City','play',true)}${link('#try/f43/seed-265','Free Dig')}${link('#try/r162','Mow With Your Clones')}${link('#list/d44,f43,r162','Three-game shortlist','star')}</div>`)+
  panel('Nine titles · lower average is better','One vote per reviewer for each question',rows+foot('First counts choices for a two-person studio with four weeks. Hook counts best immediate visual. Spend counts the strongest case for further purchases. All three proposed lead offers are one-time passes. Multiple purchases would need more than one worthwhile item. No actual spend was measured.'))+
  panel('What could change the decision?','Watch the next choice',`<p>After the third collapse, stop explaining. If someone starts another street unprompted, watch where they aim. If they move the gold tower, count whether their friend actually opens the link. A copied link alone is weak evidence.</p><p>The reviewers came from the same research group. Some already knew mining concepts. Their judgements can overlap. This comparison leaves existing grades unchanged.</p><div class="group">${link('#try/d44/yard-265','Make a challenge','game')}${link('#charts/moves/jury','New pitch review','info')}</div>`)
  return
 }
 if(tab==='jury'){
  if(blind){box.innerHTML=panel('Blind mode','Scores are hidden','<p>Turn off blind mode to see the decision and individual grades.</p>');return}
  const rankings=z.jury.map(r=>{
   const name=esc(r.name),url=moves44.includes(r.key)?'#idea/'+r.key+'/critics':({rock:'#try/f43/keep',old:'#idea/f43'})[r.key]
   return `<div class="g44rank"><strong>${url?`<a class="small-link" href="${url}">${name}</a>`:name}</strong><span><small>Panel scores</small>${r.panels.join(' / ')}</span><span><small>First picks</small>${r.first} of 8</span><span><small>Test votes</small>${r.tests} of 2</span><b class="${r.score>=77?'d43up':''}">${r.grade} ${r.score}</b></div>`
  }).join('')
  box.innerHTML=d43metrics([['First choices','7 of 8','Pull Down a City!'],['Replay value','3 of 5','Median for all three new pitches'],['S grades','0','The best score was 81']])+panel('Lower panel score counts','The full field',rankings+foot('The two released games were reduced to short descriptions. These scores judge pitches and do a poor job of valuing existing content, communities and proven demand. The previous Free Dig review remains in its own study.'))+
  `<div class="d43tiles">${moves44.map(k=>{const q=z.jury.find(v=>v.key===k),g=index.get(k);return panel('Median · six scorers',q.name,Object.entries(q.axes).map(([n,v])=>bar(n,20*v,v+'/5',v<4?'g44weak':'')).join('')+`<p>${esc(g.reason)}</p>`+link('#idea/'+k+'/critics','Read critiques','info'))}).join('')}</div>`+
  panel('Decision rule','What keeps an idea below S?',`<p>Action, visible power and return play count for 20 points each. Paid value and social play count for 15 each. Distinction counts for 10. We report the lower group score. Build difficulty and the two test votes stand apart.</p><p>S needs 87 and a median of 4 out of 5 for scale, return and paid value. A pitch must also beat at least one of the two released reference pitches with five of eight reviewers. S+ needs 95 and all six design criteria at 4 or better. Even a top score would need real playtests.</p>`)+other
  return
 }
 if(tab==='play'){
  box.innerHTML=moves44.map(k=>{
   const g=index.get(k),t=z.tests[k],o=g.proof.controls[0].opts
   const byTime=q=>q.time==null?'No finish':(q.time/60).toFixed(1)+'s'
   const line=Object.entries(o).map(([id,label])=>{const v=t.summary[id];return bar(label,per(v.w,96),v.w+'/96 · '+byTime(v))}).join('')
   const [url,title]=moveLinks44[k]
   return panel('Finished runs · median finish time',g.title,`<div class="g44test"><div>${line}${foot('The bars count finishes. Times exclude incomplete runs.')}</div><div><p>${esc(g.proof.explain)}</p><p>${esc(g.proof.again)}</p></div></div>
   <div class="group">${link('#try/'+k+'/map-265','Try 265','play',true)}${link(url,title,'loop')}${link('#idea/'+k+'/build','How to build','info')}</div>${foot('<b>Human test</b> '+esc(g.watch))}`)
  }).join('')+city()+other
  return
 }
 const f=z.market,board='top-trending',prev=m.points.at(-2)[board],now=m.points.at(-1)[board],old=new Map(prev[1].map(x=>[x[0],x]))
 const up=now[1].filter(([u,r])=>old.has(u)&&r<old.get(u)[1]),down=up.filter(([u,r,n])=>n<old.get(u)[2])
 const section=panel('Roblox · Top Trending','Rank and players can move apart',`<p>Between ${t43stamp(prev[0])} and ${t43stamp(now[0])} UTC, <b>${down.length} of ${up.length}</b> matched games that climbed the chart lost concurrent players. A chart position can rise as the whole market slows down.</p><div class="group">${link('#charts/drill/fast/top-trending','Inspect the chart','chart')}${d43out('https://www.roblox.com/charts/top-trending','Roblox')}</div>`)
 const chart=(k,group)=>{
  for(const key of group){
   const p=m.points.at(-1)[key],v=m.points.at(-2)[key]
   const a=p[1].find(([u])=>links43[k].includes(m.games[u][0])&&v[1].some(r=>r[0]===u))
   if(!a)continue
   const [id,pos,count]=a,b=v[1].find(r=>r[0]===id),[place,title]=m.games[id]
   return `<div class="g44signal"><span class="b41kicker">${key==='top-trending'?'Top Trending':key==='up-and-coming'?'Up & Coming':'Top Earning'} · ${t43stamp(p[0])} UTC</span><h3>${d43game(place,title)}</h3><div class="group"><a class="d43pill" href="#charts/drill/fast/${key}/${id}/${m.points.length-1}">${ic('chart')} #${b[1]} → #${pos}</a><b class="${count>b[2]?'d43up':count<b[2]?'d43down':''}">${t43num(b[2])} → ${t43num(count)} playing</b></div>${foot(esc(index.get(k).connection[1]))}</div>`
  }
  return foot('No linked game appeared in consecutive readings of the same chart. The listings below were checked separately.')
 }
 box.innerHTML=dayMarket44(z)+near45(z.listing)+section+d43metrics([['Search coverage',t43num(f.games),f.queries+' Roblox queries'],['Shops checked',f.shops,'Direct catalogue reads'],['Priced offers',f.products,'No sales figures']])+moves44.map(k=>{
  const g=index.get(k),o=g.outside
  return panel('Competition and offer',g.title,`<div class="g44test"><div>${chart(k,['top-trending','up-and-coming','top-earning'])}<h3>${d43out(o[0],o[1])}</h3><p>${esc(o[2])}</p></div>
  <div><h3>What would we sell?</h3><p>${esc(g.offer)}</p><p>${esc(g.case)}</p><div class="group">${g.examples.map(a=>d43out('https://www.roblox.com/game-pass/'+a.id,a.name+' · '+a.price+' R$')).join('')}</div>${foot('Reference offers · Roblox · 29 Dec 2026')}</div></div><div class="group">${link('#idea/'+k+'/market','Compare listings','compass')}${link('#try/'+k,'Try it')}</div>`)
 }).join('')+other
}

function test44(el){
 const order=moves44.slice()
 for(let k=order.length-1;k>0;k--){
  const n=Math.floor(Math.random()*(k+1));[order[k],order[n]]=[order[n],order[k]]
 }
 let i=0,playing=null,frame=null,phase='intro',started=false,counts=[],chosen=null,replayed=null
 const name=id=>index.get(id).title
 const btn=(id,title,icon='next',primary=false)=>`<button data-round44="${id}" class="btn ${primary?'lime':'soft'}">${ic(icon)}${esc(title)}</button>`
 const mount=html=>{el.innerHTML=html}
 const tell=()=>{
  const stamp=order.map((k,j)=>name(k)+' '+(counts[j]||'skipped')).join(' · ')
  const replay=replayed?name(replayed):chosen?'Selected '+name(chosen)+' without starting':'None'
  return 'Play Shelf · '+stamp+' · Replay · '+replay
 }
 const clipboard=async s=>{
  let n=$('context44')
  if(!n)return
  n.hidden=false
  try{await navigator.clipboard.writeText(s);n.textContent='Copied'}catch{
   let q=document.createElement('textarea');q.readOnly=true;q.value=s;q.setAttribute('aria-label','Copy this text');n.replaceChildren(q);q.select()
  }
 }
 function play(){
  playing=phase==='replay'?chosen:order[i];started=false
  const game=index.get(playing)
  const source=game.demo+'?round=1#map-'+(phase==='replay'?'405':'265')
  mount(`<div class="d43stage">
   <div class="d43stagehead"><b>${phase==='replay'?'Replay':'Game '+(i+1)+' of 3'}</b><span id="state44">Ready</span>${btn('next',phase==='replay'?'Finish':'Skip')}</div>
   <iframe title="${esc(game.title)}" src="${esc(source)}" allow="fullscreen" id="roundFrame"></iframe>
   </div>`)
  frame=$('roundFrame')
  requestAnimationFrame(()=>{if(frame?.isConnected)frame.parentElement.scrollIntoView({block:'center'})})
 }
 function listen(e){
  if(!frame||e.source!==frame.contentWindow||(e.origin!==location.origin&&!(location.protocol==='file:'&&e.origin==='null'))||e.data?.game!==playing)return
  if(e.data.shelfRound==='start'&&!started){
   started=true
   if(phase==='replay')replayed=chosen
   else counts[i]='started'
   $('state44').textContent='Playing'
   if(phase!=='replay')el.querySelector('[data-round44=next]').innerHTML=ic('next')+'Move on'
  }
  if(e.data.shelfRound==='clear'&&started){
   if(phase!=='replay')counts[i]='cleared'
   $('state44').textContent='Cleared'
   if(phase!=='replay')el.querySelector('[data-round44=next]').innerHTML=ic('check')+(i===2?'Choose':'Next')
  }
 }
 function decide(){
  frame=null;phase='choose'
  mount(`<section class="b41panel d43choice"><h2>Another run?</h2><p>Pick a game for a fresh layout, or finish here.</p>
   <div class="d43tiles">${order.map(k=>`<button data-round44="${k}" class="d43pick"><img width="620" height="349" src="${index.get(k).art}" alt=""><span>${ic('play')}${esc(name(k))}</span></button>`).join('')}</div>
   ${btn('stop','Finish without a replay','check')}</section>`)
  el.scrollIntoView({block:'center'})
 }
 function stop(){
  phase='end';frame=null
  mount(`<section class="b41panel d43choice"><h2>Games tried</h2>
   <p id="round44text">${esc(tell())}</p><div class="group">${btn('copy','Copy my result','share',true)}${d43go('#charts/moves','See the ideas','compass')}${btn('restart','Start over','loop')}</div>
   <p>Nothing is submitted. Copy the result to send it yourself. A replay counts once you start steering the extra game.</p><div id="context44" class="d43context" role="status" hidden></div></section>`)
  el.scrollIntoView({block:'center'})
 }
 function intro(){
  mount(`<section class="b41panel d43choice"><span class="b41kicker">Three rounds · About two minutes</span><h2>Go in blind</h2>
   <p>Tap or drag to play. Move on whenever you like. You can skip a game and you can stop without a replay.</p>
   <div class="group">${btn('go','Start playing','play',true)}${btn('send','Copy blind test link','share')}</div>
   <div id="context44" class="d43context" role="status" hidden></div>
   <p class="d43caption">The test keeps starts, finishes and a replay choice on this page until you leave. The games may save your unlocks on this device. No names, purchases or automatic reporting.</p></section>`)
 }
 addEventListener('message',listen)
 dispose43=()=>{removeEventListener('message',listen);frame=null}
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-round44]')
  if(!b)return
  const key=b.dataset.round44
  if(key==='go'&&phase==='intro'){phase='round';play()}
  else if(key==='send')clipboard(DATA.origin+'#charts/moves/test')
  else if(key==='next'&&phase==='round'){
   counts[i]=counts[i]||'skipped'
   if(++i===3)decide();else play()
  }else if(key==='next'&&phase==='replay'||key==='stop'&&phase==='choose')stop()
  else if(phase==='choose'&&order.includes(key)){chosen=key;phase='replay';play()}
  else if(key==='copy'&&phase==='end')clipboard(tell())
  else if(key==='restart'&&phase==='end'){dispose43();showMoves44('test')}
 })
 intro()
}

function refresh(){
 if(dispose43){dispose43();dispose43=null}
 nav();feat()
 const board=['home','playable','saved','find','collection','list'].includes(route)
 $('library').hidden=!board
 if(board)listScreen()
 else if(route==='charts'){const [,mode,id]=routeStamp.split('/');if(mode==='moves')showMoves44(id);else if(mode==='drill')showDrill(id);else if(mode==='paint')showColour(id);else if(mode==='bites')showBites(id);else if(mode==='weeks'&&histories.length)showWeeks(id);else if(mode==='checks')showChecks(id);else if(mode==='lab')researchLab();else if(mode==='follow')showFollow(id);else if(mode==='switch')showSwitchTest();else if(mode==='decide')showDecisions(id);else if(mode==='crew')showCrew();else showCharts()}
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
  if(key==='try')showTrial(g,variant==='auto'&&!!g.control,variant==='extras'&&!!g.preview,hash.match(/^#try\/b081\/set-([LRAB]{3})$/)?.[1]||hash.match(/^#try\/t39\/fleet-(N?R?[0-3]{4})$/)?.[1]||hash.match(/^#try\/t39\/pilot-([ABC][12])$/)?.[1]||(['d44','v44','s44','f43','t43','b43','p42','g42','s41','j41','e141','r162','c40','p40','h40','t40'].includes(g.id)?variant:''))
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
 if(!(key==='charts'&&arg==='decide'&&variant&&document.querySelector('#st40inspect [data-issued]')?.dataset.issued===variant))window.scrollTo(0,0)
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
