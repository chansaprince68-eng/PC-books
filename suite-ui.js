'use strict';
(() => {
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
  const post=(p,data)=>req('/api/suite/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const today=()=>new Date().toISOString().slice(0,10);
  const root=make('section',null,'page suite-page');root.id='page-suite';document.querySelector('.content').append(root);
  const nav=make('button',null,'nav-item');nav.dataset.page='suite';
  const symbol=make('span','▦','nav-symbol');nav.append(symbol,make('span','Business centre'));
  const group=make('details',null,'nav-group');group.open=true;group.append(make('summary','Business tools'),nav);document.querySelector('.sidebar nav').append(group);
  let current='assistant',generation=0;
  nav.onclick=()=>{page('suite');document.body.classList.remove('mobile-nav-open');show(current);};
  const head=make('div',null,'page-heading'),intro=make('div');intro.append(make('p','PCee Books tools','eyebrow'),make('h1','Business centre'),make('p','Manage daily operations and review your business in one place.','muted'));head.append(intro);root.append(head);
  const tabs=make('div',null,'tool-tabs'),body=make('div',null,'suite-body');root.append(tabs,body);
  const sections=[['assistant','Accounting assistant'],['invoice','Invoice studio'],['bank','Bank matching'],['stock','Inventory'],['tax','Zambia tax review'],['billing','Subscription']];
  sections.forEach(([k,t])=>{const b=make('button',t,'tool-tab');b.type='button';b.dataset.suite=k;b.onclick=()=>show(k);tabs.append(b);});
  function card(title,desc){const c=make('article',null,'panel');c.append(make('h2',title));if(desc)c.append(make('p',desc));body.append(c);return c;}
  function field(f,title,type='text',options){const l=make('label',title),n=make(options?'select':'input');if(options)options.forEach(([v,t])=>{const o=make('option',t);o.value=v;n.append(o);});else{n.type=type;n.required=true;}l.append(n);f.append(l);return n;}
  function form(c){const f=make('form');c.append(f);return f;}
  function submit(f,title,fn){const b=make('button',title,'button primary');b.type='submit';f.append(b);f.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{await fn();}catch(x){notice(x.message,true);}finally{b.disabled=false;}};}
  function action(c,title,fn){const b=make('button',title,'button outline');b.type='button';b.onclick=()=>Promise.resolve().then(fn).catch(x=>notice(x.message,true));c.append(b);return b;}
  function table(c,headers,rows){const w=make('div',null,'table-wrap'),t=make('table'),h=make('tr');headers.forEach(x=>h.append(make('th',x)));t.append(h);rows.forEach(r=>{const tr=make('tr');r.forEach(x=>tr.append(make('td',x)));t.append(tr);});w.append(t);c.append(w);if(!rows.length)c.append(make('p','No records yet.'));}
  async function saved(){notice('Saved.');await show(current);}
  function goPage(k){document.querySelector('[data-page="'+k+'"]')?.click();}
  async function show(key){
    current=key;const seq=++generation;body.replaceChildren();tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.suite===key));
    if(!workspace)return;
    try{
      if(key==='assistant'){
        const d=await req('/api/accounting/insights');if(seq!==generation)return;
        const income=d.balances.filter(x=>x.account_type==='income').reduce((s,x)=>s+x.net,0),expense=-d.balances.filter(x=>x.account_type==='expense').reduce((s,x)=>s+x.net,0);
        const cash=-d.balances.filter(x=>['1000','1010'].includes(x.code)).reduce((s,x)=>s+x.net,0);
        const open=d.documents.filter(x=>x.amount_minor>x.paid_minor),ar=open.filter(x=>x.kind==='sale').reduce((s,x)=>s+x.amount_minor-x.paid_minor,0),ap=open.filter(x=>x.kind==='bill').reduce((s,x)=>s+x.amount_minor-x.paid_minor,0);
        const c=card('Ask about your books','This guided assistant explains posted figures using built-in rules. It does not use an external AI model.');
        const f=form(c),q=field(f,'Your question');q.placeholder='For example, how much cash do we have?';const answer=make('div',null,'assistant-answer');c.append(answer);
        function explain(text){const s=text.toLowerCase();let a;
          if(/cash|bank|liquid/.test(s))a='Cash and bank accounts total '+money(cash)+'. This is the ledger balance across accounts 1000 and 1010.';
          else if(/profit|income|expense|loss|earn/.test(s))a='Posted income is '+money(income)+' and expenses are '+money(expense)+'. The difference is '+money(income-expense)+'.';
          else if(/customer|receivable|invoice|owed to/.test(s))a='Customers owe '+money(ar)+' across open sales invoices.';
          else if(/supplier|payable|bill|owe/.test(s))a='Open supplier bills total '+money(ap)+'.';
          else a='Try asking about cash, profit, expenses, customer invoices or supplier bills.';
          answer.replaceChildren(make('b','Explanation'),make('p',a));}
        submit(f,'Explain',()=>explain(q.value));
        const prompts=card('Suggested questions');['How much cash do we have?','What is our profit?','What do customers owe?','What do we owe suppliers?'].forEach(t=>action(prompts,t,()=>{q.value=t;explain(t);}));
      }else if(key==='invoice'){
        const [settings,docs,appearance]=await Promise.all([req('/api/suite/invoice-settings'),req('/api/accounting/documents'),req('/api/appearance')]);if(seq!==generation)return;
        const c=card('Invoice branding','Set the display name, accent colour and payment instructions used on printed invoices.');
        const f=form(c),name=field(f,'Business display name'),accent=field(f,'Invoice colour','color'),details=field(f,'Payment instructions');name.value=settings.brand_name;accent.value=settings.accent;details.value=settings.payment_details;details.required=false;
        submit(f,'Save branding',async()=>{await post('invoice-settings',{name:name.value,accent:accent.value,details:details.value});await saved();});
        const p=card('Print an invoice','Choose a posted sales invoice. Your browser can print it or save it as a PDF.');
        const pf=form(p),doc=field(pf,'Sales invoice','', [['','Choose invoice'],...docs.documents.filter(x=>x.kind==='sale').map(x=>[x.id,x.reference+' · '+x.party])]);
        submit(pf,'Print / save PDF',()=>{const x=docs.documents.find(d=>d.id===doc.value);if(!x)throw Error('Choose a sales invoice.');printInvoice(x,settings,appearance);});
      }else if(key==='bank'){
        const d=await req('/api/accounting/insights');if(seq!==generation)return;
        const c=card('Match a bank statement','Upload a CSV with date, reference and amount columns. Use positive amounts for money in and negative amounts for money out. Amounts are in ZMW.');
        const f=form(c),file=field(f,'Statement CSV','file');file.accept='.csv,text/csv';const out=card('Statement review');
        submit(f,'Review matches',async()=>{const rows=parseCSV(await file.files[0].text());const h=(rows.shift()||[]).map(x=>x.trim().toLowerCase()),ix=['date','reference','amount'].map(x=>h.indexOf(x));if(ix.some(x=>x<0))throw Error('CSV needs date, reference and amount headers.');
          out.replaceChildren(make('h2','Statement review'));rows.forEach(r=>{const [date,ref,amount]=ix.map(i=>r[i]||''),n=Number(amount.replace(/,/g,'')),minor=Math.round(n*100);if(!ref||!Number.isFinite(n))return;
            const line=make('div',null,'match-row');line.append(make('span',date+' · '+ref+' · '+money(minor)));
            const select=make('select');select.append(make('option','Choose journal'));select.firstChild.value='';
            d.cashEntries.filter(x=>x.movement===minor&&!d.matches.some(m=>m.journal_id===x.id)).forEach(x=>{const o=make('option',x.entry_date+' · '+x.memo);o.value=x.id;select.append(o);});line.append(select);
            action(line,'Match',async()=>{if(!select.value)throw Error('Choose a journal.');await req('/api/accounting/money-match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({reference:ref,journalId:select.value,movement:minor})});await saved();});out.append(line);});});
        table(card('Matched movements'),['Reference','Amount'],d.matches.map(x=>[x.reference,money(x.movement)]));
      }else if(key==='stock'){
        const d=await req('/api/suite/inventory');if(seq!==generation)return;
        const c=card('Add stock item','Track whole units and weighted-average carrying costs.');const f=form(c),sku=field(f,'Item code'),name=field(f,'Item name'),level=field(f,'Reorder level','number');level.min='0';level.step='1';level.value='0';
        submit(f,'Add item',async()=>{await post('inventory/item',{sku:sku.value,name:name.value,level:Number(level.value)});await saved();});
        const m=card('Record stock movement','Receipts credit the bank account. Issues post cost of sales. Record the sales invoice separately.');
        const mf=form(m),item=field(mf,'Item','', [['','Choose item'],...d.items.map(x=>[x.id,x.sku+' · '+x.name])]),kind=field(mf,'Movement','',[['receive','Receive paid stock'],['issue','Issue stock']]),date=field(mf,'Date','date'),qty=field(mf,'Quantity','number'),cost=field(mf,'Unit cost for receipts in ZMW','number');
        date.value=today();qty.min='1';qty.step='1';cost.min='0';cost.step='.01';cost.value='0';item.required=true;
        submit(mf,'Post movement',async()=>{await post('inventory/move',{itemId:item.value,kind:kind.value,date:date.value,quantity:Number(qty.value),cost:cost.value});await saved();});
        table(card('Stock on hand'),['Code','Item','Quantity','Value','Status'],d.items.map(x=>[x.sku,x.name,x.quantity,money(x.value),x.quantity<=x.reorder_level?'Reorder':'Available']));
        table(card('Movement history'),['Date','Item','Quantity','Value'],d.moves.map(x=>[x.movement_date,x.name,x.quantity,money(x.value)]));
      }else if(key==='tax'){
        const c=card('Monthly tax review','Review ledger movements and posted payroll PAYE. Tax returns require separate verification and filing.');
        const f=form(c),month=field(f,'Reporting month','month');month.value=today().slice(0,7);
        const out=card('Review results');const draw=async()=>{const r=await req('/api/suite/tax?month='+encodeURIComponent(month.value));out.replaceChildren(make('h2','Review · '+month.value),make('p','Payroll PAYE: '+money(r.paye)+' across '+r.runs+' payroll runs.'));table(out,['Account','Net credit movement'],r.rows.map(x=>[x.code+' · '+x.name,money(x.balance)]));};
        submit(f,'Review month',draw);await draw();
        const links=card('Official guidance');const a=make('a','Visit Zambia Revenue Authority','button outline');a.href='https://www.zra.org.zm/tax-information/';a.target='_blank';a.rel='noopener';links.append(a);
      }else if(key==='billing'){
        const d=await req('/api/suite/billing');if(seq!==generation)return;
        const c=card('Your subscription','Plan and payment records are managed by the PCee Books operator.');
        table(c,['Plan','Status','Renewal'],[[d.plans.find(x=>x.code===d.subscription.plan)?.label||d.subscription.plan,d.subscription.status,d.subscription.renewal||'Not set']]);
        table(card('Recorded payments'),['Date','Reference','Amount'],d.receipts.map(x=>[x.paid_date,x.reference,money(x.amount)]));
        if(d.operator){
          const p=card('Operator · Plan prices','Prices are monthly in ZMW. Leave blank until you decide on a price.');
          d.plans.forEach(plan=>{const f=form(p),amount=field(f,plan.label+' monthly price','number');amount.required=false;amount.min='0';amount.step='.01';amount.value=plan.monthly_minor==null?'':(plan.monthly_minor/100).toFixed(2);
            submit(f,'Save '+plan.label,async()=>{await post('billing/plan',{code:plan.code,amount:amount.value});await saved();});});
          const a=card('Operator · Customer subscriptions');const af=form(a),customer=field(af,'Customer','',d.customers.map(x=>[x.id,x.name+' · '+x.email])),plan=field(af,'Plan','',d.plans.map(x=>[x.code,x.label])),status=field(af,'Status','',[['trial','Trial'],['active','Active'],['past_due','Past due'],['cancelled','Cancelled']]),renew=field(af,'Renewal date','date');renew.required=false;
          submit(af,'Update subscription',async()=>{await post('billing/customer',{workspaceId:customer.value,plan:plan.value,status:status.value,renewal:renew.value});await saved();});
          table(a,['Business','Plan','Status','Renewal'],d.customers.map(x=>[x.name,x.plan,x.status,x.renewal||'—']));
          const p2=card('Operator · Record payment','Record a payment received outside PCee Books. No money is collected here.');const pf=form(p2),cust=field(pf,'Customer','',d.customers.map(x=>[x.id,x.name])),amount=field(pf,'Amount in ZMW','number'),date=field(pf,'Payment date','date'),ref=field(pf,'Payment reference');amount.min='.01';amount.step='.01';date.value=today();
          submit(pf,'Record payment',async()=>{await post('billing/receipt',{workspaceId:cust.value,amount:amount.value,date:date.value,reference:ref.value});await saved();});
        }
      }
    }catch(x){notice(x.message,true);}
  }
  function parseCSV(text){const rows=[];let row=[],v='',quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){row.push(v);v='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(v);if(row.some(x=>x.trim()))rows.push(row);row=[];v='';}else v+=ch;}row.push(v);if(row.some(x=>x.trim()))rows.push(row);return rows;}
  function printInvoice(x,s,appearance){
    document.getElementById('printInvoice')?.remove();const sheet=make('section',null,'print-invoice');sheet.id='printInvoice';sheet.style.setProperty('--invoice-accent',s.accent);
    const header=make('header',null,'invoice-head');if(appearance.logo){const img=make('img');img.src=appearance.logo;img.alt='Business logo';header.append(img);}
    const title=make('div');title.append(make('h1',s.brand_name),make('p','SALES INVOICE'));header.append(title);sheet.append(header);
    const info=make('div',null,'invoice-info');[['Invoice number',x.reference],['Bill to',x.party],['Invoice date',x.document_date],['Due date',x.due_date]].forEach(([k,v])=>{const r=make('div');r.append(make('small',k),make('b',v));info.append(r);});sheet.append(info);
    const line=make('div',null,'invoice-total');line.append(make('span','Invoice total'),make('strong',money(x.amount_minor)));sheet.append(line,make('h3','Payment instructions'),make('p',s.payment_details||'Contact the business for payment details.'),make('p','Thank you for your business.'));
    document.body.append(sheet);window.print();setTimeout(()=>sheet.remove(),1000);
  }
})();

