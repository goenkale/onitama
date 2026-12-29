/* Partida local. El lado +1 (samuráis) avanza desde la fila 5 hacia la 1 del
   array, independientemente de cómo esté orientada la pantalla. */
function crearMotor() {
  'use strict';
  // Diagramas de las once tarjetas de cartón. [derecha, hacia el rival].
  // El índice de cada carta también determina su ilustración.
  const cards = [
    ['Dragón',   [[-2,1],[2,1],[-1,-1],[1,-1]]],
    ['Grulla',   [[-1,-1],[-1,0],[1,0],[1,1]]],
    ['Tigre',    [[0,2],[0,-1]]],
    ['Mono',     [[-1,1],[1,1],[-1,-1],[1,-1]]],
    ['Tortuga',  [[-2,0],[2,0],[0,-1]]],
    ['Jabalí',   [[-1,0],[0,1],[1,0]]],
    ['Mantis',   [[-1,1],[1,1],[0,-1]]],
    ['Elefante', [[-1,0],[-1,1],[1,1],[1,0]]],
    ['Oso',      [[0,1],[-1,0],[0,-1]]],
    ['Zorro',    [[-1,1],[1,0],[2,-1]]],
    ['Caballo',  [[0,1],[1,0],[0,-1]]],
  ].map(([name, steps], id) => ({name, steps, id}));

  const temple = side => side === 1 ? 22 : 2;
  const hand = (state, side = state.turn) => side === 1 ? state.red : state.black;
  const targetMap = {};
  for (const side of [1,-1]) {
    targetMap[side] = cards.map(({steps}) => Array.from({length:25}, (_,i) => {
      const result = [];
      for (const [dx,dy] of steps) {
        const col = i%5 + side*dx;
        const row = Math.floor(i/5) - side*dy;
        if (row >= 0 && row < 5 && col >= 0 && col < 5) result.push(row*5+col);
      }
      return result;
    }));
  }

  function deal(pool = cards.map(c=>c.id)) {
    const ids = pool.slice();
    for (let i=ids.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
    return ids.slice(0,5);
  }

  function start(ids = deal(), turn = 1) {
    if (!Array.isArray(ids) || ids.length!==5 || new Set(ids).size!==5 ||
        !ids.every(n=>Number.isInteger(n) && cards[n]) || ![1,-1].includes(turn)) {
      throw new Error('Reparto no válido');
    }
    const board = [-1,-1,-2,-1,-1, ...Array(15).fill(0), 1,1,2,1,1];
    return {board, turn, red:ids.slice(0,2), black:ids.slice(2,4), reserve:ids[4],
            winner:0, reason:'', last:null};
  }

  function moves(s, side=s.turn) {
    if (s.winner) return [];
    const result = [];
    for (const card of hand(s,side)) {
      const steps=targetMap[side][card];
      for (let from=0;from<25;from++) {
        if (s.board[from]*side<=0) continue;
        for (const to of steps[from]) {
          if (s.board[to]*side<=0) result.push({from,to,card});
        }
      }
    }
    // Sin salidas para ninguna de las dos cartas, se intercambia una igualmente.
    if (!result.length) for (const card of hand(s,side)) result.push({from:-1,to:-1,card});
    return result;
  }

  function win(s,m) {
    if (m.to<0) return '';
    if (Math.abs(s.board[m.to])===2) return 'captura';
    if (Math.abs(s.board[m.from])===2 && m.to===temple(-s.turn)) return 'templo';
    return '';
  }

  // Solo para movimientos ya generados. No modifica la posición anterior.
  function advance(s,m) {
    const side=s.turn, board=s.board.slice(), h=hand(s).slice();
    const reason=win(s,m);
    if (m.from>=0) {
      board[m.to]=board[m.from];
      board[m.from]=0;
    }
    h[h.indexOf(m.card)]=s.reserve;
    return {board,turn:-side,red:side===1?h:s.red,black:side===-1?h:s.black,
      reserve:m.card,winner:reason?side:0,reason,last:m};
  }
  const same = (a,b) => !!a && !!b && a.from===b.from && a.to===b.to && a.card===b.card;
  function play(s,m) {
    const legal=moves(s).find(candidate=>same(m,candidate));
    if (!legal) throw new Error('Jugada no válida');
    return advance(s,legal);
  }

  // Análisis negamax con poda alfa-beta y límite de tiempo por turno.
  const MATE=100000;
  function evaluate(s) {
    let v=0;
    const redMaster=s.board.indexOf(2), blackMaster=s.board.indexOf(-2);
    for (let p=0; p<25; p++) {
      const piece=s.board[p];
      if (!piece) continue;
      const side=Math.sign(piece), row=Math.floor(p/5);
      const forward=side===1?4-row:row, center=2-Math.abs(2-p%5);
      const master=Math.abs(piece)===2;
      v+=side*(master?forward*18+center*6:115+forward*6+center*4);
      const enemy=side===1?blackMaster:redMaster;
      for (const c of hand(s,side)) {
        for (const q of targetMap[side][c][p]) {
          if (q===enemy || (master && q===temple(-side) && s.board[q]*side<=0)) {
            if (side===s.turn) return MATE-200;
            v+=side*55;
          }
          else if (s.board[q]*side<0) v+=side*(side===s.turn?18:8);
          else if (s.board[q]===0) v+=side*2;
          else if (Math.abs(s.board[q])===2) v+=side*3;
        }
      }
    }
    return v*s.turn;
  }

  function best(s,level=1,ms=300) {
    const all=moves(s);
    if (!all.length) return null;
    const winning=all.find(m=>win(s,m));
    if (winning) return winning;
    if (level===0 && Math.random()<0.42) return all[Math.floor(Math.random()*all.length)];
    const limit=Date.now()+ms, cutoff={};
    const depthLimit=[1,3,6][level] || 3;
    let nodes=0, choice=all[0];
    const priority = (state,m) => win(state,m)?100:(state.board[m.to]?10:0);
    function search(state,depth,alpha,beta,ply) {
      if (state.winner) return -MATE+ply;
      if ((++nodes & 255)===0 && Date.now()>limit) throw cutoff;
      if (!depth) return evaluate(state);
      const options=moves(state);
      options.sort((a,b)=>priority(state,b)-priority(state,a));
      let value=-Infinity;
      for (const move of options) {
        const score=-search(advance(state,move),depth-1,-beta,-alpha,ply+1);
        value=Math.max(value,score);
        alpha=Math.max(alpha,score);
        if (alpha>=beta) break;
      }
      return value;
    }
    for (let depth=1;depth<=depthLimit;depth++) {
      let top=-Infinity, candidate=null;
      try {
        for (const move of all) {
          const bias=(level===0?44:level===1?6:1)*Math.random();
          const score=-search(advance(s,move),depth-1,-Infinity,-top+bias,1)+bias;
          if (score>top) { top=score; candidate=move; }
        }
      } catch (e) {
        if (e!==cutoff) throw e;
        break;
      }
      choice=candidate;
      all.unshift(all.splice(all.indexOf(choice),1)[0]);
      if (top>MATE-100) break;
    }
    return choice;
  }
  return {cards,temple,hand,deal,start,moves,play,best,win,same};
}
if (typeof module!=='undefined' && module.exports) module.exports=crearMotor();
