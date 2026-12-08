// Local integration controls; upstream engine remains in breakout.js/game.js.
Game.ready(function(){
var game=Game.start('canvas',Breakout),runner=game.runner,paused=false;
var trail=[],impacts=[];
function motionEnabled(){
  return parent.document.documentElement.dataset.motion!=='reduce' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
var originalHit=game.hitBrick;
game.hitBrick=function(brick){
  if(motionEnabled()){
    impacts.push({x:brick.x+brick.w/2,y:brick.y+brick.h/2,color:brick.color,at:performance.now()});
    if(impacts.length>10)impacts.shift();
  }
  return originalHit.call(this,brick);
};
var originalBallDraw=game.ball.draw;
game.ball.draw=function(ctx){
  if(!this.moving||!motionEnabled())trail.length=0;
  else{
    var now=performance.now();
    trail=trail.filter(function(point){return now-point.at<110;});
    if(!trail.length || Math.hypot(trail[trail.length-1].x-this.x,trail[trail.length-1].y-this.y)>1){
      trail.push({x:this.x,y:this.y,at:now});
      if(trail.length>6)trail.shift();
    }
    ctx.save();
    ctx.fillStyle=this.color;
    trail.slice(0,-1).forEach(function(point,index){
      ctx.globalAlpha=.06+.035*index;
      ctx.beginPath();
      ctx.arc(point.x,point.y,this.radius*(.38+.07*index),0,Math.PI*2);
      ctx.fill();
    },this);
    ctx.restore();
  }
  originalBallDraw.call(this,ctx);
};
var originalDraw=game.draw;
game.draw=function(ctx){
  originalDraw.call(this,ctx);
  if(!motionEnabled()){
    impacts.length=0;
    return;
  }
  var now=performance.now();
  impacts=impacts.filter(function(impact){return now-impact.at<310;});
  if(!impacts.length)return;
  ctx.save();
  impacts.forEach(function(impact){
    var progress=(now-impact.at)/310;
    ctx.globalAlpha=(1-progress)*.95;
    ctx.fillStyle=impact.color;
    for(var point=0;point<7;point++){
      var angle=point*Math.PI*2/7;
      var distance=progress*(16+point*3);
      ctx.fillRect(impact.x+Math.cos(angle)*distance,impact.y+Math.sin(angle)*distance,3,3);
    }
  });
  ctx.restore();
};
var onkey=runner.onkey;runner.onkey=function(key,mode){if(!paused)onkey.call(runner,key,mode);};
var start=document.getElementById('start'),pause=document.getElementById('pause'),status=document.getElementById('status');
start.onclick=function(){if(paused){runner.start();paused=false;pause.textContent='暂停';}if(game.is('menu'))game.play();else game.ball.launchNow();pause.disabled=false;start.textContent='立即发球';status.textContent='接住弹球，清空砖块';document.getElementById('canvas').focus();};
pause.onclick=function(){if(game.is('menu'))return;paused=!paused;if(paused){runner.stop();game.paddle.stopMovingLeft();game.paddle.stopMovingRight();}else runner.start();pause.textContent=paused?'继续':'暂停';status.textContent=paused?'已暂停':'游戏中';};
document.addEventListener('visibilitychange',function(){if(document.hidden&&!paused&&game.is('game'))pause.click();});
['left','right'].forEach(function(dir){var button=document.getElementById(dir);button.onpointerdown=function(e){e.preventDefault();button.setPointerCapture(e.pointerId);if(paused||!game.is('game'))return;dir==='left'?game.paddle.moveLeft():game.paddle.moveRight();};var stop=function(){dir==='left'?game.paddle.stopMovingLeft():game.paddle.stopMovingRight();};button.onpointerup=stop;button.onpointercancel=stop;button.onlostpointercapture=stop;});
document.getElementById('launch').onclick=start.onclick;
document.addEventListener('keydown',function(e){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();});
// Pointer input also serves mouse users; the upstream touch handler remains intact.
runner.canvas.addEventListener('pointermove',function(e){if(game.is('game')&&!paused){var rect=runner.canvas.getBoundingClientRect();game.paddle.place((e.clientX-rect.left)*runner.width/rect.width-game.paddle.w/2);}});
});
