'use strict';
// Featured stories published on the ZICA home page.
module.exports=function(){
  let cached=null,until=0;
  const decode=s=>String(s||'').replace(/&amp;/g,'&').replace(/&#8211;/g,'–').replace(/&#8217;/g,'’').replace(/&quot;/g,'"').replace(/&#039;/g,"'");
  return async function(){
    if(cached&&Date.now()<until)return cached;
    try{
      const response=await fetch('https://www.zica.co.zm/',{signal:AbortSignal.timeout(9000)});
      if(!response.ok)throw Error('Source unavailable');
      const html=await response.text(),articles=[...html.matchAll(/<article\b[^>]*class=["'][^"']*ln-item[^"']*["'][^>]*>[\s\S]*?<\/article>/gi)].slice(0,4);
      const rows=[];
      for(const match of articles){
        const a=match[0],link=a.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*title=["']([^"']+)["']/i),image=a.match(/<img\b[^>]*\ssrc=["']([^"']+)["']/i),date=a.match(/class=["']ln-date["'][^>]*>([^<]+)/i);
        if(!link||!image)continue;
        const page=new URL(decode(link[1])),photo=new URL(decode(image[1]));
        if(page.hostname!=='www.zica.co.zm'||photo.hostname!=='www.zica.co.zm'||photo.protocol!=='https:'||!photo.pathname.startsWith('/wp-content/uploads/'))continue;
        try{
          const picture=await fetch(photo,{signal:AbortSignal.timeout(6000)}),type=(picture.headers.get('content-type')||'').split(';')[0],buffer=Buffer.from(await picture.arrayBuffer());
          if(!picture.ok||!['image/jpeg','image/png','image/webp'].includes(type)||buffer.length>700000)continue;
          rows.push({institution:'ZICA',title:decode(link[2]),link:page.href,date:decode(date?.[1]),image:'data:'+type+';base64,'+buffer.toString('base64')});
        }catch{}
      }
      if(rows.length){cached={stories:rows,updatedAt:new Date().toISOString()};until=Date.now()+1800000;return cached;}
    }catch{}
    return cached||{stories:[],updatedAt:null};
  };
};
