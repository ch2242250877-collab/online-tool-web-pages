import {icon, esc} from './ui.mjs';

const logos = {
  deskbox: 'deskbox.png',
  'flow-launcher': 'flow-launcher.ico',
  everything: 'everything.ico',
  whiteboard: 'whiteboard.png',
  mindmap: 'mindmap.png',
  markdown: 'markdown.png',
  fluid: 'fluid.png',
  diagram: 'diagram.ico',
  'elementalsouls/Claude-BugHunter': 'bughunter.png',
  'obra/superpowers': 'superpowers.png',
  'HKUDS/CLI-Anything': 'cli-anything.png'
};

export function toolLogo(id, fallback) {
  if (!Object.hasOwn(logos, id)) return icon(fallback);
  return `<img class="tool-logo" src="./vendor/logos/${esc(logos[id])}" alt="" width="32" height="32" decoding="async">`;
}
