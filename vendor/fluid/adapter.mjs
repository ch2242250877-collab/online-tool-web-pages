import {getFluidSettings, normalizeFluid} from '../../fluid-settings.mjs?v=8';

const status = document.getElementById('status');
const pause = document.getElementById('pause');
const controls = document.getElementById('canvas-controls');
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let manualPause = null;
let offscreen = parent !== window;
let reduceSiteMotion = false;

function sync() {
  if (!window.fluidApp) return;
  const paused = manualPause ?? (systemMotion.matches || reduceSiteMotion);
  window.fluidApp.pause(paused || offscreen || document.hidden);
  pause.textContent = paused ? '继续流动' : '暂停流动';
  pause.setAttribute('aria-pressed',String(paused));
}

function compatibility() {
  controls.open = true;
  status.textContent = '此浏览器无法运行流体画布，可继续使用站内其他工具。';
  document.querySelectorAll('button').forEach(button => button.disabled = true);
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !controls.open) return;
  controls.open = false;
  controls.querySelector('summary').focus();
});

if (window.fluidApp) {
  window.fluidApp.configure(getFluidSettings());
  if (!offscreen || systemMotion.matches) sync();
  document.getElementById('splash').onclick = () => {
    window.fluidApp.paint();
    status.textContent = '换了一幅色彩，你也可以按住拖动画布';
  };
  pause.onclick = () => {
    manualPause = pause.getAttribute('aria-pressed') !== 'true';
    sync();
    status.textContent = manualPause ? '画面已暂停，点击继续流动可恢复' : '按住拖动，画出自己的颜色';
  };
  document.getElementById('save').onclick = () => {
    try {
      window.fluidApp.capture();
      status.textContent = '图片已生成，可点击下载 PNG 保存';
    } catch {
      status.textContent = '导出失败，请重试';
    }
  };
  document.getElementById('clear').onclick = () => {
    window.fluidApp.clear();
    status.textContent = '画布已清空，换一幅色彩或拖动开始';
  };
  new ResizeObserver(() => window.fluidApp.refreshViewport()).observe(document.querySelector('canvas'));
} else {
  compatibility();
}

window.addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin) return;
  if (event.data?.type === 'suishou-visibility') {
    offscreen = !event.data.visible;
    reduceSiteMotion = event.data.reduce === true;
    sync();
  }
  if (event.data?.type === 'suishou-fluid-settings') {
    window.fluidApp?.configure(normalizeFluid(event.data.settings));
  }
});
document.addEventListener('visibilitychange',sync);
systemMotion.addEventListener('change',sync);
