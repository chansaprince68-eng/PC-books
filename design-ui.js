'use strict';
(() => {
  const nav=document.querySelector('.sidebar nav');if(!nav)return;
  const groups=[
    ['Workspace',['overview','settings','business-tools','about']],
    ['Bookkeeping',['documents','settlements','journals','accounts','assets','payroll']],
    ['Reporting',['reports','statements','group','audit']]
  ];
  const paths={
    overview:'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2',
    'business-tools':'M3 8h18v12H3z M8 8V5h8v3 M3 13h18',about:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v6m0-10v1',
    documents:'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h5',settlements:'M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4',
    journals:'M4 4h16v16H4z M8 8h8m-8 4h8m-8 4h5',accounts:'M4 5h16v14H4z M8 5v14m4-10h5m-5 4h5',
    assets:'M3 8l9-5 9 5-9 5z M3 8v9l9 5 9-5V8 M12 13v9',payroll:'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0z M4 21c0-5 3-8 8-8s8 3 8 8',
    reports:'M4 20V4m0 16h17 M8 16v-5m5 5V7m5 9V4',statements:'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h8',
    group:'M9 3h6v6H9z M2 15h7v6H2z M15 15h7v6h-7z M12 9v3H5v3m7-3h7v3',audit:'M5 3h14v18H5z M8 8h8m-8 5 3 3 5-6'
  };
  function icon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[key]||paths.journals);svg.append(p);return svg;}
  const buttons=[...nav.querySelectorAll('.nav-item')];nav.replaceChildren();
  groups.forEach(([title,keys])=>{
    const members=keys.map(k=>buttons.find(b=>b.dataset.page===k)).filter(Boolean);if(!members.length)return;
    const group=document.createElement('details');group.className='nav-group';group.open=window.matchMedia("(min-width:701px)").matches || keys.includes("overview");
    const heading=document.createElement('summary');heading.textContent=title;group.append(heading);
    members.forEach(b=>{const key=b.dataset.page,label=b.textContent.replace(/^[^\p{L}\d]+/u,'').trim();const symbol=document.createElement('span');symbol.className='nav-symbol';symbol.append(icon(key));const text=document.createElement('span');text.textContent=label;b.replaceChildren(symbol,text);group.append(b);b.addEventListener('click',()=>{group.open=true;});});nav.append(group);
  });
  buttons.filter(b=>!nav.contains(b)).forEach(b=>nav.append(b));
  const overview=document.getElementById('page-overview');if(overview){const heading=overview.querySelector('.page-heading');if(heading)heading.classList.add('overview-banner');}
  const auth=document.querySelector('.auth-brand');if(auth){const badge=document.createElement('div');badge.className='brand-caption';badge.textContent='PCee Books  /  Developed by Prince Chansa';auth.append(badge);}
})();

