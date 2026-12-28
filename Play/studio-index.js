(()=>{
'use strict';
const rows=[["washride", "Wash a Ride", "Scrap to Carousel", "Spin Clean Fairground", "Machinery", "Washing", "Spin mud-caked junk clean and build a fairground you can ride.", "rocket carousel amusement park"],["parade", "Mow a Monster Parade!", "Mow to the Fair", "Free the Giant Floats", "Machinery", "Mowing · Collection", "Mow a path to a giant duck. It joins the back of your mower and cuts two extra strips. Rescue a dragon next and put it in front to burn through roots.", "lawn grass dragon mowing mower floats tractor festival hitch duck cutting"], ["mowcrew", "Mow With Your Clones!", "My Mower Army", "+1 Mower Crew", "Machinery", "Mowing · Clones", "Every time you upgrade, a copy of you takes your old mower. Watch one driver become a whole crew. Tuck into single file to get through the posts, then spread out to mow four lanes.", "mower tractor grass clones stadium football pitch mowing crew cutting width blades formation harvester"], ["ships", "Raise Sunken Ships!", "Tugboat Salvage", "Raise the Wreck", "Machinery", "Salvage · Fleet", "Tip a wreck until the water pours out and it floats. Raise two named tugboats, then use their cables together to lift a sunken ferry.", "tug tugboat salvage winch wrecks cranes ferry lift cables boat rescue ships"], ["diggers", "Dig Up Bigger Diggers!", "Rescue Your Next Digger", "The Buried Mega Digger", "Machinery", "Excavation · Rigs", "Uncover just the windscreen. Start the loader while it’s still buried, push yourself free and use the blade to reach an excavator. Finish with a giant bucket wheel.", "dirt digging loader excavator machinery shovel wheel truck driver quarry digging digger battery rig"], ["claws", "Win More Claws!", "+1 Claw Machine!", "Grab a Giant Plush!", "Claw machine", "Collecting", "Your first prize is a second working claw. Spread the pair to win two toys, then line up three claws to carry a giant crocodile.", "+1 · Giant toys"], ["zoo", "Claw Machine Zoo!", "Claw a Whole Family!", "Save the Ducklings!", "Claw machine", "Rescue", "Pick up the mother duck. Sweep past the babies to make a chain, then get them into the chute. Take the shortcut or risk your last duckling for one more.", "Skill · Animal park"], ["lift", "Claw a Skyscraper!", "Raise the Claw!", "Build Above the Clouds!", "Claw machine", "Building", "A skyscraper hits a roof on the way out. Move the shorter shop first or catch a crane that raises your entire rail.", "Hold · Revision"], ["boss", "Steal the Boss’s Moves!", "Dodge It, Keep It!", "My Boss Fight!", "Action", "Collection", "Jump the boss’s shockwave to learn it. When you grow into the giant, send that exact wave back at your friends.", "Action · Boss fight"], ["deck", "Fix My Skateboard", "Skateboard Makeover", "Wash and Skate", "Makeover", "Skating", "Cover the part of a scratched deck you love. Sand the rest, peel the tape and show your custom design in a kickflip.", "Makeover · Skating"], ["sponge", "Sponge Flop!", "Paint Belly Flop", "Soak and Splat", "Action", "Paint", "Every hit swells your sponge suit and makes your next belly flop bigger. Take one more hit for a huge splash, or flop now before you burst.", "Action · Paint fight"], ["overload", "+1 Claw Power!", "Claw Overload!", "Lift the Whole Arcade!", "Claw machine", "Incremental", "Five little bears or one gold duck? Every toy gives +1 power. Tap the ones you’ll let go. Keep the duck and it can rescue a toy on every later grab.", "+1 · Incremental"]];
function start(){
const field=document.getElementById('query'),grid=document.getElementById('grid'),no=document.getElementById('empty');
if(!field||!grid||!no)return;
const section=document.createElement('section');
section.id='studioMatches';section.setAttribute('aria-label','New playable studio games');section.hidden=true;
section.style.cssText='margin:10px 0 20px;min-width:0';
grid.before(section);
const norm=t=>t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+]+/g,' ').trim();
function find(){
 const phrase=norm(field.value),terms=phrase.split(/\s+/);
 const hits=phrase?rows.filter(row=>{let full=norm(row.slice(1).join(' '));return terms.every(word=>full.includes(word))}):[];
 section.hidden=!hits.length;section.replaceChildren();
 if(!hits.length)return;
 const cap=document.createElement('div');cap.style.cssText='font-size:13px;font-weight:740;margin-bottom:10px';cap.textContent='New studio games · '+hits.length+' playable';section.append(cap);
 const flex=document.createElement('div');flex.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:8px;max-width:100%';section.append(flex);
 for(let [id,name]of hits){
 const a=document.createElement('a');a.href='Play/studio.html#'+id;a.textContent='▶  '+name+'  ↗';a.style.cssText='display:inline-block;font-weight:730;font-size:14px;line-height:1.3;text-decoration:none;color:#16382b;background:#d9f981;border:1px solid #b5d662;border-radius:999px;padding:11px 15px;max-width:100%;overflow-wrap:anywhere';flex.append(a)
 }
 if(!grid.childElementCount&&!no.hidden)no.textContent='No additional matches in the original collection.'
}
field.addEventListener('input',find);
new MutationObserver(find).observe(grid,{childList:true});
document.addEventListener('click',e=>{if(e.target.closest('#clear, [data-term]'))requestAnimationFrame(find)});
find()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start()
})();
