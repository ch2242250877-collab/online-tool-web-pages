// Local integration controls; upstream engine remains in breakout.js/game.js.
Game.ready(function(){
var game=Game.start('canvas',Breakout),runner=game.runner,paused=false;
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