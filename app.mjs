import {renderStyleExhibition} from './style-exhibition.mjs?v=15';
import {renderGuide} from './guide.mjs?v=15';
import {repoIntro} from './repo-intros.mjs';
import {toolLogo} from './tool-logos.mjs';
import {linkVideoSources,renderVideoSources,renderVideoCollection} from './video-tools.mjs';
import {mountCanvasHome} from './canvas-home.mjs?v=23';
import {applyLook} from './appearance.mjs?v=15';
import {settingsPage} from './settings.mjs?v=19';
import {getSitePreferences} from './site-preferences.mjs?v=13';
import {tools,projects,formatStars,searchTools,checkedAt} from './core.mjs?v=18';
import {icon,esc,toast,copy,storeGet,storeSet} from './ui.mjs';
import {mountTool} from './panels.mjs?v=18';
import {mountNotes} from './native-tools.mjs?v=15';
import {mountXhsCollection} from './xhs-collection.mjs?v=20';
const root=document.querySelector('#app');root.innerHTML='<div class="startup">正在加载工作台…</div>';
const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error('暂时无法加载数据，请稍后重试。');return r.json();};
async function readHostedRankings() {
  const response = await fetch('./api/github-rankings', {cache:'no-store', signal:AbortSignal.timeout(3500)});
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('暂时无法读取最新榜单，仍显示上次数据。请稍后重试。');
  }
  return (await response.json()).feeds;
}
const [research,github,videoData,hostedRankings]=await Promise.all([
  json('./data/discovery.json'),json('./data/github.json'),json('./data/video-tools.json'),readHostedRankings().catch(()=>null)
]);
const videoSources=linkVideoSources(videoData);
const software=[...research.software,...videoData.software].map(s=>({...s,id:'soft/'+s.id,slug:s.id,desc:s.summary,icon:'desktop',type:'software',videos:videoSources.get(s.id)||[]}));
const webpages=research.websites.filter(s=>!['excalidraw','markmap'].includes(s.id)).map(s=>({...s,id:'web/'+s.id,slug:s.id,desc:s.summary,icon:'link',type:'website'}));
const catalog=tools.map(t=>({...t,type:t.external?'resource':'tool'}));
let feeds=github.feeds,rankTab='daily',softwareFilter='全部',resourceFilter='全部',dispose=()=>{},query='',comparison=storeGet('comparison',[]),refreshing=false;
function mergeRankings(updates) {
  for (const name of Object.keys(feeds)) {
    const feed = updates?.[name];
    if (Array.isArray(feed?.items) && feed.items.length &&
        Date.parse(feed.fetchedAt) > Date.parse(feeds[name].fetchedAt)) feeds[name] = feed;
  }
}
mergeRankings(hostedRankings);
if(!Array.isArray(comparison))comparison=[];comparison=comparison.filter(id=>software.some(t=>t.id===id)).slice(0,3);
const cachedFeeds=storeGet('github-feeds',{});for(const key of ['stars','new']){const f=cachedFeeds?.[key];if(!hostedRankings?.[key]&&f&&Date.parse(f.fetchedAt)>Date.parse(feeds[key].fetchedAt)&&Array.isArray(f.items)&&f.items.length<=30&&f.items.every(r=>/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r.repo)&&Number.isFinite(r.stars)&&typeof r.description==='string'&&r.url==='https://github.com/'+r.repo))feeds[key]=f;}
let favorites=storeGet('favorites',[]),recent=storeGet('recent',[]);if(!Array.isArray(favorites))favorites=[];if(!Array.isArray(recent))recent=[];
function repositories(){return [...new Map(Object.values(feeds).flatMap(f=>f.items).map(r=>[r.repo,{...r,id:'gh/'+r.repo,type:'repo',desc:repoIntro(r),icon:'code',tags:r.description}])).values()];}
const entries=()=>[...catalog,...software,...webpages,...repositories()];
const find=id=>entries().find(t=>t.id===id);
const path=()=>location.hash.slice(1)||getSitePreferences().start;
const href=t=>t.type==='tool'?'#tool/'+t.id:t.type==='software'?'#software/'+t.slug:t.type==='repo'?'#repo/'+encodeURIComponent(t.repo):'#resource/'+encodeURIComponent(t.id);
const navs=[['home','grid','我的工作台'],['tools','palette','站内工具'],['software','desktop','Windows 小工具'],['github','trend','GitHub 榜单'],['discover','bolt','AI 资源库'],['games','grid','小游戏'],['favorites','star','我的收藏']];
root.innerHTML=`<div class="shell"><aside class="sidebar" id="sidebar"><a class="brand" href="#home"><span class="brand-logo">${icon('grid')}</span>随手工具</a><p class="wb-rail-kicker" aria-hidden="true">工作台导航</p><nav aria-label="更多导航">${navs.map(([id,ico,name])=>`<button data-nav="${id}">${icon(ico)}<span>${name}</span></button>`).join('')}</nav><a href="./arcade/" class="wb-rail-game">${icon('grid')}<span>潮汐游戏厅</span><span aria-hidden="true">↗</span></a><div class="sidebar-bottom"><button data-nav="settings">${icon('settings')}<span>设置</span></button></div></aside><div class="main-area"><header class="topbar"><a class="brand" href="#home" aria-label="随手工具首页"><span class="brand-logo">${icon('grid')}</span>随手工具</a><span class="brand-tagline">创作和日常工具</span><span id="breadcrumb" class="breadcrumb"></span><label class="search-box">${icon('search')}<input type="search" id="search" aria-label="搜索所有工具和资源" placeholder="搜索工具、软件或项目"><kbd>Ctrl K</kbd></label><a class="appearance-button" href="#appearance" aria-label="外观设置">${icon('palette')}<span>外观</span></a><button class="icon-button" id="theme" aria-label="切换深色模式">${icon('moon')}</button><button class="icon-button mobile-menu" id="menu" aria-label="打开导航" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button></header><nav class="workspace-nav" aria-label="主要导航">${navs.map(([id,ico,name])=>`<button data-nav="${id}">${icon(ico)}<span>${name}</span>${id==='favorites'?'<span id="fav-count" class="nav-count"></span>':''}</button>`).join('')}<button data-nav="settings" class="nav-settings">${icon('settings')}<span>设置</span></button></nav><main id="main" class="content" tabindex="-1"></main><footer class="site-footer"><a class="footer-brand" href="#home">随手工具</a><span>笔记和草稿保存在此浏览器</span><span class="footer-links"><a href="#exhibition">风格展厅</a><a href="#guide">使用说明</a><a href="#settings/about">开源参考与数据说明</a></span></footer></div></div>`;

const main=document.querySelector('#main'),search=document.querySelector('#search');
const shortDate=s=>new Date(s).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Hong_Kong'});
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(value){
  const preference=['light','dark','system'].includes(value)?value:'light';
  const theme=preference==='system'?(systemTheme.matches?'dark':'light'):preference;
  document.documentElement.dataset.theme=theme;
  storeSet('theme',preference);
  const button=document.querySelector('#theme');
  button.innerHTML=icon(theme==='dark'?'sun':'moon');
  button.setAttribute('aria-label',theme==='dark'?'切换浅色模式':'切换深色模式');
}
applyTheme(storeGet('theme','light'));
systemTheme.addEventListener('change',()=>{if(storeGet('theme','light')==='system')applyTheme('system');});
document.querySelector('#theme').onclick=()=>{
  applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  if(path()==='appearance')render();
};
function menuClose(){document.querySelector('#sidebar').classList.remove('open');document.querySelector('#menu').setAttribute('aria-expanded','false');}
document.querySelector('#menu').onclick=()=>{const open=document.querySelector('#sidebar').classList.toggle('open');document.querySelector('#menu').setAttribute('aria-expanded',String(open));};
function remember(id){recent=[id,...recent.filter(x=>x!==id)].slice(0,12);storeSet('recent',recent);}
function star(t){const yes=favorites.includes(t.id);return `<button class="icon-button favorite ${yes?'selected':''}" data-star="${esc(t.id)}" aria-label="${yes?'取消收藏':'收藏'}${esc(t.name)}" aria-pressed="${yes}">${icon('star')}</button>`;}
function badge(t){return t.type==='tool'?'站内工具':t.type==='software'?t.category:t.type==='repo'?'GitHub 项目':t.type==='website'?'有趣网页':t.kindLabel;}
function row(t,compact=false){return `<article class="entry-row ${compact?'compact':''}"><a class="entry-main" href="${href(t)}"><span class="entry-symbol type-${t.type} ${t.category||''}">${toolLogo(t.slug||t.id,t.icon||'grid')}</span><div class="entry-copy"><strong>${esc(t.name)}</strong><p>${esc(t.desc||'')}</p><span class="meta">${esc(badge(t)||'')} ${t.project?' · '+esc(projects[t.project].name):''}${t.stars?' · '+formatStars(t.stars)+' Stars':''}</span></div></a>${star(t)}</article>`;}
function heading(title,description='',action=''){return `<div class="page-heading"><div><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div>${action}</div>`;}
function list(items, empty = ['暂无内容', '试试其他分类，或搜索工具。']) {
  if (items.length) return `<div class="entry-list">${items.map(t=>row(t)).join('')}</div>`;
  const [title, description] = empty;
  return `<div class="empty-state">${icon('search')}<h2>${esc(title)}</h2><p>${esc(description)}</p><a class="button" href="#tools">浏览工具</a></div>`;
}
function searchPage() {
  if (!query.trim()) {
    main.innerHTML = heading('搜索工具和资源','可以输入名称或用途，例如「白板」或「桌面整理」。');
    return;
  }
  const result = searchTools(entries(),query);
  main.innerHTML = heading('搜索结果',result.length ? `找到 ${result.length} 项。` : '') +
    list(result,['没有找到相关内容','试试更短的词，或按用途搜索，例如「桌面整理」。']);
}
function sectionTitle(name,link,label='查看全部'){return `<div class="section-heading"><h2>${name}</h2>${link?`<a href="${link}" class="text-link">${label}</a>`:''}</div>`;}
function home(){dispose=mountCanvasHome(main,{software,feeds,recent,find,row,shortDate});}
function toolsPage(filter){const local=catalog.filter(t=>t.type==='tool'&&(!filter||filter==='all'||t.category===filter));main.innerHTML=heading(filter==='games'?'小游戏':'站内工具',filter==='games'?'选择一个游戏，直接在浏览器里玩。':'按用途找工具，选中即可打开。',filter==='games'?'<a class="button primary" href="./arcade/">打开潮汐游戏厅 · 14 款</a>':'')+`<div class="tabs">${[['all','全部'],['creation','创作'],['daily','日常'],['media','图片'],['games','小游戏']].map(([id,n])=>`<a href="#tools/${id}" class="${(filter||'all')===id?'active':''}">${n}</a>`).join('')}</div>`+list(local);}
function softwarePage(){const categories=['全部','视频推荐',...new Set(software.map(s=>s.category))];let matches=softwareFilter==='全部'?software:software.filter(s=>softwareFilter==='视频推荐'?s.videos.length:s.category===softwareFilter);main.innerHTML=heading('Windows 小工具','按用途筛选软件，查看抖音推荐视频，或从官方入口下载。',`<a href="#compare" class="button quiet">${icon('desktop')}对比清单 <span id="compare-count">${comparison.length}</span></a>`)+`<div class="tabs wrap">${categories.map(c=>`<button data-software-filter="${c}" class="${softwareFilter===c?'active':''}">${c}</button>`).join('')}</div>${renderVideoCollection(videoData,software)}<div class="software-list">${matches.map(s=>`<article class="software-row"><a class="entry-main" href="${href(s)}"><span class="software-mark">${toolLogo(s.slug,'desktop')}</span><div class="entry-copy"><strong>${esc(s.name)}</strong><p>${esc(s.summary)}</p><div class="tags">${s.tags.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}${s.videos.length?`<span>${s.videos.length} 条推荐视频</span>`:''}</div></div></a><div class="software-actions"><button class="button small ${comparison.includes(s.id)?'active':''}" data-compare="${s.id}">${comparison.includes(s.id)?'已加入对比':'加入对比'}</button>${star(s)}</div></article>`).join('')}</div><p class="section-note">费用、许可证和安装方式以软件官网为准。</p>`;}
function detail(t){remember(t.id);const isSoftware=t.type==='software',isRepo=t.type==='repo';const source=t.repoURL||t.sourceRepoUrl||t.url||t.officialURL;main.innerHTML=`<a class="back-link" href="${isSoftware?'#software':isRepo?'#github':'#discover'}">${isSoftware?'返回 Windows 小工具':isRepo?'返回 GitHub 榜单':'返回 AI 资源库'}</a><div class="detail-heading"><span class="detail-symbol">${toolLogo(t.repo||t.slug||t.id,t.icon||'link')}</span><div><h1>${esc(isRepo?t.repo:t.name)}</h1><p>${esc(t.desc)}</p></div>${star(t)}</div>${isSoftware?`<div class="detail-layout"><article class="detail-content"><h2>软件用途</h2><p>${esc(t.summary)}</p><div class="tags">${t.tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div><h2>安装信息</h2><dl class="facts"><div><dt>适用系统</dt><dd>${esc(t.platform.join(' / '))}</dd></div><div><dt>费用说明</dt><dd>${esc(t.pricing||'请查看官方最新说明')}</dd></div><div><dt>开源许可</dt><dd>${esc(t.license||'请查看项目许可')}</dd></div><div><dt>便携版本</dt><dd>${esc(t.portable===true?'官方提供':typeof t.portable==='string'?t.portable:'本次未核验，请查看官方安装说明')}</dd></div>${t.adminRequirement?`<div><dt>安装权限</dt><dd>${esc(t.adminRequirement)}</dd></div>`:''}</dl>${t.verifiedRequirements?.length?`<h2>使用提示</h2><ul>${t.verifiedRequirements.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${renderVideoSources(t.videos)}<h2>官方来源</h2><ul class="source-links">${t.sources.map(url=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(url).hostname+new URL(url).pathname)}</a></li>`).join('')}</ul></article><aside class="detail-aside"><h2>下载与对比</h2><p>在 Windows 上安装前，请查看支持的系统和费用。</p><a class="button primary" href="${esc(t.downloadURL)}" target="_blank" rel="noopener noreferrer">${icon('download')}打开官方下载页</a><button class="button" data-compare="${t.id}">${comparison.includes(t.id)?'已加入对比':'加入对比'}</button><a class="text-link" href="${esc(t.officialURL)}" target="_blank" rel="noopener noreferrer">查看官网</a><p class="meta">来源核验：${t.videos.length?videoData.checkedAt:research.verifiedAt.slice(0,10)}</p></aside></div>`:isRepo?`<div class="detail-layout"><article class="detail-content"><div class="repo-stats"><span>${icon('star')} ${formatStars(t.stars)} Stars</span>${t.language?`<span>${esc(t.language)}</span>`:''}${t.license?`<span>${esc(t.license)}</span>`:''}</div><h2>GitHub 原文简介</h2><p>${esc(t.description||'这个仓库暂未提供简介。')}</p>${t.topics?.length?`<div class="tags">${t.topics.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}<h2>README</h2><p>可以在这里读取项目的 README 原文。</p><button class="button" id="load-readme">加载 README</button><pre id="readme" class="readme" hidden></pre><p id="readme-status" class="meta" role="status"></p></article><aside class="detail-aside"><h2>项目链接</h2><button class="button primary" id="copy-clone">${icon('copy')}复制克隆命令</button><a class="button" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">查看 GitHub 源码</a><p class="meta">榜单来源：GitHub 官方 Trending / REST API。星标与上榜信息是带时间的快照。</p></aside></div>`:`<div class="detail-layout"><article class="detail-content"><h2>${esc(t.kindLabel||t.category||'关于这个入口')}</h2><p>${esc(t.desc)}</p><h2>使用方法</h2><p>${esc(t.notes||'打开原站查看完整内容，也可以先收藏这个入口。')}</p><div class="tags">${(Array.isArray(t.tags)?t.tags:String(t.tags||'').split(' ')).map(x=>`<span>${esc(x)}</span>`).join('')}</div><h2>内容来源</h2><p>目录、在线服务和社区内容由原作者维护。</p></article><aside class="detail-aside"><h2>资源链接</h2><a class="button primary" href="${esc(t.url||t.officialURL)}" target="_blank" rel="noopener noreferrer">打开原站</a><button class="button" id="copy-resource">${icon('copy')}复制网址</button>${source?`<a class="text-link" href="${esc(source)}" target="_blank" rel="noopener noreferrer">查看项目来源</a>`:''}<p class="meta">将在新标签页打开原站。</p></aside></div>`}`;
 if(isRepo){document.querySelector('#copy-clone').onclick=()=>copy('git clone https://github.com/'+t.repo+'.git');document.querySelector('#load-readme').onclick=async e=>{e.target.disabled=true;const status=document.querySelector('#readme-status');status.textContent='正在加载 README…';try{const r=await fetch('https://api.github.com/repos/'+t.repo+'/readme',{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error('暂时无法加载 README。请稍后重试，或打开 GitHub 仓库。');const d=await r.json();if(d.encoding!=='base64'||d.size>500000)throw Error('此 README 无法在站内显示。请打开 GitHub 仓库阅读。');const text=new TextDecoder().decode(Uint8Array.from(atob(d.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));const pre=document.querySelector('#readme');if(!pre)return;pre.hidden=false;pre.textContent=text;status.textContent='README 已加载。';}catch(err){if(status.isConnected)status.textContent=err.message;}finally{if(e.target.isConnected)e.target.disabled=false;}};}else if(!isSoftware)document.querySelector('#copy-resource').onclick=()=>copy(t.url||t.officialURL);
}
function comparePage(){const items=comparison.map(find).filter(Boolean);main.innerHTML=heading('软件对比','最多对比 3 个软件的用途、支持系统和费用。')+(items.length?`<div class="compare-scroll"><table class="comparison"><thead><tr><th>比较项目</th>${items.map(t=>`<th><a href="${href(t)}">${esc(t.name)}</a><button data-compare="${t.id}" class="icon-button" aria-label="移除${esc(t.name)}">${icon('close')}</button></th>`).join('')}</tr></thead><tbody>${[['解决什么',t=>t.summary],['适用系统',t=>t.platform.join(' / ')],['费用',t=>t.pricing],['许可证',t=>t.license]].map(([label,fn])=>`<tr><th>${label}</th>${items.map(t=>`<td>${esc(fn(t)||'查看官方说明')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<div class="empty-state"><h2>还没有添加软件</h2><p>在「Windows 小工具」里选择「加入对比」。</p><a class="button primary" href="#software">浏览软件</a></div>');}
const rankNames={daily:'每日热门',weekly:'本周热门',growth:'升星快',stars:'总星标榜',new:'近 30 天新作'};
function ranking(){let feed=feeds[rankTab==='growth'?'weekly':rankTab];const items=rankTab==='growth'?[...feed.items].sort((a,b)=>(b.growth||0)-(a.growth||0)):feed.items;main.innerHTML=heading('GitHub 榜单','看项目排行、读简介和 README，或收藏想跟进的项目。',`<button class="button quiet" id="refresh-feed" ${refreshing?'disabled':''}>${icon('refresh')}${refreshing?'正在更新…':!hostedRankings&&['stars','new'].includes(rankTab)?'更新排行':'检查榜单更新'}</button>`)+`<div class="tabs wrap">${Object.entries(rankNames).map(([id,n])=>`<button data-rank="${id}" class="${rankTab===id?'active':''}">${n}</button>`).join('')}</div><div class="feed-info"><p>${rankTab==='growth'?'按 GitHub 本周 Trending 上榜项目的“本周新增 Stars”降序排列，非全站增长榜。':rankTab==='stars'?'按 GitHub 搜索结果的总 Stars 降序排列，排除已归档仓库。':rankTab==='new'?'近 30 天创建的公开仓库，按总星标数排序。':'GitHub 官方 Trending 榜单，保留原站排序。'}</p><span>上次更新 ${shortDate(feed.fetchedAt)}（香港时间）</span></div><p id="feed-message" class="meta" role="status"></p><div class="rank-table">${items.map((r,i)=>{const t={...r,id:'gh/'+r.repo,type:'repo',name:r.repo};return `<article class="rank-row"><span class="rank-number">${i+1}</span><a href="${href(t)}" class="rank-copy"><strong>${esc(r.repo)}</strong><p>${esc(repoIntro(r))}</p><span class="meta">${esc(r.language||'未标注语言')}</span></a><div class="rank-metrics"><strong>${formatStars(r.stars)}<small>Stars</small></strong>${r.growth!==undefined&&r.growth!==null?`<span class="growth">+${formatStars(r.growth)}<small>${rankTab==='daily'?'当日新增':'本周新增'}</small></span>`:''}</div>${star(t)}</article>`;}).join('')}</div><div class="section-note">数据来源：<a href="${esc(feed.source)}" target="_blank" rel="noopener noreferrer">GitHub 官方页面 / API</a>。${hostedRankings?'榜单每天自动检查更新。':'当前显示随网站发布的榜单快照。'}抓取失败时保留上一次成功的数据。</div>`;document.querySelector('#refresh-feed').onclick=refreshFeed;}
async function refreshFeed(){if(refreshing)return;refreshing=true;ranking();const selected=rankTab;let updateMessage='';try{if(hostedRankings){mergeRankings(await readHostedRankings());updateMessage='已检查最新榜单，采集时间显示在上方。';}else if(['stars','new'].includes(selected)){const since=new Date(Date.now()-30*86400000).toISOString().slice(0,10),q=selected==='stars'?'stars:>10000 archived:false':'created:>'+since+' stars:>50 archived:false';const url='https://api.github.com/search/repositories?q='+encodeURIComponent(q)+'&sort=stars&order=desc&per_page=20';const r=await fetch(url);if(!r.ok)throw Error('暂时无法更新 GitHub 榜单，仍可查看上次结果。稍后再试。');const d=await r.json();feeds[selected]={source:url,fetchedAt:new Date().toISOString(),items:d.items.map((v,i)=>({repo:v.full_name,name:v.name,description:v.description||'',stars:v.stargazers_count,language:v.language||'',url:v.html_url,rank:i+1,topics:v.topics,license:v.license?.spdx_id}))};updateMessage='已从 GitHub 获取最新排行。';storeSet('github-feeds',Object.fromEntries(Object.entries(feeds).filter(([key])=>['stars','new'].includes(key))));}else{const d=await json('./data/github.json?t='+Date.now());mergeRankings(d.feeds);updateMessage='检查完成。榜单时间显示在上方。';}}catch{updateMessage='暂时无法更新榜单，仍显示上次数据。请稍后重试。';toast(updateMessage);}finally{refreshing=false;if(path()==='github'){ranking();document.querySelector('#feed-message').textContent=updateMessage;}}}
function discoverPage(filter){if(filter)resourceFilter=filter==='skills'?'Skills':filter;const resources=catalog.filter(t=>t.type==='resource');const all=[...resources,...webpages];const tabs=['全部','Skills','Agent','有趣网页','游戏目录'];const matches=resourceFilter==='全部'?all:resourceFilter==='Skills'?all.filter(t=>t.category==='skills'):resourceFilter==='Agent'?all.filter(t=>t.category==='agents'):resourceFilter==='有趣网页'?webpages:all.filter(t=>t.category==='games');main.innerHTML=heading('AI 资源库','浏览 Skills、Agent 和网页工具，查看用途与来源。','<a class="button" href="#discover/xiaohongshu">小红书收藏</a>')+`<div class="tabs wrap">${tabs.map(c=>`<button data-resource-filter="${c}" class="${resourceFilter===c?'active':''}">${c}</button>`).join('')}</div>`+list(matches);}
function settings(section){
  settingsPage(main,{section,applyTheme,research,projects,onRestore(){
    const storedFavorites=storeGet('favorites',[]);
    const storedRecent=storeGet('recent',[]);
    favorites=Array.isArray(storedFavorites)?storedFavorites:[];
    recent=Array.isArray(storedRecent)?storedRecent:[];
    const savedComparison=storeGet('comparison',[]);
    comparison=Array.isArray(savedComparison)?savedComparison.filter(id=>software.some(t=>t.id===id)).slice(0,3):[];
    applyLook(storeGet('look','clear'));
    applyTheme(storeGet('theme','light'));
    render();
  }});
}
root.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]');if(nav){query='';search.value='';location.hash=nav.dataset.nav;menuClose();if(path()===nav.dataset.nav){render();window.scrollTo(0,0);}}const s=e.target.closest('[data-star]');if(s){const id=s.dataset.star;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];storeSet('favorites',favorites);document.querySelector('#fav-count').textContent=favorites.length||'';root.querySelectorAll('[data-star]').forEach(b=>{if(b.dataset.star===id){const yes=favorites.includes(id);b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',yes);b.setAttribute('aria-label',(yes?'取消收藏':'收藏')+(find(id)?.name||id));}});toast(favorites.includes(id)?'已添加到收藏':'已取消收藏');if(path()==='favorites')render();}const compare=e.target.closest('[data-compare]');if(compare){const id=compare.dataset.compare;if(comparison.includes(id))comparison=comparison.filter(x=>x!==id);else if(comparison.length>=3){toast('最多对比 3 个软件。先移除一个，再添加新的。');return;}else comparison.push(id);storeSet('comparison',comparison);render();}const sf=e.target.closest('[data-software-filter]');if(sf){softwareFilter=sf.dataset.softwareFilter;render();}const rf=e.target.closest('[data-resource-filter]');if(rf){resourceFilter=rf.dataset.resourceFilter;render();}const rank=e.target.closest('[data-rank]');if(rank){rankTab=rank.dataset.rank;render();}});
search.oninput=()=>{query=search.value;if(path()!=='search')location.hash='search';else render();};document.addEventListener('keydown',e=>{if(e.defaultPrevented)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select();}if(e.key==='Escape'){menuClose();if(document.activeElement===search){search.value='';query='';location.hash='home';}}});
function render(){dispose();dispose=()=>{};let route=path();const old={'all':'home','category/image':'tools/media','category/creation':'tools/creation','category/games':'games','category/skills':'discover/skills','category/agents':'discover/Agent','about':'settings'};if(old[route]){location.replace('#'+old[route]);return;}const top=route.split('/')[0];const toolCategory=top==='tool'?find(route.slice(5))?.category:null;const active=top==='appearance'?'settings':top==='tool'?(toolCategory==='games'?'games':'tools'):top;
 document.querySelectorAll('[data-nav]').forEach(b=>{const selected=b.dataset.nav===active;b.classList.toggle('active',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});document.querySelector('#fav-count').textContent=favorites.length||'';const title=navs.find(n=>n[0]===top)?.[2]||(top==='appearance'?'外观设置':top==='settings'?'设置':top==='guide'?'使用说明':top==='exhibition'?'风格展厅':'我的工作台');document.querySelector('#breadcrumb').textContent=title;document.title=title+' · 随手工具';
 if(top==='tool'){const t=find(route.slice(5));if(t?.type==='tool'){remember(t.id);document.querySelector('#breadcrumb').textContent=t.name;document.title=t.name+' · 随手工具';main.innerHTML=`<a class="back-link" href="${t.category==='games'?'#games':'#tools'}">${t.category==='games'?'返回小游戏':'返回站内工具'}</a>${heading(t.name,t.desc,star(t))}${t.project?`<p class="engine-note">${t.id==='fluid'?'由 WebGL Fluid Simulation 提供引擎 · 画面不自动保存，请主动导出':t.category==='games'?'移植自 '+projects[t.project].name+' · 保留 MIT 许可 · 本局进度不保存':'由 '+projects[t.project].name+' 提供引擎 · 草稿自动保存在本机 · 建议定期导出'}</p>`:''}<div id="tool-panel"></div>`;dispose=mountTool(t.id,document.querySelector('#tool-panel'));return;}}
 if(top==='software'&&route.includes('/')){const t=software.find(t=>t.slug===route.slice(9));if(t){detail(t);return;}}
 if(top==='repo'){let repo;try{repo=decodeURIComponent(route.slice(5));}catch{}const t=repositories().find(t=>t.repo===repo);if(t){detail(t);return;}}
 if(top==='resource'){let id;try{id=decodeURIComponent(route.slice(9));}catch{}const t=find(id);if(t){detail(t);return;}}
 if(route==='discover/xiaohongshu'){dispose=mountXhsCollection(main);document.title='小红书收藏 · 随手工具';return;}
 if(top==='home')home();else if(top==='tools')toolsPage(route.split('/')[1]);else if(top==='games')toolsPage('games');else if(top==='software')softwarePage();else if(top==='compare')comparePage();else if(top==='github')ranking();else if(top==='discover')discoverPage(route.split('/')[1]);else if(top==='guide')renderGuide(main);else if(top==='exhibition')renderStyleExhibition(main,route.split('/')[1]);else if(top==='settings')settings(route.split('/')[1]);else if(top==='appearance')settings('appearance');else if(top==='favorites'){main.innerHTML=heading('我的收藏')+list(favorites.map(find).filter(Boolean),['还没有收藏','点工具、软件或项目旁的星标，它就会出现在这里。']);}else if(top==='search')searchPage();else{main.innerHTML=heading('找不到这个页面','试试搜索工具，或返回工作台。')+'<a class="button primary" href="#home">回到工作台</a>';}}
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});};
function positionRoute(focusCatalog) {
  const route = path();
  const [section, work] = route.split('/');
  const target = route === 'home/exhibit'
    ? main.querySelector('#folio-title')
    : section === 'exhibition' && work && document.getElementById('work-' + work);
  if (target) {
    target.scrollIntoView({block:'start'});
    target.querySelector('h2')?.focus({preventScroll:true});
  } else {
    window.scrollTo(0,0);
    if (focusCatalog && route === 'exhibition') main.querySelector('#exhibition-title')?.focus({preventScroll:true});
  }
}

function showRoute(event) {
  render();
  menuClose();
  positionRoute(Boolean(event));
}

root.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#exhibition"]');
  if (!link || link.hash !== location.hash || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  positionRoute(true);
});

window.addEventListener('hashchange',showRoute);
showRoute();
