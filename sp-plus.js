(()=>{
const css=document.createElement('style');css.textContent=`
.grid .game,.grid .game:hover,.grid .game.tilt{transform:none!important;transition:translate .22s ease,scale .22s ease,box-shadow .22s,border-color .22s!important}
.grid .game::after{display:none}.grid .game .cover img{transform:none!important}
@media(hover:hover){.grid .game:hover{translate:0 -6px;scale:1.02;box-shadow:0 16px 32px #000a}}
@media(min-width:1100px){.grid{grid-template-columns:repeat(auto-fill,minmax(205px,1fr))!important;gap:20px!important}#modal{max-width:1040px!important}}
.spb{display:flex;gap:8px;flex-wrap:wrap;margin:10px 16px}.spb button{flex:1;min-width:140px}.spb .on{background:var(--ac);color:#111}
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
 const paint=()=>{const u=U(g);bar.innerHTML=[['owned','ألعابي'],['later','ألعبها لاحقاً'],['both','الاثنين']].map(([k,t])=>{const on=k==='both'?u.owned&&u.later:u[k];return`<button type="button" class="btn${on?' on':''}" data-l="${k}">${on?'✓ ':'+ '}${t}</button>`}).join('')};
 bar.onclick=e=>{e.stopPropagation();const k=e.target.dataset.l;if(!k)return;const u=U(g);
  const p=k==='both'?((u.owned&&u.later)?{owned:false,later:false}:{owned:true,later:true}):{[k]:!u[k]};
  setU(g,p);if($('fo'))$('fo').checked=!!U(g).owned;paint();stats();drawMine()};
 paint();const h=document.querySelector('#modal .mh');h&&h.after(bar);
 const extra=(g.release?`<p><b>تاريخ الإصدار:</b> ${esc(g.release)}</p>`:'')+(g.dlcs?`<h3>الإضافات DLC</h3><ul>${g.dlcs.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:'');
 if(extra)document.querySelector('#modal .dt')?.insertAdjacentHTML('afterend',`<div class="xm">${extra}</div>`);
 const s=$('sv');if(s)s.style.display='none'};
const m=$('modal');m.addEventListener('input',save);m.addEventListener('change',e=>{save();if(e.target.id==='fc')$('sv')?.click()});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
document.addEventListener('click',e=>{const c=e.target.closest('#grid .game,#mGrid .game');if(c)pos={k:c.dataset.k,p:c.parentElement.id,top:c.getBoundingClientRect().top,y:scrollY,n:shown}},true);
let was=false;new MutationObserver(()=>{const now=$('ov').classList.contains('show');if(was&&!now){save();cur=null;if(pos){const s=pos;const back=()=>{while(s.p==='grid'&&shown<s.n&&shown<list.length)more();const c=document.querySelector(`#${s.p} .game[data-k="${CSS.escape(s.k)}"]`);scrollTo({top:c?scrollY+c.getBoundingClientRect().top-s.top:s.y,behavior:'instant'})};requestAnimationFrame(back);setTimeout(back,120);setTimeout(back,350)}}was=now}).observe($('ov'),{attributes:true,attributeFilter:['class']});
refresh();
})();
