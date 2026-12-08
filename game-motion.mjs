export function gameMotionEnabled() {
  return document.documentElement.dataset.motion !== 'reduce' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animateTiles(board, oldValues, moves, newIndex) {
  if (!gameMotionEnabled()) return;
  const tiles = Array.from(board.children);
  const moving = moves.filter(move => move.from !== move.to || move.merge);
  const offsets = tiles.map(tile => ({x:tile.offsetLeft,y:tile.offsetTop,width:tile.offsetWidth,height:tile.offsetHeight}));
  const delays = new Map();
  for (const {from,to,merge} of moving) {
    let group = delays.get(to);
    if (!group) delays.set(to, group = {animations:[],merge});
    const start = offsets[from], end = offsets[to];
    const ghost = document.createElement('div');
    ghost.className = 'tile tile-ghost tile-' + Math.min(2048,oldValues[from]);
    ghost.setAttribute('aria-hidden','true');
    ghost.style.cssText = `left:${start.x}px;top:${start.y}px;width:${start.width}px;height:${start.height}px`;
    ghost.textContent = oldValues[from];
    board.append(ghost);
    const animation = ghost.animate([{transform:'none'},{transform:`translate(${end.x-start.x}px,${end.y-start.y}px)`}],
      {duration:118,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    group.animations.push(animation.finished.finally(() => ghost.remove()));
  }
  for (const [index,group] of delays) {
    const tile = tiles[index];
    tile.style.visibility = 'hidden';
    void Promise.allSettled(group.animations).then(() => {
      tile.style.visibility = '';
      if (group.merge) tile.classList.add('tile-merged');
    });
  }
  if (newIndex >= 0) tiles[newIndex].classList.add('tile-revealed');
}
