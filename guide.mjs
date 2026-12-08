import {icon} from './ui.mjs';

const topics = [
  {
    title:'在流体画布上画画',
    description:'在画布上拖动就能画。打开「画布控制」换色、暂停或保存图片。在流体画室里，可以用「画布参数」调笔刷和颜色。',
    links:[['打开流体画室','#tool/fluid']]
  },
  {
    title:'画草图、理思路、写笔记',
    description:'自由白板用来画草图，思维导图用来理清关系。长文可以在 Markdown 里写，临时想法和待办可以记在首页。',
    links:[['打开白板','#tool/whiteboard'],['打开思维导图','#tool/mindmap'],['打开 Markdown','#tool/markdown']]
  },
  {
    title:'处理图片和签名',
    description:'可以压缩图片、把手写签名存成透明图片，或把一段文字做成图片。',
    links:[['处理图片','#tool/image'],['制作签名','#tool/signature'],['制作文字卡片','#tool/textcard']]
  },
  {
    title:'找软件和项目',
    description:'在 Windows 小工具里看软件说明和推荐视频，在 GitHub 榜单和 AI 资源库里找项目。点星标即可收藏，之后到「我的收藏」找。',
    links:[['Windows 小工具','#software'],['GitHub 榜单','#github'],['AI 资源库','#discover'],['小游戏','#games']]
  },
  {
    title:'调整外观和首页',
    description:'在「外观」里分别选界面和展台风格，也能调整颜色、字号和间距。在「设置」里选默认打开的页面。按 Ctrl + K 或 ⌘ + K 可以搜索工具。',
    links:[['打开外观设置','#appearance'],['浏览风格展厅','#exhibition'],['打开设置','#settings']]
  }
];

export function renderGuide(node) {
  node.innerHTML = `<article class="plain-guide">
    <header class="guide-intro"><a class="back-link" href="#home">${icon('back')}回到工作台</a>
      <h1>使用说明</h1><p>按要做的事找工具。下面的链接可以直接打开对应工具。</p>
    </header>
    <div class="guide-topics">${topics.map(({title,description,links})=>`
      <section class="guide-topic"><h2>${title}</h2><p>${description}</p>
        <div class="guide-actions">${links.map(([label,href])=>`<a href="${href}">${label} ${icon('arrow')}</a>`).join('')}</div>
      </section>`).join('')}</div>
    <aside class="guide-save">
      <h2>换设备前导出备份</h2>
      <p>笔记、草稿、收藏和设置保存在当前浏览器。换设备或清理浏览器数据前，先导出备份。想保留流体画，在画室里另存为 PNG。</p>
      <a class="button quiet" href="#settings/data">${icon('download')}打开备份设置</a>
    </aside>
  </article>`;
}
