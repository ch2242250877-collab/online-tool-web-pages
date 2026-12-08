import {getDraft,setDraft} from './drafts.mjs';
import {esc,icon} from './ui.mjs';

const shelfKey = 'xiaohongshu-collection';
const pageSize = 40;
const noteId = /^[a-f0-9]{24}$/;
const idLimit = 5000;
const byName = new Intl.Collator('zh-CN');
const textField = (value, limit) => typeof value === 'string' ? value.trim().slice(0,limit) : '';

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
      summary:textField(entry.summary,800)
    });
  }
  return [...entries.values()];
}

export function mountXhsCollection(node) {
  node.innerHTML = `<a class="back-link" href="#discover">返回 AI 资源库</a>
    <div class="page-heading"><div><h1>小红书收藏</h1><p>按分类浏览从 Obsidian 整理好的收藏。</p></div>
      <button class="button primary" id="import-xhs">${icon('upload')}导入收藏</button>
      <input type="file" id="xhs-file" accept=".json,application/json" aria-label="选择收藏文件" hidden>
    </div>
    <p class="section-note">导入的数据保存在此浏览器。</p>
    <div class="collection-filters">
      <label><span>搜索</span><input type="search" id="xhs-search" placeholder="标题、作者或主题"></label>
      <label><span>分类</span><select id="xhs-category"><option value="">全部分类</option></select></label>
    </div>
    <p class="meta" id="xhs-count" role="status">正在读取本机收藏…</p>
    <div class="entry-list" id="xhs-entries"></div>
    <button class="button" id="xhs-more" hidden>显示更多</button>
    <p class="meta" id="xhs-message" role="status"></p>`;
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
      const searchable = [entry.title,entry.author,entry.category,entry.summary].join(' ').toLowerCase();
      return (!category.value || entry.category === category.value) && terms.every(term => searchable.includes(term));
    });
    count.textContent = entries.length ? `显示 ${Math.min(limit,matches.length)} 条 · 共 ${matches.length} 条匹配` : '还没有导入收藏';
    list.innerHTML = matches.slice(0,limit).map(entry => `<article class="entry-row collection-row">
      <div class="entry-copy"><strong>${esc(entry.title)}</strong>
        <p>${entry.summary ? esc(entry.summary) : '查看原笔记了解详情。'}</p>
        <span class="meta">${esc([entry.category,entry.author].filter(Boolean).join(' · '))}</span>
      </div>
      <a class="button quiet" href="https://www.xiaohongshu.com/discovery/item/${entry.id}" target="_blank" rel="noopener noreferrer"
        aria-label="在小红书打开 ${esc(entry.title)}">打开原帖 ${icon('arrow')}</a>
    </article>`).join('');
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
      for (const entry of incoming) combined.set(entry.id,entry);
      const updated = [...combined.values()];
      if (updated.length > idLimit) throw new Error('此浏览器最多可保存 5,000 条收藏。');
      await setDraft(shelfKey,{schema:1,entries:updated});
      if (!active) return;
      const added = updated.length-entries.length;
      setEntries(updated);
      message.textContent = `已导入 ${incoming.length} 条，其中新增 ${added} 条。本机共 ${updated.length} 条。`;
    } catch (error) {
      if (active) message.textContent = '导入失败。' + (error instanceof SyntaxError ? '请确认选中的是收藏 JSON 文件。' : error.message);
    } finally {
      busy = false;
      if (active) importButton.disabled = false;
    }
  };
  search.oninput = category.onchange = () => { limit=pageSize; draw(); };
  more.onclick = () => { limit+=pageSize; draw(); };
  return () => { active=false; };
}
