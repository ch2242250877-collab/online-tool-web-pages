import {storeGet, storeSet} from './ui.mjs';

export const galleryLooks = [
  {id:'infographic',name:'信息图',desc:'图文分区、路线图和清楚的信息层级'},
  {id:'swiss',name:'瑞士网格',desc:'黑白对比、严格网格与少量几何色块'},
  {id:'blueprint',name:'蓝图风',desc:'蓝白工程线稿、细网格与图纸标注'},
  {id:'pixel',name:'像素艺术',desc:'蓝白点阵、阶梯轮廓与有限色彩'}
];

const defaults = { accent:'', density:'default', radius:'default', text:'default', gallery:'follow', start:'home', motion:'system', homeCanvas:true };
const choices = {
  density:['default','compact','relaxed'],
  radius:['default','square','rounded'],
  text:['default','large','larger'],
  gallery:['follow','original',...galleryLooks.map(({id})=>id)],
  start:['home','tools','github','favorites'],
  motion:['system','reduce']
};

export function normalizeSitePreferences(input) {
  const prefs = {...defaults};
  for (const [key,values] of Object.entries(choices)) {
    if (values.includes(input?.[key])) prefs[key] = input[key];
  }
  if (typeof input?.accent === 'string' && /^#[0-9a-f]{6}$/i.test(input.accent)) prefs.accent = input.accent;
  if (typeof input?.homeCanvas === 'boolean') prefs.homeCanvas = input.homeCanvas;
  return prefs;
}

let preferences = normalizeSitePreferences(storeGet('site-preferences', null));
export function getSitePreferences() { return {...preferences}; }

export function applyGalleryLook() {
  const {dataset} = document.documentElement;
  dataset.galleryLook = preferences.gallery === 'follow' ? (dataset.look || 'clear') : preferences.gallery;
}

function luminance(hex) {
  const [r,g,b] = hex.slice(1).match(/../g).map(channel => {
    const x = parseInt(channel,16)/255;
    return x <= 0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4;
  });
  return r*0.2126+g*0.7152+b*0.0722;
}

export function applySitePreferences() {
  const root = document.documentElement;
  root.dataset.density = preferences.density;
  root.dataset.corners = preferences.radius;
  root.dataset.textSize = preferences.text;
  root.dataset.motion = preferences.motion;
  applyGalleryLook();
  if (!preferences.accent) {
    root.style.removeProperty('--user-accent');
    root.style.removeProperty('--user-accent-ink');
    delete root.dataset.customAccent;
    return;
  }
  root.dataset.customAccent = 'true';
  root.style.setProperty('--user-accent', preferences.accent);
  root.style.setProperty('--user-accent-ink', luminance(preferences.accent)>0.179?'#000000':'#ffffff');
}

export function saveSitePreferences(values) {
  preferences = normalizeSitePreferences(values);
  storeSet('site-preferences', preferences);
  applySitePreferences();
}

export function reloadSitePreferences() {
  preferences = normalizeSitePreferences(storeGet('site-preferences', null));
  applySitePreferences();
}

export function resetAppearancePreferences() {
  saveSitePreferences({...preferences, accent:'', density:'default', radius:'default', text:'default', gallery:'follow'});
}

applySitePreferences();
