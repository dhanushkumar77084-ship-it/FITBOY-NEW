(()=>{
const params=new URLSearchParams(window.location.search);
const platform=(params.get('type')||'').trim().toLowerCase();
const allowed=['mobile','pc'];
const title=document.querySelector('#platform-title');
const eyebrow=document.querySelector('#platform-eyebrow');
const description=document.querySelector('#platform-description');
const grid=document.querySelector('#platform-games-grid');
const empty=document.querySelector('#platform-empty');
if(!allowed.includes(platform)){title.textContent='Platform not found';description.textContent='Please return home and choose Mobile or PC.';empty.hidden=false;empty.textContent='Invalid platform selection.';return;}
const label=platform==='mobile'?'Mobile':'PC';
document.title=label+' Games — FITBOY';
const platformDescription='Browse '+label+' games on FITBOY. Explore titles and check game information by platform.';
const descriptionMeta=document.head.querySelector('meta[name="description"]');
if(descriptionMeta)descriptionMeta.content=platformDescription;
const canonical=document.head.querySelector('link[rel="canonical"]');
if(canonical)canonical.href=window.location.origin+window.location.pathname+'?type='+platform;
const ogTitle=document.head.querySelector('meta[property="og:title"]');
if(ogTitle)ogTitle.content=label+' Games | FITBOY';
const ogDescription=document.head.querySelector('meta[property="og:description"]');
if(ogDescription)ogDescription.content=platformDescription;
const ogUrl=document.head.querySelector('meta[property="og:url"]');
if(ogUrl)ogUrl.content=window.location.origin+window.location.pathname+'?type='+platform;
title.textContent=label+' Games.';
eyebrow.textContent=label.toUpperCase()+' COLLECTION';
description.textContent='Explore games available for '+label+'.';
(async()=>{
try{
const games=await loadGameData();
const matches=games.filter(game=>Array.isArray(game.platforms)&&game.platforms.some(value=>{const normalized=String(value).trim().toLowerCase();return normalized===platform||(platform==='mobile'&&normalized==='android');}));
const listSchema={
  '@context':'https://schema.org',
  '@type':'CollectionPage',
  name:label+' Games | FITBOY',
  url:window.location.origin+window.location.pathname+'?type='+platform,
  mainEntity:{
    '@type':'ItemList',
    itemListElement:matches.map((game,index)=>({
      '@type':'ListItem',
      position:index+1,
      name:game.name,
      url:window.location.origin+'/game.html?id='+encodeURIComponent(game.id)
    }))
  }
};
const schema=document.createElement('script');
schema.type='application/ld+json';
schema.textContent=JSON.stringify(listSchema);
document.head.append(schema);
if(matches.length){grid.replaceChildren(...matches.map(createGameCard));empty.hidden=true;}
else{grid.replaceChildren();empty.hidden=false;empty.textContent='No '+label+' games added yet. Check back soon!';}
}catch(error){grid.replaceChildren();empty.hidden=false;empty.textContent='Games could not be loaded. Please refresh the page.';console.error('FITBOY platform games error:',error);}
})();
})();