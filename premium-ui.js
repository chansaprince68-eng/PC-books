'use strict';
(() => {
  const el=(id)=>document.getElementById(id);
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const svg=(tag,attrs={})=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n;};
  const icons={
    menu:'M3 6h18M3 12h18M3 18h18',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15 15l6 6',
    bell:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20h4',moon:'M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z',
    sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2',
    calendar:'M4 5h16v16H4z M4 10h16M8 3v4m8-4v4',plus:'M12 4v16M4 12h16',
    palette:'M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4 2 2 0 0 1 1-3h2a4 4 0 0 0 3-4c-1-4-5-7-9-7z M7 10h1m3-4h1m4 2h1'
  };
  function icon(k){const s=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});s.append(svg('path',{d:icons[k]||icons.plus}));return s;}
  function btn(label,k,fn,cls='premium-icon'){const b=make('button',null,cls);b.type='button';if(k)b.append(icon(k));if(label)b.append(make('span',label));b.setAttribute('aria-label',label||k);b.onclick=fn;return b;}
  const go=(key)=>{const b=[...document.querySelectorAll('.nav-item')].find(x=>x.dataset.page===key);if(b)b.click();document.body.classList.remove('mobile-nav-open');};
  const today=()=>new Date().toLocaleDateString('en-CA'); 
  const iso=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const dateNow=()=>iso(new Date());
  let appearance={theme:'emerald',accent:'#167a67',logo:''},data=null,calendarMonth=new Date(),chartYear=new Date().getFullYear(),chartMode='all';
  const app=el('appView'),top=document.querySelector('.topbar'),side=document.querySelector('.sidebar');
  const dark=localStorage.getItem('pcee-dark')==='true';
  document.body.classList.toggle('dark-mode',dark);
  document.body.classList.toggle('rail-mode',localStorage.getItem('pcee-rail')==='true');
  const tools=make('div',null,'premium-tools'),left=make('div',null,'premium-top-left');
  const menu=btn('Toggle navigation','menu',()=>{if(matchMedia('(max-width: 760px)').matches)document.body.classList.toggle('mobile-nav-open');else{document.body.classList.toggle('rail-mode');localStorage.setItem('pcee-rail',String(document.body.classList.contains('rail-mode')));}});
  left.append(menu);const crumb=top.firstElementChild;crumb.before(left);left.append(crumb);
  side.addEventListener('click',e=>{if(e.target.closest('.nav-item'))document.body.classList.remove('mobile-nav-open');});
  const backdrop=make('div',null,'nav-backdrop');backdrop.onclick=()=>document.body.classList.remove('mobile-nav-open');app.append(backdrop);
  const searchButton=btn('Search','search',()=>openSearch(),'premium-search');
  const bell=btn('Notifications','bell',()=>openEvents('Notifications'));
  const mode=btn('Toggle dark mode',dark?'sun':'moon',()=>{const on=document.body.classList.toggle('dark-mode');localStorage.setItem('pcee-dark',String(on));mode.replaceChildren(icon(on?'sun':'moon'));});
  tools.append(searchButton,bell,mode);top.append(tools);
  const dialog=make('dialog',null,'premium-dialog');document.body.append(dialog);
  function modal(title){dialog.replaceChildren();const head=make('div',null,'premium-dialog-head');head.append(make('h2',title),btn('Close',null,()=>dialog.close(),'premium-close'));head.lastChild.textContent='×';dialog.append(head);if(!dialog.open)dialog.showModal();return dialog;}
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  async function refresh(){try{data=await req('/api/accounting/insights');drawCalendar();updateBell();}catch{}}
  function events(){if(!data)return [];return [
    ...data.documents.filter(x=>x.amount_minor>x.paid_minor).map(x=>({date:x.due_date,title:x.reference+' · '+x.party,key:'documents'})),
    ...data.reminders.filter(x=>!x.done).map(x=>({date:x.due,title:x.title,key:'business-tools'}))
  ].sort((a,b)=>a.date.localeCompare(b.date));}
  function updateBell(){const count=events().filter(x=>x.date<=dateNow()).length;bell.classList.toggle('has-alerts',count>0);bell.setAttribute('aria-label','Notifications'+(count?' · '+count+' due':''));}
  async function openEvents(title){const d=modal(title);d.append(make('p','Due and upcoming invoices, bills and reminders.','premium-muted'));await refresh();const list=make('div',null,'event-list');d.append(list);const rows=events();if(!rows.length)list.append(make('p','No upcoming items yet.'));rows.forEach(x=>{const b=make('button',null,'event-row');b.type='button';b.append(make('b',x.title),make('small',x.date+(x.date<dateNow()?' · Overdue':'')));b.onclick=()=>{dialog.close();go(x.key);if(x.key==='business-tools')document.querySelector('[data-tool="reminders"]')?.click();};list.append(b);});}
  async function openSearch(){
    const d=modal('Search PCee Books'),input=make('input',null,'premium-search-input'),results=make('div',null,'search-results');input.placeholder='Search pages, accounts or invoices';input.setAttribute('aria-label','Search');d.append(input,results);input.focus();
    let docs=[];const draw=()=>{const q=input.value.trim().toLowerCase();results.replaceChildren();if(!q){results.append(make('p','Type a name, reference or account code.','premium-muted'));return;}
      const rows=[...document.querySelectorAll('.nav-item')].map(b=>({label:b.textContent.trim(),kind:'Page',key:b.dataset.page})).concat(accounts.map(a=>({label:a.code+' · '+a.name,kind:'Account',key:'accounts'})),docs.map(x=>({label:x.reference+' · '+x.party,kind:'Document',key:'documents'}))).filter(x=>x.label.toLowerCase().includes(q)).slice(0,30);
      if(!rows.length)results.append(make('p','No matches found.','premium-muted'));
      rows.forEach(x=>{const b=make('button',null,'event-row');b.type='button';b.append(make('b',x.label),make('small',x.kind));b.onclick=()=>{dialog.close();go(x.key);};results.append(b);});
    };input.oninput=draw;draw();try{const r=await req('/api/accounting/documents');docs=r.documents;draw();}catch{}
  }
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!app.classList.contains('hidden')){e.preventDefault();openSearch();}if(e.key==='Escape')document.body.classList.remove('mobile-nav-open');});
  function applyAppearance(){
    document.body.dataset.theme=appearance.theme;
    document.documentElement.style.setProperty('--brand-accent',appearance.theme==='ocean'?'#276fa4':appearance.theme==='plum'?'#79548c':appearance.theme==='custom'?appearance.accent:'#167a67');
    const mark=document.querySelector('.sidebar .logo span');if(mark){mark.replaceChildren();if(appearance.logo){const img=make('img');img.src=appearance.logo;img.alt='Business logo';mark.append(img);}else mark.textContent='PC';}
  }
  async function loadAppearance(){try{appearance=await req('/api/appearance');applyAppearance();}catch{}}
  const settings=el('page-settings'),panel=make('article',null,'panel appearance-panel');settings.append(panel);
  function appearanceForm(){
    panel.replaceChildren(make('h2','Workspace appearance'),make('p','Choose a colour theme and a logo for this business. Changes apply to everyone using the workspace.'));
    const f=make('form'),label=make('label','Colour theme'),select=make('select');[['emerald','Emerald'],['ocean','Ocean blue'],['plum','Plum'],['custom','Custom colour']].forEach(([v,t])=>{const o=make('option',t);o.value=v;select.append(o);});select.value=appearance.theme;label.append(select);
    const cl=make('label','Custom accent'),color=make('input');color.type='color';color.value=appearance.accent;cl.append(color);
    const ll=make('label','Business logo · PNG, JPEG or WebP, up to 200 KB'),file=make('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';ll.append(file);
    const preview=make('div',null,'logo-preview');let logo=appearance.logo;const showLogo=()=>{preview.replaceChildren();if(logo){const i=make('img');i.src=logo;i.alt='Logo preview';preview.append(i);}};showLogo();
    const remove=btn('Remove logo',null,()=>{logo='';file.value='';showLogo();},'button outline');
    file.onchange=()=>{const x=file.files[0];if(!x)return;if(x.size>200000||!['image/png','image/jpeg','image/webp'].includes(x.type)){file.value='';notice('Choose a supported logo under 200 KB.',true);return;}const r=new FileReader();r.onload=()=>{logo=String(r.result);showLogo();};r.readAsDataURL(x);};
    const save=make('button','Save appearance','button primary');save.type='submit';f.append(label,cl,ll,preview,remove,save);panel.append(f);
    f.onsubmit=async e=>{e.preventDefault();try{await req('/api/appearance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme:select.value,accent:color.value,logo})});await loadAppearance();notice('Workspace appearance saved.');}catch(x){notice(x.message,true);}};
  }
  settings.querySelector('.nav-item');
  document.querySelector('[data-page="settings"]').addEventListener('click',async()=>{await loadAppearance();appearanceForm();});
  const overview=el('page-overview'),stats=overview.querySelector('.stats');
  const quick=make('div',null,'quick-actions');quick.append(make('span','Quick actions','quick-label'));
  [['New invoice','documents'],['Record payment','settlements'],['New journal','journal']].forEach(([t,k])=>quick.append(btn(t,'plus',()=>k==='journal'?openJournal():go(k),'quick-button')));
  stats.before(quick);
  const dashboard=make('div',null,'premium-dashboard'),chart=make('article',null,'panel chart-panel'),cal=make('article',null,'panel calendar-panel');dashboard.append(chart,cal);stats.after(dashboard);
  function drawCalendar(){
    cal.replaceChildren();const header=make('div',null,'widget-heading');header.append(make('h2','Calendar'));const nav=make('div',null,'calendar-nav');
    const shift=n=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+n,1);drawCalendar();};
    const prev=btn('Previous month',null,()=>shift(-1),'premium-close');prev.textContent='‹';const next=btn('Next month',null,()=>shift(1),'premium-close');next.textContent='›';nav.append(prev,next);header.append(nav);cal.append(header,make('p',calendarMonth.toLocaleDateString(undefined,{month:'long',year:'numeric'}),'premium-muted'));
    const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth(),grid=make('div',null,'calendar-grid');['M','T','W','T','F','S','S'].forEach(v=>grid.append(make('small',v)));
    const offset=(new Date(year,month,1).getDay()+6)%7,count=new Date(year,month+1,0).getDate(),ev=events();
    for(let i=0;i<offset;i++)grid.append(make('span'));
    for(let day=1;day<=count;day++){const date=iso(new Date(year,month,day)),b=make('button',String(day),'calendar-day');b.type='button';const matches=ev.filter(x=>x.date===date);if(date===dateNow())b.classList.add('today');if(matches.length){b.classList.add('has-event');b.title=matches.map(x=>x.title).join(', ');b.onclick=()=>{const d=modal(date);matches.forEach(x=>{const row=make('button',x.title,'event-row');row.onclick=()=>{dialog.close();go(x.key);};d.append(row);});};}else b.disabled=true;grid.append(b);}
    cal.append(grid,make('p','Dots mark payment deadlines and reminders.','premium-muted'));
  }
  function drawChart(rows){
    chart.replaceChildren();const head=make('div',null,'widget-heading');head.append(make('h2','Financial trends'));
    const year=make('select',null,'year-select');for(let y=new Date().getFullYear()+1;y>=new Date().getFullYear()-5;y--){const o=make('option',String(y));o.value=y;year.append(o);}year.value=chartYear;year.onchange=()=>{chartYear=Number(year.value);loadChart();};head.append(year);chart.append(head);
    const legend=make('div',null,'chart-legend');[['all','All'],['income','Income'],['expenses','Expenses'],['cash','Cash movement']].forEach(([k,t])=>{const b=make('button',t,'legend-button '+k+(chartMode===k?' selected':''));b.type='button';b.onclick=()=>{chartMode=k;drawChart(rows);};legend.append(b);});chart.append(legend);
    const months=Array.from({length:12},(_,i)=>rows.find(r=>r.month===chartYear+'-'+String(i+1).padStart(2,'0'))||{income:0,expenses:0,cash:0});
    const keys=chartMode==='all'?['income','expenses','cash']:[chartMode],values=months.flatMap(r=>keys.map(k=>Number(r[k]||0))),max=Math.max(100,...values),min=Math.min(0,...values),range=max-min||100;
    const graph=svg('svg',{viewBox:'0 0 600 210',role:'img','aria-label':'Monthly financial trends in Zambian kwacha',class:'trend-chart'});
    const x=i=>42+i*49,y=v=>174-(v-min)/range*145;
    for(let i=0;i<4;i++){const yy=29+i*48;graph.append(svg('line',{x1:40,y1:yy,x2:585,y2:yy,class:'chart-grid'}));}
    keys.forEach(k=>{const points=months.map((r,i)=>x(i)+','+y(Number(r[k]||0))).join(' ');graph.append(svg('polyline',{points,class:'chart-line '+k}));months.forEach((r,i)=>{const dot=svg('circle',{cx:x(i),cy:y(Number(r[k]||0)),r:3.5,class:'chart-dot '+k});const title=svg('title');title.textContent=new Date(chartYear,i,1).toLocaleString(undefined,{month:'short'})+' · '+k+' · '+money(r[k]);dot.append(title);graph.append(dot);});});
    months.forEach((r,i)=>{const t=svg('text',{x:x(i),y:200,'text-anchor':'middle',class:'chart-label'});t.textContent=new Date(chartYear,i,1).toLocaleString(undefined,{month:'short'});graph.append(t);});chart.append(graph);
    if(!rows.length)chart.append(make('p','Post transactions to see your financial trends.','premium-muted'));
    chart.append(make('p','Monthly posted income, expenses and net cash movement.','premium-muted'));
  }
  async function loadChart(){try{const r=await req('/api/dashboard-data?year='+chartYear);drawChart(r.rows);}catch{}}
  document.querySelector('[data-page=overview]').addEventListener('click',()=>{refresh();loadChart();});
  let started=false;
  function start(){if(started)return;started=true;loadAppearance();refresh();loadChart();}
  new MutationObserver(()=>{if(!app.classList.contains('hidden'))start();else started=false;}).observe(app,{attributes:true,attributeFilter:['class']});
  if(!app.classList.contains('hidden'))start();
  if(!sessionStorage.getItem('pcee-welcome')){
    const splash=make('div',null,'welcome-splash');splash.setAttribute('aria-hidden','true');splash.append(make('div','PC','splash-mark'),make('b','PCee Books'));document.body.append(splash);
    sessionStorage.setItem('pcee-welcome','1');setTimeout(()=>{splash.classList.add('fade');setTimeout(()=>splash.remove(),350);},700);
  }
})();


