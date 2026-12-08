import {getDraft,setDraft} from './drafts.mjs';
import {copy,esc,icon} from './ui.mjs';

const shelfKey = 'xiaohongshu-collection';
const pageSize = 40;
const noteId = /^[a-f0-9]{24}$/;
const idLimit = 5000;
const byName = new Intl.Collator('zh-CN');
const textField = (value, limit) => typeof value === 'string' ? value.trim().slice(0,limit) : '';
const textList = (items, limit) => items.slice(0,6).map(item=>textField(item,limit)).filter(Boolean);
const localImage = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

function reference(item) {
  const title = textField(item?.title,120);
  const raw = textField(item?.url,550);
  let url;
  try { url = new URL(raw); } catch { return null; }
  if (!title || url.protocol !== 'https:' || url.username || url.password ||
      /(^|\.)(xiaohongshu|rednote)\.com$/i.test(url.hostname)) return null;
  return {title,url:url.href,note:textField(item.note,360),status:textField(item.status,32),
    displayUrl:url.hostname==='github.com' ? url.hostname+url.pathname : url.hostname};
}

function normalizeDetails(entry) {
  const details = {};
  if (Array.isArray(entry.reading)) details.reading = textList(entry.reading,500);
  if (Array.isArray(entry.steps)) details.steps = textList(entry.steps,320);
  if (Array.isArray(entry.references)) details.references = entry.references.slice(0,16).map(reference).filter(Boolean);
  if (Array.isArray(entry.images)) details.images = entry.images.slice(0,3).flatMap(image => {
    const src = typeof image?.src === 'string' ? image.src : '';
    const alt = textField(image?.alt,200);
    return alt && src.length <= 650000 && localImage.test(src) ? [{src,alt}] : [];
  });
  return details;
}

export function normalizeCollection(value) {
  if (value?.schema !== 1 || !Array.isArray(value.entries) || !value.entries.length || value.entries.length > idLimit) {
    throw new Error('请选择从 Obsidian 整理导出的收藏 JSON 文件。');
  }
  const entries = new Map();
  for (const entry of value.entries) {
    const id = textField(entry?.id,24);
    const title = textField(entry?.title,240);
    const category = textField(entry?.category,60);
    if (!noteId.test(id) || id !== entry.id || !title || !category) {
      throw new Error('文件里有条目缺少有效的笔记 ID、标题或分类。');
    }
    entries.set(id,{
      id,title,category,
      author:textField(entry.author,100),
      summary:textField(entry.summary,800),
      ...normalizeDetails(entry)
    });
  }
  return [...entries.values()];
}

function article(entry) {
  const {id,title,category,author,summary,reading=[],steps=[],references=[],images=[]} = entry;
  const meta = [category,author].filter(Boolean).join(' · ');
  const hasContent = reading.length || steps.length || references.length || images.length;
  return `<details class="collection-row">
    <summary class="collection-title"><span class="entry-copy"><strong>${esc(title)}</strong>
      ${summary ? `<span class="collection-summary">${esc(summary)}</span>` : ''}
      <span class="meta">${esc(meta)}</span>
    </span><span class="collection-expand" aria-hidden="true">${icon('down')}</span></summary>
    <div class="collection-body">
      ${reading.length ? `<section><h2>内容摘记</h2>${reading.map(text=>`<p>${esc(text)}</p>`).join('')}</section>` : ''}
      ${steps.length ? `<section><div class="collection-section-title"><h2>怎么用</h2>
        <button type="button" class="button quiet small" data-copy-steps="${id}">${icon('copy')}复制步骤</button></div>
        <ol>${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></section>` : ''}
      ${references.length ? `<section><h2>项目与资料</h2><ul class="collection-links">${references.map(reference=>`<li>
        <a href="${esc(reference.url)}" target="_blank" rel="noopener noreferrer">${esc(reference.title)} ${icon('arrow')}</a>
        ${reference.status ? `<span class="meta">${esc(reference.status)}</span>` : ''}
        <span class="collection-address">${esc(reference.displayUrl)}</span>
        ${reference.note ? `<p>${esc(reference.note)}</p>` : ''}
      </li>`).join('')}</ul></section>` : ''}
      ${images.length ? `<section><h2>图示</h2>${images.map(image=>`<figure><img src="${esc(image.src)}" alt="${esc(image.alt)}" loading="lazy" decoding="async"><figcaption>${esc(image.alt)}</figcaption></figure>`).join('')}</section>` : ''}
      ${hasContent ? '' : '<p class="meta">目前仅有分类和简要记录。</p>'}
    </div>
  </details>`;
}

export function mountXhsCollection(node) {
  node.innerHTML = `<a class="back-link" href="#discover">返回 AI 资源库</a>
    <div class="page-heading"><div><h1>小红书收藏</h1><p>点开收藏，在站内看内容、用法和项目资料。</p></div>
      <button class="button primary" id="import-xhs">${icon('upload')}导入收藏</button>
      <input type="file" id="xhs-file" accept=".json,application/json" aria-label="选择收藏文件" hidden>
    </div>
    <p class="section-note">导入的数据保存在此浏览器。</p>
    <div class="collection-filters">
      <label><span>搜索</span><input type="search" id="xhs-search" placeholder="标题、作者或主题"></label>
      <label><span>分类</span><select id="xhs-category"><option value="">全部分类</option></select></label>
    </div>
    <p class="meta" id="xhs-count" role="status">正在读取本机收藏…</p>
    <p class="meta" id="xhs-message" role="status"></p>
    <div class="entry-list" id="xhs-entries"></div>
    <button class="button" id="xhs-more" hidden>显示更多</button>`;
  const $ = selector => node.querySelector(selector);
  const input = $('#xhs-file'), importButton = $('#import-xhs'), search = $('#xhs-search');
  const category = $('#xhs-category'), count = $('#xhs-count');
  const list = $('#xhs-entries'), more = $('#xhs-more'), message = $('#xhs-message');
  let entries = [];
  let limit = pageSize;
  let active = true;
  let busy = false;

  function draw() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry => {
      const searchable = [entry.title,entry.author,entry.category,entry.summary,...(entry.reading??[]),
        ...(entry.steps??[]),...(entry.references??[]).flatMap(item=>[item.title,item.url])].join(' ').toLowerCase();
      return (!category.value || entry.category === category.value) && terms.every(term => searchable.includes(term));
    });
    count.textContent = entries.length ? `显示 ${Math.min(limit,matches.length)} 条 · 共 ${matches.length} 条匹配` : '还没有导入收藏';
    list.innerHTML = matches.slice(0,limit).map(article).join('');
    if (!matches.length && entries.length) list.innerHTML = '<p class="section-note">没找到匹配的收藏，试试换个关键词或分类。</p>';
    more.hidden = matches.length <= limit;
  }

  function setEntries(value) {
    entries = value;
    const previous = category.value;
    const topics = [...new Set(entries.map(entry=>entry.category))].sort(byName.compare);
    category.replaceChildren(new Option('全部分类',''),...topics.map(topic=>new Option(topic,topic)));
    if (topics.includes(previous)) category.value = previous;
    limit = pageSize;
    draw();
  }

  const init = getDraft(shelfKey).then(stored => {
    if (active) setEntries(stored ? normalizeCollection(stored) : []);
  }).catch(() => {
    if (active) { draw(); message.textContent = '已有收藏无法读取，可以重新导入。'; }
  });

  importButton.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file || busy) return;
    input.value = '';
    busy = true;
    importButton.disabled = true;
    message.textContent = '正在导入收藏…';
    try {
      if (file.size > 5*1024*1024) throw new Error('文件超过 5 MB，请分批导入。');
      const incoming = normalizeCollection(JSON.parse(await file.text()));
      await init;
      if (!active) return;
      const combined = new Map(entries.map(entry=>[entry.id,entry]));
      for (const entry of incoming) combined.set(entry.id,{...combined.get(entry.id),...entry});
      const updated = [...combined.values()];
      if (updated.length > idLimit) throw new Error('此浏览器最多可保存 5,000 条收藏。');
      await setDraft(shelfKey,{schema:1,entries:updated});
      if (!active) return;
      const added = updated.length-entries.length;
      setEntries(updated);
      message.textContent = `已更新 ${incoming.length-added} 条，新增 ${added} 条。本机共 ${updated.length} 条。`;
    } catch (error) {
      if (active) message.textContent = '导入失败。' + (error instanceof SyntaxError ? '请确认选中的是收藏 JSON 文件。' : error.message);
    } finally {
      busy = false;
      if (active) importButton.disabled = false;
    }
  };
  search.oninput = category.onchange = () => { limit=pageSize; draw(); };
  more.onclick = () => { limit+=pageSize; draw(); };
  list.onclick = event => {
    const id = event.target.closest('[data-copy-steps]')?.dataset.copySteps;
    if (!id) return;
    const entry = entries.find(item=>item.id===id);
    if (entry?.steps?.length) void copy(entry.steps.map((step,index)=>`${index+1}. ${step}`).join('\n'));
  };
  return () => { active=false; };
}
