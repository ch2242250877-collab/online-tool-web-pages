import {lineTypes, readHexagram, shuffleTarot, tossCoins} from './divination-core.mjs';
import {gameMotionEnabled} from './game-motion.mjs';

const tarotPositions = {1:['给当下的提示'], 3:['来时','当下','下一步']};
const positions = ['初爻','二爻','三爻','四爻','五爻','上爻'];
const colors = ['#dabc81','#c27d64','#84b0a0','#a6acc7','#d1a66e'];
const deckBack = '<span class="tarot-medallion"><i></i></span>';
const coin = '<div class="coin-object"><div class="copper-coin"><span>正</span><i></i><span>三</span></div><div class="copper-coin back"><span>背</span><i></i><span>二</span></div></div>';

// Draw the deck's own geometric illustrations using a consistent ink and foil palette.
function illustrate(canvas, card) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.translate(80,80);
  const palette = colors[card.id < 22 ? 0 : 1+Math.floor((card.id-22)/14)];
  ctx.strokeStyle = palette;
  ctx.fillStyle = palette;
  ctx.lineWidth = 1.6;
  const circle = (x,y,r) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.stroke();
  };
  const path = points => {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  };
  circle(0,0,58);
  circle(0,0,51);
  for (let index = 0; index < 8; index++) {
    const angle = index * Math.PI/4;
    ctx.fillRect(Math.cos(angle)*67-1,Math.sin(angle)*67-1,2,2);
  }
  if (card.id >= 22) {
    const group = Math.floor((card.id-22)/14);
    const rank = (card.id-22)%14+1;
    for (let index = 0; index < Math.min(rank,10); index++) {
      const angle = index*Math.PI*2/Math.min(rank,10)-Math.PI/2;
      const x = rank === 1 ? 0 : Math.cos(angle)*32;
      const y = rank === 1 ? 0 : Math.sin(angle)*32;
      if (group === 0) path([[x-4,y+6],[x+5,y-6]]);
      if (group === 1) path([[x-5,y-4],[x-3,y+2],[x+3,y+2],[x+5,y-4],[x-5,y-4],[x,y+2],[x,y+6]]);
      if (group === 2) path([[x,y-6],[x,y+6],[x-4,y+2],[x+4,y+2]]);
      if (group === 3) circle(x,y,4);
    }
    if (rank > 10) path([[-13,5],[-12,-6],[-6,-1],[0,-8],[6,-1],[12,-6],[13,5],[-13,5]]);
    return;
  }
  const sides = 3+card.id%6;
  ctx.rotate((card.id%5)*Math.PI/15-Math.PI/2);
  const vertices = Array.from({length:sides},(_,i) => {
    const angle = i*Math.PI*2/sides;
    return [Math.cos(angle)*42,Math.sin(angle)*42];
  });
  path([...vertices,vertices[0]]);
  vertices.forEach(([x,y],index) => {
    const [endX,endY] = vertices[(index+2)%sides];
    path([[x,y],[endX,endY]]);
  });
  circle(0,0,5+card.id%7);
}

function mountTarot(node) {
  node.innerHTML = `<section class="divination">
    <div class="divination-controls">
      <div class="divination-options" role="group" aria-label="选择牌阵">
        <button class="button" data-spread="1" aria-pressed="true">单张牌</button>
        <button class="button" data-spread="3" aria-pressed="false">三张牌</button>
      </div>
      <label class="divination-switch"><input type="checkbox" id="tarot-reversals" checked>包含逆位</label>
    </div>
    <div class="tarot-table"><div class="tarot-spread"></div></div>
    <div class="divination-controls">
      <p class="divination-status" id="tarot-status" role="status"></p>
      <button class="button" id="tarot-reset">重新洗牌</button>
    </div>
    <div class="tarot-reading" aria-label="牌意"></div>
    <p class="divination-note">78 张牌，每局无重复。牌意可以用来玩和自我反思。</p>
  </section>`;
  const spread = node.querySelector('.tarot-spread');
  const reading = node.querySelector('.tarot-reading');
  const status = node.querySelector('#tarot-status');
  const reversal = node.querySelector('#tarot-reversals');
  let mode = 1;
  let round = 0;
  let deck;
  let cards;

  function deal(shuffled = false) {
    round++;
    deck = shuffleTarot();
    cards = tarotPositions[mode].map(() => null);
    spread.className = 'tarot-spread' + (mode === 3 ? ' three' : '');
    spread.innerHTML = tarotPositions[mode].map((label,index) => `<div class="tarot-place">
      <span class="tarot-position">${label}</span>
      <button class="tarot-card" data-card="${index}" aria-label="${mode === 1 ? '翻开这张牌' : '翻开'+label+'的牌'}">
        <span class="tarot-card-inner">
          <span class="tarot-side tarot-back" aria-hidden="true">${deckBack}</span>
          <span class="tarot-side tarot-front" aria-hidden="true">
            <span class="tarot-mark"></span><canvas width="160" height="160"></canvas>
            <span class="tarot-name"></span>
          </span>
        </span>
      </button>
    </div>`).join('');
    reading.replaceChildren();
    reversal.disabled = false;
    status.textContent = shuffled ? '洗牌完成，选一张翻开。' : '想一件你在意的事，点牌翻开。';
    if (shuffled && gameMotionEnabled()) {
      spread.querySelectorAll('.tarot-card').forEach((card,index) => card.animate(
        [{transform:'translateY(8px) rotate(-5deg)'},{transform:'translateY(-7px) rotate(3deg)'},{transform:'none'}],
        {duration:330, delay:42*index, easing:'cubic-bezier(.22,1,.36,1)'}
      ));
    }
  }

  async function flip(button, index) {
    if (cards[index]) return;
    const currentRound = round;
    const card = deck.pop();
    const reversed = reversal.checked && Math.random() < .5;
    const result = {card, reversed, ready:false};
    cards[index] = result;
    reversal.disabled = true;
    button.setAttribute('aria-disabled','true');
    button.querySelector('.tarot-mark').textContent = card.mark;
    button.querySelector('.tarot-name').textContent = card.name;
    illustrate(button.querySelector('canvas'),card);
    button.classList.toggle('is-reversed',reversed);
    button.classList.add('is-open');
    if (gameMotionEnabled()) {
      await Promise.allSettled(button.querySelector('.tarot-card-inner').getAnimations().map(animation => animation.finished));
    }
    if (currentRound !== round) return;
    result.ready = true;
    const label = reversed ? '逆位' : '正位';
    button.setAttribute('aria-label',`${tarotPositions[mode][index]}，${card.name}${label}`);
    reading.innerHTML = cards.map((entry,position) => {
      if (!entry?.ready) return '';
      const orientation = entry.reversed ? '逆位' : '正位';
      const keywords = entry.reversed ? entry.card.reversed : entry.card.upright;
      return `<article><p>${tarotPositions[mode][position]} · ${orientation}</p>
        <h2>${entry.card.name}</h2><p>${keywords}</p></article>`;
    }).join('');
    const left = cards.filter(entry => !entry).length;
    status.textContent = `翻开了${card.name}（${label}）。` + (left ? `还可以再翻 ${left} 张。` : '');
  }

  spread.onclick = event => {
    const button = event.target.closest('[data-card]');
    if (button) void flip(button,+button.dataset.card);
  };
  node.querySelectorAll('[data-spread]').forEach(button => {
    button.onclick = () => {
      if (mode === +button.dataset.spread) return;
      mode = +button.dataset.spread;
      node.querySelectorAll('[data-spread]').forEach(choice =>
        choice.setAttribute('aria-pressed',String(choice === button)));
      deal();
    };
  });
  node.querySelector('#tarot-reset').onclick = () => deal(true);
  deal();
  return () => { round++; };
}

function lineMark(yang) {
  return `<span class="iching-mark ${yang ? 'solid' : 'broken'}" aria-hidden="true"><i></i><i></i></span>`;
}

function displayHexagram(title, hexagram) {
  return `<article class="iching-result"><div class="iching-symbol" aria-hidden="true">${hexagram.lines.map(lineMark).reverse().join('')}</div>
    <div><p>${title} · 第 ${hexagram.number} 卦 · 上${hexagram.upper}下${hexagram.lower}</p>
    <h2>${hexagram.name}卦</h2><p>${hexagram.note}</p></div></article>`;
}

function mountCoins(node) {
  node.innerHTML = `<section class="divination coin-game">
    <div class="iching-layout">
      <div class="coin-tray" aria-label="铜钱投掷区">
        <div class="coin-objects" aria-hidden="true">${coin.repeat(3)}</div>
        <p id="coin-score">三枚铜钱，抛六次成一卦</p>
      </div>
      <div class="iching-sheet">
        <h2>六爻</h2>
        <ol class="iching-lines" aria-label="从初爻到上爻"></ol>
      </div>
    </div>
    <div class="divination-controls">
      <div class="divination-options">
        <button class="button primary" id="coin-toss">抛铜钱</button>
        <button class="button" id="coin-reset">重新起卦</button>
      </div>
      <p class="divination-status" id="iching-status" role="status"></p>
    </div>
    <div class="iching-results"></div>
    <details class="divination-note"><summary>铜钱怎样排成一卦</summary>
      <p>本玩法用正面记 3，背面记 2。三枚相加，6 是老阴，7 是少阳，8 是少阴，9 是老阳。从下往上记录六次，得到本卦。老阴变阳、老阳变阴，得到变卦。</p>
      <p>卦名取自《周易》。白话提示用来体验和反思。</p>
    </details>
  </section>`;
  const toss = node.querySelector('#coin-toss');
  const reset = node.querySelector('#coin-reset');
  const score = node.querySelector('#coin-score');
  const sheet = node.querySelector('.iching-lines');
  const results = node.querySelector('.iching-results');
  const status = node.querySelector('#iching-status');
  const objects = [...node.querySelectorAll('.coin-object')];
  let values = [];
  let animations = [];
  let round = 0;
  let busy = false;
  const setFace = (object,value) => object.classList.toggle('coin-back',value === 2);

  function updateSheet(latest = -1) {
    sheet.innerHTML = positions.map((position,index) => {
      const line = lineTypes[values[index]];
      const mark = line ? lineMark(line.yang) : '<span class="iching-mark empty" aria-hidden="true"><i></i></span>';
      return `<li class="${index === latest ? 'just-cast' : ''}"><span>${position}</span>${mark}
        <span>${line ? line.name+(line.moving ? ' · 动爻' : '') : '待抛'}</span></li>`;
    }).join('');
  }

  function restart() {
    round++;
    animations.forEach(animation => animation.cancel());
    animations = [];
    values = [];
    busy = false;
    objects.forEach(object => setFace(object,3));
    score.textContent = '三枚铜钱，抛六次成一卦';
    status.textContent = '从最下面的初爻开始。';
    toss.textContent = '抛铜钱';
    toss.setAttribute('aria-disabled','false');
    results.replaceChildren();
    updateSheet();
  }

  toss.onclick = async () => {
    if (busy || values.length === 6) return;
    const currentRound = round;
    const {coins,value} = tossCoins();
    busy = true;
    toss.setAttribute('aria-disabled','true');
    status.textContent = '铜钱正在落下…';
    if (gameMotionEnabled()) {
      animations = objects.map((object,index) => {
        const start = object.classList.contains('coin-back') ? 180 : 0;
        const direction = index === 1 ? -1 : 1;
        const end = direction*(coins[index] === 2 ? 900 : 720);
        return object.animate([
          {transform:`translateY(0) rotateX(${start}deg) rotateZ(0deg)`},
          {transform:`translate(${(index-1)*9}px,-72px) rotateX(${direction*365}deg) rotateZ(${(index-1)*28}deg)`,offset:.46},
          {transform:`translateY(0) rotateX(${end}deg) rotateZ(0deg)`,offset:.89},
          {transform:`translateY(0) rotateX(${end}deg) rotateZ(0deg)`}
        ],{duration:580, delay:index*48, easing:'cubic-bezier(.25,.55,.45,1)',fill:'forwards'});
      });
      await Promise.allSettled(animations.map(animation => animation.finished));
    }
    if (currentRound !== round) return;
    objects.forEach((object,index) => setFace(object,coins[index]));
    animations.forEach(animation => animation.cancel());
    animations = [];
    values.push(value);
    score.textContent = coins.join(' + ') + ' = ' + value + ' · ' + lineTypes[value].name;
    updateSheet(values.length-1);
    busy = false;
    const left = 6-values.length;
    toss.textContent = left ? `抛第 ${values.length+1} 次` : '已成卦';
    toss.setAttribute('aria-disabled',String(!left));
    status.textContent = `${positions[values.length-1]}为${lineTypes[value].name}。` + (left ? `还需抛 ${left} 次。` : '六爻已齐，下方可以读卦。');
    if (left) return;
    const {original,changed} = readHexagram(values);
    results.innerHTML = displayHexagram('本卦',original) + (changed
      ? displayHexagram('变卦',changed)
      : '<p class="divination-note">这一卦没有动爻，仅看本卦。</p>');
  };
  reset.onclick = restart;
  restart();
  return () => {
    round++;
    animations.forEach(animation => animation.cancel());
  };
}

export const mountDivination = (id,node) => id === 'tarot' ? mountTarot(node) : mountCoins(node);
