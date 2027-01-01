(()=>{
const IC={later:['ألعبها لاحقاً','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2'],owned:['ألعابي','M7 7h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.7L15 14H9l-1.5 1.7A3 3 0 0 1 2 14v-2a5 5 0 0 1 5-5zM7 9.5v3M5.5 11h3M16 10h.01M18 12h.01']};
const WANT='أريد لعبها',has=(g,k)=>k==='later'?!!(U(g).later||st(g)===WANT):own(g);
const flip=(g,k)=>{const on=!has(g,k);setU(g,k==='later'?{later:on,status:!on&&st(g)===WANT?'لم أبدأ':st(g)}:{owned:on});if($('fs'))$('fs').value=st(g)};
const btns=g=>Object.entries(IC).map(([k,[t,d]])=>`<button type="button" data-l="${k}" class="${has(g,k)?'on':''}" aria-pressed="${has(g,k)}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('');
const card0=cardHtml;cardHtml=(g,mine)=>card0(g,mine).replace(/<button class="wl[\s\S]*?<\/button>/g,'').replace(/<button class="heart[\s\S]*?<\/button>/,()=>`<div class="qa">${btns(g)}</div>`);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qa button');if(!b)return;e.stopPropagation();e.preventDefault();const g=byKey.get(b.closest('.game').dataset.k),k=b.dataset.l;flip(g,k);document.querySelectorAll(`.game[data-k="${CSS.escape(g.key)}"] .qa`).forEach(q=>q.innerHTML=btns(g));stats();if(b.closest('#mGrid'))drawMine()},true);
const css=document.createElement('style');css.textContent=`
.grid .game,.grid .game:hover,.grid .game.tilt{transform:none!important;transition:translate .22s ease,scale .22s ease,box-shadow .22s,border-color .22s!important}
.grid .game::after{display:none}.grid .game .cover img{transform:none!important}
@media(hover:hover){.grid .game:hover{translate:0 -6px;scale:1.02;box-shadow:0 16px 32px #000a}}
@media(min-width:1100px){.grid{grid-template-columns:repeat(auto-fill,minmax(205px,1fr))!important;gap:20px!important}#modal{max-width:1040px!important}}
.spb,.qa{display:flex;gap:8px;direction:rtl}.qa{position:absolute;top:8px;left:8px;z-index:8}
.spb button,.qa button{width:46px;height:46px;flex:none;padding:0;border-radius:50%;border:1px solid #fff4;background:#0b0c10d9;color:#fff;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;transition:scale .15s,background .2s,color .2s}
.qa button{width:38px;height:38px}.spb button:hover,.qa button:hover{scale:1.08;border-color:var(--ac)}.spb button:active,.qa button:active{scale:.9}
.spb button.on,.qa button.on{background:var(--ac);border-color:var(--ac);color:#111}
.spb svg,.qa svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;document.head.append(css);

/* ألعاب جديدة + دمج DLC */
const key=n=>games.find(g=>N(g.name)===N(n));
function put(n,year,extra={}){let g=key(n);if(g){if(year!==undefined)g.year=g.y=year;return g}
 g=Object.assign({name:n,key:'sp_'+N(n).replace(/ /g,'_'),year,y:year,genre:'أكشن'},extra);g.hay=N(n+' '+(g.series||''));g.hayc=g.hay.replace(/ /g,'');games.push(g);byKey.set(g.key,g);return g}
put('Teenage Mutant Ninja Turtles: The Last Ronin','',{series:'TMNT',description:'أكشن ومغامرة من PlatinumGames: سلحفاة أخيرة في مهمة انتقام. موعد الإصدار لم يُعلن.'});
put("Marvel's Iron Man",'',{description:'لعبة أكشن من استوديو Motive تتقمص فيها توني ستارك.'});
const DL={'The Witcher 3: Wild Hunt':['Hearts of Stone','Blood and Wine'],'Elden Ring':['Shadow of the Erdtree'],'Cyberpunk 2077':['Phantom Liberty'],'Ghost of Tsushima':['Iki Island'],'Alan Wake II':['Night Springs','The Lake House']};
for(const[base,list]of Object.entries(DL)){const b=key(base);if(!b)continue;b.dlcs=list;
 for(let i=games.length-1;i>=0;i--){const g=games[i];if(g!==b&&list.some(d=>N(g.name)===N(d)||N(g.name)===N(base+' '+d))){if(user[g.key]&&!user[b.key])user[b.key]=user[g.key];byKey.delete(g.key);games.splice(i,1)}}}

/* التحديث التلقائي من upcoming.json */
fetch('upcoming.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;
 for(const x of d.games){const g=put(x.name,x.year||'',{description:x.summary,cover:x.cover,series:x.series});g.release=x.date||'لم يُعلن';if(x.dlcs.length)g.dlcs=[...new Set([...(g.dlcs||[]),...x.dlcs])];if(!g.cover)g.cover=x.cover}
 for(const n of d.cancelled){const g=key(n);if(g&&!own(g)){games.splice(games.indexOf(g),1);byKey.delete(g.key)}}
 refresh()}).catch(()=>{});

/* أزرار أعلى البطاقة + حفظ تلقائي + الرجوع لنفس المكان */
let cur=null,pos=null;
const save=()=>{if(!cur||!$('fs'))return;setU(cur,{status:$('fs').value,owned:$('fo').checked,rating:$('fr').value,final:$('ff').value,notes:$('fn').value})};
const open0=openGame;
openGame=function(g){save();open0(g);cur=g;
 const bar=document.createElement('div');bar.className='spb';
 bar.innerHTML=Object.entries(IC).map(([k,[t,d]])=>`<button type="button" data-l="${k}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('');
 const paint=()=>bar.querySelectorAll('button').forEach(b=>{const on=has(g,b.dataset.l);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 bar.onclick=e=>{e.stopPropagation();e.preventDefault();const b=e.target.closest('button');if(!b)return;const k=b.dataset.l;flip(g,k);if($('fo'))$('fo').checked=own(g);paint();stats();drawMine()};
 paint();const h=document.querySelector('#modal .mh');h&&h.prepend(bar);
 const extra=(g.release?`<p><b>تاريخ الإصدار:</b> ${esc(g.release)}</p>`:'')+(g.dlcs?`<h3>الإضافات DLC</h3><ul>${g.dlcs.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:'');
 if(extra)document.querySelector('#modal .dt')?.insertAdjacentHTML('afterend',`<div class="xm">${extra}</div>`);
 const s=$('sv');if(s)s.style.display='none'};
const m=$('modal');m.addEventListener('input',save);m.addEventListener('change',e=>{save();if(e.target.id==='fc')$('sv')?.click()});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
/* الخلفية لا تتغير عند الفتح والإغلاق */
history.scrollRestoration='manual';
const isOpen=()=>$('ov').classList.contains('show');
document.addEventListener('click',e=>{if(!isOpen()&&!$('ov').contains(e.target))pos=scrollY},true);
let was=false,dirty=false;new MutationObserver(()=>{const now=isOpen();if(was&&!now){save();cur=null;if(dirty){dirty=false;drawMine()}if(pos!==null){const y=pos,back=()=>scrollTo({top:y,behavior:'instant'});back();requestAnimationFrame(back);setTimeout(back,150)}}was=now}).observe($('ov'),{attributes:true,attributeFilter:['class']});
$('ov').style.overscrollBehavior='contain';
for(const t of['wheel','touchmove'])$('ov').addEventListener(t,e=>{if(e.target===$('ov'))e.preventDefault()},{passive:false});

/* دفعة إندي و AA و AAA */
'Hades II,2025;Hollow Knight: Silksong,2025;Clair Obscur: Expedition 33,2025;Blue Prince,2025;Balatro,2024;Animal Well,2024;UFO 50,2024;Neva,2024;Hell is Us,2025;A Plague Tale: Requiem,2022;Banishers: Ghosts of New Eden,2024;Atomic Heart,2023;Kingdom Come: Deliverance II,2025;Death Stranding 2: On the Beach,2025;Ghost of Yotei,2025;ARC Raiders,2025;Mafia: The Old Country,2025'.split(';').forEach(x=>{const[n,y]=x.split(',');if(!key(n))put(n,+y)});

const n0=games.length;for(const[gen,l]of Object.entries({"إندي": "Ender Lilies;Ender Magnolia;Blasphemous 2;The Messenger;Sea of Solitude;Owlboy;Iconoclasts;Axiom Verge;Guacamelee!;Bastion;Transistor;Pyre;Carrion;Loop8;Unpacking;A Short Hike;Wandersong;Chicory;Eastward;CrossCode;Hyper Light Breaker;Death's Door;Moonlighter;Children of Morta;Skul: The Hero Slayer;Rogue Legacy 2;Spiritfall;Brotato;20 Minutes Till Dawn;Halls of Torment;Buckshot Roulette;Content Warning;Lethal Company;R.E.P.O.;PEAK;Schedule I;Webfishing;Liar's Bar;Supermarket Simulator;Cast n Chill;The Alters;Absolum;Shinobi: Art of Vengeance;Hotel Barcelona;Skate Story;Consume Me;Despelote;South of Midnight;Keeper;Herdling;Sword of the Sea;Bionic Bay;Deltarune;Once Human;Haste;Monster Train 2;Ball x Pit;CloverPit;Megabonk;Look Outside;No, I'm not a Human;Dispatch;The Drifter;Old Skies;Unbeatable;Angeline Era;Possessor(s);Mina the Hollower", "أكشن ومغامرة": "Wuchang: Fallen Feathers;The First Berserker: Khazan;AI Limit;Enotria: The Last Song;Flintlock: The Siege of Dawn;Unknown 9: Awakening;Deliver At All Costs;Lost Soul Aside;Cronos: The New Dawn;Tides of Annihilation;Phantom Blade Zero;Crimson Desert;Where Winds Meet;Wu-Tang: Rise of the Deceiver;Bleach: Rebirth of Souls;Captain Blood;Ninja Gaiden 2 Black;Ninja Gaiden: Ragebound;Tales of Kenzera: Zau;Flashback 2;Steelrising;Soulstice;Evil West;Forspoken;Wanted: Dead;Gungrave G.O.R.E;Valkyrie Elysium;The Thaumaturge;Still Wakes the Deep;Indika;Senua's Saga: Hellblade II;Karma: The Dark World", "RPG": "Avowed;The Blood of Dawnwalker;Tainted Grail: The Fall of Avalon;Atomfall;Fantasian Neo Dimension;Dragon Quest I & II HD-2D Remake;Octopath Traveler 0;Bravely Default II;The Legend of Heroes: Trails through Daybreak;Ys X: Nordics;Romancing SaGa 2: Revenge of the Seven;SaGa Emerald Beyond;Mandragora;The Age of Darkness;Drova: Forsaken Kin;Dread Delusion;Colony Ship;Underrail;Encased;Grim Dawn;Last Epoch;No Rest for the Wicked"}))for(const n of l.split(';'))if(!key(n))put(n,'',{genre:gen});for(const[gen,l]of Object.entries({"أكشن ومغامرة": "Sleeping Dogs;Mad Max;Prototype;Prototype 2;Infamous;Infamous 2;Infamous Second Son;Sunset Overdrive;Ryse: Son of Rome;The Order: 1886;Days Gone;Gravity Rush 2;Ico;Shadow of the Colossus;The Last Guardian;Okami;Bully;Manhunt;The Warriors;Max Payne 3;Spec Ops: The Line;Binary Domain;Vanquish;Bulletstorm;Brütal Legend;Psychonauts 2;Kena: Bridge of Spirits;Sifu;Stray;Trek to Yomi;Ghostrunner;Ghostrunner 2;Scarlet Nexus;Code Vein;Wanted: Dead;Wo Long: Fallen Dynasty;Rise of the Ronin;Stellar Blade;Black Myth: Wukong;Lies of P;Enslaved: Odyssey to the West;Remember Me;Onimusha: Warlords;Dino Crisis;Viewtiful Joe;God Hand;Killer7;MadWorld;Lollipop Chainsaw;Shadows of the Damned", "RPG": "Vampyr;GreedFall;The Technomancer;Kingdoms of Amalur: Reckoning;Two Worlds II;Risen;Gothic;Arcanum;Planescape: Torment;Neverwinter Nights;Jade Empire;Tyranny;Pillars of Eternity;Pathfinder: Kingmaker;Wasteland 3;Atom RPG;Solasta: Crown of the Magister;Outward;ELEX;Sea of Stars;Chained Echoes;Octopath Traveler II;Triangle Strategy;Eiyuden Chronicle: Hundred Heroes;Unicorn Overlord;Metaphor: ReFantazio;Visions of Mana;Xenogears;Chrono Cross;Vagrant Story;Legend of Dragoon;Grandia;Suikoden II;Skies of Arcadia", "إندي": "Celeste;Hollow Knight;Dead Cells;Hades;Cuphead;Undertale;Outer Wilds;Disco Elysium;Return of the Obra Dinn;Papers, Please;Inside;Limbo;Braid;Fez;Journey;Firewatch;What Remains of Edith Finch;Oxenfree;Night in the Woods;Spiritfarer;Gris;Tunic;Cult of the Lamb;Vampire Survivors;Dave the Diver;Cocoon;Viewfinder;Dredge;Pizza Tower;Hyper Light Drifter;Katana Zero;Hotline Miami;Enter the Gungeon;The Binding of Isaac;Slay the Spire;Into the Breach;FTL: Faster Than Light;Stardew Valley;Terraria;Subnautica;The Long Dark;Frostpunk;This War of Mine;Darkest Dungeon;Ori and the Blind Forest;Blasphemous;Nine Sols;Lorelei and the Laser Eyes;Thank Goodness You\\'re Here!;Mouthwashing;Signalis;Norco;Citizen Sleeper;Pentiment;Inscryption;Loop Hero;Noita;Rain World", "رعب": "Layers of Fear;Visage;MADiSON;The Medium;Observer;SOMA;Amnesia: The Dark Descent;Outlast;Outlast 2;The Mortuary Assistant;Crow Country;Condemned: Criminal Origins;Siren;Haunting Ground;Rule of Rose", "استراتيجية ومحاكاة": "Age of Empires IV;Company of Heroes 3;StarCraft II;Warcraft III;Command & Conquer: Red Alert 2;Cities: Skylines;Planet Coaster;Two Point Hospital;RimWorld;Factorio;Satisfactory;Manor Lords;Against the Storm;Total War: Warhammer III;XCOM 2"}))for(const n of l.split(';'))if(!key(n))put(n,'',{genre:gen});console.log('added',games.length-n0);

/* تجهيز الصور قبل فتح البطاقة */
let ht;const seen=new Set();document.addEventListener('pointerover',e=>{const c=e.target.closest('.game');clearTimeout(ht);if(!c||seen.has(c.dataset.k))return;ht=setTimeout(()=>{seen.add(c.dataset.k);const g=byKey.get(c.dataset.k);g&&typeof steamFind==="function"&&steamFind(g).catch(()=>{})},250)});

/* ملخص للألعاب الناقصة: الجملة الأولى فقط من ويكيبيديا العربية */
const open1=openGame;openGame=async function(g){open1(g);if(g.description)return;try{const u='https://ar.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=1&prop=extracts&exintro&explaintext&exsentences=1&gsrsearch='+encodeURIComponent(g.name+' لعبة فيديو');const j=await(await fetch(u)).json(),pg=Object.values(j.query.pages)[0];if(!/لعبة/.test(pg.extract))return;const t=N(pg.title),n=N(g.name);if(!t.includes(n)&&!n.includes(t))return;g.description=pg.extract;const el=document.querySelector('#modal .dt p');if(el&&cur===g)el.textContent=pg.extract}catch(e){}};
/* الفيديو: اتصال مبكر وتحميل مسبق */
for(const h of['video.cloudflare.steamstatic.com','video.akamai.steamstatic.com','www.youtube-nocookie.com','i.ytimg.com','www.dailymotion.com']){const l=document.createElement('link');l.rel='preconnect';l.href='https://'+h;document.head.append(l)}
new MutationObserver(()=>document.querySelectorAll('#modal video,#gvview video').forEach(v=>{if(v.preload!=='auto')v.preload='auto'})).observe(document.body,{childList:true,subtree:true});

/* البحث: تطبيع عربي، زر مسح، واختصار / */
const q=$('q'),ar=t=>t.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
q.addEventListener('input',()=>{const v=ar(q.value);if(v!==q.value)q.value=v;x.hidden=!v},true);
const x=document.createElement('button');x.type='button';x.className='sqx';x.textContent='×';x.title='مسح البحث';x.hidden=!q.value;
q.parentElement.classList.add('sqw');q.after(x);x.onclick=()=>{q.value='';x.hidden=true;q.dispatchEvent(new Event('input',{bubbles:true}));q.focus()};
q.enterKeyHint='search';q.addEventListener('keydown',e=>{if(e.key==='Escape')x.click();if(e.key==='Enter'){q.blur();$('grid').scrollIntoView({block:'start'})}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!$('ov').classList.contains('show')){e.preventDefault();q.focus()}});

/* حركة سريعة: transform و opacity فقط */
const an=document.createElement('style');an.textContent=`
.grid .game{animation:spin .24s cubic-bezier(.2,.8,.2,1) backwards!important;animation-delay:calc(var(--d,0ms)/4)!important}
@keyframes spin{from{opacity:0;transform:translateY(10px)}}
#ov.show #modal{animation:spin .22s ease-out}
.sqw{position:relative}.sqx{position:absolute;inset-inline-end:8px;top:50%;translate:0 -50%;width:30px;height:30px;border:0;border-radius:50%;background:#ffffff1a;color:inherit;font-size:18px;cursor:pointer}.sqx[hidden]{display:none}
@media(prefers-reduced-motion:reduce){.grid .game,#ov.show #modal{animation:none!important}}`;document.head.append(an);

/* سلاسل وألعاب جديدة */
`Sherlock Holmes|تحقيق وغموض|Sherlock Holmes: The Mystery of the Mummy;Sherlock Holmes: The Secret of the Silver Earring;Sherlock Holmes: The Awakened;Sherlock Holmes versus Arsène Lupin;Sherlock Holmes versus Jack the Ripper;The Testament of Sherlock Holmes;Sherlock Holmes: Crimes & Punishments;Sherlock Holmes: The Devil's Daughter;Sherlock Holmes: Chapter One
Agatha Christie|تحقيق وغموض|Agatha Christie: And Then There Were None;Agatha Christie: Murder on the Orient Express;Agatha Christie: Evil Under the Sun;Agatha Christie: The ABC Murders;Agatha Christie - Hercule Poirot: The First Cases;Agatha Christie - Hercule Poirot: The London Case;Agatha Christie: Death on the Nile
Ace Attorney|تحقيق وجريمة|Phoenix Wright: Ace Attorney;Ace Attorney: Justice for All;Ace Attorney: Trials and Tribulations;Apollo Justice: Ace Attorney;Ace Attorney: Dual Destinies;Ace Attorney: Spirit of Justice;The Great Ace Attorney Chronicles;Ace Attorney Investigations Collection
Danganronpa|تحقيق وجريمة|Danganronpa: Trigger Happy Havoc;Danganronpa 2: Goodbye Despair;Danganronpa V3: Killing Harmony
|تحقيق وجريمة|The Case of the Golden Idol;The Rise of the Golden Idol;Shadows of Doubt;Her Story;Telling Lies;Paradise Killer;L.A. Noire;The Sinking City
Jackbox|بارتي|The Jackbox Party Pack;The Jackbox Party Pack 2;The Jackbox Party Pack 3;The Jackbox Party Pack 4;The Jackbox Party Pack 5;The Jackbox Party Pack 6;The Jackbox Party Pack 7;The Jackbox Party Pack 8;The Jackbox Party Pack 9;The Jackbox Party Pack 10
|بارتي|Super Mario Party;Mario Party Superstars;Super Mario Party Jamboree;Fall Guys;Among Us;Gang Beasts;Human: Fall Flat;Pummel Party;Ultimate Chicken Horse;Overcooked! 2;Moving Out 2;Boomerang Fu;Stick Fight: The Game
Resident Evil|رعب|Resident Evil;Resident Evil 2;Resident Evil 3: Nemesis;Resident Evil Code: Veronica;Resident Evil Zero;Resident Evil 4;Resident Evil 5;Resident Evil 6;Resident Evil Revelations;Resident Evil Revelations 2;Resident Evil 7: Biohazard;Resident Evil Village;Resident Evil Requiem
Silent Hill|رعب|Silent Hill;Silent Hill 2;Silent Hill 3;Silent Hill 4: The Room;Silent Hill: Origins;Silent Hill: Homecoming;Silent Hill: Downpour;Silent Hill f
Assassin's Creed|أكشن ومغامرة|Assassin's Creed;Assassin's Creed II;Assassin's Creed Brotherhood;Assassin's Creed Revelations;Assassin's Creed III;Assassin's Creed IV: Black Flag;Assassin's Creed Rogue;Assassin's Creed Unity;Assassin's Creed Syndicate;Assassin's Creed Origins;Assassin's Creed Odyssey;Assassin's Creed Valhalla;Assassin's Creed Mirage;Assassin's Creed Shadows
|أكشن ومغامرة|Donkey Kong Bananza;Metroid Prime 4: Beyond;Battlefield 6;Borderlands 4;Dying Light: The Beast;Ninja Gaiden 4;The Outer Worlds 2;Kirby Air Riders;Nioh 3;Pragmata;Marathon;007 First Light;Saros`.split('\n').forEach(line=>{const[ser,gen,l]=line.split('|'),names=l.split(';'),have=ser&&names.map(key).find(g=>g&&g.series),sn=have?have.series:ser;
 for(const n of names){const g=put(n,key(n)?undefined:'',{genre:gen,series:sn});if(sn&&!g.series){g.series=sn;g.hay+=' '+N(sn);g.hayc=g.hay.replace(/ /g,'')}if(gen==='بارتي')g.party=1;if(/تحقيق/.test(gen))g.crime=1}});

/* دمج الإضافات، حذف ألعاب الموبايل والمكرر */
const drop=g=>{const i=games.indexOf(g);if(i>-1){games.splice(i,1);byKey.delete(g.key)}};
`The Witcher 3: Wild Hunt>The Witcher 3: Hearts of Stone>The Witcher 3: Blood and Wine
BioShock Infinite>BioShock Infinite: Burial at Sea
Warcraft III>Warcraft III: The Frozen Throne
Mass Effect 2>Mass Effect 2: Lair of the Shadow Broker
Mass Effect 3>Mass Effect 3: Citadel
Horizon Zero Dawn>Horizon Zero Dawn: The Frozen Wilds
Horizon Forbidden West>Horizon Forbidden West: Burning Shores
The Last of Us>The Last of Us: Left Behind
God of War Ragnarök>God of War Ragnarök: Valhalla
Grand Theft Auto IV>Grand Theft Auto: The Ballad of Gay Tony>Grand Theft Auto: The Lost and Damned
Red Dead Redemption>Red Dead Redemption: Undead Nightmare
Anno 1800>Anno 1800: Land of Lions
Alan Wake II>Alan Wake 2: Lake House>Alan Wake 2: Night Springs`.split('\n').forEach(line=>{const[base,...ds]=line.split('>'),b=key(base)||key(base+': Reign of Chaos');if(!b)return;for(const d of ds){const g=key(d);if(!g)continue;b.dlcs=[...new Set([...(b.dlcs||[]),d.replace(/^[^:]+: /,'')])];if(user[g.key]&&!user[b.key])user[b.key]=user[g.key];drop(g)}});
"Epic Seven;Girls' Frontline;Arknights;Azur Lane;Fate/Grand Order;Raid: Shadow Legends;Summoners War;AFK Arena;Clash Royale;Clash of Clans;Brawl Stars;Candy Crush Saga;Subway Surfers;PUBG Mobile;Call of Duty: Mobile;Free Fire;Mobile Legends: Bang Bang;Honor of Kings;Pokémon GO".split(';').forEach(n=>{const g=key(n);g&&!own(g)&&drop(g)});
const seenN=new Map();for(const g of[...games]){const k=N(g.name).replace(/ iii\b/g,' 3').replace(/ ii\b/g,' 2').replace(/ /g,''),o=seenN.get(k);if(!o)seenN.set(k,g);else if(!(g.y&&o.y&&g.y!==o.y))drop(own(g)&&!own(o)?o:g)}

/* صورة تلقائية للعبة بلا غلاف */
let CV={};try{CV=JSON.parse(localStorage.sp_cov||'{}')}catch(e){}for(const g of games)if(!g.cover&&CV[g.key])g.cover=CV[g.key];
const open3=openGame;openGame=async function(g){open3(g);if(g.cover)return;try{const j=await(await fetch('https://en.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&gsrsearch='+encodeURIComponent(g.name+' video game'))).json(),w=Object.values(j.query.pages)[0],a=N(w.title.replace(/\(.*\)/,'')).trim(),n=N(g.name);if(!w.thumbnail||a!==n)return;g.cover=CV[g.key]=w.thumbnail.source;try{localStorage.sp_cov=JSON.stringify(CV)}catch(e){}refreshKeep();if(cur===g){const box=document.querySelector('#modal .mc, #modal .cover');if(box){box.style.background=`url("${g.cover}") center/cover`;box.style.color='transparent'}}}catch(e){}};

/* حالة اللعب: أزرار بدل القائمة */
const open4=openGame;openGame=function(g){open4(g);const f=$('fs');if(!f)return;const row=document.createElement('div');row.className='spf';
 const paint=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===f.value));
 [...f.options].forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.text;b.dataset.v=o.value;b.onclick=()=>{f.value=o.value;f.dispatchEvent(new Event('change',{bubbles:true}));paint()};row.append(b)});
 f.after(row);f.style.display='none';paint();const own_=$('fo')?.closest('label');own_&&(own_.style.display='none')};
/* طريقة اللعب التعاوني (قائمة يدوية) */
const CO={both:'It Takes Two;Split Fiction;A Way Out;Cuphead;Stardew Valley;Terraria;Portal 2;Borderlands 2;Borderlands 3;Diablo III;Diablo IV;Overcooked! 2;Unravel Two;Minecraft;Divinity: Original Sin 2;Baldur\'s Gate 3;Rocket League;Fall Guys;Children of Morta;Castle Crashers;Gears 5;Halo: The Master Chief Collection;Resident Evil 5;Far Cry 5',
online:'Elden Ring;Monster Hunter: World;Monster Hunter Rise;Monster Hunter Wilds;Sea of Thieves;Deep Rock Galactic;Helldivers 2;Phasmophobia;Lethal Company;R.E.P.O.;PEAK;Valheim;Grounded;Raft;The Forest;Sons of the Forest;Destiny 2;Warframe;Back 4 Blood;Dying Light 2;Left 4 Dead 2',
local:'Unpacking;Moving Out;Rayman Legends;Super Mario 3D World;Sackboy: A Big Adventure;Streets of Rage 4;Broforce'};
const coop=g=>{for(const[k,l]of Object.entries(CO))if(l.split(';').some(n=>N(n)===N(g.name)))return k};
const TXT={both:'تعاوني محلي (على الجهاز نفسه) وأونلاين',online:'تعاوني أونلاين',local:'تعاوني محلي على الجهاز نفسه'};
const open2=openGame;openGame=function(g){open2(g);const c=coop(g),el=document.querySelector('#modal .dt');el&&el.insertAdjacentHTML('beforeend',`<div class="pm"><b>🎮 طريقة اللعب:</b> ${c?TXT[c]:/أونلاين|جماعية/.test(g.genre||'')?'أونلاين':'لا توجد معلومة مؤكدة عن اللعب الجماعي'}</div>`)};

/* فلاتر مرتبة، واحد فقط في كل مرة */
const has_=re=>g=>re.test(g.genre+' '+g.name);
const F=[['الكل',null],['👥 تعاوني',g=>!!coop(g)],['🛋️ Co-op محلي',g=>['local','both'].includes(coop(g))],['🌐 Co-op أونلاين',g=>['online','both'].includes(coop(g))],['رعب',has_(/رعب/)],['RPG',has_(/RPG|تقمص|أدوار/i)],['مغامرة وأكشن',has_(/أكشن|مغامر/)],['ألغاز',has_(/ألغاز/)],['رياضة وسباق',has_(/رياض|سباق/)],['إندي',has_(/إندي|مستقل/)],['🎉 بارتي',g=>!!g.party],['🔎 تحقيق وجريمة',g=>!!g.crime||/تحقيق|جريمة/.test(g.genre)]];
let pick=null;const xf0=XF;XF=g=>xf0(g)&&(!pick||pick(g));
const bar=document.createElement('div');bar.className='spf';
F.forEach(([t],i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.i=i;if(!i)b.className='on';bar.append(b)});
const mark=i=>bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
const sels=()=>['fSeries','fGenre','fPub','fStatus','fEra','fPlat','fTxt'].map($).filter(Boolean);
bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;sels().forEach(x=>x.value='');const i=+b.dataset.i;pick=F[i][1];mark(i);$('q').value='';draw()};
document.addEventListener('change',e=>{const l=sels();if(!l.includes(e.target))return;l.forEach(x=>x!==e.target&&(x.value=''));pick=null;mark(e.target.value?-1:0)},true);
const sec=$('chips').closest('.fp-sec');sec.style.display='none';sec.before(bar);
const fs=document.createElement('style');fs.textContent=`.ov{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#07080bfa!important}html:has(.ov.show) .grid .game{scale:1!important;translate:none!important;transition:none!important}#tot{display:none}
.spf{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.spf button{padding:8px 14px;border-radius:99px;border:1px solid #fff2;background:#ffffff0a;color:inherit;font:inherit;font-size:14px;cursor:pointer}.spf button.on{background:var(--ac);border-color:var(--ac);color:#111}
.sels{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;overflow:visible!important}
@media(min-width:900px){.spp{max-height:80vh!important;overflow-y:auto!important}}`;document.head.append(fs);sec.parentElement.classList.add('spp');
const openZ=openGame;openGame=function(g){if(!isOpen())pos=scrollY;const r=$('gvrec'),kids=r&&[...r.childNodes],h=r&&r.hidden;openZ(g);if(r){r.replaceChildren(...kids);r.hidden=h}};
const draw0=draw;draw=function(){if(!isOpen())draw0.apply(this,arguments)};

/* ألعبها لاحقاً + اقتراحات حسب ذوقك */
const rec=$('mSug');
function suggest(){const w={},why={};for(const g of games){const u=U(g);let s=(u.owned?1:0)+(has(g,'later')?1.5:0)+(st(g)==='تم التختيم'?1:0);let r=+(u.final||u.rating)||0;if(r){if(r<=5)r*=2;s+=(r-6)/1.5}if(!s)continue;for(const[k,f]of[[g.series,3],[g.genre,1],[g.developer||g.publisher,1]])if(k){w[k]=(w[k]||0)+s*f;if(s>0&&(!why[k]||s>why[k][0]))why[k]=[s,g.name]}}
 const top=games.filter(g=>!U(g).owned&&!has(g,'later')&&st(g)==='لم أبدأ').map(g=>{const ks=[g.series,g.genre,g.developer||g.publisher].filter(Boolean);return[ks.reduce((a,k,i)=>a+Math.min(w[k]||0,i===1?6:12),0),g,ks.find(k=>why[k])]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);
 const per={},out=[];for(const x of top){const k=x[1].series||x[1].key;if((per[k]=(per[k]||0)+1)<=2)out.push(x);if(out.length===12)break}
 rec.innerHTML=out.length?`<h3>✨ مقترحة لك</h3><div class="grid">${out.map(([,g,k])=>`<div>${cardHtml(g,false)}<small>${why[k]?'لأنك اهتممت بـ '+esc(why[k][1]):''}</small></div>`).join('')}</div>`:'<p>أضف ألعاباً أو قيّمها لتظهر لك اقتراحات.</p>'}
rec.onclick=e=>{const c=e.target.closest('.game');c&&openGame(byKey.get(c.dataset.k))};
sugMine=suggest;const mine0=drawMine;drawMine=function(){if(isOpen()){dirty=true;return}mine0.apply(this,arguments)};
drawMine();
const fx=document.createElement('style');fx.textContent=`.game,.game:hover,.game:active,.grid .game{transform:none!important;animation:none!important;scale:1!important}
@media(hover:hover){.grid .game:hover{translate:0 -4px}}.game .cover img{animation:none!important;transition:none!important}`;document.head.append(fx);
refresh();
})();
