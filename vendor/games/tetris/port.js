// Local adapter: use the upstream rules and renderer with touch/pause controls.
init();newShape();render();
var pause=document.getElementById('pause');
pause.onclick=function(){if(!started||lose)return;paused=!paused;clearAllIntervals();if(!paused){intervalRender=setInterval(render,30);interval=setInterval(tick,400);}pause.textContent=paused?'继续':'暂停';document.getElementById('game-status').textContent=paused?'已暂停':'游戏中';};
document.addEventListener('visibilitychange',function(){if(document.hidden&&started&&!paused)pause.click();});
function act(key){if(!started||paused||lose)return;keyPress(key);render();}
document.body.onkeydown=function(e){var keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotate',' ':'drop'};if(keys[e.key]){e.preventDefault();act(keys[e.key]);}};
document.querySelectorAll('[data-key]').forEach(function(b){b.onclick=function(){act(b.dataset.key);};});
// Start returns focus to the canvas for keyboard play.
var originalPlay=playButtonClicked;playButtonClicked=function(){originalPlay();document.querySelector('canvas').focus();};