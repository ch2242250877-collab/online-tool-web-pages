import {download, esc, icon, storeSet, toast} from './ui.mjs';
import {allDrafts, setDraft} from './drafts.mjs';
import {appearance} from './appearance.mjs?v=15';
import {getSitePreferences, saveSitePreferences, reloadSitePreferences} from './site-preferences.mjs?v=13';
import {normalizeFluid} from './fluid-settings.mjs';

const sections = [
  ['general','常用','#settings'],
  ['appearance','外观','#appearance'],
  ['data','数据与备份','#settings/data'],
  ['about','来源与隐私','#settings/about']
];

const localKeys = ['note','tasks','favorites','recent','theme','look','focus','focus-goal','game2048','best2048','comparison','site-preferences','fluid-settings'];
const draftKeys = ['whiteboard','markdown','mindmap','diagram','signature','textcard','xiaohongshu-collection'];

function select(name,options,value,description) {
  return `<span class="preference-select"><select id="pref-${name}" name="${name}" aria-describedby="${description}">${options.map(([id,label])=>
    `<option value="${id}" ${value===id?'selected':''}>${label}</option>`
  ).join('')}</select></span>`;
}

function general(panel) {
  const prefs = getSitePreferences();
  panel.innerHTML = `<section class="preferences-section" aria-labelledby="pref-startup">
    <h2 id="pref-startup">启动与首页</h2>
    <div class="preference-row"><div><label for="pref-start">启动页面</label><p id="start-description">从网站首页进入时打开所选页面。</p></div>
      ${select('start',[['home','我的工作台'],['tools','站内工具'],['github','GitHub 榜单'],['favorites','我的收藏']],prefs.start,'start-description')}</div>
    <div class="preference-row"><div><label for="pref-homeCanvas">自动播放流体画布</label><p id="canvas-description">也可以在「画布控制」里手动播放或暂停。</p></div>
      <input class="preference-switch" type="checkbox" role="switch" id="pref-homeCanvas" name="homeCanvas" aria-describedby="canvas-description" ${prefs.homeCanvas?'checked':''}></div>
  </section><section class="preferences-section" aria-labelledby="pref-accessibility">
    <h2 id="pref-accessibility">辅助功能</h2>
    <div class="preference-row"><div><label for="pref-motion">动态效果</label><p id="motion-description">选择「减少动态」后，流体画布默认暂停。</p></div>
      ${select('motion',[['system','跟随系统'],['reduce','减少动态']],prefs.motion,'motion-description')}</div>
    <div class="preference-row"><div><strong>全站搜索</strong><p>在任意页面打开搜索。</p></div><kbd>Ctrl / ⌘ + K</kbd></div>
  </section><p class="meta preference-status" role="status" id="general-status">设置保存在当前浏览器。</p>`;
  panel.addEventListener('change', event => {
    const field = event.target;
    if (!field.name) return;
    const value = field.type==='checkbox'?field.checked:field.value;
    saveSitePreferences({...getSitePreferences(),[field.name]:value});
    panel.querySelector('#general-status').textContent='设置已保存。';
  });
}

function dataPanel(panel,onRestore) {
  panel.innerHTML = `<section class="preferences-section" aria-labelledby="pref-backup">
    <h2 id="pref-backup">工作台备份</h2>
    <div class="preference-row">
      <div><strong>备份内容</strong><p id="export-description">将笔记、待办、收藏、草稿和设置存为一个文件。</p></div>
      <button type="button" id="backup" class="button" aria-describedby="export-description">导出备份</button>
    </div>
    <p class="meta preference-status" id="backup-status" role="status"></p>
    <div class="preference-row">
      <div><strong>从备份恢复</strong><p id="import-description">导入会替换当前浏览器中相同的项目。</p></div>
      <button type="button" id="restore-button" class="button" aria-describedby="import-description">选择备份文件…</button>
    </div>
    <input type="file" id="restore" hidden accept=".json,application/json">
    <p class="meta preference-status" id="restore-status" role="status"></p>
  </section><section class="preferences-section"><h2>流体画和游戏进度</h2>
    <p>请在流体画室另存 PNG。备份包含流体参数。换设备后，独立小游戏需重新开局。</p>
  </section>`;
  const status=panel.querySelector('#backup-status');
  const restoreInput=panel.querySelector('#restore');
  const restoreStatus=panel.querySelector('#restore-status');
  panel.querySelector('#restore-button').onclick=()=>restoreInput.click();
  panel.querySelector('#backup').onclick = async () => {
    try {
      const local = {};
      for (const key of localKeys) {
        const value = localStorage.getItem('suishou:'+key);
        if (value !== null) local[key] = JSON.parse(value);
      }
      const drafts = await allDrafts();
      download(JSON.stringify({schema:1,createdAt:new Date().toISOString(),local,drafts},null,2),'随手工作台备份.json','application/json');
      status.textContent='备份下载已开始。文件包含笔记和草稿。';
    } catch {
      status.textContent='无法导出备份。请检查此浏览器是否允许网站保存数据，然后重试。';
    }
  };
  restoreInput.onchange = async event => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    restoreStatus.textContent='';
    try {
      if (file.size>30*1048576) throw new Error('请选择不超过 30 MB 的备份文件。');
      const data=JSON.parse(await file.text());
      const record = value => value && typeof value==='object' && !Array.isArray(value);
      if(data?.schema!==1 || !record(data.local) || !record(data.drafts)) throw new Error('请选择从随手工具导出的备份文件。');
      for(const key of draftKeys) {
        if (Object.hasOwn(data.drafts,key)) await setDraft(key,data.drafts[key]);
      }
      for (const key of localKeys) {
        if (!Object.hasOwn(data.local,key)) continue;
        const value=data.local[key];
        storeSet(key,key==='fluid-settings'?normalizeFluid(value):value);
      }
      reloadSitePreferences();
      onRestore();
      toast('备份已导入');
    } catch (error) {
      restoreStatus.textContent=error instanceof SyntaxError?'无法读取此备份。请重新选择从随手工具导出的 JSON 文件。':error.message;
    } finally {
      input.value='';
    }
  };
}

function about(panel,research,projects) {
  panel.innerHTML = `<section class="preferences-section"><h2>数据保存位置</h2>
    <p>笔记、草稿和设置保存在浏览器，图片也在浏览器里处理。查看 GitHub 榜单、README 或 Markdown 里的远程图片时，网站会访问相应来源。</p>
  </section><section class="preferences-section"><h2>设置设计参考</h2>
    <ul class="source-links">
      <li><a href="https://www.ilovepdf.com/" target="_blank" rel="noopener noreferrer">iLovePDF</a> · 主任务优先，工具按用途分组。</li>
      <li><a href="https://github.com/monkeytypegame/monkeytype" target="_blank" rel="noopener noreferrer">Monkeytype</a> · 把主题预设和独立偏好分开设置。</li>
      <li><a href="https://github.com/jnsahaj/tweakcn" target="_blank" rel="noopener noreferrer">tweakcn</a> · 调整颜色、圆角并即时查看界面变化。</li>
    </ul>
  </section><section class="preferences-section"><h2>开源引擎与设计参考</h2>
    <ul class="source-links">${Object.values(projects).map(p=>`<li><a href="https://github.com/${esc(p.repo)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a> · ${esc(p.license)}</li>`).join('')}
    ${research.designReferences.map(r=>`<li><a href="${esc(r.repoURL)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}</a> · ${esc(r.verifiedPurpose)}</li>`).join('')}</ul>
  </section>`;
}

export function settingsPage(node,{section,applyTheme,research,projects,onRestore}) {
  const current = sections.some(([key])=>key===section)?section:'general';
  node.innerHTML=`<div class="preferences-layout">
      <header class="preferences-heading"><h1>设置</h1></header>
      <nav class="preferences-nav" aria-label="设置分类">${sections.map(([key,label,href])=>
        `<a href="${href}" ${key===current?'aria-current="page"':''}>${label}</a>`
      ).join('')}</nav>
      <div class="preferences-content" id="preferences-content"></div>
    </div>`;
  const panel=node.querySelector('#preferences-content');
  if (current==='appearance') appearance(panel,applyTheme);
  else if (current==='data') dataPanel(panel,onRestore);
  else if (current==='about') about(panel,research,projects);
  else general(panel);
}
