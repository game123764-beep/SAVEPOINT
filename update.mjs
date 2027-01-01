import{writeFileSync}from'fs';
const{IGDB_ID:id,IGDB_SECRET:sec}=process.env;
const t=await(await fetch(`https://id.twitch.tv/oauth2/token?client_id=${id}&client_secret=${sec}&grant_type=client_credentials`,{method:'POST'})).json();
const q=async body=>{const r=await fetch('https://api.igdb.com/v4/games',{method:'POST',headers:{'Client-ID':id,Authorization:'Bearer '+t.access_token},body});if(!r.ok)throw new Error(await r.text());await new Promise(s=>setTimeout(s,300));return r.json()};
const F='fields name,summary,first_release_date,game_status,cover.image_id,collections.name,dlcs.name,expansions.name;';
const W='platforms=(6,48,49,130,167,169,508) & hypes>2 & game_type=(0,8,9)';
const old=Math.floor(Date.now()/1000)-180*86400;
const all=[];for(const c of[`first_release_date>${old}`,'first_release_date=null'])for(let o=0;o<3000;o+=500){const a=await q(`${F}where ${W} & ${c};sort id;limit 500;offset ${o};`);all.push(...a);if(a.length<500)break}
const games=all.filter(g=>g.game_status!==6).map(g=>{const d=g.first_release_date&&new Date(g.first_release_date*1000).toISOString().slice(0,10);return{name:g.name,date:d||'',year:d?+d.slice(0,4):'',summary:g.summary||'',cover:g.cover?`https://images.igdb.com/igdb/image/upload/t_cover_big/${g.cover.image_id}.jpg`:'',series:g.collections?.[0]?.name||'',dlcs:[...(g.dlcs||[]),...(g.expansions||[])].map(x=>x.name)}});
writeFileSync('upcoming.json',JSON.stringify({games,cancelled:all.filter(g=>g.game_status===6).map(g=>g.name)}));
console.log(games.length);
