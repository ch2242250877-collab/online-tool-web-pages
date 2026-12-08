// Local feedback layers share the existing renderer and never move game pieces.
var lineEffect=null,dropEffect=null;
function motionEnabled(){
  return parent.document.documentElement.dataset.motion!=='reduce' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
var originalClear=clearLines;
clearLines=function(){
  var rows=board.flatMap(function(row,index){return row.every(Boolean)?[index]:[];});
  originalClear();
  if(rows.length){
    if(motionEnabled())lineEffect={rows:rows,at:performance.now()};
    if(!lose)document.getElementById('game-status').textContent='刚消除 '+rows.length+' 行';
  }
};
var originalRender=render;
render=function(){
  originalRender();
  if(!motionEnabled()){
    lineEffect=dropEffect=null;
    return;
  }
  var now=performance.now();
  ctx.save();
  if(dropEffect){
    var dropProgress=(now-dropEffect.at)/170;
    if(dropProgress>=1)dropEffect=null;
    else{
      ctx.globalAlpha=.25*(1-dropProgress);
      ctx.fillStyle=dropEffect.color;
      ctx.fillRect(dropEffect.x*BLOCK_W,dropEffect.y*BLOCK_H,dropEffect.width*BLOCK_W,dropEffect.distance*BLOCK_H);
    }
  }
  if(lineEffect){
    var lineProgress=(now-lineEffect.at)/320;
    if(lineProgress>=1)lineEffect=null;
    else{
      ctx.globalAlpha=.78*(1-lineProgress);
      ctx.fillStyle='#f1e1b5';
      lineEffect.rows.forEach(function(row){
        ctx.fillRect(0,row*BLOCK_H,W*(1-lineProgress*.6),BLOCK_H-1);
      });
    }
  }
  ctx.restore();
};
init();newShape();render();
var pause=document.getElementById('pause');
pause.onclick=function(){if(!started||lose)return;paused=!paused;clearAllIntervals();if(!paused){intervalRender=setInterval(render,30);interval=setInterval(tick,400);}pause.textContent=paused?'继续':'暂停';document.getElementById('game-status').textContent=paused?'已暂停':'游戏中';};
document.addEventListener('visibilitychange',function(){if(document.hidden&&started&&!paused)pause.click();});
function act(key){
  if(!started||paused||lose)return;
  if(key==='drop'&&motionEnabled()){
    var distance=0;
    while(valid(0,distance+1))distance++;
    if(distance){
      var columns=[],firstRow=4,shade;
      current.forEach(function(row,y){row.forEach(function(value,x){
        if(value){columns.push(x);firstRow=Math.min(firstRow,y);shade=colors[value-1];}
      });});
      dropEffect={x:currentX+Math.min.apply(null,columns),y:currentY+firstRow,
        width:Math.max.apply(null,columns)-Math.min.apply(null,columns)+1,distance:distance,color:shade,at:performance.now()};
    }
  }
  keyPress(key);render();
}
document.body.onkeydown=function(e){var keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotate',' ':'drop'};if(keys[e.key]){e.preventDefault();act(keys[e.key]);}};
document.querySelectorAll('[data-key]').forEach(function(b){b.onclick=function(){act(b.dataset.key);};});
// Start returns focus to the canvas for keyboard play.
var originalPlay=playButtonClicked;playButtonClicked=function(){lineEffect=dropEffect=null;originalPlay();document.querySelector('canvas').focus();};
