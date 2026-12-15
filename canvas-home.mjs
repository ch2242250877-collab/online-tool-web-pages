import {renderWorkbenchGallery} from './workbench-gallery.mjs?v=15';
import {repoIntro} from './repo-intros.mjs';
import {toolLogo} from './tool-logos.mjs';
import {icon,esc} from './ui.mjs';
import {mountNotes} from './native-tools.mjs?v=15';

const shortcuts=[
 ['whiteboard','palette','自由白板','把想法画下来'],
 ['mindmap','hash','思维导图','把思路分清楚'],
 ['markdown','text','Markdown 写作','写文档，边写边预览'],
 ['diagram','code','流程与时序图','把步骤画成图'],
 ['image','image','图片轻处理','缩放、压缩、转格式'],
 ['signature','palette','手写签名','导出透明签名'],
 ['focus','clock','专注计时','为一件事设个计时'],
 ['fluid','palette','流体画室','拖动画布，让颜色流动']
];
const arrow='<span class="wb-arrow" aria-hidden="true">↗</span>';
const diagram=`<div class="wb-diagram" aria-hidden="true">
 <div class="wb-diagram-top"><span>FIG. 01</span><span>THE WORKBENCH</span></div>
 <svg viewBox="0 0 480 222" focusable="false" role="presentation">
  <g fill="none" stroke="currentColor" stroke-width=".55" opacity=".55">
    <path d="M20 10v202M460 10v202M20 31h440M20 190h440M61 10v202M419 10v202M20 111h440M240 10v202"/>
    <circle cx="240" cy="111" r="96"/><circle cx="240" cy="111" r="73" stroke-dasharray="3 4"/>
    <path d="M61 52h90l42 42M61 165h90l42-42M287 111h132M151 52v113M314 66v100"/>
  </g>
  <path class="wb-orbit" d="M163 150 246 55l67 45-77 81z" fill="#84a4ff" fill-opacity=".35" stroke="#a5baff" stroke-width="1"/>
  <path d="M190 135l50-84 50 29v64l-50 28-50-27Z" fill="#eef2ff"/>
  <path d="M190 135l50-84v59z" fill="#a9baff"/>
  <path d="M240 110l50-30v64l-50 28z" fill="#8ba5ff"/>
  <path d="M198 81l42-24 42 24-42 24z" fill="#fff"/>
  <path d="M220 119v15l11 6v-15zM248 122l23-13v8l-23 13zm0 14 23-13v8l-23 13z" fill="#2445c5"/>
  <rect x="58" y="48" width="8" height="8" rx="2" fill="#ffd278"/><circle cx="61" cy="165" r="4" fill="#cddaff"/>
  <circle cx="419" cy="111" r="7" fill="#ffd278"/><circle cx="419" cy="111" r="12" fill="none" stroke="#ffd278" stroke-width=".7"/>
  <g fill="#e1e9ff" font-family="ui-monospace,monospace" font-size="9" letter-spacing="1"><text x="74" y="47">01 / CREATE</text><text x="74" y="181">02 / KEEP</text><text x="340" y="101">03 / PLAY</text></g>
 </svg>
 <div class="wb-diagram-bottom"><span>01—03 / QUICK ACCESS</span><span>+</span></div>
 </div>`;
export function mountCanvasHome(node,{software,feeds,recent,find,row,shortDate}){
 const picks=['deskbox','flow-launcher','everything'].map(id=>software.find(s=>s.slug===id)).filter(Boolean);
 const daily=feeds.daily;
 node.innerHTML=`<div class="wb-home">
 <section class="wb-hero" aria-labelledby="wb-title"><div class="wb-intro">
  <p class="wb-kicker"><span></span> SUISHOU / 工作台</p>
  <h1 id="wb-title">随手工具<span>.</span></h1>
  <p>画草图、记灵感、处理图片。<br class="wb-desktop-only">想放松时，去游戏厅骑一圈。</p>
  <div class="wb-actions"><a class="button primary wb-primary" href="#tools">浏览所有工具 ${arrow}</a><a href="#tool/whiteboard" class="wb-secondary">打开白板 ${arrow}</a></div>
 </div>${diagram}</section>
 <nav class="wb-lanes" aria-label="快速开始">
  <a class="wb-lane" href="#tools/creation"><span class="wb-lane-index">01 / CREATE</span><span class="wb-lane-icon">${icon('palette')}</span><strong>创作工具</strong><small>白板、导图、写作</small>${arrow}</a>
  <a class="wb-lane" href="#tool/notes"><span class="wb-lane-index">02 / KEEP</span><span class="wb-lane-icon">${icon('text')}</span><strong>速记与待办</strong><small>想法和待办自动保存在本机</small>${arrow}</a>
  <a class="wb-lane wb-lane-game" href="./arcade/"><span class="wb-lane-index">03 / PLAY</span><span class="wb-lane-icon">${icon('grid')}</span><strong>潮汐游戏厅</strong><small>14 款游戏 · 十关骑行等你</small>${arrow}</a>
 </nav>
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
 return mountNotes(node.querySelector('#home-notes'),true);
}
