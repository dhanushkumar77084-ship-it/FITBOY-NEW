(async()=>{
  const target=document.querySelector('#game-detail');
  if(!target)return;
  const id=new URLSearchParams(location.search).get('id');
  try{
    const games=await loadGameData();
    const game=games.find(item=>item.id===id);
    if(!game){
      target.innerHTML='<p class="empty">Game not found. <a href="games.html">Back to games</a></p>';
      return;
    }

    const layout=document.createElement('div');
    layout.className='detail-layout';

    const cover=document.createElement('div');
    cover.className='game-cover detail-cover';
    if(game.coverImage){
      const image=document.createElement('img');
      image.src=game.coverImage;
      image.alt=game.name+' cover';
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

    const copy=document.createElement('div');
    copy.className='detail-copy';
    const title=document.createElement('h1');
    title.textContent=game.name;
    const description=document.createElement('p');
    description.textContent=game.description||'Game information will be added soon.';
    const meta=document.createElement('div');
    meta.className='meta';

    [['Genre',game.genre],['Developer',game.developer],['Publisher',game.publisher],['Release Date',game.releaseDate],['Platforms',(game.platforms||[]).join(', ')]].forEach(([label,value])=>{
      if(!value)return;
      const item=document.createElement('div');
      const strong=document.createElement('strong');
      strong.textContent=label;
      const text=document.createElement('span');
      text.textContent=value;
      item.append(strong,text);
      meta.append(item);
    });
    copy.append(title,description,meta);

    if(Array.isArray(game.screenshots)&&game.screenshots.length){
      const heading=document.createElement('h2');
      heading.textContent='Screenshots';
      heading.style.margin='24px 0 12px';
      const gallery=document.createElement('div');
      gallery.className='game-grid';
      game.screenshots.forEach((url,index)=>{
        const image=document.createElement('img');
        image.src=url;
        image.alt=game.name+' screenshot '+(index+1);
        image.loading='lazy';
        image.style.width='100%';
        image.style.borderRadius='12px';
        gallery.append(image);
      });
      copy.append(heading,gallery);
    }

    const destination=game.gameUrl;
    if(destination){
      let validUrl=null;
      try{
        const parsed=new URL(destination);
        if(parsed.protocol==='https:'||parsed.protocol==='http:')validUrl=parsed.href;
      }catch(_error){}
      if(validUrl){
        const button=document.createElement('button');
        button.type='button';
        button.className='download-btn';
        button.textContent='DOWNLOAD';
        let remaining=10;
        let countdown=null;
        const progress=document.createElement('div');
        progress.className='download-progress';
        progress.setAttribute('role','timer');
        progress.setAttribute('aria-label','Download countdown');
        progress.innerHTML='<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30"></circle><circle class="progress-value" cx="36" cy="36" r="30"></circle></svg><strong>10</strong>';
        const number=progress.querySelector('strong');
        const ring=progress.querySelector('.progress-value');
        button.setAttribute('aria-label','Start download link countdown');
        button.addEventListener('pointermove',(event)=>{
          const bounds=button.getBoundingClientRect();
          button.style.setProperty('--pointer-x',((event.clientX-bounds.left)/bounds.width*100)+'%');
          button.style.setProperty('--pointer-y',((event.clientY-bounds.top)/bounds.height*100)+'%');
        });
        button.addEventListener('pointerdown',(event)=>{
          const bounds=button.getBoundingClientRect();
          const ripple=document.createElement('span');
          ripple.className='download-ripple';
          ripple.style.left=(event.clientX-bounds.left)+'px';
          ripple.style.top=(event.clientY-bounds.top)+'px';
          button.append(ripple);
          ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
        });
        button.addEventListener('click',()=>{
          if(button.dataset.ready==='true'){
            window.location.assign(validUrl);
            return;
          }
          if(countdown)return;
          progress.classList.add('visible');
          progress.setAttribute('aria-live','polite');
          copy.insertBefore(progress,button);
          button.disabled=true;
          button.dataset.loading='true';
          button.setAttribute('aria-label','Download link preparing. '+remaining+' seconds remaining');
          button.textContent='PREPARING LINK';
          countdown=window.setInterval(()=>{
            remaining-=1;
            const shown=Math.max(remaining,0);
            number.textContent=String(shown);
            progress.setAttribute('aria-label','Download link ready in '+shown+' seconds');
            button.setAttribute('aria-label','Download link preparing. '+shown+' seconds remaining');
            ring.style.strokeDashoffset=String(188.5-(188.5*(10-remaining)/10));
            if(remaining<=0){
              window.clearInterval(countdown);
              countdown=null;
              progress.classList.remove('visible');
              button.dataset.ready='true';
              button.dataset.loading='false';
              button.disabled=false;
              button.setAttribute('aria-label','Go to game content');
              button.textContent='GO TO CONTENT ↗';
            }
          },1000);
        });
        copy.append(button,progress);
        const note=document.createElement('p');
        note.className='download-note';
        note.textContent='Click DOWNLOAD, wait for the circular countdown, then click GO TO CONTENT.';
        copy.append(note);
      }else{
        const note=document.createElement('p');
        note.textContent='A valid game page URL is not available.';
        copy.append(note);
      }
    }else{
      const note=document.createElement('p');
      note.textContent='Game URL will be added soon.';
      copy.append(note);
    }

    layout.append(cover,copy);
    target.replaceChildren(layout);
  }catch(error){
    target.innerHTML='<p class="empty">Unable to load game details.</p>';
    console.error(error);
  }
})();