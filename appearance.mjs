import {storeGet, storeSet} from './ui.mjs';
import {applyGalleryLook, galleryLooks, getSitePreferences, saveSitePreferences, resetAppearancePreferences} from './site-preferences.mjs?v=13';

const classicLooks = [
  {id:'clear',name:'灵感画室',desc:'珊瑚色与简洁无衬线'},
  {id:'paper',name:'纸间书桌',desc:'暖纸色与书刊标题'},
  {id:'mint',name:'薄荷呼吸',desc:'柔和绿色与舒展间距'},
  {id:'arcade',name:'复古像素',desc:'利落直角与街机配色'}
];
export const looks = [...classicLooks, ...galleryLooks];

export function applyLook(value) {
  const id = looks.some(look=>look.id===value)?value:'clear';
  document.documentElement.dataset.look=id;
  applyGalleryLook();
  storeSet('look',id);
  return id;
}

applyLook(storeGet('look','clear'));

const layoutOptions = [
  {id:'text',label:'界面字号',values:[['default','标准'],['large','较大'],['larger','大字号']]},
  {id:'density',label:'内容间距',values:[['default','主题默认'],['compact','紧凑'],['relaxed','宽松']]},
  {id:'radius',label:'控件圆角',values:[['default','主题默认'],['square','直角'],['rounded','圆润']]}
];

function renderOptions(values) {
  return values.map(([value,text])=>`<option value="${value}">${text}</option>`).join('');
}

function appearanceSelect(id,values,description='') {
  const options = Array.isArray(values) ? renderOptions(values) : values;
  return `<span class="preference-select"><select id="pref-${id}" name="${id}" ${description?`aria-describedby="${description}"`:''}>${options}</select></span>`;
}

export function appearance(node, applyTheme) {
  const designOptions = galleryLooks.map(({id,name})=>[id,name]);
  const lookOptions = `<optgroup label="经典外观">${renderOptions(classicLooks.map(({id,name})=>[id,name]))}</optgroup>
    <optgroup label="美术风格">${renderOptions(designOptions)}</optgroup>`;
  node.innerHTML = `<section class="preferences-section" aria-labelledby="pref-style">
    <h2 id="pref-style">主题与颜色</h2>
    <div class="preference-row">
      <div><label for="pref-look">界面风格</label><p id="look-description"></p></div>
      ${appearanceSelect('look',lookOptions,'look-description')}
    </div>
    <div class="preference-row">
      <div><label for="pref-gallery">展台风格</label><p id="gallery-description">设置首页「创作展台」里作品的风格。</p>
        <div class="appearance-preview-links"><a class="text-link appearance-home-link" href="#home/exhibit">查看展台效果</a><a class="text-link appearance-home-link" href="#exhibition">浏览风格展厅</a></div></div>
      ${appearanceSelect('gallery',[['follow','跟随界面'],['original','原版展台'],...designOptions],'gallery-description')}
    </div>
    <div class="preference-row"><label for="pref-mode">明暗模式</label>
      ${appearanceSelect('mode',[['light','浅色'],['dark','深色'],['system','跟随系统']])}</div>
    <div class="preference-row"><label for="pref-accent">强调色</label>
      <div class="inline-preference"><input type="color" id="pref-accent" name="accent"><button class="button" type="button" id="accent-reset">恢复主题色</button></div></div>
  </section><section class="preferences-section" aria-labelledby="pref-display">
    <h2 id="pref-display">界面排版</h2>
    ${layoutOptions.map(({id,label,values})=>`<div class="preference-row"><label for="pref-${id}">${label}</label>${appearanceSelect(id,values)}</div>`).join('')}
  </section><section class="preferences-section" aria-labelledby="pref-reset">
    <h2 id="pref-reset">重置</h2>
    <div class="preference-row"><div><strong>恢复默认外观</strong><p id="reset-description">恢复默认风格、颜色、字号、间距和圆角。</p></div>
      <button type="button" class="button" id="appearance-reset" aria-describedby="reset-description">恢复默认</button></div>
  </section><p class="meta preference-status" role="status" id="appearance-status">更改立即生效，并保存在当前浏览器。</p>`;

  const status=node.querySelector('#appearance-status');
  function refresh() {
    const preferences = getSitePreferences();
    const look = looks.find(({id})=>id===document.documentElement.dataset.look) ?? looks[0];
    node.querySelector('#pref-look').value = look.id;
    node.querySelector('#look-description').textContent = look.desc;
    node.querySelector('#pref-gallery').value = preferences.gallery;
    node.querySelector('#pref-mode').value = storeGet('theme','light');
    for (const {id} of layoutOptions) node.querySelector('#pref-'+id).value = preferences[id];
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    node.querySelector('#pref-accent').value = preferences.accent || (/^#[0-9a-f]{6}$/i.test(themeColor)?themeColor:'#a43e2b');
    node.querySelector('#accent-reset').disabled = !preferences.accent;
  }

  node.querySelector('#pref-accent').addEventListener('input', event => {
    saveSitePreferences({...getSitePreferences(),accent:event.target.value});
    node.querySelector('#accent-reset').disabled=false;
  });
  node.addEventListener('change', event => {
    const {name,value} = event.target;
    if (!name) return;
    if (name==='look') applyLook(value);
    else if (name==='mode') applyTheme(value);
    else saveSitePreferences({...getSitePreferences(),[name]:value});
    refresh();
    status.textContent='外观设置已保存。';
  });
  node.querySelector('#accent-reset').onclick=()=>{
    saveSitePreferences({...getSitePreferences(),accent:''});
    refresh();
    status.textContent='已恢复默认强调色。';
  };
  node.querySelector('#appearance-reset').onclick=()=>{
    resetAppearancePreferences();
    applyLook('clear');
    applyTheme('light');
    refresh();
    status.textContent='已恢复默认外观。';
  };
  refresh();
}
