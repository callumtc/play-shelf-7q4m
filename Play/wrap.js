(()=>{
'use strict';
const W=Parcel, $=id=>document.getElementById(id),town=$('town'),pt=n=>[36+n%5*96,36+Math.floor(n/5)*96],pos=n=>pt(n).join(','),selected=(i,s)=>i===s?'true':'false';
const dict=['One fresh loaf','A corner shop','T for tea','The high street','Courtyard café'];
let seed=3,stage=0,cash=0,shops=0,guide=false,post=null,log=[],l,path=[],cursor=0,finger=null,closed=[],pay=0,match=false,ended=false,chosen=-1;
const send=s=>$('notice').textContent=s;
function figure(a,door){
 const d=W.bounds(a),unit=85/Math.max(d.w,d.h);
 return a.map(i=>{
  const x=50+(i%4-d.base%4-d.w/2)*unit,y=50+((i>>2)-(d.base>>2)-d.h/2)*unit;
  return `<g transform="translate(${x},${y}) scale(${unit/40})"><rect x="1" y="1" width="38" height="38" rx="6" fill="${door===i?'#ffcb49':'#99d49d'}"/>${door===i?'<path d="M6 24h28v6H6zM10 23v-9h20v9M5 16L9 9h22l4 7Z" fill="#fff8df"/><path d="M6 17l3-8h6l-2 8Zm11 0V9h6v8Zm10 0-2-8h6l3 8Z" fill="#db452c"/><path d="M14 30V20h6v10m3-10h5v5h-5" fill="#244746"/>':''}</g>`;
 }).join('');
}
const tree=`<g><ellipse cx="3" cy="11" rx="11" ry="5" fill="#417854" opacity=".5"/><path d="M0 0v10" stroke="#92552e" stroke-width="4"/><circle cy="-2" r="11" fill="#238858"/><circle cx="-3" cy="-6" r="9" fill="#4db750"/><ellipse cx="-6" cy="-10" rx="5" ry="3" fill="#9bd964"/></g>`;
function plot(kind,i){
 const roof=['#e46951','#319ba5','#547ed7','#e98d3b'][(Math.imul(i+1,117)+l.seed)%4],c=kind==='bakery';
 const [x,y]=pt(i+(i>>2));
 const art=kind==='park'?`<path d="M-34 13Q-4 -5 7 14T34 4" fill="none" stroke="#ffefa8" stroke-width="8"/><ellipse cx="10" cy="-9" rx="17" ry="10" fill="#6ac8d7" stroke="#e9e9a6" stroke-width="3"/><use href="#tree" x="-16" y="-12"/><use href="#tree" x="18" y="17"/><use href="#tree" x="-13" y="18"/>`:
 `<path d="M-7 35V18h13v17" stroke="#ffe5a8" stroke-width="7"/><use href="#tree" x="21" y="10"/><use href="#tree" x="-21" y="-13"/>
 <rect x="-21" y="-9" rx="4" width="49" height="34" fill="#225440" opacity=".36"/>
 <path d="M-23 20h45v-28l-20-7-25 7Z" fill="#fff3cb"/><path d="M-22 20h45v-5h-45" fill="#eab67a"/>
 <path d="M-15 13h5V4h-5zM10 13h7V4h-7zM-5 20H5V4H-5" fill="#417285"/><path d="M-22-6h44l-4-17h-36Z" fill="${c?'#d8372e':roof}"/>
 <path d="M-28 0h56l-5-17h-46Z" fill="${c?'#e73f29':roof}" stroke="${c?'#a03722':'#33202c42'}" stroke-width="2"/>
 ${c?'<path d="M-20 0l4-17h6L-12 0M-4 0v-17h8V0m8 0-2-17h6l4 17" fill="#fffadc"/><circle cy="-20" r="11" fill="#fff1a2" stroke="#c68b13" stroke-width="2"/><path d="M-6-19q7-9 12-2q1 4-12 5Z" fill="#b96821"/>':'<path d="M-22-14h44" stroke="white" stroke-opacity=".36" stroke-width="3"/>'}`;
 return `<g transform="translate(${x+48},${y+48})"><rect x="-36" y="-35" width="72" height="74" rx="9" fill="#567954"/><rect x="-36" y="-38" width="72" height="73" rx="9" fill="${c?'#ffd155':i%3?'#a2d76a':'#b4dc70'}" stroke="${c?'#fff1ae':'#d6e9a6'}" stroke-width="2"/>${art}</g>`;
}
const van=`<g transform="translate(0 -3)"><ellipse rx="23" ry="12" cy="8" fill="#3b343b" opacity=".45"/><rect x="-21" y="-12" width="28" height="23" rx="4" fill="#1d68c9"/><path d="M8-7h8l7 9v10H6V-6" fill="#fff6d8"/><path d="M10-4h5l5 7H10" fill="#4485b0"/><path d="M-15-5h15v11h-15ZM-15-5l7 6 8-6" fill="#fff4ce" stroke="#ffb83d" stroke-width="1.4"/><circle cx="-10" cy="12" r="5" fill="#253333"/><circle cx="15" cy="12" r="5" fill="#253333"/><circle cx="-10" cy="12" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/></g>`;
function base(){
 town.innerHTML=`<defs><g id="tree">${tree}</g></defs><rect x="14" y="20" width="428" height="428" rx="28" fill="#267c7e"/><rect x="14" y="14" width="428" height="428" rx="26" fill="#656975" stroke="#f7dba0" stroke-width="8"/>
 ${Array.from({length:5},(_,j)=>`<path d="M36 ${36+96*j}h384M${36+j*96} 36v384" fill="none" stroke="#f8f2e1" stroke-width="2.8" stroke-dasharray="11 12"/>`).join('')}
 ${l.map.map(plot).join('')}<g id="ribbon"></g>`;
}
function trace(){
 const p=path,rem=l.budget-Math.max(0,p.length-1);
 $('tape').textContent=rem+' / '+l.budget+' ribbon';
 $('spool').innerHTML=`<i style="width:${100*rem/l.budget}%"></i>`;
 $('undo').disabled=$('clearRoad').disabled=!p.length||ended||!!closed.length;
 $('hint').disabled=ended||!!closed.length;
 $('hint').setAttribute('aria-pressed',String(guide));
 const dots=Array.from({length:25},(_,i)=>`<circle cx="${pt(i)[0]}" cy="${pt(i)[1]}" r="${i===p[0]?10:6}" fill="${i===p[0]?'#d4fb4e':'#fff7db'}" stroke="#353944" stroke-width="2"/>`).join('');
 const tail=p.at(-1)??cursor;
 $('ribbon').innerHTML=`${dots}${guide?`<polyline points="${W.outline(l.goal).map(pos).join(' ')}" fill="none" stroke="#ddfa47" stroke-width="9" stroke-linecap="round" stroke-dasharray="7 12"/>`:''}
 ${p.length?`<polyline points="${p.map(pos).join(' ')}" fill="none" stroke="#8a1729" stroke-width="14" stroke-linejoin="round"/><polyline points="${p.map(pos).join(' ')}" fill="none" stroke="#ff4c36" stroke-width="10" stroke-linejoin="round"/><circle cx="${pt(p[0])[0]}" cy="${pt(p[0])[1]}" r="10" fill="#ecff59" stroke="#253333" stroke-width="3"/>`:''}
 <g transform="translate(${pos(tail)})">${van}</g>`;
}
function step(t){
 if(closed.length||ended)return;
 const next=W.line(path,t,l.budget);
 if(next===path)return send('Stay on a straight street. Backtrack or undo to change your route.');
 path=next;cursor=t;
 if(W.closed(path)){closed=W.inside(path);pack()}
 else if(path.length===l.budget+1)send('Out of ribbon. Tap Undo or retrace a step.');
 else send('Return to the yellow dot to close the parcel.');
 trace();
}
function resetPath(){
 path=[];closed=[];cursor=0;guide=false;$('opened').hidden=true;trace();
 send('Start at any dot. Follow the streets and close a loop.');
}
function pack(){
 match=W.win(l,closed);pay=W.payout(l,closed,shops);
 const door=W.bounds(closed).base+l.order.mark;
 $('opened').hidden=false;
 $('stamp').textContent=match?'Special delivery':W.shape(closed)===l.order.shape?'Bakery in the wrong spot':'Different shape';
 $('packed').textContent='+'+pay+' coins';
 $('result').innerHTML=figure(closed,match?door:closed.find(i=>l.map[i]==='bakery'));
 $('receiptLine').textContent=`${closed.length} plots${match?' + 2 for the order':''}${shops?' + '+shops+' rent':''}. ${match?'A new shop opens.':'Send for rent only or try again.'}`;
 $('forward').textContent=match?'Deliver →':'Take rent →';$('openBack').hidden=false;
 $('reply').textContent='';
 $('forward').focus({preventScroll:true});
}
function bill(){
 $('cash').textContent=cash;$('shops').textContent=shops+(shops===1?' shop':' shops');
 $('receipts').innerHTML=Array.from({length:post?1:5},(_,i)=>{
  const r=log[i];
  return r?`<button class="${r.match?'complete':'rent'}" data-receipt="${i}" title="Return parcel ${i+1}" aria-label="Reply to parcel ${i+1}, ${r.pay} coins">+${r.pay}</button>`:`<button disabled>${i+1}</button>`;
 }).join('');
}
function load(){
 const o=post||W.orders[stage];l=W.level(o,post?post.seed:seed+stage*37);
 $('stage').textContent=post?'Return order · '+W.encode(l.goal,l.door,l.seed):`Stop ${stage+1} / 5 · ${l.budget} ribbon`;
 $('job').textContent=post?'From a friend':dict[stage];
 $('brief').textContent=stage===0&&!post?'Loop the yellow bakery.':'Match the shape and striped bakery.';
 $('order').innerHTML=figure(l.goal,l.door);
 $('order').setAttribute('aria-label',`Street shape ${W.cells(o.shape).join(', ')} on four columns. Bakery ${o.mark}.${l.map.map((s,i)=>s==='bakery'?' Bakery on plot '+i+'.':'').join('')}`);
 base();resetPath();bill();
}
function start(o=null){
 post=o;stage=cash=shops=0;ended=false;log=[];chosen=-1;finger=null;
 $('letter').textContent='';$('repost').hidden=true;
 $('openBack').hidden=false;$('result').hidden=false;
 load();
}
function showRoute(i,d,view){
 const r=log[i];if(!r)return;
 chosen=i;const a=r.a,code=W.encode(a,d,(r.seed+13)%36),b=W.bounds(a);
 const el=$('repost');el.hidden=false;
 el.innerHTML=`Choose the bakery on your block.<div class="postmark" style="grid-template-columns:repeat(${b.w},40px)">${a.map(c=>`<button style="grid-column:${1+c%4-b.base%4};grid-row:${1+(c>>2)-(b.base>>2)}" data-door="${c}" aria-label="Put bakery at plot ${c}" aria-pressed="${selected(c,d)}">${c===d?'★':'+'}</button>`).join('')}</div><div id="replyCode">${code}</div><a id="tryReply" href="wrap.html?order=${code}">Try this return order ↗</a>`;
 if(view)el.scrollIntoView({block:'nearest'});
 if(ended)$('reply').textContent='Return order · '+code;
}
$('receipts').onclick=e=>{const i=e.target.closest('[data-receipt]')?.dataset.receipt;if(i!=null)showRoute(+i,log[i].d,true)};
$('repost').onclick=e=>{const d=e.target.closest('[data-door]')?.dataset.door;if(d!=null){showRoute(chosen,+d,false);$('repost').querySelector('[data-door="'+d+'"]').focus({preventScroll:true})}};
$('forward').onclick=()=>{
 if(ended){start(post);town.focus({preventScroll:true});return}
 if(!closed.length)return;
 const d=closed.find(i=>l.map[i]==='bakery')??closed[0];
 log.push({a:closed.slice(),pay,match,d,seed:l.seed});cash+=pay;shops+=+match;stage++;bill();
 showRoute(stage-1,d,false);
 if(post||stage===5){
  ended=true;$('stamp').textContent=post?(match?'Order filled':'Rent collected'):'Route complete';
  $('packed').textContent=`${cash} coins · ${shops}/${stage} matched`;
  $('receiptLine').textContent='Pass the code to a friend or move the bakery in Return post.';
  $('reply').textContent='Return order · '+$('replyCode').textContent;
  $('forward').textContent='Replay';$('openBack').hidden=true;send('Pick any signed receipt to make a return order.');return;
 }
 load();town.focus({preventScroll:true});
};
$('openBack').onclick=()=>{if(!ended){resetPath();town.focus({preventScroll:true})}};
$('hint').onclick=()=>{guide=!guide;trace();send(guide?'Drive once around the dashed outline.':'Pick a block to wrap.')};
$('clearRoad').onclick=resetPath;
function back(){if(ended||closed.length)return;path.pop();cursor=path.at(-1)??0;trace();send('Drive along the streets to close your loop.')}
$('undo').onclick=back;
$('restart').onclick=()=>start(post);
$('remix').onclick=()=>{seed=(seed+5)%36;start();$('code').value='';history.replaceState(null,'',location.pathname)};
$('mail').onsubmit=e=>{e.preventDefault();const code=$('code').value.trim().toUpperCase(),o=W.read(code);if(!o){$('letter').textContent='That order cannot be wrapped. Check the five characters.';return}start(o);history.replaceState(null,'','?order='+code);$('streets').parentNode.scrollIntoView({block:'start'})};
function hit(e,moving){
 const r=town.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*456-36)/96,y=((e.clientY-r.top)/r.height*456-36)/96,i=Math.round(x),j=Math.round(y);
 if(i<0||i>4||j<0||j>4||Math.hypot(x-i,y-j)>(moving?.4:.5))return;
 const t=i+j*5;if(t!==path.at(-1))step(t);
}
town.onpointerdown=e=>{if(ended||closed.length||finger!==null||e.button!==0)return;finger=e.pointerId;town.setPointerCapture(finger);hit(e,false)};
town.onpointermove=e=>{if(finger===e.pointerId)hit(e,true)};
town.onpointerup=e=>{if(finger===e.pointerId){hit(e,false);finger=null}};
town.onlostpointercapture=town.onpointercancel=e=>{if(finger===e.pointerId)finger=null};
town.onkeydown=e=>{
 if(ended||closed.length)return;
 const k=e.key;
 if(k==='Escape'){e.preventDefault();resetPath();return}
 if(k==='Backspace'){e.preventDefault();back();return}
 if(k===' '||k==='Enter'){e.preventDefault();if(!path.length)step(cursor);return}
 const d=({ArrowLeft:-1,ArrowRight:1,ArrowDown:5,ArrowUp:-5})[k];if(!d)return;
 e.preventDefault();const t=cursor+d;if(t<0||t>24||Math.abs(t%5-cursor%5)>1)return;
 if(path.length)step(t);else{cursor=t;trace()}
};
const incoming=new URL(location.href).searchParams.get('order');
start(W.read(incoming));
if(incoming&&!post)$('letter').textContent='Unknown order. The regular route is open.';
})();
