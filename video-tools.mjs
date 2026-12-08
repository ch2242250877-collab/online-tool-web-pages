import {esc} from './ui.mjs';

export function linkVideoSources(data) {
  const byTool = new Map();
  for (const video of data.videos) {
    for (const id of video.toolIds) {
      if (!byTool.has(id)) byTool.set(id, []);
      byTool.get(id).push(video);
    }
  }
  return byTool;
}

function videoMetadata(video) {
  return [video.featured ? '抖音精选' : '抖音', video.creator, video.likes ? video.likes + '点赞' : null]
    .filter(Boolean).join(' · ');
}

function videoLink(video) {
  return `<a href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">${esc(video.title)}</a>`;
}

export function renderVideoSources(videos = []) {
  if (!videos.length) return '';
  return `<h2>推荐视频</h2><ul class="source-links">${videos.map(video =>
    `<li>${videoLink(video)} <span class="meta">${esc(videoMetadata(video))}</span></li>`
  ).join('')}</ul>`;
}

export function renderVideoCollection(data, software) {
  const featured = new Map(software.map(entry => [entry.slug, entry]));
  return `<details class="video-collection">
    <summary>查看 ${data.videos.length} 条抖音推荐视频</summary>
    <p class="meta">按公开标题和文稿筛选。仅标注能核实的点赞数和精选标记，工具链接通往站内详情。</p>
    <ol>${data.videos.map(video =>
      `<li><div>${videoLink(video)} <span class="meta">${esc(videoMetadata(video))}</span></div>
        <div class="video-tool-links">${video.toolIds.map(id => {
          const tool = featured.get(id);
          return tool ? `<a href="#software/${esc(id)}">${esc(tool.name)}</a>` : '';
        }).join('')}</div></li>`
    ).join('')}</ol>
  </details>`;
}
