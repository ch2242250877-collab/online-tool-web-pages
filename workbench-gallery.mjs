import {esc, icon} from './ui.mjs';
import {toolLogo} from './tool-logos.mjs';

const specimens = [
  {
    id: 'whiteboard',
    name: '自由白板',
    description: '画草图，整理想法',
    kind: 'board',
    symbol: 'palette',
    art: `<div class="board-paper"><span>周末观察册</span><i></i><small>去散步 · 拍照片 · 记颜色</small></div>
      <div class="board-note">收集<br>三种颜色</div><div class="board-swatch"><i></i><i></i><i></i></div>
      <svg class="board-route-art" viewBox="0 0 200 104" focusable="false">
        <path class="board-route-measure" d="M14 6v12m0-6h172m0-6v12M14 92v12m0-6h172m0-6v12M48 22v68m58-68v68m48-68v68"/>
        <path class="board-route-line" d="M20 77h28l32-39 26 18h48l26-25"/>
        <circle cx="48" cy="77" r="7"/><circle cx="106" cy="56" r="7"/><circle cx="180" cy="31" r="7"/>
      </svg>
      <svg class="board-pixel-art" viewBox="0 0 64 36" focusable="false" shape-rendering="crispEdges">
        <path class="board-pixel-paper" d="M0 28h8v-4h8v-4h8v-4h4v-4h8V8h8v4h4v4h4v4h4v4h8v12H0z"/>
        <path class="board-pixel-light" d="M12 8h4V4h8v4h4v4H12zm32-4h4V0h8v4h4v4H44z"/>
        <path class="board-pixel-path" d="M4 32h16v-4h8v-4h12v-4h12v4H40v4H28v4h-8v4H4z"/>
      </svg>`
  },
  {
    id: 'mindmap',
    name: '思维导图',
    description: '理清主题和分支',
    kind: 'map',
    symbol: 'hash',
    art: `<span class="folio-map-root">散步计划</span><div class="folio-map-branches"><span>路线</span><span>装备</span><span>想记录的事</span></div>`
  },
  {
    id: 'markdown',
    name: 'Markdown 写作',
    description: '写文档并预览排版',
    kind: 'writing',
    symbol: 'text',
    art: `<div class="folio-page"><small>散步手记</small><strong>雨停以后</strong><p>路边的叶子还亮着，<br>像刚洗过的绿玻璃。</p></div>`
  },
  {
    id: 'textcard',
    name: '文字制图',
    description: '把文字存成图片',
    kind: 'letter',
    symbol: 'image',
    art: `<span class="folio-quote">慢一点，<br>看得更多。</span><div class="folio-orbit"></div>`
  }
];

export function renderWorkbenchGallery(recent, find) {
  const tools = recent.map(find).filter(item => item?.type === 'tool').slice(0,4);
  return `<section class="folio" aria-labelledby="folio-title">
    <div class="folio-heading">
      <div><h2 id="folio-title">创作展台</h2><p>同一个散步主题，四种做法。选一件作品，打开对应工具。</p></div>
      <div class="folio-links"><a class="text-link" href="#exhibition">风格展厅</a><a class="text-link" href="#tools">浏览工具 ${icon('arrow')}</a></div>
    </div>
    <div class="folio-grid">${specimens.map(({id,name,description,kind,symbol,art})=>`
      <a class="folio-entry folio-${kind}" href="#tool/${id}">
        <div class="folio-art" aria-hidden="true">${art}</div>
        <div class="folio-caption"><span class="folio-icon">${toolLogo(id,symbol)}</span>
          <span><strong>${name}</strong><small>${description}</small></span>
          ${icon('arrow')}
        </div>
      </a>`).join('')}</div>
    <div class="workbench-return">
      ${tools.length
        ? `<span class="workbench-label">${icon('clock')}最近使用</span><div class="workbench-recent">${tools.map(item=>
          `<a href="#tool/${esc(item.id)}">${esc(item.name)}</a>`
        ).join('')}</div>`
        : `<span class="workbench-label">${icon('clock')}打开过的工具会显示在这里</span>`}
      <a class="text-link" href="#guide">查看使用说明 ${icon('arrow')}</a>
    </div>
  </section>`;
}
