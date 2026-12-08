export function move2048(board,direction){
  const result=Array(16).fill(0);
  const moves=[];
  let score=0;
  for(let line=0;line<4;line++){
    const indexes=Array.from({length:4},(_,i)=>direction==='left'?line*4+i:direction==='right'?line*4+3-i:direction==='up'?i*4+line:(3-i)*4+line);
    const occupied=indexes.filter(index=>board[index]);
    let destination=0;
    for(let i=0;i<occupied.length;i++){
      const from=occupied[i];
      const to=indexes[destination++];
      const value=board[from];
      const merge=value===board[occupied[i+1]];
      moves.push({from,to,merge});
      result[to]=value;
      if(merge){
        moves.push({from:occupied[++i],to,merge});
        result[to]*=2;
        score+=result[to];
      }
    }
  }
  return {board:result,score,changed:result.some((value,index)=>value!==board[index]),moves};
}
export function spawn2048(board,rng=Math.random){const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);if(!empty.length)return board.slice();const out=board.slice();out[empty[Math.floor(rng()*empty.length)]]=rng()<.9?2:4;return out;}
export function canMove2048(board){return board.includes(0)||['left','up'].some(d=>move2048(board,d).changed);}
export function newMines(first,size=9,count=10,rng=Math.random){const safe=new Set([first,...neighbors(first,size)]),places=Array.from({length:size*size},(_,i)=>i).filter(i=>!safe.has(i));for(let i=places.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[places[i],places[j]]=[places[j],places[i]];}const mines=new Set(places.slice(0,count));return Array.from({length:size*size},(_,i)=>({mine:mines.has(i),adjacent:neighbors(i,size).filter(n=>mines.has(n)).length,open:false,flag:false}));}
export function neighbors(i,size=9){const row=Math.floor(i/size),col=i%size;return [-1,0,1].flatMap(y=>[-1,0,1].map(x=>[row+y,col+x])).filter(([r,c])=>r>=0&&c>=0&&r<size&&c<size&&(r!==row||c!==col)).map(([r,c])=>r*size+c);}
export function revealMines(board,start,size=9){if(board[start].flag||board[start].open)return;const queue=[start];while(queue.length){const i=queue.pop(),cell=board[i];if(cell.open||cell.flag)continue;cell.open=true;if(!cell.mine&&!cell.adjacent)queue.push(...neighbors(i,size).filter(n=>!board[n].open&&!board[n].mine));}}
export const bytes=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
