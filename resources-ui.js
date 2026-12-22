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
  const publications=make('section',null,'author-publications');
  publications.append(make('p','Prince Chansa · ZICA Student Magazine','eyebrow'),make('h2','Featured Publications'));
  const publicationGrid=make('div',null,'author-publication-grid');
  const items=[
    {title:'Ethics in Accounting Education',subtitle:'A Non-Negotiable for Zambia’s Next Generation of Financial Leaders',edition:'Issue 34 · 2025',cover:media.chansaCover,portrait:media.chansaPortrait,link:'https://www.zica.co.zm/wp-content/uploads/2025/09/Student-Magazine-Issue-34-web.pdf#page=10'},
    {title:'Thriving After Graduation',subtitle:'ZICA Student Magazine · First edition 2025',edition:'First edition · 2025',link:'https://www.zica.co.zm/category/member-resources/'}
  ];
  items.forEach(item=>{
    const article=make('article',null,'author-publication');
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
    article.append(body);publicationGrid.append(article);
  });
  publications.append(publicationGrid);root.append(publications);
  const highlights=make('section',null,'resource-highlights'),highlightHead=make('div',null,'widget-heading');
  highlightHead.append(make('h2','Featured publications and photos'));const status=make('small','Selected publications','premium-muted');highlightHead.append(status);highlights.append(highlightHead);
  const storyGrid=make('div',null,'resource-story-grid');highlights.append(storyGrid);root.append(highlights);
  const featured=[
    {institution:'ZICA',title:'September 2026 ZICA exam results',date:'10 Oct 2026',image:media.zicaResults,link:'https://www.zica.co.zm/2026/10/24/press-release-by-the-zica-ceo-september-2026-zica-exam-results/'},
    {institution:'ZICA',title:'Accountability training for local leaders',date:'9 Sep 2026',image:media.zicaCdf,link:'https://www.zica.co.zm/2026/09/15/zica-urged-to-train-mps-mayors-and-councilors-on-cdf-accountability/'},
    {institution:'NHIMA',title:'NHIMA membership guide',date:'2025 brochure',image:media.nhimaCover,link:'https://www.nhima.co.zm/wp-content/uploads/2025/09/All-you-need-to-know-Brochure-2025.pdf'}
  ];
  function drawStories(stories){
    storyGrid.replaceChildren();stories.filter(x=>x.image).forEach(x=>{
      const card=make('article',null,'resource-story'),img=make('img');img.src=x.image;img.alt=x.institution+' publication image';img.loading='lazy';
      const text=make('div',null,'resource-story-text'),link=make('a','Read source ↗','resource-story-link');link.href=x.link;link.target='_blank';link.rel='noopener noreferrer';
      text.append(make('small',x.institution+' · '+x.date),make('h3',x.title),link);card.append(img,text);storyGrid.append(card);
    });
  }
  drawStories(featured);
  let requested=false;
  nav.addEventListener('click',async()=>{
    if(requested)return;requested=true;
    try{const r=await req('/api/resource-news');if(r.stories?.length){drawStories([...r.stories,featured[2]]);status.textContent='ZICA website highlights · checked '+new Date(r.updatedAt).toLocaleDateString();}}
    catch{}finally{setTimeout(()=>{requested=false;},1800000);}
  });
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
