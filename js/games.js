const grid=document.querySelector('#games-grid');
const searchInput=document.querySelector('#game-search');
const categories=document.querySelector('#categories');
const emptyState=document.querySelector('#empty-state');

let allGames=[];
let activeGenre='All';
let activeSort='featured';

function getGameGenres(game){
  const value=game.genre;
  if(Array.isArray(value))return value.map(item=>String(item).trim()).filter(Boolean);
  return String(value||'').split(',').map(item=>item.trim()).filter(Boolean);
}

function makeGameCard(game){
  const card=document.createElement('a');
  card.className='game-card';
  card.href=`game.html?id=${encodeURIComponent(game.id)}`;

  const cover=document.createElement('div');
  cover.className='game-cover';

  if(game.coverImage){
    const image=document.createElement('img');
    image.src=game.coverImage;
    image.alt=game.name+' cover';
    image.loading='lazy';
    image.onerror=()=>{
      cover.replaceChildren();
      cover.classList.add('cover-placeholder');
      cover.textContent=game.name;
    };
    cover.append(image);
  }else{
    cover.classList.add('cover-placeholder');
    cover.textContent=game.name;
  }

  const info=document.createElement('div');
  info.className='game-info';
  const title=document.createElement('h3');
  title.textContent=game.name;
  const genre=document.createElement('span');
  genre.textContent=game.genre||'Uncategorised';
  info.append(title,genre);
  card.append(cover,info);
  return card;
}

function renderGenres(){
  if(!categories)return;
  categories.replaceChildren();
  const genres=['All',...new Set(allGames.flatMap(getGameGenres))];
  genres.forEach(genre=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='category-btn'+(activeGenre===genre?' active':'');
    button.textContent=genre;
    button.addEventListener('click',()=>{
      activeGenre=genre;
      const listSchema={
      '@context':'https://schema.org',
      '@type':'CollectionPage',
      name:'Games Library | FITBOY',
      url:window.location.origin+window.location.pathname,
      mainEntity:{
        '@type':'ItemList',
        itemListElement:allGames.map((game,index)=>({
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
    renderGenres();
      renderGames();
    });
    categories.append(button);
  });
}

function renderGames(){
  if(!grid)return;
  const query=(searchInput?.value||'').trim().toLowerCase();
  const filtered=allGames.filter(game=>{
    const matchesText=[game.name,game.genre,game.description].filter(Boolean).join(' ').toLowerCase().includes(query);
    const matchesGenre=activeGenre==='All'||getGameGenres(game).includes(activeGenre);
    return matchesText&&matchesGenre;
  });
  const sorted=[...filtered];
  if(activeSort==='az')sorted.sort((a,b)=>a.name.localeCompare(b.name));
  if(activeSort==='za')sorted.sort((a,b)=>b.name.localeCompare(a.name));
  if(activeSort==='newest'||activeSort==='oldest'){
    sorted.sort((a,b)=>{
      const dateA=Date.parse(a.releaseDate)||0;
      const dateB=Date.parse(b.releaseDate)||0;
      return activeSort==='newest'?dateB-dateA:dateA-dateB;
    });
  }

  grid.replaceChildren(...sorted.map(makeGameCard));
  const count=document.querySelector('#results-count');
  if(count)count.textContent=sorted.length===1?'1 GAME FOUND':sorted.length+' GAMES FOUND';
  if(emptyState)emptyState.hidden=sorted.length!==0;
}

(async()=>{
  if(!grid)return;
  try{
    allGames=await loadGameData();
    if(!Array.isArray(allGames))throw new Error('games.json must contain a JSON array');
    renderGenres();
    renderGames();
    searchInput?.addEventListener('input',renderGames);
    const sortSelect=document.querySelector('#game-sort');
    sortSelect?.addEventListener('change',()=>{
      activeSort=sortSelect.value;
      renderGames();
    });
  }catch(error){
    grid.replaceChildren();
    if(emptyState){
      emptyState.hidden=false;
      emptyState.textContent='Games could not be loaded. Check data/games.json and run the site with Live Server.';
    }
    console.error('FITBOY games loading error:',error);
  }
})();