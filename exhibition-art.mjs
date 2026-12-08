const walk = [
  {place:'街角', meters:400, color:'rose'},
  {place:'河岸', meters:700, color:'ink'},
  {place:'旧书店', meters:500, color:'plum'}
];
const kilometers = meters => (meters / 1000).toFixed(1);
const distance = kilometers(walk.reduce((total, stop) => total + stop.meters, 0));

const infographic = `<div class="field-print">
  <div class="field-heading">
    <strong>雨停以后</strong>
    <div class="field-total">${distance}<span> 公里</span></div>
  </div>
  <div class="field-map">
    <svg viewBox="0 0 640 188" preserveAspectRatio="xMidYMid meet">
      <path class="field-river" d="M-20 136C88 175 134 90 234 125S390 173 460 124 556 40 660 70"/>
      <path class="field-route" d="M52 133H145Q159 133 172 119L246 48Q257 37 272 48L354 114Q367 125 386 119L535 73H591"/>
      <circle cx="172" cy="119" r="16"/><circle cx="354" cy="114" r="16"/><circle cx="535" cy="73" r="16"/>
    </svg>
  </div>
  <div class="field-legs">${walk.map(({place,meters,color})=>`<div class="field-leg" data-tone="${color}">
    <span>${place}</span><b>${kilometers(meters)} <small>km</small></b>
  </div>`).join('')}</div>
</div>`;

const swiss = `<div class="type-print">
  <div class="type-title"><span>雨停</span><span>以后。</span></div>
  <div class="type-cobalt"></div>
  <div class="type-waypoints"><span>街角</span><span>河岸</span><span>旧书店</span></div>
  <div class="type-quarter"></div>
</div>`;

const blueprint = `<div class="plan-print">
  <div class="plan-heading"><strong>雨停以后</strong><span>步行路线示意</span></div>
  <svg class="plan-drawing" viewBox="0 0 640 248" preserveAspectRatio="xMidYMid meet">
    <g class="plan-stations">
      <path d="M60 53v165m144-165v165m204-165v165m160-165v165M60 200h508"/>
      <path d="m56 195 8 10m136-10 8 10m196-10 8 10m152-10 8 10"/>
      <path d="M578 72h24m-12 12V50l-5 8m5-8 5 8"/>
    </g>
    <path class="plan-river" d="M10 111q122 47 211-4t196-8 226-80"/>
    <path class="plan-route" d="M60 152h144l89-79 115 65 105-35h55"/>
    <g class="plan-markers"><circle cx="60" cy="152" r="6"/><circle cx="204" cy="152" r="6"/><circle cx="408" cy="138" r="6"/><circle cx="568" cy="103" r="6"/></g>
    <g class="plan-meters">${walk.map(({meters},i)=>`<text x="${[132,306,488][i]}" y="232" text-anchor="middle">${meters} m</text>`).join('')}</g>
  </svg>
  <div class="plan-foot"><span>家门 → 街角 → 河岸 → 旧书店</span><span>${distance} km</span></div>
</div>`;

const pixel = `<div class="pixel-print">
  <canvas class="walk-pixel-scene" width="160" height="96"></canvas>
  <div class="pixel-caption"><strong>雨停以后</strong><span>河岸 · 暮色</span></div>
</div>`;

export const exhibitWorks = {
  infographic: {
    title:'比较三段路的距离',
    description:'示例路线共 1.6 公里。每个圆点对应一处停留，最深的色块标出了最长的一段。',
    alt:'一张粉色步行信息图。示例路线共 1.6 公里，街角 0.4 公里，河岸 0.7 公里，旧书店 0.5 公里。',
    art:infographic
  },
  swiss: {
    title:'用网格排出阅读顺序',
    description:'大字先交代主题。三个地名在同一条线上，钴蓝色块与标题对齐。',
    alt:'黑白字排在同一条网格上，蓝色方块和黑色四分之一圆围绕「雨停以后」构图。',
    art:swiss
  },
  blueprint: {
    title:'标出转弯、停留和距离',
    description:'实线是步行路线，虚线是河岸。沿下方的尺寸线，可以读出每段有多远。',
    alt:'蓝白路线示意图。三个路段分别为 400 米、700 米和 500 米。',
    art:blueprint
  },
  pixel: {
    title:'用像素画出雨后的河岸',
    description:'从蓝色河面往右看，最亮的几格是书店的窗灯。水里的色块是它的倒影。',
    alt:'像素画描绘暮色下的河岸，暖黄色书店灯光倒映在蓝色河面。',
    art:pixel
  }
};

// The low-resolution canvas keeps the artwork sharp at integer and fractional zoom.
export function drawWalkPixels(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const paint = (color, rectangles) => {
    ctx.fillStyle = color;
    for (const rectangle of rectangles) ctx.fillRect(...rectangle);
  };

  paint('#343c92',[[0,0,160,96]]);
  paint('#6870be',[[0,35,160,17],[19,18,35,6],[28,14,19,4],[99,27,34,4],[110,23,15,4]]);
  paint('#f3b8aa',[[126,8,12,12],[123,11,18,6],[6,28,28,3],[125,20,14,2],[66,19,20,2]]);
  paint('#939ddc',[[0,43,160,13],[7,38,15,12],[32,32,14,17],[80,33,8,18],[92,39,14,12],[144,38,14,18]]);
  paint('#242d71',[[0,52,160,44],[10,43,17,11],[39,42,7,13],[53,34,15,22],[70,47,12,10],[91,46,14,10],[104,42,14,14],[144,46,16,11]]);
  paint('#4455ad',[[0,58,160,7],[12,68,135,4],[9,77,148,3],[30,84,121,3],[0,91,160,5]]);
  paint('#788cdc',[[7,60,21,2],[67,63,16,1],[21,70,28,1],[82,69,40,2],[113,77,37,2],[19,84,29,1],[70,87,25,2],[111,89,19,1]]);
  paint('#191e4c',[[0,74,22,22],[22,82,13,14],[35,89,20,7],[121,44,30,13],[125,40,22,8],[132,36,11,7],[124,56,32,5],[137,61,23,4]]);
  paint('#f3b8aa',[[123,49,26,2],[139,63,7,2],[133,74,16,2],[129,84,17,1],[141,88,10,1]]);
  paint('#ffdb90',[[126,52,8,6],[137,52,8,6],[136,67,13,2],[132,79,15,2],[142,84,9,2],[58,40,3,4],[64,40,2,4],[16,47,2,3],[22,47,2,3]]);
  paint('#fff2d1',[[128,53,2,4],[139,53,3,4],[137,67,6,1],[139,79,6,1]]);
  paint('#131739',[[18,64,2,15],[14,64,8,2],[15,62,6,2],[0,72,16,4],[0,81,32,3],[24,87,16,3],[42,92,18,4]]);
  paint('#f6d695',[[16,65,4,2],[4,79,12,1]]);
}
