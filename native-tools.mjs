import {icon,esc,storeGet,storeSet,download,toast} from './ui.mjs';
import {move2048,spawn2048,canMove2048,newMines,revealMines,bytes} from './native-core.mjs?v=18';
import {animateTiles} from './game-motion.mjs';
const button=(id,text,primary=false)=>`<button id="${id}" class="button ${primary?'primary':''}">${text}</button>`;
export function mountNotes(node,compact=false){
 let note=storeGet('note','');if(typeof note!=='string')note='';let tasks=storeGet('tasks',[]);if(!Array.isArray(tasks))tasks=[];tasks=tasks.filter(t=>t&&typeof t.text==='string'&&typeof t.id==='string').slice(0,100);
 node.innerHTML=`<div class="notes-area"><div class="panel-heading"><h2>随手记</h2><span id="note-state" class="meta">保存在当前浏览器</span></div><textarea id="quick-note" aria-label="随手记" class="note-input" maxlength="80000" placeholder="记一条笔记">${esc(note)}</textarea>${compact?'':`<div class="notes-actions">${button('export-note','导出笔记')}</div>`}<div class="todo-heading"><h3>待办清单</h3><span class="meta" id="task-count"></span></div><form id="todo-form" class="todo-add"><input id="task-input" aria-label="添加待办" maxlength="180" placeholder="输入待办事项"><button class="icon-button" aria-label="添加待办">${icon('plus')}</button></form><div id="todo-list"></div></div>`;
 const $=s=>node.querySelector(s);let timer;
 const save=()=>{clearTimeout(timer);try{localStorage.setItem('suishou:note',JSON.stringify($('#quick-note').value));$('#note-state').textContent='已自动保存';}catch{$('#note-state').textContent='无法保存，请先复制笔记';}};
 $('#quick-note').oninput=()=>{$('#note-state').textContent='正在保存…';clearTimeout(timer);timer=setTimeout(save,400);};
 function renderTasks(){storeSet('tasks',tasks);$('#task-count').textContent=tasks.filter(t=>!t.done).length+' 项未完成';$('#todo-list').innerHTML=tasks.length?tasks.map(t=>`<div class="todo-row"><label><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''}><span class="${t.done?'done':''}">${esc(t.text)}</span></label><button class="icon-button subtle" data-delete="${esc(t.id)}" aria-label="删除待办 ${esc(t.text)}">${icon('close')}</button></div>`).join(''):'<p class="empty-inline">还没有待办。</p>';}
 $('#todo-form').onsubmit=e=>{e.preventDefault();const text=$('#task-input').value.trim();if(!text)return;if(tasks.length>=100){toast('待办清单最多 100 项。删除一项后再添加。');return;}tasks.push({id:crypto.randomUUID(),text,done:false});$('#task-input').value='';renderTasks();};
 $('#todo-list').onchange=e=>{const t=tasks.find(t=>t.id===e.target.dataset.task);if(t){t.done=e.target.checked;renderTasks();}};
 $('#todo-list').onclick=e=>{const b=e.target.closest('[data-delete]');if(b){tasks=tasks.filter(t=>t.id!==b.dataset.delete);renderTasks();}};
 if(!compact)$('#export-note').onclick=()=>download($('#quick-note').value+'\n\n## 待办\n'+tasks.map(t=>`- [${t.done?'x':' '}] ${t.text}`).join('\n'),'随手笔记.md','text/markdown;charset=utf-8');renderTasks();return ()=>save();
}
export function mountNative(id,node){
 if(id==='notes')return mountNotes(node);
 if(id==='focus')return focus(node);
 if(id==='image')return imageTool(node);
 if(id==='2048')return game2048(node);
 if(id==='mines')return mines(node);
 return ()=>{};
}
function focus(node){
 let saved=storeGet('focus',{}),duration=[5,15,25,50].includes(saved.duration)?saved.duration:25;let deadline=Number(saved.deadline)||0,remaining=Number(saved.remaining)||duration*60,finished=false,audio,source;
 node.innerHTML=`<section class="focus-workspace"><div class="segment focus-presets">${[5,15,25,50].map(n=>`<button data-minutes="${n}" class="${duration===n?'active':''}">${n===5?'休息 5':n+' 分钟'}</button>`).join('')}</div><p class="focus-caption" id="focus-caption">一次，只专注眼前一件事。</p><div class="timer-digits" id="time" role="timer" aria-label="剩余时间"></div><label class="focus-goal">这段时间想完成什么？<input id="focus-goal" maxlength="100" placeholder="比如，完成一张草图" value="${esc(storeGet('focus-goal',''))}"></label><div class="focus-actions">${button('toggle-focus','开始专注',true)}${button('reset-focus','重新计时')}</div><div class="sound-row"><div><strong>一点背景声音</strong><p>本机生成白噪音，不加载音频文件。</p></div>${button('noise','开启白噪音')}</div><p class="meta">切换工具时计时继续，白噪音停止。浏览器关闭期间不发出提醒。</p></section>`;
 const $=s=>node.querySelector(s),save=()=>storeSet('focus',{duration,deadline,remaining});
 function tick(){if(deadline){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!remaining){deadline=0;finished=true;$('#focus-caption').textContent='这段专注结束了，伸个懒腰吧。';save();}}$('#time').textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');$('#toggle-focus').textContent=deadline?'暂停':finished?'再来一轮':remaining<duration*60?'继续计时':'开始专注';}
 $('#toggle-focus').onclick=()=>{if(deadline){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));deadline=0;}else{if(!remaining)remaining=duration*60;deadline=Date.now()+remaining*1000;finished=false;}save();tick();};
 $('#reset-focus').onclick=()=>{deadline=0;remaining=duration*60;finished=false;save();tick();};
 node.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=()=>{duration=+b.dataset.minutes;deadline=0;remaining=duration*60;finished=false;node.querySelectorAll('[data-minutes]').forEach(x=>x.classList.toggle('active',x===b));save();tick();});
 $('#focus-goal').oninput=()=>storeSet('focus-goal',$('#focus-goal').value);
 const stopNoise=()=>{source?.stop();source=null;audio?.close();audio=null;$('#noise').textContent='开启白噪音';};
 $('#noise').onclick=async()=>{if(audio){stopNoise();return;}try{audio=new AudioContext();await audio.resume();const buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),data=buffer.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){last=(last+(Math.random()*2-1)*.02)/1.02;data[i]=last*3.5;}source=audio.createBufferSource();source.buffer=buffer;source.loop=true;const gain=audio.createGain();gain.gain.value=.18;source.connect(gain).connect(audio.destination);source.start();$('#noise').textContent='关闭白噪音';}catch{toast('浏览器未能开启音频，请重试');audio=null;}};
 tick();const interval=setInterval(tick,500);return ()=>{clearInterval(interval);save();stopNoise();};
}
function imageTool(node){
 node.innerHTML=`<section class="workspace"><div class="workspace-toolbar"><label class="button primary" for="image-file">${icon('upload')}选择图片<input id="image-file" type="file" hidden accept="image/png,image/jpeg,image/webp"></label><span class="meta">PNG / JPEG / WebP · 最大 20 MB，3200 万像素</span></div><div class="image-workbench"><div class="image-stage" id="image-stage"><div class="image-empty">${icon('image')}<h2>让图片，轻一点。</h2><p>缩放、转换格式、压缩，一次完成。</p></div></div><div class="image-controls"><h2>输出设置</h2><label>宽度（像素）<input class="control" type="number" id="image-width" min="1" max="12000" disabled></label><label>高度（像素）<input class="control" type="number" id="image-height" min="1" max="12000" disabled></label><p class="meta">按原始比例缩放</p><label>文件格式<select class="control" id="image-format"><option value="image/webp">WebP · 更小体积</option><option value="image/jpeg">JPEG · 适合照片</option><option value="image/png">PNG · 保留透明</option></select></label><label>图片质量 <output id="quality-value">82%</output><input type="range" id="image-quality" min="10" max="100" value="82"></label>${button('process-image','生成预览',true)}${button('download-image','下载图片')}<div id="image-result" class="meta" role="status">选择一张图片开始，文件不会上传。</div></div></div><p id="image-error" class="error" role="alert"></p></section>`;
 const $=s=>node.querySelector(s);let bitmap,inputFile,result,url,originalUrl,disposed=false,job=0;$('#process-image').disabled=true;$('#download-image').disabled=true;
 $('#image-file').onchange=async()=>{const load=++job;const file=$('#image-file').files[0];if(!file)return;$('#image-error').textContent='';try{if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1048576)throw Error('请选择 20 MB 以内的 PNG、JPEG 或 WebP 图片。');const value=await createImageBitmap(file);if(value.width*value.height>32000000){value.close();throw Error('图片超过 3200 万像素，请先选择尺寸较小的图片。');}if(disposed||load!==job){value.close();return;}bitmap?.close();bitmap=value;inputFile=file;result=null;$('#download-image').disabled=true;$('#image-width').disabled=$('#image-height').disabled=false;$('#image-width').value=bitmap.width;$('#image-height').value=bitmap.height;$('#process-image').disabled=false;if(originalUrl)URL.revokeObjectURL(originalUrl);originalUrl=URL.createObjectURL(file);$('#image-stage').innerHTML=`<img src="${originalUrl}" alt="原始图片预览"><span class="preview-caption">原图 · ${bitmap.width} × ${bitmap.height} · ${bytes(file.size)}</span>`;$('#image-result').textContent='调整设置后，生成输出预览。';}catch(e){$('#image-error').textContent=e.message;}};
 $('#image-width').oninput=()=>{if(bitmap)$('#image-height').value=Math.max(1,Math.round(+$('#image-width').value*bitmap.height/bitmap.width));};$('#image-height').oninput=()=>{if(bitmap)$('#image-width').value=Math.max(1,Math.round(+$('#image-height').value*bitmap.width/bitmap.height));};$('#image-quality').oninput=()=>$('#quality-value').textContent=$('#image-quality').value+'%';
 $('#process-image').onclick=async()=>{const current=++job;if(!bitmap)return;try{const w=Math.round(+$('#image-width').value),h=Math.round(+$('#image-height').value);if(!(w>0&&h>0&&w<=12000&&h<=12000&&w*h<=32000000))throw Error('宽高需为 1–12000，且总像素不超过 3200 万。');$('#image-error').textContent='';$('#process-image').disabled=true;const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if($('#image-format').value==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}ctx.drawImage(bitmap,0,0,w,h);const blob=await new Promise(resolve=>canvas.toBlob(resolve,$('#image-format').value,+$('#image-quality').value/100));if(disposed||current!==job)return;if(!blob)throw Error('浏览器未能生成图片，请更换格式。');result=blob;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('#image-stage').innerHTML=`<img src="${url}" alt="输出图片预览"><span class="preview-caption">输出预览 · ${w} × ${h} · ${bytes(blob.size)}</span>`;const delta=Math.round((1-blob.size/inputFile.size)*100);$('#image-result').textContent=`${bytes(inputFile.size)} → ${bytes(blob.size)}，${delta>=0?'减少 '+delta+'%':'增加 '+(-delta)+'%'}。${blob.type==='image/png'?'PNG 为无损格式，质量滑块不影响其编码。':''}`;$('#download-image').disabled=false;}catch(e){$('#image-error').textContent=e.message;}finally{if(!disposed)$('#process-image').disabled=false;}};
 $('#download-image').onclick=()=>{if(result)download(result,inputFile.name.replace(/\.[^.]*$/,'')+'-轻处理.'+({ 'image/webp':'webp','image/png':'png','image/jpeg':'jpg'}[result.type]||'png'));};return ()=>{disposed=true;job++;bitmap?.close();if(url)URL.revokeObjectURL(url);if(originalUrl)URL.revokeObjectURL(originalUrl);};
}
function game2048(node){
 const saved=storeGet('game2048',{});let board=Array.isArray(saved.board)&&saved.board.length===16&&saved.board.every(n=>Number.isInteger(n)&&n>=0&&n<=131072&&(n===0||(n&(n-1))===0))?saved.board:spawn2048(spawn2048(Array(16).fill(0))),score=Number(saved.score)||0,best=Number(storeGet('best2048',0))||0,undo;
 node.innerHTML=`<section class="game-workspace"><div class="game-top"><div><h2>2048</h2><p>把相同的数字，合在一起。</p></div><div class="score-pair"><span>本局<strong id="score"></strong></span><span>最高<strong id="best"></strong></span></div></div><div class="game-actions">${button('new-game','新一局')}${button('undo-game','撤回一步')}</div><div id="board2048" class="board2048" tabindex="0" aria-label="2048 棋盘，使用方向键移动"></div><p id="game-state" role="status"></p><div class="direction-pad">${['up','left','down','right'].map((d,i)=>`<button class="button" data-direction="${d}" aria-label="向${['上','左','下','右'][i]}移动">${['上','左','下','右'][i]}</button>`).join('')}</div><p class="meta">键盘方向键 / 手指滑动 / 方向按钮 · 进度自动保存</p></section>`;
 const $=s=>node.querySelector(s);function render(){best=Math.max(score,best);storeSet('best2048',best);storeSet('game2048',{board,score});$('#score').textContent=score;$('#best').textContent=best;$('#undo-game').disabled=!undo;$('#board2048').innerHTML=board.map(n=>`<div class="tile tile-${Math.min(n,2048)}" aria-label="${n||'空'}">${n||''}</div>`).join('');$('#game-state').textContent=!canMove2048(board)?'这一局结束了，重新开始再试试。':board.some(n=>n>=2048)?'已经合成 2048，还能继续挑战！':'把思绪放空，下一步会更清楚。';}
 const move=direction=>{
   const result=move2048(board,direction);
   if(!result.changed)return;
   const previous=board;
   undo={board:previous.slice(),score};
   board=spawn2048(result.board);
   score+=result.score;
   render();
   animateTiles($('#board2048'),previous,result.moves,board.findIndex((value,index)=>value!==result.board[index]));
 };
 const key=e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;const dirs={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'};if(dirs[e.key]){e.preventDefault();move(dirs[e.key]);}};document.addEventListener('keydown',key);node.querySelectorAll('[data-direction]').forEach(b=>b.onclick=()=>move(b.dataset.direction));let touch;$('#board2048').ontouchstart=e=>{touch=[e.touches[0].clientX,e.touches[0].clientY];};$('#board2048').ontouchend=e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];if(Math.max(Math.abs(dx),Math.abs(dy))>25)move(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');touch=null;};$('#new-game').onclick=()=>{board=spawn2048(spawn2048(Array(16).fill(0)));score=0;undo=null;render();};$('#undo-game').onclick=()=>{if(undo){board=undo.board;score=undo.score;undo=null;render();}};render();return ()=>document.removeEventListener('keydown',key);
}
function mines(node){
 let board,ended=false,flagMode=false;
 node.innerHTML=`<section class="game-workspace"><div class="game-top"><div><h2>轻扫雷</h2><p>9 × 9，10 颗雷。首步和周围一圈都安全。</p></div><strong id="mine-count">10 颗待找</strong></div><div class="game-actions">${button('restart-mines','新一局')}${button('flag-mode','标旗模式：关')}</div><div id="mines-board" class="mines-board" aria-label="扫雷棋盘"></div><p id="mines-status" role="status">点开一格，开始这一局。</p><p class="meta">点击翻开 · 右键标旗 · 手机上开启标旗模式</p></section>`;
 const $=s=>node.querySelector(s);
 function render({start=-1, previouslyOpen=new Set(), flagged=-1}={}){
   const grid=$('#mines-board');
   const focused=grid.contains(document.activeElement)?document.activeElement.dataset.cell:null;
   grid.innerHTML=Array.from({length:81},(_,i)=>{
     const cell=board?.[i];
     const opened=cell?.open && !previouslyOpen.has(i) && start>=0;
     const distance=Math.abs(Math.floor(i/9)-Math.floor(start/9))+Math.abs(i%9-start%9);
     const effect=opened?'just-opened':i===flagged&&cell?.flag?'just-flagged':'';
     const state=cell?.flag?'已标旗':cell?.open?cell.mine?'雷':cell.adjacent+' 个相邻雷':'未打开';
     return `<button class="mine-cell ${cell?.open?'open':''} ${cell?.open&&cell.mine?'exploded':''} n${cell?.adjacent||0} ${effect}"
       data-cell="${i}" ${opened?`style="--cell-delay:${Math.min(132,distance*14)}ms"`:''} aria-label="第 ${Math.floor(i/9)+1} 行 ${i%9+1} 列，${state}">${cell?.flag?icon('flag'):cell?.open?cell.mine?icon('burst'):cell.adjacent||'':''}</button>`;
   }).join('');
   if(focused!=null)grid.children[Number(focused)]?.focus({preventScroll:true});
   $('#mine-count').textContent=(10-(board?.filter(cell=>cell.flag).length||0))+' 颗待找';
 }
 function act(i,flag=false){
   if(ended)return;
   if(!board){
     if(flag){toast('先翻开一格，再标记');return;}
     board=newMines(i);
   }
   const cell=board[i];
   if(cell.open||(!flag&&cell.flag))return;
   if(flag){
     cell.flag=!cell.flag;
     render({flagged:i});
     return;
   }
   const previouslyOpen=new Set(board.flatMap((cell,index)=>cell.open?[index]:[]));
   revealMines(board,i);
   if(cell.mine){
     ended=true;
     board.forEach(cell=>{if(cell.mine)cell.open=true;});
     $('#mines-status').textContent='碰到雷了。再开一局，换个思路。';
   }else if(board.filter(cell=>cell.open).length===71){
     ended=true;
     $('#mines-status').textContent='全部找到了，漂亮！';
   }else $('#mines-status').textContent='数字表示周围八格里的雷数。';
   render({start:i,previouslyOpen});
 }
 $('#mines-board').onclick=e=>{const b=e.target.closest('[data-cell]');if(b)act(+b.dataset.cell,flagMode);};$('#mines-board').oncontextmenu=e=>{e.preventDefault();const b=e.target.closest('[data-cell]');if(b)act(+b.dataset.cell,true);};$('#restart-mines').onclick=()=>{board=null;ended=false;$('#mines-status').textContent='点开一格，开始这一局。';render();};$('#flag-mode').onclick=()=>{flagMode=!flagMode;$('#flag-mode').textContent='标旗模式：'+(flagMode?'开':'关');$('#flag-mode').classList.toggle('primary',flagMode);};render();return ()=>{};
}
