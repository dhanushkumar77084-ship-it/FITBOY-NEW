document.querySelectorAll('.theme-toggle').forEach(button=>{button.addEventListener('click',()=>{document.body.classList.toggle('dark');button.textContent=document.body.classList.contains('dark')?'☀':'☾';});});
async function loadGameData(){const response=await fetch('data/games.json');if(!response.ok)throw new Error('Could not load games.json');return response.json();}
function createGameCard(game){const card=document.createElement('a');card.className='game-card';card.href=`game.html?id=${encodeURIComponent(game.id)}`;const cover=document.createElement('div');cover.className='game-cover';if(game.coverImage){const image=document.createElement('img');image.src=game.coverImage;image.alt=game.name;cover.append(image);}else{const placeholder=document.createElement('div');placeholder.className='cover-placeholder';placeholder.textContent=game.name;cover.append(placeholder);}const info=document.createElement('div');info.className='game-info';const title=document.createElement('h3');title.textContent=game.name;const genre=document.createElement('span');genre.textContent=game.genre||'Uncategorised';info.append(title,genre);card.append(cover,info);return card;}
(async()=>{const target=document.querySelector('#featured-games');const stats=document.querySelector('.stats-strip');if(!target&&!stats)return;try{const games=await loadGameData();if(target){games.slice(0,4).forEach(game=>target.append(createGameCard(game)));if(!games.length)target.innerHTML='<p class="empty">No games added yet.</p>';}if(stats){const genres=new Set(games.map(game=>game.genre).filter(Boolean));const platforms=new Set(games.flatMap(game=>Array.isArray(game.platforms)?game.platforms:[]));document.querySelector('#stat-games').textContent=String(games.length).padStart(2,'0');document.querySelector('#stat-genres').textContent=String(genres.size).padStart(2,'0');document.querySelector('#stat-platforms').textContent=String(platforms.size).padStart(2,'0');}}catch(error){if(target)target.innerHTML='<p class="empty">Games could not be loaded.</p>';if(stats)stats.querySelectorAll('strong').forEach(item=>item.textContent='—');console.error(error);}})();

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

    let audioContext=null;
    let master=null;
    let notesTimer=null;
    let chordTimer=null;
    let noteIndex=0;
    let enabled=localStorage.getItem('fitboy-music')!=='off';
    const melody=[261.63,329.63,392,329.63,293.66,349.23,440,349.23,246.94,311.13,369.99,311.13];
    const chords=[[130.81,164.81,196],[146.83,174.61,220],[110,138.59,164.81],[123.47,155.56,185]];
    let chordIndex=0;

    function playNote(){
      if(!audioContext||!master||audioContext.state!=='running')return;
      const now=audioContext.currentTime;
      const osc=audioContext.createOscillator();
      const gain=audioContext.createGain();
      osc.type='sine';
      osc.frequency.value=melody[noteIndex%melody.length];
      gain.gain.setValueAtTime(0.0001,now);
      gain.gain.exponentialRampToValueAtTime(0.025,now+0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001,now+0.42);
      osc.connect(gain);gain.connect(master);
      osc.start(now);osc.stop(now+0.44);
      noteIndex++;
    }
    function setChord(){
      if(!audioContext||!master||audioContext.state!=='running')return;
      const now=audioContext.currentTime;
      const chord=chords[chordIndex%chords.length];
      chord.forEach((frequency,index)=>{
        const osc=audioContext.createOscillator();
        const gain=audioContext.createGain();
        osc.type=index===1?'triangle':'sine';
        osc.frequency.value=frequency/2;
        gain.gain.setValueAtTime(0.0001,now);
        gain.gain.linearRampToValueAtTime(0.008,now+1.2);
        gain.gain.setValueAtTime(0.008,now+6.4);
        gain.gain.linearRampToValueAtTime(0.0001,now+7.8);
        osc.connect(gain);gain.connect(master);
        osc.start(now);osc.stop(now+7.85);
      });
      chordIndex++;
    }
    function updateButton(){
      const isPlaying=enabled&&audioContext?.state==='running';
      music.classList.toggle('is-playing',isPlaying);
      music.setAttribute('aria-pressed',String(isPlaying));
      music.setAttribute('aria-label',isPlaying?'Mute background music':'Play background music');
      music.title=isPlaying?'Mute background music':'Play background music';
    }
    async function startMusic(){
      try{
        const AudioCtx=window.AudioContext||window.webkitAudioContext;
        if(!AudioCtx)return;
        if(!audioContext){
          audioContext=new AudioCtx();
          master=audioContext.createGain();
          master.gain.value=0.42;
          master.connect(audioContext.destination);
        }
        await audioContext.resume();
        if(notesTimer)clearInterval(notesTimer);
        if(chordTimer)clearInterval(chordTimer);
        playNote();setChord();
        notesTimer=setInterval(playNote,520);
        chordTimer=setInterval(setChord,8000);
        enabled=true;
        localStorage.setItem('fitboy-music','on');
        updateButton();
      }catch(error){
        updateButton();
      }
    }
    function stopMusic(){
      enabled=false;
      localStorage.setItem('fitboy-music','off');
      if(notesTimer)clearInterval(notesTimer);
      if(chordTimer)clearInterval(chordTimer);
      if(audioContext&&audioContext.state==='running')audioContext.suspend();
      updateButton();
    }
    music.addEventListener('click',()=>{
      if(enabled&&audioContext?.state==='running'){stopMusic();return;}
      startMusic();
    });
    updateButton();
    if(enabled){
      startMusic();
      const unlockOnGesture=(event)=>{
        if(event.target.closest('.music-toggle'))return;
        document.removeEventListener('pointerdown',unlockOnGesture);
        if(enabled&&audioContext&&audioContext.state!=='running')startMusic();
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
