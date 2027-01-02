document.querySelectorAll('.theme-toggle').forEach(button=>{button.addEventListener('click',()=>{document.body.classList.toggle('dark');button.textContent=document.body.classList.contains('dark')?'☀':'☾';});});
async function loadGameData(){const response=await fetch('data/games.json');if(!response.ok)throw new Error('Could not load games.json');return response.json();}
function createGameCard(game){const card=document.createElement('a');card.className='game-card';card.href=`game.html?id=${encodeURIComponent(game.id)}`;const cover=document.createElement('div');cover.className='game-cover';if(game.coverImage){const image=document.createElement('img');image.src=game.coverImage;image.alt=game.name;image.loading='lazy';image.decoding='async';cover.append(image);}else{const placeholder=document.createElement('div');placeholder.className='cover-placeholder';placeholder.textContent=game.name;cover.append(placeholder);}const info=document.createElement('div');info.className='game-info';const title=document.createElement('h3');title.textContent=game.name;const genre=document.createElement('span');genre.textContent=game.genre||'Uncategorised';info.append(title,genre);card.append(cover,info);return card;}
(async()=>{const mobileTarget=document.querySelector('#mobile-game-grid');const pcTarget=document.querySelector('#pc-game-grid');const stats=document.querySelector('.stats-strip');if(!mobileTarget&&!pcTarget&&!stats)return;try{const games=await loadGameData();const hasPlatform=(game,platform)=>Array.isArray(game.platforms)&&game.platforms.some(value=>{const normalized=String(value).trim().toLowerCase();return normalized===platform||(platform==='mobile'&&normalized==='android');});const renderPlatform=(target,platform,label)=>{if(!target)return;const matching=games.filter(game=>hasPlatform(game,platform));if(!matching.length){target.innerHTML='<p class="empty">No '+label+' games added yet.</p>';return;}matching.forEach(game=>target.append(createGameCard(game)));};renderPlatform(mobileTarget,'mobile','Mobile');renderPlatform(pcTarget,'pc','PC');if(stats){const genres=new Set(games.flatMap(game=>Array.isArray(game.genre)?game.genre.map(value=>String(value).trim()).filter(Boolean):String(game.genre||'').split(',').map(value=>value.trim()).filter(Boolean)));const platforms=new Set(games.flatMap(game=>Array.isArray(game.platforms)?game.platforms:[]).map(value=>String(value).trim().toLowerCase()).filter(Boolean));document.querySelector('#stat-games').textContent=String(games.length).padStart(2,'0');document.querySelector('#stat-genres').textContent=String(genres.size).padStart(2,'0');document.querySelector('#stat-platforms').textContent=String(platforms.size).padStart(2,'0');}}catch(error){[mobileTarget,pcTarget].filter(Boolean).forEach(target=>target.innerHTML='<p class="empty">Games could not be loaded.</p>');if(stats)stats.querySelectorAll('strong').forEach(item=>item.textContent='—');console.error(error);}})();

/* FITBOY background sound + shared navigation controls */
(()=>{
  const navbars=document.querySelectorAll('.navbar');
  navbars.forEach(navbar=>{
    const theme=navbar.querySelector('.theme-toggle');
    if(!theme||navbar.querySelector('.navbar-actions'))return;
    const actions=document.createElement('div');
    actions.className='navbar-actions';
    navbar.insertBefore(actions,theme);
    actions.append(theme);
    const music=document.createElement('button');
    music.type='button';
    music.className='music-toggle';
    music.innerHTML='<span aria-hidden="true">♫</span><i class="music-eq" aria-hidden="true"><b></b><b></b><b></b></i>';
    music.setAttribute('aria-label','Turn background music on');
    music.setAttribute('aria-pressed','false');
    music.title='Background music';
    actions.append(music);

    const audio=new Audio('music/fitboy-theme.mp3');
    audio.loop=true;
    audio.preload='auto';
    audio.volume=0.35;
    let enabled=localStorage.getItem('fitboy-music')!=='off';

    function updateButton(){
      const isPlaying=enabled&&!audio.paused&&!audio.muted;
      music.classList.toggle('is-playing',isPlaying);
      music.setAttribute('aria-pressed',String(isPlaying));
      music.setAttribute('aria-label',isPlaying?'Mute background music':'Play background music');
      music.title=isPlaying?'Mute background music':'Play background music';
    }
    async function startMusic(){
      enabled=true;
      audio.muted=false;
      try{
        await audio.play();
        localStorage.setItem('fitboy-music','on');
      }catch(error){
        // Browsers may block autoplay until the visitor interacts with the page.
      }
      updateButton();
    }
    function stopMusic(){
      enabled=false;
      audio.pause();
      localStorage.setItem('fitboy-music','off');
      updateButton();
    }
    music.addEventListener('click',()=>{
      if(enabled&&!audio.paused){stopMusic();return;}
      startMusic();
    });
    audio.addEventListener('play',updateButton);
    audio.addEventListener('pause',updateButton);
    audio.addEventListener('error',updateButton);
    updateButton();
    if(enabled){
      startMusic();
      const unlockOnGesture=(event)=>{
        if(event.target.closest('.music-toggle'))return;
        document.removeEventListener('pointerdown',unlockOnGesture);
        if(enabled&&audio.paused)startMusic();
      };
      document.addEventListener('pointerdown',unlockOnGesture,{passive:true});
    }
  });

  if(!document.querySelector('.back-to-top')){
    const topButton=document.createElement('button');
    topButton.className='back-to-top';
    topButton.type='button';
    topButton.setAttribute('aria-label','Back to top');
    topButton.title='Back to top';
    topButton.textContent='↑';
    document.body.append(topButton);
    const syncTopButton=()=>topButton.classList.toggle('visible',window.scrollY>420);
    window.addEventListener('scroll',syncTopButton,{passive:true});
    syncTopButton();
    topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  }
})();
