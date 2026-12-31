(()=>{
const css=document.createElement('style');css.textContent=`
.grid .game,.grid .game:hover,.grid .game.tilt{transform:none!important;transition:translate .22s ease,scale .22s ease,box-shadow .22s,border-color .22s!important}
.grid .game::after{display:none}.grid .game .cover img{transform:none!important}
@media(hover:hover){.grid .game:hover{translate:0 -6px;scale:1.02;box-shadow:0 16px 32px #000a}}
@media(min-width:1100px){.grid{grid-template-columns:repeat(auto-fill,minmax(205px,1fr))!important;gap:20px!important}#modal{max-width:1040px!important}}
.spb{display:flex;gap:8px;flex-wrap:wrap;margin:10px 16px}.spb button{width:52px;height:52px;border-radius:50%;border:1px solid #fff3;background:#ffffff0d;color:inherit;display:grid;place-items:center;cursor:pointer;transition:scale .15s,background .2s}.spb button:active{scale:.9}.spb button.on{background:var(--ac);color:#111}.spb svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.spb button.on[data-l=later] svg{fill:currentColor}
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
 const IC={later:['المفضلة','M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z'],owned:['ألعابي','M7 7h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.7L15 14H9l-1.500 1.700A3 3 0 0 1 2 14v-2a5 5 0 0 1 5-5zM7 9.500v3M5.500 11h3M16 10h.01M18 12h.01']};
 bar.innerHTML=Object.entries(IC).map(([k,[t,d]])=>`<button type="button" data-l="${k}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('');
 const paint=()=>bar.querySelectorAll('button').forEach(b=>{const on=!!U(g)[b.dataset.l];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 bar.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const k=b.dataset.l;setU(g,{[k]:!U(g)[k]});if($('fo'))$('fo').checked=!!U(g).owned;paint();stats();drawMine()};
 paint();const h=document.querySelector('#modal .mh');h&&h.after(bar);
 const extra=(g.release?`<p><b>تاريخ الإصدار:</b> ${esc(g.release)}</p>`:'')+(g.dlcs?`<h3>الإضافات DLC</h3><ul>${g.dlcs.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:'');
 if(extra)document.querySelector('#modal .dt')?.insertAdjacentHTML('afterend',`<div class="xm">${extra}</div>`);
 const s=$('sv');if(s)s.style.display='none'};
const m=$('modal');m.addEventListener('input',save);m.addEventListener('change',e=>{save();if(e.target.id==='fc')$('sv')?.click()});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
document.addEventListener('click',e=>{const c=e.target.closest('#grid .game,#mGrid .game');if(c)pos={k:c.dataset.k,p:c.parentElement.id,top:c.getBoundingClientRect().top,y:scrollY,n:shown}},true);
let was=false;new MutationObserver(()=>{const now=$('ov').classList.contains('show');if(was&&!now){save();cur=null;if(pos){const s=pos;const back=()=>{while(s.p==='grid'&&shown<s.n&&shown<list.length)more();const c=document.querySelector(`#${s.p} .game[data-k="${CSS.escape(s.k)}"]`);scrollTo({top:c?scrollY+c.getBoundingClientRect().top-s.top:s.y,behavior:'instant'})};requestAnimationFrame(back);setTimeout(back,120);setTimeout(back,350)}}was=now}).observe($('ov'),{attributes:true,attributeFilter:['class']});
/* دفعة إندي و AA و AAA */
'Hades II,2025;Hollow Knight: Silksong,2025;Clair Obscur: Expedition 33,2025;Blue Prince,2025;Balatro,2024;Animal Well,2024;UFO 50,2024;Neva,2024;Hell is Us,2025;A Plague Tale: Requiem,2022;Banishers: Ghosts of New Eden,2024;Atomic Heart,2023;Kingdom Come: Deliverance II,2025;Death Stranding 2: On the Beach,2025;Ghost of Yotei,2025;ARC Raiders,2025;Mafia: The Old Country,2025'.split(';').forEach(x=>{const[n,y]=x.split(',');if(!key(n))put(n,+y)});

/* تجهيز الصور قبل فتح البطاقة */
let ht;const seen=new Set();document.addEventListener('pointerover',e=>{const c=e.target.closest('.game');clearTimeout(ht);if(!c||seen.has(c.dataset.k))return;ht=setTimeout(()=>{seen.add(c.dataset.k);const g=byKey.get(c.dataset.k);g&&steamFind(g).catch(()=>{})},250)});

/* ملخص للألعاب الناقصة: الجملة الأولى فقط من ويكيبيديا العربية */
const open1=openGame;openGame=async function(g){open1(g);if(g.description)return;try{const u='https://ar.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=1&prop=extracts&exintro&explaintext&exsentences=1&gsrsearch='+encodeURIComponent(g.name+' لعبة فيديو');const j=await(await fetch(u)).json(),pg=Object.values(j.query.pages)[0];if(!/لعبة/.test(pg.extract))return;const t=N(pg.title),n=N(g.name);if(!t.includes(n)&&!n.includes(t))return;g.description=pg.extract;const el=document.querySelector('#modal .dt p');if(el&&cur===g)el.textContent=pg.extract}catch(e){}};
refresh();
})();
