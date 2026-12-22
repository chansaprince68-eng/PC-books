'use strict';
module.exports=function(db,{id,now,send,parseAmount}){
  db.exec(`
    CREATE TABLE IF NOT EXISTS billing_plans(code TEXT PRIMARY KEY,label TEXT NOT NULL,monthly_minor INTEGER);
    CREATE TABLE IF NOT EXISTS customer_subscriptions(workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id),plan TEXT NOT NULL,status TEXT NOT NULL,renewal TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS subscription_receipts(id TEXT PRIMARY KEY,workspace_id TEXT NOT NULL REFERENCES workspaces(id),amount INTEGER NOT NULL,paid_date TEXT NOT NULL,reference TEXT NOT NULL);
    INSERT OR IGNORE INTO billing_plans VALUES('starter','Starter',NULL),('growth','Growth',NULL),('group','Group',NULL);
  `);
  const operator=a=>Boolean(process.env.PCEE_OPERATOR_EMAIL)&&a.email.toLowerCase()===process.env.PCEE_OPERATOR_EMAIL.trim().toLowerCase();
  const dateOK=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  const fail=m=>{throw Error(m);};
  const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}};
  const account=(wid,code)=>db.prepare('SELECT id,account_type FROM accounts WHERE workspace_id=? AND code=? AND active=1').get(wid,code);
  function stockJournal(a,date,memo,lines){
    if(!dateOK(date)||db.prepare('SELECT 1 FROM period_closures WHERE workspace_id=? AND through_date>=?').get(a.workspace_id,date))fail('Choose an open accounting date.');
    const eid=id();db.prepare('INSERT INTO journal_entries VALUES(?,?,?,?,?,?,?)').run(eid,a.workspace_id,date,memo,'posted',a.user_id,now());
    const q=db.prepare('INSERT INTO journal_lines VALUES(?,?,?,?,?)');lines.forEach(l=>q.run(id(),eid,l[0],l[1],l[2]));
    db.prepare('INSERT INTO accounting_events VALUES(?,?,?,?,?,?,?)').run(id(),a.workspace_id,a.user_id,'inventory.posted',eid,memo,now());return eid;
  }
  function subscription(wid){return db.prepare('SELECT * FROM customer_subscriptions WHERE workspace_id=?').get(wid)||{workspace_id:wid,plan:'starter',status:'trial',renewal:''};}
  return function(req,res,url,a,b={}){
    const p=url.pathname;if(!p.startsWith('/api/suite/'))return false;
    try{
      let result;const wid=a.workspace_id;
      if(req.method==='GET'&&p==='/api/suite/billing'){
        result={operator:operator(a),subscription:subscription(wid),plans:db.prepare('SELECT * FROM billing_plans ORDER BY rowid').all(),receipts:db.prepare('SELECT amount,paid_date,reference FROM subscription_receipts WHERE workspace_id=? ORDER BY paid_date DESC').all(wid)};
        if(result.operator)result.customers=db.prepare(`SELECT w.id,w.name,s.plan,s.status,s.renewal,
          (SELECT u.email FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=w.id AND m.role='owner' LIMIT 1) email
          FROM workspaces w LEFT JOIN customer_subscriptions s ON s.workspace_id=w.id ORDER BY w.name`).all().map(x=>({...x,plan:x.plan||'starter',status:x.status||'trial',renewal:x.renewal||''}));
      }else if(req.method==='POST'&&p.startsWith('/api/suite/billing/')){
        if(!operator(a)){send(res,403,{error:'This desk is available to the PCee Books operator.'});return true;}
        if(p==='/api/suite/billing/plan'){
          const code=String(b.code||''),amount=b.amount===''?null:parseAmount(b.amount);
          if(!db.prepare('SELECT 1 FROM billing_plans WHERE code=?').get(code)||(b.amount!==''&&amount===null))fail('Choose a plan and valid monthly price.');
          db.prepare('UPDATE billing_plans SET monthly_minor=? WHERE code=?').run(amount,code);result={ok:true};
        }else if(p==='/api/suite/billing/customer'){
          const target=String(b.workspaceId||''),plan=String(b.plan||''),status=String(b.status||''),renewal=String(b.renewal||'');
          if(!db.prepare('SELECT 1 FROM workspaces WHERE id=?').get(target)||!db.prepare('SELECT 1 FROM billing_plans WHERE code=?').get(plan)||!['trial','active','past_due','cancelled'].includes(status)||(renewal&&!dateOK(renewal)))fail('Choose a valid customer, plan, status and renewal date.');
          db.prepare('INSERT INTO customer_subscriptions VALUES(?,?,?,?) ON CONFLICT(workspace_id) DO UPDATE SET plan=excluded.plan,status=excluded.status,renewal=excluded.renewal').run(target,plan,status,renewal);result={ok:true};
        }else if(p==='/api/suite/billing/receipt'){
          const target=String(b.workspaceId||''),amount=parseAmount(b.amount),date=String(b.date||''),ref=String(b.reference||'').trim().slice(0,100);
          if(!db.prepare('SELECT 1 FROM workspaces WHERE id=?').get(target)||!amount||!dateOK(date)||!ref)fail('Enter a customer, payment amount, date and reference.');
          db.prepare('INSERT INTO subscription_receipts VALUES(?,?,?,?,?)').run(id(),target,amount,date,ref);result={ok:true};
        }else fail('Unknown billing action.');
      }else if(req.method==='GET'&&p==='/api/suite/inventory'){
        result={items:db.prepare('SELECT * FROM stock_items WHERE workspace_id=? ORDER BY sku').all(wid),
          moves:db.prepare('SELECT m.*,s.sku,s.name FROM stock_moves m JOIN stock_items s ON s.id=m.item_id WHERE s.workspace_id=? ORDER BY movement_date DESC LIMIT 200').all(wid)};
      }else if(req.method==='POST'&&p==='/api/suite/inventory/item'){
        const sku=String(b.sku||'').trim().slice(0,40),name=String(b.name||'').trim().slice(0,120),level=Number(b.level);
        if(!sku||!name||!Number.isSafeInteger(level)||level<0)fail('Enter an item code, name and whole-number reorder level.');
        db.prepare('INSERT INTO stock_items(id,workspace_id,sku,name,reorder_level) VALUES(?,?,?,?,?)').run(id(),wid,sku,name,level);result={ok:true};
      }else if(req.method==='POST'&&p==='/api/suite/inventory/move'){
        result=tx(()=>{
          const item=db.prepare('SELECT * FROM stock_items WHERE id=? AND workspace_id=?').get(String(b.itemId||''),wid);
          const qty=Number(b.quantity),kind=String(b.kind||''),date=String(b.date||''),cost=parseAmount(b.cost||'0');
          if(!item||!Number.isSafeInteger(qty)||qty<=0||!['receive','issue'].includes(kind)||!dateOK(date))fail('Choose an item, date and positive whole quantity.');
          const last=db.prepare('SELECT MAX(movement_date) d FROM stock_moves WHERE item_id=?').get(item.id).d;
          if(last&&date<last)fail('Post stock movements in date order.');
          const inventory=account(wid,'1200'),bank=account(wid,'1010'),cogs=account(wid,'5000');
          if(inventory?.account_type!=='asset'||bank?.account_type!=='asset'||cogs?.account_type!=='expense')fail('Review inventory account mappings.');
          let value,delta,eid;
          if(kind==='receive'){
            if(!cost||!Number.isSafeInteger(cost*qty))fail('Enter a valid unit cost.');
            value=cost*qty;delta=qty;eid=stockJournal(a,date,'Stock received · '+item.sku,[[inventory.id,value,0],[bank.id,0,value]]);
          }else{
            if(qty>item.quantity)fail('Insufficient stock on hand.');
            value=qty===item.quantity?item.value:Math.round(item.value*qty/item.quantity);delta=-qty;
            if(!value)fail('The stock has no carrying value to post.');
            eid=stockJournal(a,date,'Stock issued · '+item.sku,[[cogs.id,value,0],[inventory.id,0,value]]);value=-value;
          }
          db.prepare('UPDATE stock_items SET quantity=quantity+?,value=value+? WHERE id=?').run(delta,value,item.id);
          db.prepare('INSERT INTO stock_moves VALUES(?,?,?,?,?,?)').run(id(),item.id,date,delta,value,eid);return {ok:true};
        });
      }else if(req.method==='GET'&&p==='/api/suite/invoice-settings'){
        result=db.prepare('SELECT brand_name,accent,payment_details FROM product_settings WHERE workspace_id=?').get(wid)||{brand_name:a.workspace_name,accent:'#167a67',payment_details:''};
      }else if(req.method==='POST'&&p==='/api/suite/invoice-settings'){
        const name=String(b.name||'').trim().slice(0,160),accent=String(b.accent||''),details=String(b.details||'').trim().slice(0,1000);
        if(!name||!/^#[0-9a-fA-F]{6}$/.test(accent))fail('Enter a business display name and valid colour.');
        db.prepare('INSERT INTO product_settings VALUES(?,?,?,?) ON CONFLICT(workspace_id) DO UPDATE SET brand_name=excluded.brand_name,accent=excluded.accent,payment_details=excluded.payment_details').run(wid,name,accent,details);result={ok:true};
      }else if(req.method==='GET'&&p==='/api/suite/tax'){
        const month=String(url.searchParams.get('month')||'');if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))fail('Choose a valid month.');
        const rows=db.prepare(`SELECT a.code,a.name,SUM(l.credit_minor-l.debit_minor) balance
          FROM accounts a JOIN journal_lines l ON l.account_id=a.id JOIN journal_entries e ON e.id=l.journal_entry_id
          WHERE a.workspace_id=? AND a.code IN ('2100','2101','2102','2103','8000') AND substr(e.entry_date,1,7)=? GROUP BY a.id ORDER BY a.code`).all(wid,month);
        const runs=db.prepare('SELECT employee,pay_date,result_json FROM payroll_runs WHERE workspace_id=? AND substr(pay_date,1,7)=?').all(wid,month);
        result={rows,paye:runs.reduce((s,r)=>s+Number(JSON.parse(r.result_json).paye||0),0),runs:runs.length};
      }else fail('Unknown business tool.');
      send(res,200,result);
    }catch(e){send(res,400,{error:String(e.message).includes('UNIQUE')?'That item already exists.':e.message});}
    return true;
  };
};
