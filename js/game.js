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

    const destination=game.officialUrl||game.downloadUrl;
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
        button.addEventListener('click',()=>{
          if(button.dataset.ready==='true'){
            window.location.assign(validUrl);
            return;
          }
          if(countdown)return;
          button.disabled=true;
          button.textContent='PLEASE WAIT 10s';
          countdown=window.setInterval(()=>{
            remaining-=1;
            if(remaining>0){
              button.textContent='PLEASE WAIT '+remaining+'s';
            }else{
              window.clearInterval(countdown);
              countdown=null;
              button.dataset.ready='true';
              button.disabled=false;
              button.textContent='GO TO PAGE ↗';
            }
          },1000);
        });
        copy.append(button);
        const note=document.createElement('p');
        note.className='download-note';
        note.textContent='Click DOWNLOAD, wait 10 seconds, then click GO TO PAGE to continue to the official game page.';
        copy.append(note);
      }else{
        const note=document.createElement('p');
        note.textContent='A valid official game page URL is not available.';
        copy.append(note);
      }
    }else{
      const note=document.createElement('p');
      note.textContent='Official game page link will be added soon.';
      copy.append(note);
    }

    layout.append(cover,copy);
    target.replaceChildren(layout);
  }catch(error){
    target.innerHTML='<p class="empty">Unable to load game details.</p>';
    console.error(error);
  }
})();