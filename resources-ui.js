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
  const controls=make('div',null,'resource-controls'),search=make('input'),filter=make('select');
  search.type='search';search.placeholder='Search institutions or topics';search.setAttribute('aria-label','Search institutions');filter.setAttribute('aria-label','Filter by category');
  ['All categories','Accounting','Financial sector','Tax and payroll','Business regulation','Saved links'].forEach(v=>{const o=make('option',v);o.value=v;filter.append(o);});
  controls.append(search,filter);root.append(controls);
  const grid=make('div',null,'resource-grid');root.append(grid,make('p','Links open external websites. Listing an institution does not imply endorsement or a connection to PCee Books.','resource-note'));
  let saved=[];try{saved=JSON.parse(localStorage.getItem('pcee-resource-saved')||'[]');if(!Array.isArray(saved))saved=[];}catch{saved=[];}
  function draw(){
    const q=search.value.trim().toLowerCase(),cat=filter.value;grid.replaceChildren();
    const rows=institutions.filter(x=>(cat==='All categories'||cat==='Saved links'&&saved.includes(x[0])||cat===x[2])&&x.slice(0,4).join(' ').toLowerCase().includes(q));
    rows.forEach(([short,name,category,desc,url])=>{
      const card=make('article',null,'panel resource-card'),top=make('div',null,'resource-card-top'),mark=make('span',short,'resource-mark'),fav=make('button',saved.includes(short)?'★ Saved':'☆ Save','resource-fav');fav.type='button';fav.setAttribute('aria-pressed',String(saved.includes(short)));
      fav.onclick=()=>{saved=saved.includes(short)?saved.filter(x=>x!==short):[...saved,short];localStorage.setItem('pcee-resource-saved',JSON.stringify(saved));draw();};
      top.append(mark,fav);card.append(top,make('p',category,'resource-category'),make('h2',name),make('p',desc));
      const link=make('a','Visit official website ↗','button outline');link.href=url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);grid.append(card);
    });
    if(!rows.length)grid.append(make('p','No matching institutions. Try another search or category.','resource-note'));
  }
  search.oninput=draw;filter.onchange=draw;draw();
})();
