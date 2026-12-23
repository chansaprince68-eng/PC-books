'use strict';
// Public institutional news, refreshed at most once per day while the service runs.
const DAY=24*60*60*1000;
const sources=[
  {name:'ZICA',home:'https://www.zica.co.zm/category/news/',wp:'https://www.zica.co.zm'},
  {name:'BoZ',home:'https://www.boz.zm/news/media-advisories'},
  {name:'SEC',home:'https://www.seczambia.org.zm/resources/multimedia/press-releases/'},
  {name:'ZICTA',home:'https://www.zicta.zm/media/publications'},
  {name:'ZRA',home:'https://www.zra.org.zm/?post_type=post',wp:'https://www.zra.org.zm'},
  {name:'NAPSA',home:'https://www.napsa.co.zm/news'},
  {name:'NHIMA',home:'https://www.nhima.co.zm/category/news/',wp:'https://www.nhima.co.zm'},
  {name:'ZIHRM',home:'https://www.zihrm.org.zm/'},
  {name:'PIA',home:'https://www.pia.org.zm/'},
  {name:'PACRA',home:'https://www.pacra.org.zm/'},
  {name:'FIC',home:'https://www.fic.gov.zm/publications/79-fic-news'}
];
const videos=[
  {institution:'ZICA',title:'CA Zambia Revised Curriculum',date:'21 Apr 2026',link:'https://www.zica.co.zm/2026/04/21/ca-zambia-revised-curriculum/',video:{kind:'youtube',id:'buH6IZpO8zA'}},
  {institution:'ZICA',title:'Student Portal Navigation & Exam Registration Webinar',date:'16 Oct 2025',link:'https://www.zica.co.zm/2025/10/16/missed-last-weeks-webinar-weve-got-you-covered/',video:{kind:'youtube',id:'_L2IxS2kFc8'}},
  {institution:'ZRA',title:'How to apply for a tax waiver under EVDS',date:'',link:'https://www.zra.org.zm/video-tutorials/',video:{kind:'mp4',url:'https://www.zra.org.zm/wp-content/uploads/2026/12/ZRA-PROMO-V10.mp4'}},
  {institution:'ZRA',title:'How to sign up for Smart Invoice',date:'',link:'https://www.zra.org.zm/video-tutorials/',video:{kind:'mp4',url:'https://www.zra.org.zm/wp-content/uploads/2026/07/How-to-sign-up-and-register-a-solution.mp4'}}
];
function attributes(tag){
  const result={};
  for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))result[m[1].toLowerCase()]=m[2]??m[3]??m[4];
  return result;
}
function videoReference(raw){
  try{
    const u=new URL(raw),host=u.hostname.replace(/^www\./,'');
    let id='';
    if(host==='youtu.be')id=u.pathname.split('/')[1];
    else if(['youtube.com','youtube-nocookie.com','m.youtube.com'].includes(host))id=u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([\w-]{11})/)?.[1];
    return /^[\w-]{11}$/.test(id||'')?{kind:'youtube',id}:null;
  }catch{return null;}
}
async function enrich(story){
  if(!story.link)return story;
  try{
    const html=await (await get(story.link)).text();
    const metas=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0]));
    const image=metas.find(m=>['og:image','twitter:image'].includes(m.property||m.name))?.content;
    if(!story.image&&image)story.image=localUrl(image,story.link);
    const article=html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i)?.[0]||html;
    const embeds=[...article.matchAll(/<iframe\b[^>]*>|<a\b[^>]*>/gi)].map(m=>attributes(m[0])).map(a=>a.src||a.href);
    const video=embeds.map(videoReference).find(Boolean);
    if(video)story.video=video;
  }catch{}
  return story;
}
function plain(value){
  return String(value||'').replace(/<[^>]*>/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(Number(n),0x10ffff)))
    .replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(Math.min(parseInt(n,16),0x10ffff)))
    .replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#039;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/&ndash;/g,'–').replace(/&rsquo;/g,'’').replace(/\s+/g,' ').trim();
}
function localUrl(raw,base){
  try{const u=new URL(String(raw).replace(/&amp;/g,'&'),base),h=new URL(base).hostname.replace(/^www\./,'');
    return u.protocol==='https:'&&u.hostname.replace(/^www\./,'')===h?u.href:null;
  }catch{return null;}
}
async function get(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'PCeeBooks-PublicResources/1.0','Accept':'application/json,text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.5'}});
  if(!r.ok)throw Error('Source unavailable');
  return r;
}
function dateLabel(value){const d=new Date(value);return value&&!Number.isNaN(d.getTime())?d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lusaka'}):'';}
async function readSource(source){
  if(source.wp){
    try{
      const r=await get(source.wp+'/wp-json/wp/v2/posts?per_page=4&_embed=wp:featuredmedia');
      const posts=await r.json();
      if(Array.isArray(posts)){
        const rows=posts.map(p=>({institution:source.name,title:plain(p.title?.rendered),link:localUrl(p.link,source.home),
          date:dateLabel(p.date),image:localUrl(p._embedded?.['wp:featuredmedia']?.[0]?.source_url,source.home)}))
          .filter(p=>p.title&&p.link);
        if(rows.length)return rows;
      }
    }catch{}
  }
  const html=await (await get(source.home)).text();
  const rows=[],seen=new Set();
  // Prefer article blocks, then look for descriptive links to news and publications.
  const blocks=[...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)].map(m=>m[0]);
  for(const block of [...blocks,html]){
    for(const m of block.matchAll(/<a\b([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*)>([\s\S]*?)<\/a>/gi)){
      const link=localUrl(m[2],source.home),title=plain(m[4])||plain((m[1]+m[3]).match(/title=["']([^"']+)/i)?.[1]);
      if(!link||seen.has(link)||title.length<20||title.length>220)continue;
      const u=new URL(link),path=u.pathname;
      if(/\.(pdf|png|jpe?g|webp|zip)$/i.test(path))continue;
      const inArticle=block!==html;
      if(!inArticle&&!/(news|press|release|notice|publication|media|update|announcement|\/20\d\d\/)/i.test(path))continue;
      if(u.href.replace(/\/$/,'')===source.home.replace(/\/$/,''))continue;
      seen.add(link);rows.push({institution:source.name,title,link,date:'',image:null});
      if(rows.length===4)return rows;
    }
    if(rows.length)break;
  }
  return rows;
}
module.exports=function(){
  let cache={stories:[],updatedAt:null},lastAttempt=0,inFlight=null;
  async function refresh(){
    if(inFlight)return inFlight;
    lastAttempt=Date.now();
    inFlight=(async()=>{
      const results=await Promise.allSettled(sources.map(readSource));
      const lists=results.map((r,i)=>r.status==='fulfilled'&&r.value.length?r.value:cache.stories.filter(s=>s.institution===sources[i].name));
      await Promise.all(lists.map(async list=>{await Promise.all(list.slice(0,2).map(enrich));}));
      const stories=[];
      for(let n=0;n<4;n++)for(const list of lists)if(list[n])stories.push(list[n]);
      if(stories.length)cache={stories,updatedAt:new Date().toISOString()};
      return {...cache,videos};
    })().finally(()=>{inFlight=null;});
    return inFlight;
  }
  const timer=setInterval(()=>{refresh().catch(()=>{});},DAY);timer.unref();
  return async function(){
    if(!lastAttempt||Date.now()-lastAttempt>=DAY)refresh().catch(()=>{});
    return {...cache,videos,refreshing:Boolean(inFlight)};
  };
};