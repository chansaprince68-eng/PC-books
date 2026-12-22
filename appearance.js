'use strict';
module.exports=function(db,{send}){
  db.exec('CREATE TABLE IF NOT EXISTS workspace_appearance(workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id),theme TEXT NOT NULL DEFAULT \'emerald\',logo TEXT NOT NULL DEFAULT \'\',accent TEXT NOT NULL DEFAULT \'#167a67\')');
  return function(req,res,url,a,b){
    const p=url.pathname;if(!p.startsWith('/api/appearance')&&!p.startsWith('/api/dashboard-data'))return false;
    if(p==='/api/appearance'&&req.method==='GET'){
      const row=db.prepare('SELECT theme,logo,accent FROM workspace_appearance WHERE workspace_id=?').get(a.workspace_id);
      send(res,200,row||{theme:'emerald',logo:'',accent:'#167a67'});return true;
    }
    if(p==='/api/appearance'&&req.method==='POST'){
      const theme=String(b.theme||'emerald'),accent=String(b.accent||'#167a67'),logo=String(b.logo||'');
      if(!['emerald','ocean','plum','custom'].includes(theme)||!/^#[0-9a-fA-F]{6}$/.test(accent)||logo.length>280000||(logo&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(logo))){
        send(res,400,{error:'Choose a valid theme and a PNG, JPEG or WebP logo under 200 KB.'});return true;
      }
      db.prepare('INSERT INTO workspace_appearance(workspace_id,theme,logo,accent) VALUES(?,?,?,?) ON CONFLICT(workspace_id) DO UPDATE SET theme=excluded.theme,logo=excluded.logo,accent=excluded.accent').run(a.workspace_id,theme,logo,accent);
      send(res,200,{ok:true});return true;
    }
    if(p==='/api/dashboard-data'&&req.method==='GET'){
      const year=String(url.searchParams.get('year')||'');
      if(!/^\d{4}$/.test(year)){send(res,400,{error:'Choose a valid year.'});return true;}
      const rows=db.prepare(`SELECT substr(e.entry_date,1,7) month,
        SUM(CASE WHEN a.account_type='income' THEN l.credit_minor-l.debit_minor ELSE 0 END) income,
        SUM(CASE WHEN a.account_type='expense' THEN l.debit_minor-l.credit_minor ELSE 0 END) expenses,
        SUM(CASE WHEN a.code IN ('1000','1010') THEN l.debit_minor-l.credit_minor ELSE 0 END) cash
        FROM journal_entries e JOIN journal_lines l ON l.journal_entry_id=e.id JOIN accounts a ON a.id=l.account_id
        WHERE e.workspace_id=? AND e.status='posted' AND substr(e.entry_date,1,4)=? GROUP BY month ORDER BY month`).all(a.workspace_id,year);
      send(res,200,{rows});return true;
    }
    send(res,404,{error:'Not found.'});return true;
  };
};
