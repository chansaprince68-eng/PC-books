'use strict';
// Hosted accounting screens use the same posting and reporting endpoints.
(() => {
  const node=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
  const nav=document.querySelector('.sidebar nav'), main=document.querySelector('.content');
  const titles=[['documents','Sales & purchases'],['settlements','Receipts & payments'],['assets','Fixed assets'],['payroll','Payroll'],['statements','Financial statements'],['group','Group reporting'],['audit','Accounting history'],['about','About']];
  const today=()=>new Date().toISOString().slice(0,10);
  const post=(url,data)=>req(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  function panel(root,title){const p=node('article');p.className='panel';p.append(node('h2',title));root.append(p);return p;}
  function input(form,title,type,values){const l=node('label',title),i=node(values?'select':'input');if(values)values.forEach(([v,t])=>{const o=node('option',t);o.value=v;i.append(o);});else{i.type=type;i.required=true;}l.append(i);form.append(l);return i;}
  function submit(form,title,fn){const b=node('button',title);b.className='button primary';b.type='submit';form.append(b);form.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{await fn();await show(document.querySelector('.nav-item.active')?.dataset.page);await loadData();notice('Saved to the ledger.');}catch(x){notice(x.message,true);}finally{b.disabled=false;}};}
  function table(root,headers,rows){const wrap=node('div');wrap.className='table-wrap';const t=node('table'),h=node('tr');headers.forEach(x=>h.append(node('th',x)));t.append(h);rows.forEach(row=>{const r=node('tr');row.forEach(v=>r.append(node('td',v)));t.append(r);});wrap.append(t);root.append(wrap);}
  async function show(name){
    if(!titles.some(x=>x[0]===name)||!workspace)return;
    const root=el('extra-'+name);root.replaceChildren();
    try{
      if(name==='documents'){
        const p=panel(root,'Post an invoice or supplier bill'),f=node('form');p.append(f);
        const kind=input(f,'Document type','',[['sale','Sales invoice'],['bill','Supplier bill']]);
        const ref=input(f,'Reference','text'),party=input(f,'Customer or supplier','text'),date=input(f,'Posting date','date'),due=input(f,'Due date','date');date.value=due.value=today();
        const account=input(f,'Posting account','',[]);const update=()=>{account.replaceChildren();accounts.filter(a=>a.account_type===(kind.value==='sale'?'income':'expense')).forEach(a=>{const o=node('option',a.code+' · '+a.name);o.value=a.code;account.append(o);});};kind.onchange=update;update();
        const amount=input(f,'Amount in ZMW','number');amount.min='0.01';amount.step='0.01';
        submit(f,'Post document',()=>post('/api/accounting/documents',{kind:kind.value,reference:ref.value,party:party.value,date:date.value,due:due.value,accountCode:account.value,amount:amount.value}));
        const list=panel(root,'Posted documents');const d=await req('/api/accounting/documents');table(list,['Reference','Type','Counterparty','Due','Total','Outstanding'],d.documents.map(x=>[x.reference,x.kind,x.party,x.due_date,money(x.amount_minor),money(x.amount_minor-x.paid_minor)]));
      }else if(name==='settlements'){
        const d=await req('/api/accounting/documents'),p=panel(root,'Allocate a bank receipt or payment'),f=node('form');p.append(f);
        const doc=input(f,'Open document','',[['','Select document'],...d.documents.filter(x=>x.paid_minor<x.amount_minor).map(x=>[x.id,x.reference+' · '+x.party+' · '+money(x.amount_minor-x.paid_minor)])]);doc.required=true;
        const date=input(f,'Payment date','date');date.value=today();const amount=input(f,'Amount in ZMW','number');amount.min='0.01';amount.step='0.01';
        submit(f,'Post settlement',()=>post('/api/accounting/payments',{documentId:doc.value,date:date.value,amount:amount.value}));
      }else if(name==='assets'){
        const r=await req('/api/accounting/assets'),p=panel(root,'Record a paid asset acquisition'),f=node('form');p.append(f);
        const name=input(f,'Asset name','text'),date=input(f,'Acquisition date','date'),cost=input(f,'Cost in ZMW','number'),residual=input(f,'Residual value in ZMW','number'),life=input(f,'Useful life in months','number');
        date.value=today();cost.min='0.01';cost.step=residual.step='0.01';residual.min='0';residual.value='0';life.min='1';life.step='1';
        submit(f,'Post acquisition',()=>post('/api/accounting/assets',{name:name.value,date:date.value,cost:cost.value,residual:residual.value,life:Number(life.value)}));
        const dep=panel(root,'Monthly straight line depreciation'),df=node('form');dep.append(df);
        const asset=input(df,'Asset','',r.assets.map(x=>[x.id,x.name])),end=input(df,'Period end','date');end.value=today();asset.required=true;
        submit(df,'Post depreciation',()=>post('/api/accounting/depreciation',{assetId:asset.value,periodEnd:end.value}));
        table(dep,['Asset','Cost','Residual','Depreciation posted'],r.assets.map(x=>[x.name,money(x.cost),money(x.residual),money(x.depreciated)]));
      }else if(name==='group'){
        const p=panel(root,'Group reporting workspace');p.append(node('p','Import balanced company trial balances using a common group chart. Adjustments remain in the group workspace. Ownership and acquisition adjustments require accountant preparation.'));
        const f=node('form');p.append(f);const date=input(f,'Reporting date','date');date.value=today();
        const out=panel(root,'Combined balances');
        const draw=async()=>{const r=await req('/api/accounting/group?to='+encodeURIComponent(date.value));out.replaceChildren(node('h2','Combined balances · draft'));table(out,['Account','Type','Debit','Credit'],r.rows.sort((a,b)=>a.code.localeCompare(b.code)).map(x=>[x.code+' · '+x.name,x.type,money(x.debit),money(x.credit)]));out.append(node('p','Companies: '+r.snapshots.map(s=>s.name).join(', ')),node('p','Adjustments: '+r.adjustments.map(s=>s.reason).join(', ')));};
        const view=node('button','View group balances');view.className='button primary';view.type='submit';f.append(view);f.onsubmit=e=>{e.preventDefault();draw().catch(x=>notice(x.message,true));};
        const imp=panel(root,'Import company trial balance'),fi=node('form');imp.append(fi);const company=input(fi,'Company name','text'),end=input(fi,'Period end','date');end.value=date.value;
        const json=input(fi,'Group account rows as JSON','text');json.placeholder='[{"code":"1010","name":"Bank","type":"asset","debit":"100","credit":"0"}, …]';
        submit(fi,'Import balances',()=>post('/api/accounting/group-snapshots',{name:company.value,periodEnd:end.value,rows:JSON.parse(json.value)}));
        const adj=panel(root,'Post group adjustment'),fa=node('form');adj.append(fa);const ae=input(fa,'Period end','date');ae.value=date.value;const reason=input(fa,'Reason','text'),lines=input(fa,'Adjustment lines as JSON','text');lines.placeholder='[{"code":"1100","debit":"0","credit":"100"}, …]';
        submit(fa,'Save balanced adjustment',()=>post('/api/accounting/group-adjustments',{periodEnd:ae.value,reason:reason.value,rows:JSON.parse(lines.value)}));
        await draw();
      }else if(name==='payroll'){
        const r=await req('/api/accounting/payroll'),p=panel(root,'Payroll rule versions'),f=node('form');p.append(f);
        p.append(node('p','Enter rates and monthly bands verified for the applicable period. This preview assumes all earnings are taxable and pensionable.'));
        const effective=input(f,'Effective from','date');effective.value=today();
        const bands=input(f,'Monthly bands in ZMW, upper limit and percentage (e.g. 2500:0, open:20)','text');
        const ceiling=input(f,'NAPSA earnings ceiling in ZMW','number');ceiling.min='0.01';ceiling.step='0.01';
        const rates={};[['napsaEmployee','Employee NAPSA %'],['napsaEmployer','Employer NAPSA %'],['nhimaEmployee','Employee NHIMA %'],['nhimaEmployer','Employer NHIMA %']].forEach(([k,t])=>{rates[k]=input(f,t,'number');rates[k].min='0';rates[k].max='100';rates[k].step='0.01';});
        submit(f,'Save reviewed rules',()=>{const parsed=bands.value.split(',').map(s=>{const [u,v]=s.trim().split(':');return {upper:u==='open'?null:minor(u),rate:Number(v)/100};});const rules={bands:parsed,napsaBaseCeiling:minor(ceiling.value)};Object.keys(rates).forEach(k=>rules[k]=Number(rates[k].value)/100);return post('/api/accounting/payroll-rules',{effectiveFrom:effective.value,rules});});
        const run=panel(root,'Post employee payroll'),rf=node('form');run.append(rf);const employee=input(rf,'Employee','text'),date=input(rf,'Pay date','date');date.value=today();
        const fields={};[['basic','Basic pay'],['allowances','Allowances'],['overtime','Overtime amount'],['deductions','Other deductions']].forEach(([k,t])=>{fields[k]=input(rf,t+' in ZMW','number');fields[k].min='0';fields[k].step='0.01';fields[k].value='0.00';});
        submit(rf,'Calculate and post payroll',()=>post('/api/accounting/payroll-run',{employee:employee.value,date:date.value,...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]))}));
        const history=panel(root,'Posted payroll');table(history,['Employee','Date','Gross','PAYE','Net'],r.runs.map(x=>{const v=JSON.parse(x.result_json);return[x.employee,x.pay_date,money(v.gross),money(v.paye),money(v.net)];}));
      }else if(name==='statements'){
        const p=panel(root,'Choose a statement'),f=node('form');p.append(f);
        const from=input(f,'From','date'),to=input(f,'To','date');from.value=today().slice(0,4)+'-01-01';to.value=today();
        const type=input(f,'Statement','',[['income','Income statement'],['position','Financial position'],['cash','Cash flows'],['equity','Changes in equity'],['trial','Trial balance'],['notes','Notes']]);
        const out=panel(root,'Statement preview');
        const draw=async()=>{const r=await req('/api/accounting/reports?from='+encodeURIComponent(from.value)+'&to='+encodeURIComponent(to.value));out.replaceChildren(node('h2',type.options[type.selectedIndex].text+' · draft'),node('p',r.from+' to '+r.to));
          if(type.value==='notes'){r.notes.forEach(n=>{out.append(node('h3',n.note_key),node('p',n.content));});out.append(node('p','Complete the disclosure review before issuing statements.'));return;}
          if(type.value==='cash'){const movement=r.cashRows.reduce((s,x)=>s+x.movement,0);table(out,['Cash movement','Amount','Classification'],r.cashRows.map(x=>[x.memo,money(x.movement),x.category]));out.append(node('p','Opening cash '+money(r.openingCash)+' · Closing cash '+money(r.openingCash+movement)),node('p','Unclassified movements require review.'));return;}
          const rows=r.rows.filter(x=>type.value==='income'?['income','expense'].includes(x.account_type):type.value==='position'?['asset','liability','equity'].includes(x.account_type):type.value==='equity'?x.account_type==='equity':true);
          if(type.value==='equity'){
            const equity=rows.map(x=>({name:x.name,opening:(x.credit_minor-x.debit_minor)-(x.period_credit-x.period_debit),movement:x.period_credit-x.period_debit,closing:x.credit_minor-x.debit_minor}));
            const profit=r.rows.filter(x=>['income','expense'].includes(x.account_type));
            const before=profit.reduce((s,x)=>s+x.credit_minor-x.debit_minor-(x.period_credit-x.period_debit),0),period=profit.reduce((s,x)=>s+x.period_credit-x.period_debit,0);
            equity.push({name:'Accumulated result',opening:before,movement:period,closing:before+period});
            table(out,['Equity component','Opening','Movement','Closing'],equity.map(x=>[x.name,money(x.opening),money(x.movement),money(x.closing)]));return;
          }
          table(out,['Code','Account','Debits','Credits','Net'],rows.map(x=>{const d=type.value==='income'||type.value==='equity'?x.period_debit:x.debit_minor,c=type.value==='income'||type.value==='equity'?x.period_credit:x.credit_minor;return[x.code,x.name,money(d),money(c),money(['income','liability','equity'].includes(x.account_type)?c-d:d-c)];}));
          if(type.value==='income'){
            const income=rows.filter(x=>x.account_type==='income').reduce((s,x)=>s+x.period_credit-x.period_debit,0),expenses=rows.filter(x=>x.account_type==='expense').reduce((s,x)=>s+x.period_debit-x.period_credit,0);
            out.append(node('p','Total income '+money(income)+' · Total expenses '+money(expenses)+' · Profit / (loss) '+money(income-expenses)));
          }
          if(type.value==='position'){
            const sum=t=>r.rows.filter(x=>x.account_type===t).reduce((s,x)=>s+x.credit_minor-x.debit_minor,0);
            const assets=-sum('asset'),liabilities=sum('liability'),equity=sum('equity'),result=sum('income')+sum('expense');
            out.append(node('p','Assets '+money(assets)+' · Liabilities '+money(liabilities)+' · Equity including accumulated result '+money(equity+result)));
          }
          out.append(node('p','Account-level draft. Statement totals, closing profit and disclosure schedules require review.'));
        };
        const b=node('button','View statement');b.type='submit';b.className='button primary';f.append(b);f.onsubmit=e=>{e.preventDefault();draw().catch(x=>notice(x.message,true));};
        const np=panel(root,'Edit disclosure note'),nf=node('form');np.append(nf);const end=input(nf,'Period end','date');end.value=to.value;const key=input(nf,'Note heading','text'),text=input(nf,'Disclosure text','text');submit(nf,'Save note',()=>post('/api/accounting/notes',{periodEnd:end.value,key:key.value,content:text.value}));
      }else if(name==='audit'){
        const p=panel(root,'Accounting events'),r=await req('/api/accounting/events');table(p,['Time','Event','Reference','Details'],r.events.map(x=>[x.occurred_at,x.event_type,x.entity_id,x.detail]));
        const close=panel(root,'Close accounting periods'),f=node('form');close.append(f);close.append(node('p','Closing prevents further postings on or before the selected date. Review outstanding entries before closing.'));
        const through=input(f,'Close through date','date');through.value=today();
        submit(f,'Close through date',()=>{if(!window.confirm('Close all posting dates through '+through.value+'?'))throw Error('Closing cancelled.');return post('/api/accounting/close-period',{throughDate:through.value});});
      }else if(name==='about'){
        root.classList.add('about-profile-page');
        const hero=node('article');hero.className='founder-hero';
        const intro=node('div');intro.className='founder-intro';
        const badge=node('p','FOUNDER & DEVELOPER');badge.className='founder-kicker';
        const name=node('h2','Prince Chansa');
        const roles=node('p','Accountant · Business Consultant · Entrepreneur · Mentor');roles.className='founder-roles';
        const bio=node('p','Prince Chansa is the developer of PCee Books, an accounting platform designed to help Zambian businesses organise their books, understand their finances and make informed decisions.');bio.className='founder-bio';
        const contact=node('a','chansaprince68@gmail.com');contact.className='founder-contact';
        contact.href='mailto:chansaprince68@gmail.com';
        intro.append(badge,name,roles,bio,contact);
        const portrait=node('div');portrait.className='founder-portrait';
        const img=node('img');img.src=window.PCeeFounderPhoto||'';img.alt='Portrait of Prince Chansa';portrait.append(img);
        hero.append(intro,portrait);root.append(hero);
        const section=node('section');section.className='founder-details';
        const heading=node('div');heading.className='founder-section-heading';
        const eyebrow=node('p','THE PERSON BEHIND PCee BOOKS');eyebrow.className='eyebrow';
        heading.append(eyebrow,node('h2','Professional focus'));section.append(heading);
        const grid=node('div');grid.className='founder-role-grid';
        [
          ['01','Accountant','Financial records, reporting and practical accounting systems.'],
          ['02','Business Consultant','Helping businesses strengthen their processes and financial decisions.'],
          ['03','Entrepreneur','Building practical solutions for growing businesses.'],
          ['04','Mentor','Supporting others through learning, guidance and professional development.']
        ].forEach(([number,title,description])=>{
          const card=node('article');card.className='founder-role-card';
          const index=node('span',number);index.className='founder-role-index';
          card.append(index,node('h3',title),node('p',description));grid.append(card);
        });
        section.append(grid);root.append(section);
        const product=node('article');product.className='founder-product';
        const productTitle=node('div');productTitle.append(node('p','ABOUT THE PLATFORM'),node('h2','PCee Books'));
        product.append(productTitle,node('p','PCee Books brings bookkeeping, financial statements and business insights together in one workspace for Zambian SMEs.'));root.append(product);
        const status=node('p','Development preview. Reporting and statutory calculations require professional review. Preview records are temporary.');status.className='founder-status';root.append(status);
      }
    }catch(x){notice(x.message,true);}
  }
  titles.forEach(([key,title])=>{const b=node('button',title);b.className='nav-item';b.dataset.page=key;b.onclick=()=>{page(key);show(key);};nav.append(b);const section=node('section');section.id='page-'+key;section.className='page';section.append(node('h1',title));const root=node('div');root.id='extra-'+key;section.append(root);main.append(section);});
})();
