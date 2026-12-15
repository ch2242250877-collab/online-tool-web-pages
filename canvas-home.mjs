import {renderWorkbenchGallery} from './workbench-gallery.mjs?v=15';
import {repoIntro} from './repo-intros.mjs';
import {toolLogo} from './tool-logos.mjs';
import {icon,esc} from './ui.mjs';
import {mountNotes} from './native-tools.mjs?v=15';

const shortcuts=[
 ['mindmap','hash','思维导图','把思路分清楚'],
 ['markdown','text','Markdown 写作','写文档，边写边预览'],
 ['diagram','code','流程与时序图','把步骤画成图'],
 ['textcard','text','文字卡片','把文字排成一张图'],
 ['signature','palette','手写签名','导出透明签名'],
 ['focus','clock','专注计时','为一件事设个计时'],
 ['fluid','palette','流体画室','拖动画布，让颜色流动']
];
const arrow='<span class="wb-arrow" aria-hidden="true">↗</span>';
export function mountCanvasHome(node,{software,feeds,recent,find,row,shortDate}){
 const picks=['deskbox','flow-launcher','everything'].map(id=>software.find(s=>s.slug===id)).filter(Boolean);
 const daily=feeds.daily;
 node.innerHTML=`<div class="wb-home">
 <section class="wb-launch" aria-labelledby="wb-title">
  <div class="wb-launch-top"><span><i></i> SUISHOU WORKSPACE</span><a href="#tools">工具目录 ↗</a></div>
  <div class="wb-launch-body">
   <h1 id="wb-title">今天要做什么？</h1>
   <p>找工具、记灵感，或进游戏厅玩一会儿</p>
   <form class="wb-launch-search" id="wb-open-search" role="search">${icon('search')}<input type="search" aria-label="搜索工具、软件或项目" placeholder="搜索工具、软件或项目" required><button type="submit">搜索 <span aria-hidden="true">↵</span></button></form>
   <nav class="wb-launch-links" aria-label="快速分类"><a href="#tools/creation">创作工具</a><a href="#software">Windows 软件</a><a href="#discover">AI 资源</a><a href="./arcade/">潮汐游戏厅 ${arrow}</a></nav>
  </div>
 </section>
 <section class="wb-feature" aria-labelledby="wb-feature-title">
  <header class="wb-section-head"><h2 id="wb-feature-title">先试这几个</h2><a class="text-link" href="#tools">所有工具 ${arrow}</a></header>
  <div class="wb-lanes">
   <a class="wb-feature-card" href="#tool/whiteboard"><span class="wb-feature-icon">${icon('palette')}</span><strong>自由白板</strong><small>拖、画、贴，把思路摆出来</small>${arrow}</a>
   <a class="wb-feature-card" data-tone="mint" href="#tool/notes"><span class="wb-feature-icon">${icon('text')}</span><strong>速记与待办</strong><small>打开就能写，自动存在本机</small>${arrow}</a>
   <a class="wb-feature-card" data-tone="violet" href="#tool/image"><span class="wb-feature-icon">${icon('image')}</span><strong>图片轻处理</strong><small>压缩、缩放、格式转换</small>${arrow}</a>
  </div>
 </section>
 <div class="wb-workgrid">
  <section class="wb-panel wb-tools" aria-labelledby="wb-shortcuts">
   <header class="wb-section-head"><div><p class="wb-kicker">01 / TOOLS</p><h2 id="wb-shortcuts">常用工具</h2></div><a class="text-link" href="#tools">查看全部 ${arrow}</a></header>
   <div class="wb-shortcuts">${shortcuts.map(([id,ico,name,desc])=>`<a href="#tool/${id}">${toolLogo(id,ico)}<span><strong>${name}</strong><small>${desc}</small></span>${arrow}</a>`).join('')}</div>
  </section>
  <section class="wb-panel wb-notes" aria-label="随手记和待办"><header class="wb-section-head"><p class="wb-kicker">02 / NOTES</p><a class="text-link" href="#tool/notes">展开笔记 ${arrow}</a></header><div id="home-notes" class="studio-note"></div></section>
 </div>
 ${renderWorkbenchGallery(recent,find)}
 <div class="studio-discovery wb-discovery">
   <section class="wb-panel"><div class="wb-section-head"><div><p class="wb-kicker">03 / SOFTWARE</p><h2>Windows 小工具</h2></div><a href="#software" class="text-link">浏览软件 ${arrow}</a></div><div class="surface-list">${picks.map(t=>row(t,true)).join('')}</div></section>
   <section class="wb-panel"><div class="wb-section-head"><div><p class="wb-kicker">04 / RADAR</p><h2>GitHub 每日热门</h2><span class="meta">${shortDate(daily.fetchedAt)} 快照</span></div><a href="#github" class="text-link">浏览榜单 ${arrow}</a></div><div class="studio-repos">${daily.items.slice(0,3).map(r=>`<a href="#repo/${encodeURIComponent(r.repo)}"><span class="repo-glyph">${toolLogo(r.repo,'code')}</span><div><strong>${esc(r.repo)}</strong><p>${esc(repoIntro(r))}</p></div><span class="growth">+${esc(String(r.growth||0))}<small>当日新增</small></span></a>`).join('')}</div></section>
 </div>
 <section class="studio-footnote wb-footnote"><div>${icon('bolt')}<h2>AI 资源库</h2><p>找创作用的 Skills、Agent 和网页工具。</p></div><a class="button" href="#discover">浏览 AI 资源</a><a class="text-link" href="#games">站内小游戏</a></section>
 </div>`;
 node.querySelector('#wb-open-search').onsubmit=e=>{e.preventDefault();const query=e.currentTarget.querySelector('input').value.trim();if(!query)return;const input=document.getElementById('search');if(!input)return;input.value=query;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});};
 return mountNotes(node.querySelector('#home-notes'),true);
}
