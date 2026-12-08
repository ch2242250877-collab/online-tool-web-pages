import resources from './resources.mjs';
export const checkedAt='2026-12-03';
export const projects={
 fluid:{name:'WebGL Fluid Simulation',repo:'PavelDoGreat/WebGL-Fluid-Simulation',stars:16989,license:'MIT'},
 signature:{name:'Signature Pad',repo:'szimek/signature_pad',stars:12085,license:'MIT'},
 textcard:{name:'html-to-image',repo:'bubkoo/html-to-image',stars:7279,license:'MIT'},
 breakout:{name:'JavaScript Breakout',repo:'jakesgordon/javascript-breakout',stars:78,license:'MIT'},
 tetris:{name:'Canvas Tetris',repo:'dionyziz/canvas-tetris',stars:447,license:'MIT'},
 whiteboard:{name:'Excalidraw',repo:'excalidraw/excalidraw',stars:136435,license:'MIT'},
 mindmap:{name:'Markmap',repo:'markmap/markmap',stars:13309,license:'MIT'},
 markdown:{name:'TOAST UI Editor',repo:'nhn/tui.editor',stars:17983,license:'MIT'},
 diagram:{name:'Mermaid',repo:'mermaid-js/mermaid',stars:91295,license:'MIT'}
};
export const categories=[{id:'all',name:'全部',icon:'grid'},{id:'creation',name:'创作工具',icon:'palette'},{id:'skills',name:'Skills 技能',icon:'bolt'},{id:'agents',name:'Agent 探索',icon:'code'},{id:'games',name:'小游戏',icon:'grid'}];
const creative=[
 {id:'whiteboard',name:'自由白板',desc:'画草图、梳理流程，把想法画成图。支持 PNG、SVG 和源文件。',icon:'palette',tags:'绘图 白板 excalidraw 草图 手绘',project:'whiteboard'},
 {id:'mindmap',name:'思维导图',desc:'用 Markdown 标题组织想法，实时生成可缩放的思维导图。',icon:'hash',tags:'思维导图 markmap 脑图 笔记',project:'mindmap'},
 {id:'markdown',name:'Markdown 写作',desc:'边写边预览，也能切换所见即所得，导出 Markdown 或 HTML。',icon:'text',tags:'markdown md 文档 编辑 写作 toast',project:'markdown'},
 {id:'diagram',name:'流程与时序图',desc:'通过简洁文本生成流程图和时序图，导出 SVG 或 PNG。',icon:'code',tags:'mermaid 图表 流程 时序',project:'diagram'}
].map(t=>({...t,category:'creation',external:false,kindLabel:'站内创作'}));
const native=[{id:'notes',name:'速记与待办',desc:'记下一闪而过的想法，把今天要做的事放在旁边。自动保存。',icon:'text',tags:'笔记 便签 待办 清单 速记 todo',category:'daily'},{id:'focus',name:'专注计时',desc:'给眼前的一件事留一点时间。支持休息、继续和背景白噪音。',icon:'clock',tags:'番茄钟 计时 专注 白噪音 pomodoro',category:'daily'},{id:'image',name:'图片轻处理',desc:'调整尺寸、压缩体积、转换 PNG / JPEG / WebP，图片留在本机。',icon:'image',tags:'图片 压缩 转换 格式 缩放',category:'media'},{id:'2048',name:'2048',desc:'用方向键或滑动合并数字，挑战自己的最高分。',icon:'grid',tags:'小游戏 益智 2048',category:'games'},{id:'mines',name:'轻扫雷',desc:'九乘九的小棋盘，换个脑回路。首步安全，支持标旗。',icon:'grid',tags:'小游戏 扫雷 益智',category:'games'}].map(t=>({...t,external:false,kindLabel:'站内使用'}));
const additions=[
 {id:'fluid',name:'流体画室',desc:'拖动鼠标或手指，让色彩流动。真正的 WebGL 流体模拟，可暂停并导出图片。',icon:'palette',category:'creation',tags:'流体 创意 绘画 互动 解压 WebGL Fluid'},
 {id:'signature',name:'手写签名',desc:'用鼠标或触控笔写下签名，导出透明 PNG 或 SVG，支持撤销。',icon:'palette',category:'creation',tags:'签名 手写 signature pad 透明 图片'},
 {id:'textcard',name:'文字制图',desc:'把句子、摘录和想法排成图片，三种卡片样式，多种比例，站内导出。',icon:'image',category:'media',tags:'文字 卡片 图片 金句 摘录 html to image'},
 {id:'breakout',name:'打砖块',desc:'接住弹球、清空砖块。支持键盘和触屏，多个关卡随手玩。',icon:'grid',category:'games',tags:'打砖块 breakout 小游戏 移植'},
 {id:'tetris',name:'俄罗斯方块',desc:'经典下落方块，旋转、消行。支持触屏按钮，随时暂停。',icon:'grid',category:'games',tags:'俄罗斯方块 tetris 小游戏 移植'}
].map(t=>({...t,external:false,project:t.id,kindLabel:'站内使用'}));
const tableGames=[
 {id:'tarot',name:'塔罗牌',desc:'洗牌、翻牌，从 78 张牌里抽一张，或试试三张牌阵。',icon:'moon',tags:'小游戏 塔罗 Tarot 单张 三张 翻牌'},
 {id:'iching',name:'铜钱算卦',desc:'每次抛三枚铜钱，从初爻排到上爻，读本卦和变卦。',icon:'hash',tags:'小游戏 算卦 周易 六爻 铜钱 I Ching'}
].map(t=>({...t,category:'games',external:false,kindLabel:'站内使用'}));
export const tools=[...creative,...tableGames,...native,...additions,...resources.filter(r=>r.id!=='2048').map(r=>({...r,desc:r.description,icon:r.category==='skills'?'bolt':r.category==='agents'?'code':'grid',tags:r.tags.join(' ')}))];
export const formatStars=n=>n>=1000?(n/1000).toFixed(1)+'k':String(n);
export function searchTools(list,query){const terms=query.toLowerCase().trim().split(/\s+/);return list.filter(t=>terms.every(word=>(t.name+' '+t.desc+' '+t.tags).toLowerCase().includes(word)));}
export function validateDiagram(text){if(!text.trim())throw new Error('请先输入图表内容。');if(text.length>20000)throw new Error('图表超过 20,000 字符，请简化后重试。');if(!/^\s*(flowchart|graph|mindmap|sequenceDiagram)\b/.test(text)||/https?:|url\s*\(|%%\s*\{|^---/m.test(text))throw new Error('请使用流程图、思维导图或时序图正文，不包含外部资源或自定义配置。');return text;}

