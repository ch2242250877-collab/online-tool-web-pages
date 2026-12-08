import {applyLook} from './appearance.mjs?v=15';
import {galleryLooks, getSitePreferences, saveSitePreferences} from './site-preferences.mjs?v=13';
import {toast} from './ui.mjs';
import {drawWalkPixels, exhibitWorks} from './exhibition-art.mjs?v=15';

function exhibitPiece({id, name}) {
  const work = exhibitWorks[id];
  return `<section class="exhibition-piece" id="work-${id}" aria-labelledby="work-title-${id}">
    <figure class="exhibition-plate exhibition-${id}">
      <div aria-hidden="true">${work.art}</div>
      <figcaption class="visually-hidden">${work.alt}</figcaption>
    </figure>
    <div class="exhibition-notes">
      <h2 id="work-title-${id}" tabindex="-1">${name}</h2>
      <p class="exhibition-work-title">${work.title}</p>
      <p>${work.description}</p>
      <div class="exhibition-apply" role="group" aria-label="${name}的应用选项">
        <button class="button" type="button" data-apply-look="${id}" aria-label="将${name}应用到界面">应用到界面</button>
        <button class="button" type="button" data-apply-gallery="${id}" aria-label="将${name}应用到首页展台">应用到首页展台</button>
      </div>
    </div>
  </section>`;
}

export function renderStyleExhibition(node, pieceId) {
  node.innerHTML = `<article class="style-exhibition">
    <header class="exhibition-header">
      <a class="back-link" href="#home/exhibit">回到创作展台</a>
      <div class="exhibition-title">
        <h1 id="exhibition-title" tabindex="-1">风格展厅</h1>
        <div><p>同一条散步路线，四种画法。</p><a class="text-link" href="#appearance">打开外观设置</a></div>
      </div>
      <nav class="exhibition-index" aria-label="展览作品">
        ${galleryLooks.map(({id,name})=>`<a href="#exhibition/${id}" ${id===pieceId?'aria-current="location"':''}>${name}</a>`).join('')}
      </nav>
    </header>
    <div class="exhibition-works">${galleryLooks.map(exhibitPiece).join('')}</div>
    <footer class="exhibition-footer"><a class="text-link" href="#exhibition">回到作品目录</a><a class="text-link" href="#appearance">调整颜色和排版</a></footer>
  </article>`;

  const exhibit = node.querySelector('.style-exhibition');
  drawWalkPixels(exhibit.querySelector('.walk-pixel-scene'));

  const interfaceButtons = exhibit.querySelectorAll('[data-apply-look]');
  const galleryButtons = exhibit.querySelectorAll('[data-apply-gallery]');
  function reflectChoices() {
    const {look, galleryLook} = document.documentElement.dataset;
    for (const button of interfaceButtons) button.setAttribute('aria-pressed', button.dataset.applyLook === look);
    for (const button of galleryButtons) button.setAttribute('aria-pressed', button.dataset.applyGallery === galleryLook);
  }
  reflectChoices();

  exhibit.addEventListener('click', event => {
    const button = event.target.closest('button[data-apply-look],button[data-apply-gallery]');
    if (!button) return;
    const {applyLook: look, applyGallery: gallery} = button.dataset;
    const style = galleryLooks.find(({id})=>id === (look || gallery));
    if (!style) return;
    if (look) {
      applyLook(style.id);
      toast(`界面风格已设为「${style.name}」`);
    } else {
      saveSitePreferences({...getSitePreferences(), gallery:style.id});
      toast(`首页展台风格已设为「${style.name}」`);
    }
    reflectChoices();
  });
}
