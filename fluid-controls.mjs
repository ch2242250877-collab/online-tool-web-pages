import {fluidSliders, fluidPresets, getFluidSettings, saveFluidSettings} from './fluid-settings.mjs';
import {getSitePreferences} from './site-preferences.mjs?v=13';
import {icon} from './ui.mjs';

export function observeFluid(frame, home = false) {
  let visible = false;
  const send = () => frame.contentWindow?.postMessage({
    type:'suishou-visibility',
    visible,
    reduce:getSitePreferences().motion === 'reduce' || (home && !getSitePreferences().homeCanvas)
  },location.origin);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    send();
  }, {threshold:0.06});
  observer.observe(frame);
  frame.addEventListener('load', send);
  return () => {
    observer.disconnect();
    frame.removeEventListener('load',send);
  };
}

export function mountFluid(node) {
  let settings = getFluidSettings();
  node.innerHTML = `<div class="fluid-tool">
    <div class="fluid-workspace"><iframe class="fluid-native-frame" src="./vendor/fluid/index.html?v=9" title="流体画室" sandbox="allow-scripts allow-same-origin allow-downloads"></iframe></div>
    <details class="fluid-adjust" open>
      <summary>${icon('ruler')}画布参数</summary>
      <div class="fluid-controls">
        <div class="preference-row">
          <label for="fluid-preset">效果预设</label>
          <select id="fluid-preset"><option value="">自定义</option>${fluidPresets.map((preset,index)=>`<option value="${index}">${preset.name}</option>`).join('')}</select>
        </div>
        <fieldset class="fluid-sliders">
          <legend>笔刷与流动</legend>
          ${fluidSliders.map(({id,label,min,max,step})=>`<div class="range-row">
            <label for="fluid-${id}">${label}</label><output for="fluid-${id}"></output>
            <input id="fluid-${id}" name="${id}" type="range" min="${min}" max="${max}" step="${step}">
          </div>`).join('')}
        </fieldset>
        <fieldset class="fluid-colors">
          <legend>画布颜色</legend>
          <div class="preference-row"><label for="fluid-color-mode">笔刷色彩</label><select id="fluid-color-mode" name="colorMode"><option value="rainbow">自动变色</option><option value="fixed">固定颜色</option></select></div>
          <div class="preference-row"><label for="fluid-pigment">笔刷颜色</label><input type="color" id="fluid-pigment" name="pigment"></div>
          <div class="preference-row"><label for="fluid-background">背景颜色</label><input type="color" id="fluid-background" name="background"></div>
        </fieldset>
        <button type="button" class="button quiet" id="fluid-reset">${icon('refresh')}恢复默认参数</button>
        <p class="meta">调整即时生效，参数保存在当前浏览器。画面请用「保存图片」导出。</p>
        <p class="visually-hidden" role="status" id="fluid-tuning-status"></p>
      </div>
    </details>
  </div><p class="meta">可在画布上拖动绘画。引擎来自 <a href="https://github.com/PavelDoGreat/WebGL-Fluid-Simulation" target="_blank" rel="noopener noreferrer">WebGL Fluid Simulation</a>，需要支持 WebGL。</p>`;

  const frame = node.querySelector('iframe');
  const panel = node.querySelector('.fluid-controls');
  const controls = [...panel.querySelectorAll('[name]')];
  const presetPicker = panel.querySelector('#fluid-preset');
  const status = panel.querySelector('#fluid-tuning-status');
  const post = () => frame.contentWindow?.postMessage({type:'suishou-fluid-settings', settings},location.origin);
  let pending = 0;

  function refreshControls() {
    for (const field of controls) {
      if (field !== document.activeElement) field.value = settings[field.name];
      const output = panel.querySelector(`output[for="${field.id}"]`);
      if (output) output.value = settings[field.name];
    }
    panel.querySelector('#fluid-pigment').disabled = settings.colorMode !== 'fixed';
    const match = fluidPresets.findIndex(preset =>
      Object.keys(settings).every(key => settings[key] === preset.settings[key])
    );
    presetPicker.value = match === -1 ? '' : String(match);
  }

  function update(values) {
    settings = saveFluidSettings(values);
    refreshControls();
    if (!pending) {
      pending = requestAnimationFrame(() => {
        pending = 0;
        post();
      });
    }
  }

  panel.addEventListener('input', event => {
    const field = event.target;
    if (!field.name) return;
    update({...settings,[field.name]:field.type === 'range'?field.valueAsNumber:field.value});
  });
  presetPicker.addEventListener('change', () => {
    if (presetPicker.value === '') return;
    const preset = fluidPresets[Number(presetPicker.value)];
    update(preset.settings);
    status.textContent = '已应用' + preset.name;
  });
  panel.querySelector('#fluid-reset').addEventListener('click', () => {
    update(fluidPresets[0].settings);
    status.textContent = '已恢复默认参数';
  });
  refreshControls();
  frame.addEventListener('load',post);
  const disconnect = observeFluid(frame);
  return () => {
    disconnect();
    frame.removeEventListener('load',post);
    cancelAnimationFrame(pending);
  };
}
