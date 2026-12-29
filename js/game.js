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
      image.src=game.coverImage; image.alt=game.name+' cover';
      image.onerror=()=>{cover.replaceChildren();cover.classList.add('cover-placeholder');cover.textContent=game.name;};
      cover.append(image);
    }else{cover.classList.add('cover-placeholder');cover.textContent=game.name;}
    const copy=document.createElement('div'); copy.className='detail-copy';
    const title=document.createElement('h1'); title.textContent=game.name;
    const description=document.createElement('p'); description.textContent=game.description||'Game information will be added soon.';
    const meta=document.createElement('div'); meta.className='meta';
    [['Genre',game.genre],['Developer',game.developer],['Publisher',game.publisher],['Release Date',game.releaseDate],['Platforms',(game.platforms||[]).join(', ')]].forEach(([label,value])=>{
      if(!value)return; const item=document.createElement('div'); const strong=document.createElement('strong'); strong.textContent=label;
      const text=document.createElement('span'); text.textContent=value; item.append(strong,text); meta.append(item);
    });
    copy.append(title,description,meta);
    if(Array.isArray(game.screenshots)&&game.screenshots.length){
      const heading=document.createElement('h2'); heading.textContent='Screenshots'; heading.style.margin='24px 0 12px';
      const gallery=document.createElement('div'); gallery.className='game-grid';
      game.screenshots.forEach((url,index)=>{const image=document.createElement('img');image.src=url;image.alt=game.name+' screenshot '+(index+1);image.loading='lazy';image.style.width='100%';image.style.borderRadius='12px';gallery.append(image);});
      copy.append(heading,gallery);
    }
    const isAndroid=Array.isArray(game.platforms)&&game.platforms.some(platform=>String(platform).toLowerCase()==='android');
    const directLinks=game.gameUrl?[{label:'Direct Link',url:game.gameUrl}]:[];
    const parts=Array.isArray(game.downloadParts)?game.downloadParts.filter(part=>part&&typeof part.url==='string'&&part.url.trim()):[];
    const androidLinks=[
      ...(game.apkUrl?[{label:'Download APK',url:game.apkUrl}]:[]),
      ...(game.obbUrl?[{label:'Download OBB',url:game.obbUrl}]:[])
    ];
    const downloadSection=document.createElement('section');downloadSection.className='download-section';
    function addDownloadGroup(groupTitle,links){
      if(!links.length)return;
      const heading=document.createElement('h2');heading.textContent=groupTitle;downloadSection.append(heading);
      const list=document.createElement('div');list.className='download-parts';
      links.forEach((part,index)=>{
        let safeUrl=null;
        try{const parsed=new URL(part.url.trim());if(parsed.protocol==='https:'||parsed.protocol==='http:')safeUrl=parsed.href;}catch(_error){}
        if(!safeUrl)return;
        const item=document.createElement('div');item.className='download-part';
        const label=document.createElement('h3');label.textContent=part.label||(groupTitle==='Direct Download'?'Direct Link':'Part '+(index+1));
        const button=document.createElement('button');button.type='button';button.className='download-btn';button.textContent=part.label&&/^Download (APK|OBB)$/i.test(part.label)?part.label.toUpperCase():'DOWNLOAD';
        const progress=document.createElement('div');progress.className='download-progress';progress.setAttribute('role','timer');progress.setAttribute('aria-label','Download countdown');
        progress.innerHTML='<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30"></circle><circle class="progress-value" cx="36" cy="36" r="30"></circle></svg><strong>10</strong>';
        const number=progress.querySelector('strong'),ring=progress.querySelector('.progress-value');
        let remaining=10,timer=null;
        button.addEventListener('pointermove',event=>{const b=button.getBoundingClientRect();button.style.setProperty('--pointer-x',((event.clientX-b.left)/b.width*100)+'%');button.style.setProperty('--pointer-y',((event.clientY-b.top)/b.height*100)+'%');});
        button.addEventListener('pointerdown',event=>{const b=button.getBoundingClientRect();const ripple=document.createElement('span');ripple.className='download-ripple';ripple.style.left=(event.clientX-b.left)+'px';ripple.style.top=(event.clientY-b.top)+'px';button.append(ripple);ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});});
        button.addEventListener('click',()=>{
          if(button.dataset.ready==='true'){window.location.assign(safeUrl);return;}
          if(timer)return;
          progress.classList.add('visible');item.insertBefore(progress,button);
          button.disabled=true;button.dataset.loading='true';button.textContent='PREPARING LINK';
          button.setAttribute('aria-label',(part.label||'Download')+' preparing, 10 seconds remaining');
          timer=window.setInterval(()=>{
            remaining--;const shown=Math.max(remaining,0);number.textContent=String(shown);
            progress.setAttribute('aria-label','Download link ready in '+shown+' seconds');
            ring.style.strokeDashoffset=String(188.5-(188.5*(10-remaining)/10));
            if(remaining<=0){window.clearInterval(timer);timer=null;progress.classList.remove('visible');button.disabled=false;button.dataset.loading='false';button.dataset.ready='true';button.textContent='GO TO CONTENT ↗';button.setAttribute('aria-label','Go to '+(part.label||'download content'));}
          },1000);
        });
        item.append(label,button);list.append(item);
      });
      downloadSection.append(list);
    }
    if(isAndroid){
      addDownloadGroup('Download APK',androidLinks.filter(link=>link.label==='Download APK'));
      addDownloadGroup('Download OBB',androidLinks.filter(link=>link.label==='Download OBB'));
    }else{
      addDownloadGroup('Direct Download',directLinks);
      addDownloadGroup('Download Parts',parts);
    }
    if(downloadSection.children.length){
      const note=document.createElement('p');note.className='download-note';
      note.textContent=isAndroid?'APK and OBB downloads have separate buttons and independent countdowns.':'Direct link and each part have separate buttons and independent countdowns.';
      downloadSection.append(note);copy.append(downloadSection);
    }else{const note=document.createElement('p');note.textContent='Download links will be added soon.';copy.append(note);}
    layout.append(cover,copy);target.replaceChildren(layout);
  }catch(error){
    target.innerHTML='<p class="empty">Unable to load game details. Please refresh and try again.</p>';
    console.error('FITBOY game details error:',error);
  }
})();
