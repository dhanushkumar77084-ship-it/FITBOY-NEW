const grid=document.querySelector('#games-grid');
const searchInput=document.querySelector('#game-search');
const categories=document.querySelector('#categories');
const emptyState=document.querySelector('#empty-state');

let allGames=[];
let activeGenre='All';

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
  const genres=['All',...new Set(allGames.map(game=>game.genre).filter(Boolean))];
  genres.forEach(genre=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='category-btn'+(activeGenre===genre?' active':'');
    button.textContent=genre;
    button.addEventListener('click',()=>{
      activeGenre=genre;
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
    const matchesGenre=activeGenre==='All'||game.genre===activeGenre;
    return matchesText&&matchesGenre;
  });

  grid.replaceChildren(...filtered.map(makeGameCard));
  if(emptyState)emptyState.hidden=filtered.length!==0;
}

(async()=>{
  if(!grid)return;
  try{
    allGames=await loadGameData();
    if(!Array.isArray(allGames))throw new Error('games.json must contain a JSON array');
    renderGenres();
    renderGames();
    searchInput?.addEventListener('input',renderGames);
  }catch(error){
    grid.replaceChildren();
    if(emptyState){
      emptyState.hidden=false;
      emptyState.textContent='Games could not be loaded. Check data/games.json and run the site with Live Server.';
    }
    console.error('FITBOY games loading error:',error);
  }
})();