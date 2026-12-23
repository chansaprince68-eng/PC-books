'use strict';
(() => {
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const institutions=[
    ['ZICA','Zambia Institute of Chartered Accountants','Accounting','Professional accountancy, reporting guidance and membership.','https://www.zica.co.zm/'],
    ['BoZ','Bank of Zambia','Financial sector','Central banking, exchange rates and monetary information.','https://www.boz.zm/'],
    ['SEC','Securities and Exchange Commission Zambia','Financial sector','Capital market regulation and investor information.','https://www.seczambia.org.zm/about/'],
    ['ZICTA','Zambia Information and Communications Technology Authority','Business regulation','ICT and communications regulation, publications and services.','https://www.zicta.zm/'],
    ['ZRA','Zambia Revenue Authority','Tax and payroll','Tax information, filing guidance and Smart Invoice resources.','https://www.zra.org.zm/'],
    ['NAPSA','National Pension Scheme Authority','Tax and payroll','Pension contributions, registration and member services.','https://www.napsa.co.zm/'],
    ['NHIMA','National Health Insurance Management Authority','Tax and payroll','Health insurance scheme and employer information.','https://www.nhima.co.zm/'],
    ['ZIHRM','Zambia Institute of Human Resource Management','Human resources','HR professional development, membership and practice guidance.','https://www.zihrm.org.zm/'],
    ['PIA','Pensions and Insurance Authority','Financial sector','Pensions and insurance regulation and public guidance.','https://www.pia.org.zm/?page_id=10438'],
    ['PACRA','Patents and Companies Registration Agency','Business regulation','Business registration, company information and intellectual property.','https://www.pacra.org.zm/'],
    ['FIC','Financial Intelligence Centre','Financial sector','Public guidance and publications on financial intelligence.','https://www.fic.gov.zm/']
  ];
  const root=make('section',null,'page resources-page');root.id='page-resources';
  document.querySelector('.content').append(root);
  const nav=make('button',null,'nav-item');nav.dataset.page='resources';
  const symbol=make('span','▧','nav-symbol');nav.append(symbol,make('span','Zambia resources'));
  nav.onclick=()=>{page('resources');document.body.classList.remove('mobile-nav-open');};
  const group=make('details',null,'nav-group');group.open=true;group.append(make('summary','Resources'),nav);document.querySelector('.sidebar nav').append(group);
  const head=make('div',null,'page-heading'),intro=make('div');intro.append(make('p','Official websites','eyebrow'),make('h1','Zambia resource centre'),make('p','Find guidance and services from Zambian institutions.','muted'));head.append(intro);root.append(head);
  const media=window.PCeeResourceMedia||{};
  const carousels=[];
  function carousel(parent,interval,label,render){
    const frame=make('div',null,'resource-carousel'),viewport=make('div',null,'resource-carousel-view');
    const tools=make('div',null,'resource-carousel-controls'),prev=make('button','←'),next=make('button','→'),pause=make('button','Pause'),count=make('span','', 'resource-carousel-count');
    [prev,next,pause].forEach(b=>b.type='button');
    prev.setAttribute('aria-label','Previous '+label);next.setAttribute('aria-label','Next '+label);
    frame.setAttribute('aria-label',label);frame.setAttribute('role','region');
    tools.append(prev,count,next,pause);frame.append(viewport,tools);parent.append(frame);
    let entries=[],index=0,timer=null,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches,interacting=false;
    function show(){viewport.replaceChildren();if(entries.length)viewport.append(render(entries[index]));count.textContent=entries.length?(index+1)+' / '+entries.length:'No items';}
    function schedule(){clearInterval(timer);timer=null;
      pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',(paused?'Play ':'Pause ')+label);
      tools.hidden=entries.length<2;
      if(entries.length>1&&!paused&&!interacting&&root.classList.contains('active')&&!document.hidden)
        timer=setInterval(()=>{index=(index+1)%entries.length;show();},interval);
    }
    function move(step){if(!entries.length)return;index=(index+step+entries.length)%entries.length;show();schedule();}
    prev.onclick=()=>move(-1);next.onclick=()=>move(1);pause.onclick=()=>{paused=!paused;schedule();};
    frame.addEventListener('focusin',()=>{interacting=true;schedule();});
    frame.addEventListener('focusout',e=>{if(!frame.contains(e.relatedTarget)){interacting=false;schedule();}});
    document.addEventListener('visibilitychange',schedule);
    new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
    carousels.push(schedule);
    return {set(items){entries=items;index=0;show();schedule();}};
  }
  const publications=make('section',null,'author-publications');
  publications.append(make('p','Prince Chansa · ZICA Student Magazine','eyebrow'),make('h2','Featured Publications'),make('p','Your featured articles rotate every 5 minutes.','muted'));
  root.append(publications);
  const items=[
    {title:'Ethics in Accounting Education',subtitle:'A Non-Negotiable for Zambia’s Next Generation of Financial Leaders',edition:'Issue 34 · 2025',cover:media.chansaCover,portrait:media.chansaPortrait,link:'https://www.zica.co.zm/wp-content/uploads/2025/09/Student-Magazine-Issue-34-web.pdf#page=10'},
    {title:'Thriving After Graduation',subtitle:'ZICA Student Magazine · First edition 2025',edition:'First edition · 2025',link:'https://www.zica.co.zm/category/member-resources/'}
  ];
  const authorCarousel=carousel(publications,300000,'featured publications',item=>{
    const article=make('article',null,'author-publication author-publication-slide');
    if(item.cover){
      const cover=make('img',null,'author-publication-cover');cover.src=item.cover;cover.alt='Original article title page from ZICA Student Magazine';article.append(cover);
    }else{
      const cover=make('div',null,'author-publication-placeholder');
      cover.append(make('small','ZICA STUDENT MAGAZINE'),make('strong',item.title),make('span',item.edition));article.append(cover);
    }
    const body=make('div',null,'author-publication-body');
    body.append(make('p',item.edition,'eyebrow'),make('h3',item.title),make('p',item.subtitle,'muted'));
    const author=make('div',null,'published-author');
    if(item.portrait){const portrait=make('img');portrait.src=item.portrait;portrait.alt='Prince Chansa';author.append(portrait);}
    author.append(make('b','Prince Chansa'));body.append(author);
    const link=make('a',item.cover?'Read the published article ↗':'Visit ZICA resources ↗','button outline');
    link.href=item.link;link.target='_blank';link.rel='noopener noreferrer';body.append(link);
    if(!item.cover)body.append(make('small','Direct article link and original cover pending.','muted'));
    article.append(body);return article;
  });authorCarousel.set(items);
  const highlights=make('section',null,'resource-highlights news-board');
  const highlightHead=make('div',null,'widget-heading'),heading=make('div');
  heading.append(make('p','ZAMBIA BRIEFING','eyebrow'),make('h2','Institution news & videos'));
  const status=make('small','Checking official sources daily','premium-muted');
  highlightHead.append(heading,status);highlights.append(highlightHead);
  const newsGrid=make('div',null,'news-board-grid'),newsTools=make('div',null,'resource-carousel-controls');
  const prevNews=make('button','←'),nextNews=make('button','→'),pauseNews=make('button','Pause'),newsCount=make('span','','resource-carousel-count');
  [prevNews,nextNews,pauseNews].forEach(b=>b.type='button');
  prevNews.setAttribute('aria-label','Previous news page');nextNews.setAttribute('aria-label','Next news page');
  newsTools.append(prevNews,newsCount,nextNews,pauseNews);highlights.append(newsGrid,newsTools);root.append(highlights);
  const directory=institutions.map(([name,full,,,link])=>({institution:name,title:full+' · Official website',link,directory:true}));
  let stories=[],videos=[],pageIndex=0,newsTimer=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,focused=false,playing=false;
  function stopPlayer(){
    newsGrid.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});
    playing=false;
  }
  function playVideo(card,visual,item){
    stopPlayer();visual.replaceChildren();card.classList.add('is-playing');
    if(item.video.kind==='youtube'){
      const player=make('iframe');player.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(item.video.id)+'?autoplay=1';
      player.title=item.title;player.allow='autoplay; encrypted-media; picture-in-picture';player.allowFullscreen=true;visual.append(player);
    }else{
      const player=make('video');player.src=item.video.url;player.controls=true;player.autoplay=true;player.playsInline=true;visual.append(player);
    }
    playing=true;scheduleNews();
    const close=make('button','Close video','news-close-video');close.type='button';close.onclick=()=>{stopPlayer();drawNews();scheduleNews();};card.append(close);
  }
  function newsCard(item,hero){
    const card=make('article',null,'news-card'+(hero?' news-card-hero':''));
    const visual=make('div',null,'news-card-visual'),photo=item.image||(item.video?.kind==='youtube'?'https://i.ytimg.com/vi/'+item.video.id+'/hqdefault.jpg':'');
    const fallback=()=>{visual.classList.add('news-visual-fallback');const logo=media[item.institution];
      if(logo){const img=make('img',null,'news-fallback-logo');img.src=logo;img.alt=item.institution+' logo';visual.append(img);}
      else visual.append(make('strong',item.institution));};
    if(photo){const img=make('img',null,'news-photo');img.src=photo;img.alt='';img.loading='lazy';img.onerror=()=>{img.remove();fallback();};visual.append(img);}
    else fallback();
    if(item.video?.kind==='mp4'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
      const preview=make('video',null,'news-preview-video');preview.dataset.previewSrc=item.video.url;
      preview.muted=true;preview.loop=true;preview.playsInline=true;preview.preload='none';preview.setAttribute('aria-hidden','true');visual.append(preview);
    }
    if(item.video){
      const play=make('button','▶','news-play');play.type='button';play.setAttribute('aria-label','Play '+item.title);
      play.onclick=()=>playVideo(card,visual,item);visual.append(play);
    }
    card.append(visual);
    const body=make('div',null,'news-card-body'),meta=make('p',[item.institution,item.video?'Video':item.directory?'Official website':'News',item.date].filter(Boolean).join(' · '),'news-card-meta');
    const title=make('h3',item.title),link=make('a',item.directory?'Visit website ↗':'Read source ↗','news-card-link');
    link.href=item.link;link.target='_blank';link.rel='noopener noreferrer';body.append(meta,title,link);card.append(body);return card;
  }
  function feed(){
    const result=[];
    const n=Math.max(stories.length,videos.length);
    for(let i=0;i<n;i++){if(stories[i])result.push(stories[i]);if(videos[i])result.push(videos[i]);}
    const present=new Set(result.map(x=>x.institution));
    return [...result,...directory.filter(x=>!present.has(x.institution))];
  }
  const previewObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    entries.forEach(({target:v,isIntersecting})=>{
      if(isIntersecting&&root.classList.contains('active')){
        if(!v.src)v.src=v.dataset.previewSrc;
        v.play().catch(()=>{});
      }else v.pause();
    });
  },{threshold:.35}):null;
  function drawNews(){
    previewObserver?.disconnect();
    stopPlayer();const all=feed(),pages=Math.max(1,Math.ceil(all.length/3));
    pageIndex=(pageIndex+pages)%pages;newsGrid.replaceChildren();
    all.slice(pageIndex*3,pageIndex*3+3).forEach((x,i)=>newsGrid.append(newsCard(x,i===0)));
    newsGrid.querySelectorAll('.news-preview-video').forEach(v=>previewObserver?.observe(v));
    newsCount.textContent=(pageIndex+1)+' / '+pages;newsTools.hidden=pages<2;
  }
  function scheduleNews(){
    clearInterval(newsTimer);newsTimer=null;pauseNews.textContent=paused?'Play':'Pause';
    pauseNews.setAttribute('aria-label',(paused?'Play':'Pause')+' news rotation');
    if(!paused&&!focused&&!playing&&!document.hidden&&root.classList.contains('active'))
      newsTimer=setInterval(()=>{pageIndex++;drawNews();},30000);
  }
  prevNews.onclick=()=>{pageIndex--;drawNews();scheduleNews();};
  nextNews.onclick=()=>{pageIndex++;drawNews();scheduleNews();};
  pauseNews.onclick=()=>{paused=!paused;scheduleNews();};
  newsGrid.addEventListener('focusin',()=>{focused=true;scheduleNews();});
  newsGrid.addEventListener('focusout',e=>{if(!newsGrid.contains(e.relatedTarget)){focused=false;scheduleNews();}});
  document.addEventListener('visibilitychange',scheduleNews);
  new MutationObserver(()=>{if(!root.classList.contains('active')&&playing)drawNews();scheduleNews();}).observe(root,{attributes:true,attributeFilter:['class']});
  drawNews();scheduleNews();
  let lastCheck=0,inFlight=false,signature='';
  async function refreshNews(){
    if(inFlight||Date.now()-lastCheck<86400000)return;
    inFlight=true;
    try{
      const r=await req('/api/resource-news');
      const next=JSON.stringify([r.stories||[],r.videos||[]]);
      if(next!==signature&&!playing){signature=next;stories=Array.isArray(r.stories)?r.stories:[];videos=Array.isArray(r.videos)?r.videos:[];pageIndex=0;drawNews();scheduleNews();}
      status.textContent=r.refreshing?'Loading today’s sources…':r.updatedAt?'Sources checked · '+new Date(r.updatedAt).toLocaleDateString('en-GB'):'Official videos and links · live news unavailable';
      if(!r.refreshing)lastCheck=Date.now();
    }catch{status.textContent='News refresh unavailable';lastCheck=Date.now()-300000;}
    finally{inFlight=false;}
  }
  nav.addEventListener('click',refreshNews);
  setInterval(()=>{if(root.classList.contains('active'))refreshNews();},60000);
  const controls=make('div',null,'resource-controls'),search=make('input'),filter=make('select');
  search.type='search';search.placeholder='Search institutions or topics';search.setAttribute('aria-label','Search institutions');filter.setAttribute('aria-label','Filter by category');
  ['All categories','Accounting','Financial sector','Tax and payroll','Human resources','Business regulation','Saved links'].forEach(v=>{const o=make('option',v);o.value=v;filter.append(o);});
  controls.append(search,filter);root.append(controls);
  const grid=make('div',null,'resource-grid');root.append(grid,make('p','Links open external websites. Listing an institution does not imply endorsement or a connection to PCee Books.','resource-note'));
  let saved=[];try{saved=JSON.parse(localStorage.getItem('pcee-resource-saved')||'[]');if(!Array.isArray(saved))saved=[];}catch{saved=[];}
  let logos={};try{logos=JSON.parse(localStorage.getItem('pcee-resource-logos')||'{}')||{};}catch{}
  function draw(){
    const q=search.value.trim().toLowerCase(),cat=filter.value;grid.replaceChildren();
    const rows=institutions.filter(x=>(cat==='All categories'||cat==='Saved links'&&saved.includes(x[0])||cat===x[2])&&x.slice(0,4).join(' ').toLowerCase().includes(q));
    rows.forEach(([short,name,category,desc,url])=>{
      const card=make('article',null,'panel resource-card'),top=make('div',null,'resource-card-top'),mark=make('span',short,'resource-mark'),fav=make('button',saved.includes(short)?'★ Saved':'☆ Save','resource-fav');fav.type='button';fav.setAttribute('aria-pressed',String(saved.includes(short)));
      fav.onclick=()=>{saved=saved.includes(short)?saved.filter(x=>x!==short):[...saved,short];localStorage.setItem('pcee-resource-saved',JSON.stringify(saved));draw();};
      const logo=logos[short]||media[short];if(logo){mark.replaceChildren();const img=make('img');img.src=logo;img.alt=name+' logo';mark.append(img);mark.classList.add('has-logo');mark.dataset.institution=short;}
      top.append(mark,fav);card.append(top,make('p',category,'resource-category'),make('h2',name),make('p',desc));
      const link=make('a','Visit official website ↗','button outline');link.href=url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);grid.append(card);
      const upload=make('label',logo?'Replace logo':'Add official logo','resource-logo-upload'),file=make('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
      file.onchange=()=>{const f=file.files[0];if(!f)return;if(f.size>150000||!['image/png','image/jpeg','image/webp'].includes(f.type)){notice('Choose a PNG, JPEG or WebP under 150 KB.',true);return;}
        const reader=new FileReader();reader.onload=()=>{logos[short]=String(reader.result);try{localStorage.setItem('pcee-resource-logos',JSON.stringify(logos));draw();}catch{notice('This browser could not save the logo.',true);}};reader.readAsDataURL(f);};
      upload.append(file);card.append(upload);
    });
    if(!rows.length)grid.append(make('p','No matching institutions. Try another search or category.','resource-note'));
  }
  const credit=make('details',null,'resource-credits');credit.append(make('summary','Image sources and usage'),make('p','Logos and publication images belong to their respective owners. Obtain any permissions needed for commercial display. Uploaded logos are saved in this browser.'));
  [['ZICA magazine','https://www.zica.co.zm/wp-content/uploads/2025/09/Student-Magazine-Issue-34-web.pdf#page=10'],['SEC and BoZ logo reference','https://www.seczambia.org.zm/about/'],['PIA','https://www.pia.org.zm/?page_id=10438'],['PACRA','https://www.pacra.org.zm/'],['ZRA','https://www.zra.org.zm/wp-content/uploads/2023/09/ZRA-logo-01.png'],['NAPSA annual report','https://www.mots.gov.zm/wp-content/uploads/2025/07/2024-NAPSA-Annual-Report.pdf'],['ZIHRM membership portal','https://membership.zihrm.org.zm/'],['FIC','https://www.fic.gov.zm/'],['NHIMA brochure','https://www.nhima.co.zm/wp-content/uploads/2025/09/All-you-need-to-know-Brochure-2025.pdf']].forEach(([t,u])=>{const a=make('a',t+' ↗');a.href=u;a.target='_blank';a.rel='noopener noreferrer';credit.append(a);});root.append(credit);
  search.oninput=draw;filter.onchange=draw;draw();
})();
