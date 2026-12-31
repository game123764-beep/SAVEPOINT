(()=>{
const IC={later:['ألعبها لاحقاً','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2'],owned:['ألعابي','M7 7h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.7L15 14H9l-1.5 1.7A3 3 0 0 1 2 14v-2a5 5 0 0 1 5-5zM7 9.5v3M5.5 11h3M16 10h.01M18 12h.01']};
const WANT='أريد لعبها',has=(g,k)=>k==='later'?!!(U(g).later||st(g)===WANT):!!U(g)[k];
const flip=(g,k)=>{const on=!has(g,k);setU(g,k==='later'?{later:on,status:on&&st(g)==='لم أبدأ'?WANT:!on&&st(g)===WANT?'لم أبدأ':st(g)}:{[k]:on});if($('fs'))$('fs').value=st(g)};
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
 bar.onclick=e=>{e.stopPropagation();e.preventDefault();const b=e.target.closest('button');if(!b)return;const k=b.dataset.l;flip(g,k);if($('fo'))$('fo').checked=!!U(g).owned;paint();stats();drawMine()};
 paint();const h=document.querySelector('#modal .mh');h&&h.prepend(bar);
 const extra=(g.release?`<p><b>تاريخ الإصدار:</b> ${esc(g.release)}</p>`:'')+(g.dlcs?`<h3>الإضافات DLC</h3><ul>${g.dlcs.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:'');
 if(extra)document.querySelector('#modal .dt')?.insertAdjacentHTML('afterend',`<div class="xm">${extra}</div>`);
 const s=$('sv');if(s)s.style.display='none'};
const m=$('modal');m.addEventListener('input',save);m.addEventListener('change',e=>{save();if(e.target.id==='fc')$('sv')?.click()});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
document.addEventListener('click',e=>{const c=e.target.closest('#grid .game,#mGrid .game');if(c)pos={k:c.dataset.k,p:c.parentElement.id,top:c.getBoundingClientRect().top,y:scrollY,n:shown}},true);
let was=false;new MutationObserver(()=>{const now=$('ov').classList.contains('show');if(was&&!now){save();cur=null;if(pos){const s=pos;const back=()=>{while(s.p==='grid'&&shown<s.n&&shown<list.length)more();const c=document.querySelector(`#${s.p} .game[data-k="${CSS.escape(s.k)}"]`);scrollTo({top:c?scrollY+c.getBoundingClientRect().top-s.top:s.y,behavior:'instant'})};requestAnimationFrame(back);setTimeout(back,120);setTimeout(back,350)}}was=now}).observe($('ov'),{attributes:true,attributeFilter:['class']});
/* دفعة إندي و AA و AAA */
'Hades II,2025;Hollow Knight: Silksong,2025;Clair Obscur: Expedition 33,2025;Blue Prince,2025;Balatro,2024;Animal Well,2024;UFO 50,2024;Neva,2024;Hell is Us,2025;A Plague Tale: Requiem,2022;Banishers: Ghosts of New Eden,2024;Atomic Heart,2023;Kingdom Come: Deliverance II,2025;Death Stranding 2: On the Beach,2025;Ghost of Yotei,2025;ARC Raiders,2025;Mafia: The Old Country,2025'.split(';').forEach(x=>{const[n,y]=x.split(',');if(!key(n))put(n,+y)});

const n0=games.length;for(const[gen,l]of Object.entries({"إندي": "Ender Lilies;Ender Magnolia;Blasphemous 2;The Messenger;Sea of Solitude;Owlboy;Iconoclasts;Axiom Verge;Guacamelee!;Bastion;Transistor;Pyre;Carrion;Loop8;Unpacking;A Short Hike;Wandersong;Chicory;Eastward;CrossCode;Hyper Light Breaker;Death's Door;Moonlighter;Children of Morta;Skul: The Hero Slayer;Rogue Legacy 2;Spiritfall;Brotato;20 Minutes Till Dawn;Halls of Torment;Buckshot Roulette;Content Warning;Lethal Company;R.E.P.O.;PEAK;Schedule I;Webfishing;Liar's Bar;Supermarket Simulator;Cast n Chill;The Alters;Absolum;Shinobi: Art of Vengeance;Hotel Barcelona;Skate Story;Consume Me;Despelote;South of Midnight;Keeper;Herdling;Sword of the Sea;Bionic Bay;Deltarune;Once Human;Haste;Monster Train 2;Ball x Pit;CloverPit;Megabonk;Look Outside;No, I'm not a Human;Dispatch;The Drifter;Old Skies;Unbeatable;Angeline Era;Possessor(s);Mina the Hollower", "أكشن ومغامرة": "Wuchang: Fallen Feathers;The First Berserker: Khazan;AI Limit;Enotria: The Last Song;Flintlock: The Siege of Dawn;Unknown 9: Awakening;Deliver At All Costs;Lost Soul Aside;Cronos: The New Dawn;Tides of Annihilation;Phantom Blade Zero;Crimson Desert;Where Winds Meet;Wu-Tang: Rise of the Deceiver;Bleach: Rebirth of Souls;Captain Blood;Ninja Gaiden 2 Black;Ninja Gaiden: Ragebound;Tales of Kenzera: Zau;Flashback 2;Steelrising;Soulstice;Evil West;Forspoken;Wanted: Dead;Gungrave G.O.R.E;Valkyrie Elysium;The Thaumaturge;Still Wakes the Deep;Indika;Senua's Saga: Hellblade II;Karma: The Dark World", "RPG": "Avowed;The Blood of Dawnwalker;Tainted Grail: The Fall of Avalon;Atomfall;Fantasian Neo Dimension;Dragon Quest I & II HD-2D Remake;Octopath Traveler 0;Bravely Default II;The Legend of Heroes: Trails through Daybreak;Ys X: Nordics;Romancing SaGa 2: Revenge of the Seven;SaGa Emerald Beyond;Mandragora;The Age of Darkness;Drova: Forsaken Kin;Dread Delusion;Colony Ship;Underrail;Encased;Grim Dawn;Last Epoch;No Rest for the Wicked"}))for(const n of l.split(';'))if(!key(n))put(n,'',{genre:gen});for(const[gen,l]of Object.entries({"أكشن ومغامرة": "Sleeping Dogs;Mad Max;Prototype;Prototype 2;Infamous;Infamous 2;Infamous Second Son;Sunset Overdrive;Ryse: Son of Rome;The Order: 1886;Days Gone;Gravity Rush 2;Ico;Shadow of the Colossus;The Last Guardian;Okami;Bully;Manhunt;The Warriors;Max Payne 3;Spec Ops: The Line;Binary Domain;Vanquish;Bulletstorm;Brütal Legend;Psychonauts 2;Kena: Bridge of Spirits;Sifu;Stray;Trek to Yomi;Ghostrunner;Ghostrunner 2;Scarlet Nexus;Code Vein;Wanted: Dead;Wo Long: Fallen Dynasty;Rise of the Ronin;Stellar Blade;Black Myth: Wukong;Lies of P;Enslaved: Odyssey to the West;Remember Me;Onimusha: Warlords;Dino Crisis;Viewtiful Joe;God Hand;Killer7;MadWorld;Lollipop Chainsaw;Shadows of the Damned", "RPG": "Vampyr;GreedFall;The Technomancer;Kingdoms of Amalur: Reckoning;Two Worlds II;Risen;Gothic;Arcanum;Planescape: Torment;Neverwinter Nights;Jade Empire;Tyranny;Pillars of Eternity;Pathfinder: Kingmaker;Wasteland 3;Atom RPG;Solasta: Crown of the Magister;Outward;ELEX;Sea of Stars;Chained Echoes;Octopath Traveler II;Triangle Strategy;Eiyuden Chronicle: Hundred Heroes;Unicorn Overlord;Metaphor: ReFantazio;Visions of Mana;Xenogears;Chrono Cross;Vagrant Story;Legend of Dragoon;Grandia;Suikoden II;Skies of Arcadia", "إندي": "Celeste;Hollow Knight;Dead Cells;Hades;Cuphead;Undertale;Outer Wilds;Disco Elysium;Return of the Obra Dinn;Papers, Please;Inside;Limbo;Braid;Fez;Journey;Firewatch;What Remains of Edith Finch;Oxenfree;Night in the Woods;Spiritfarer;Gris;Tunic;Cult of the Lamb;Vampire Survivors;Dave the Diver;Cocoon;Viewfinder;Dredge;Pizza Tower;Hyper Light Drifter;Katana Zero;Hotline Miami;Enter the Gungeon;The Binding of Isaac;Slay the Spire;Into the Breach;FTL: Faster Than Light;Stardew Valley;Terraria;Subnautica;The Long Dark;Frostpunk;This War of Mine;Darkest Dungeon;Ori and the Blind Forest;Blasphemous;Nine Sols;Lorelei and the Laser Eyes;Thank Goodness You\\'re Here!;Mouthwashing;Signalis;Norco;Citizen Sleeper;Pentiment;Inscryption;Loop Hero;Noita;Rain World", "رعب": "Layers of Fear;Visage;MADiSON;The Medium;Observer;SOMA;Amnesia: The Dark Descent;Outlast;Outlast 2;The Mortuary Assistant;Crow Country;Condemned: Criminal Origins;Siren;Haunting Ground;Rule of Rose", "استراتيجية ومحاكاة": "Age of Empires IV;Company of Heroes 3;StarCraft II;Warcraft III;Command & Conquer: Red Alert 2;Cities: Skylines;Planet Coaster;Two Point Hospital;RimWorld;Factorio;Satisfactory;Manor Lords;Against the Storm;Total War: Warhammer III;XCOM 2"}))for(const n of l.split(';'))if(!key(n))put(n,'',{genre:gen});console.log('added',games.length-n0);

/* تجهيز الصور قبل فتح البطاقة */
let ht;const seen=new Set();document.addEventListener('pointerover',e=>{const c=e.target.closest('.game');clearTimeout(ht);if(!c||seen.has(c.dataset.k))return;ht=setTimeout(()=>{seen.add(c.dataset.k);const g=byKey.get(c.dataset.k);g&&steamFind(g).catch(()=>{})},250)});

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
/* طريقة اللعب التعاوني (قائمة يدوية) */
const CO={both:'It Takes Two;Split Fiction;A Way Out;Cuphead;Stardew Valley;Terraria;Portal 2;Borderlands 2;Borderlands 3;Diablo III;Diablo IV;Overcooked! 2;Unravel Two;Minecraft;Divinity: Original Sin 2;Baldur\'s Gate 3;Rocket League;Fall Guys;Children of Morta;Castle Crashers;Gears 5;Halo: The Master Chief Collection;Resident Evil 5;Far Cry 5',
online:'Elden Ring;Monster Hunter: World;Monster Hunter Rise;Monster Hunter Wilds;Sea of Thieves;Deep Rock Galactic;Helldivers 2;Phasmophobia;Lethal Company;R.E.P.O.;PEAK;Valheim;Grounded;Raft;The Forest;Sons of the Forest;Destiny 2;Warframe;Back 4 Blood;Dying Light 2;Left 4 Dead 2',
local:'Unpacking;Moving Out;Rayman Legends;Super Mario 3D World;Sackboy: A Big Adventure;Streets of Rage 4;Broforce'};
const coop=g=>{for(const[k,l]of Object.entries(CO))if(l.split(';').some(n=>N(n)===N(g.name)))return k};
const TXT={both:'تعاوني محلي (على الجهاز نفسه) وأونلاين',online:'تعاوني أونلاين',local:'تعاوني محلي على الجهاز نفسه'};
const open2=openGame;openGame=function(g){open2(g);const c=coop(g),el=document.querySelector('#modal .dt');el&&el.insertAdjacentHTML('beforeend',`<div class="pm"><b>🎮 طريقة اللعب:</b> ${c?TXT[c]:isOnline(g)?'أونلاين':'لا توجد معلومة مؤكدة عن اللعب الجماعي'}</div>`)};

/* فلاتر مرتبة، واحد فقط في كل مرة */
const has_=re=>g=>re.test(g.genre+' '+g.name);
const F=[['الكل',null],['👥 تعاوني',g=>!!coop(g)],['🛋️ Co-op محلي',g=>['local','both'].includes(coop(g))],['🌐 Co-op أونلاين',g=>['online','both'].includes(coop(g))],['رعب',has_(/رعب/)],['RPG',has_(/RPG|تقمص|أدوار/i)],['مغامرة وأكشن',has_(/أكشن|مغامر/)],['ألغاز',has_(/ألغاز/)],['رياضة وسباق',has_(/رياض|سباق/)],['إندي',has_(/إندي|مستقل/)]];
let pick=null;const xf0=XF;XF=g=>xf0(g)&&(!pick||pick(g));
const bar=document.createElement('div');bar.className='spf';
F.forEach(([t],i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.i=i;if(!i)b.className='on';bar.append(b)});
const mark=i=>bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
const sels=()=>['fSeries','fGenre','fPub','fStatus','fEra','fPlat','fTxt'].map($).filter(Boolean);
bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;sels().forEach(x=>x.value='');const i=+b.dataset.i;pick=F[i][1];mark(i);draw()};
document.addEventListener('change',e=>{const l=sels();if(!l.includes(e.target))return;l.forEach(x=>x!==e.target&&(x.value=''));pick=null;mark(e.target.value?-1:0)},true);
const sec=$('chips').closest('.fp-sec');sec.style.display='none';sec.before(bar);
const fs=document.createElement('style');fs.textContent=`#tot{display:none}
.spf{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.spf button{padding:8px 14px;border-radius:99px;border:1px solid #fff2;background:#ffffff0a;color:inherit;font:inherit;font-size:14px;cursor:pointer}.spf button.on{background:var(--ac);border-color:var(--ac);color:#111}
.sels{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;overflow:visible!important}
@media(min-width:900px){.spp{max-height:80vh!important;overflow-y:auto!important}}`;document.head.append(fs);sec.parentElement.classList.add('spp');
refresh();
})();
