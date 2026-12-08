import {storeGet, storeSet} from './ui.mjs';

export const fluidSliders = [
  {id:'radius', label:'笔刷大小', min:0.05, max:0.8, step:0.01, initial:0.25},
  {id:'force', label:'推动力度', min:1000, max:10000, step:250, initial:6000},
  {id:'ink', label:'颜料浓度', min:0.2, max:1.8, step:0.05, initial:1.2},
  {id:'curl', label:'旋涡强度', min:0, max:55, step:1, initial:30},
  {id:'drag', label:'流动阻尼', min:0.05, max:2, step:0.05, initial:0.2},
  {id:'fade', label:'色彩消散', min:0.012, max:1.212, step:0.01, initial:0.012},
  {id:'pressure', label:'压力保持', min:0, max:1, step:0.05, initial:0.8},
  {id:'glow', label:'发光强度', min:0, max:1.6, step:0.05, initial:0.8}
];

export const fluidDefaults = Object.freeze({
  ...Object.fromEntries(fluidSliders.map(({id,initial}) => [id,initial])),
  colorMode:'rainbow', pigment:'#f47862', background:'#000000'
});

export const fluidPresets = [
  {name:'原始效果', settings:fluidDefaults},
  {name:'丝绸', settings:{...fluidDefaults,curl:12,force:3750,radius:0.18,drag:0.45,ink:0.7,glow:0.25}},
  {name:'霓虹', settings:{...fluidDefaults,curl:43,force:8000,radius:0.3,ink:1.15,glow:1.4}},
  {name:'水墨', settings:{...fluidDefaults,curl:18,force:4250,radius:0.36,drag:0.6,ink:0.4,glow:0,colorMode:'fixed',pigment:'#6781a1'}}
];

export function normalizeFluid(input) {
  const settings = {...fluidDefaults};
  for (const {id,min,max,step} of fluidSliders) {
    const value = input?.[id];
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    const clamped = Math.min(max, Math.max(min, value));
    settings[id] = Number((min + Math.round((clamped-min)/step)*step).toFixed(3));
  }
  if (input?.colorMode === 'fixed') settings.colorMode = 'fixed';
  for (const id of ['pigment','background']) {
    if (typeof input?.[id] === 'string' && /^#[0-9a-f]{6}$/i.test(input[id])) settings[id] = input[id];
  }
  return settings;
}

export function getFluidSettings() {
  return normalizeFluid(storeGet('fluid-settings', null));
}

export function saveFluidSettings(input) {
  const settings = normalizeFluid(input);
  storeSet('fluid-settings', settings);
  return settings;
}
