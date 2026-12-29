const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../motor');
const open=()=>M.start([2,3,0,1,9]);
function sequence(s,path){
  for(const [from,to,card] of path)s=M.play(s,{from,to,card});
  return s;
}
test('Once tarjetas de la mesa, en el orden de la foto de arriba abajo',()=>{
  // Casillas de destino para una pieza en el centro (#12), leyendo por filas.
  const indexes=[4,5,1,6,7,0,8,3,9,2,10];
  const expect=[[10,14,17],[7,11,13],[8,11,13,16],[6,8,17],[6,8,11,13],[5,9,16,18],
    [7,11,17],[6,8,16,18],[6,13,19],[2,17],[7,13,17]];
  assert.equal(M.cards.length,11);
  for(const side of [1,-1]){
    for(const [i,id] of indexes.entries()){
      const s=open();
      s.board.fill(0);s.board[12]=side;
      M.hand(s,side)[0]=id;M.hand(s,side)[1]=(id+1)%11;
      const dest=M.moves(s,side).filter(m=>m.card===id).map(m=>side===1?m.to:24-m.to).sort((a,b)=>a-b);
      assert.deepEqual(dest,expect[i]);
    }
  }
});
test('Reparto de cinco cartas distintas y diez fichas',()=>{
  for(let n=0;n<100;n++){
    const s=M.start();
    assert.equal(new Set([...s.red,...s.black,s.reserve]).size,5);
    assert.equal(s.board.filter(Boolean).length,10);
    assert.equal(s.board[M.temple(-1)],-2);assert.equal(s.board[M.temple(1)],2);
  }
  assert.throws(()=>M.start([2,3,0,0,1]));
});
test('El turno rota la carta jugada, sin alterar la posición anterior',()=>{
  const s=open();
  const next=sequence(s,[[22,12,2]]);
  assert.equal(next.reserve,2);assert.deepEqual(next.red,[9,3]);assert.equal(next.turn,-1);
  assert.deepEqual(next.black,s.black);assert.deepEqual(s,open());
  assert.deepEqual(sequence(next,[[0,7,0]]).black,[2,1]);
});
test('Sin salidas del tablero, saltos a aliados ni cartas ajenas',()=>{
  const s=M.start([1,4,0,3,9]);
  for(const m of [[24,25,1],[20,19,1],[22,20,4],[22,16,3],[0,7,0],[-1,-1,1]])
    assert.throws(()=>sequence(s,[m]));
  assert.ok(M.moves(s).every(m=>m.to>=0&&m.to<=24&&s.board[m.to]<=0));
});
test('Se puede saltar sobre una pieza y capturar un discípulo',()=>{
  const s=open();s.board[17]=-1;s.board[12]=-1;
  const n=sequence(s,[[22,12,2]]);
  assert.equal(n.board[17],-1);assert.equal(n.board[12],2);assert.equal(n.winner,0);
});
test('Victoria al capturar al maestro con un discípulo',()=>{
  const s=sequence(open(),[[20,10,2],[2,6,1],[10,6,3]]);
  assert.equal(s.winner,1);assert.equal(s.reason,'captura');
  assert.equal(M.moves(s).length,0);assert.equal(M.best(s),null);
});
test('Victoria al llevar al maestro al templo contrario',()=>{
  const s=sequence(open(),[[22,12,2],[0,7,0],[12,6,9],[2,12,2],[6,2,3]]);
  assert.equal(s.winner,1);assert.equal(s.reason,'templo');assert.equal(s.board[12],-2);
});
test('Un discípulo no puede ganar solo por entrar en el templo',()=>{
  const s=open();s.board[2]=0;s.board[8]=-2;s.board[12]=1;
  assert.equal(sequence(s,[[12,2,2]]).winner,0);
});
test('El turno sin movimientos permite dos intercambios',()=>{
  const s=M.start([8,10,2,3,4]);s.board.fill(1);
  const options=M.moves(s);
  assert.deepEqual(options.map(m=>m.from),[-1,-1]);
  const after=M.play(s,options[1]);
  assert.equal(after.turn,-1);assert.equal(after.reserve,10);
  assert.deepEqual(after.board,s.board);
});
test('Cada nivel de IA aprovecha una victoria inmediata de los ninjas',()=>{
  const s=M.start([0,1,2,3,9],-1);s.board[12]=-1;
  for(let level=0;level<3;level++){
    const next=M.play(s,M.best(s,level));
    assert.equal(next.winner,-1);
  }
});
test('Las dos cartas se conservan como opciones si llevan al mismo sitio',()=>{
  const s=M.start([5,10,2,3,7]);
  const choices=M.moves(s).filter(m=>m.from===22&&m.to===17);
  assert.deepEqual(choices.map(m=>M.play(s,m).reserve),[5,10]);
});
test('Simulación de partidas conserva las cinco cartas y los límites del tablero',()=>{
  for(let i=0;i<80;i++){
    let s=M.start();
    const deck=new Set([...s.red,...s.black,s.reserve]);
    for(let n=0;n<100&&!s.winner;n++){
      const legal=M.moves(s),m=legal[Math.floor(Math.random()*legal.length)];
      const before=s.board.filter(Boolean).length;
      const cap=Boolean(s.board[m.to]);
      s=M.play(s,m);
      assert.deepEqual(new Set([...s.red,...s.black,s.reserve]),deck);
      assert.equal(s.board.length,25);
      assert.equal(s.board.filter(Boolean).length,before-Number(cap));
    }
  }
});
