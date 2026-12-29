(function iniciarPartida(){

  'use strict';
  const M=crearMotor();
  const $=id=>document.getElementById(id);
  const el=document.documentElement;
  const dialog=$('dialog');
  const dataKey='onitama-mesa-v1';
  const soundsKey='onitama-sonido';
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const team=side=>side===1?'red':side===-1?'black':'neutral';
  const clan=side=>side===1?'Samuráis':'Ninjas';
  const single=side=>side===1?'samurái':'ninja';
  const levels=['Fácil','Media','Difícil'];
  const coord=i=>'ABCDE'[i%5]+(5-Math.floor(i/5));
  const cardName=id=>M.cards[id].name;
  const paths={
    volume:'M11 4 5.5 9H2v6h3.5L11 20z M15 8a6 6 0 0 1 0 8 M18 4a11 11 0 0 1 0 16',
    mute:'M11 4 5.5 9H2v6h3.5L11 20zM16 9l6 6m0-6-6 6',
    full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    shrink:'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
    rules:'M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2zm0 0v15',
    new:'M5 12h14M12 5v14',
    undo:'m9 5-6 6 6 6M3 11h11a6.5 6.5 0 0 1 6.5 6.5V19',
    hint:'M9 18h6M10 21h4M8.5 15C8 12.5 5.7 12.1 5.7 8.5a6.3 6.3 0 1 1 12.6 0c0 3.6-2.3 4-2.8 6.5M12 15v-4l-2-2m2 2 2-2',
    history:'M3 4v5h5M3 9a9.3 9.3 0 1 1 .55 7M12 6.5V12l3.5 2',
    close:'M6 6l12 12M18 6 6 18',
    swap:'M3 8h17l-4-4M21 16H4l4 4',
    lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3',
    person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
    cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m7 4h-3m3 6h-3m-4 7v-3m-6 3v-3m-7-4h3m-3-6h3',
    left:'m15 6-6 6 6 6',
    right:'m9 6 6 6-6 6',
    check:'m4 12 5 5L20 6',
    play:'M7 4 20 12 7 20z',
    flag:'M5 21V4c6-5 9 5 15 0v11c-6 5-9-5-15 0',
  };
  function icon(name){
    return `<svg class="sym" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }
  for(const id of ['rules','new','undo','hint','history','close']) $(id).insertAdjacentHTML('afterbegin',icon(id));
  function iconButton(id,symbol,label){
    const button=$(id);
    button.innerHTML=icon(symbol);
    button.title=label;
    button.setAttribute('aria-label',label);
  }
  function loadValue(key){try{return localStorage.getItem(key)}catch{return null}}
  function storeValue(key,value){try{localStorage.setItem(key,value)}catch{/* El modo privado permite seguir jugando sin guardar. */}}
  let audio, sound=loadValue(soundsKey)!=='off';
  function refreshSound(){iconButton('sound',sound?'volume':'mute',sound?'Silenciar':'Activar sonido')}
  function readySound(){
    if(!sound) return;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!audio&&AC) audio=new AC();
      if(audio?.state==='suspended')audio.resume().catch(()=>{});
    }catch{audio=null}
  }
  document.addEventListener('pointerdown',readySound,{passive:true});
  document.addEventListener('keydown',readySound);
  function note(f,start,len,vol,fall=1){
    if(!sound||!audio||audio.state!=='running')return;
    const t=audio.currentTime+start;
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(f,t);
    osc.frequency.exponentialRampToValueAtTime(f*fall,t+len);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(vol,t+.003);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(gain);gain.connect(audio.destination);
    osc.start(t);osc.stop(t+len);
  }
  function click(){note(850,0,.065,.044,.78);note(1200,0,.052,.025,.75)}
  function knock(capture=false){
    note(490,.015,.15,.13,.69);note(1050,.015,.083,.061,.62);note(231,.02,.17,.08,.8);
    if(capture){note(176,.115,.26,.12,.65);note(620,.12,.11,.08,.59)}
  }
  $('sound').onclick=()=>{
    sound=!sound;storeValue(soundsKey,sound?'on':'off');refreshSound();readySound();click();
  };
  refreshSound();
  iconButton('full','full','Pantalla completa');
  if(!document.fullscreenEnabled)$('full').hidden=true;
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement;
    iconButton('full',full?'shrink':'full',full?'Salir de pantalla completa':'Pantalla completa');
  });
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    }catch{$('full').hidden=true}
  };

  let config={mode:'cpu',level:1,me:1,rotate:false,first:1};
  let timeline=[M.start([2,3,0,1,9])];
  const state=()=>timeline[timeline.length-1];
  const viewpoint=()=>config.mode==='cpu'?config.me:config.rotate?state().winner||state().turn:1;
  const isRobot=(side=state().turn)=>config.mode==='cpu'&&side!==config.me;
  const playerName=side=>config.mode==='local'?clan(side):isRobot(side)?'IA':'Tú';
  const waiting=()=>!state().winner&&isRobot();
  function save(){
    const init=timeline[0];
    const raw={config,deal:[...init.red,...init.black,init.reserve],turn:init.turn,moves:timeline.slice(1).map(s=>s.last)};
    storeValue(dataKey, JSON.stringify(raw));
  }
  function restore(){
    try{
      const raw=JSON.parse(loadValue(dataKey));
      if(!raw)return;
      const c=raw.config;
      if(!['cpu','local'].includes(c.mode)||![0,1,2].includes(c.level)||![1,-1].includes(c.me)||
        ![0,1,-1].includes(c.first)||typeof c.rotate!=='boolean'||!Array.isArray(raw.moves))return;
      const seq=[M.start(raw.deal,raw.turn)];
      for(const m of raw.moves)seq.push(M.play(seq[seq.length-1],m));
      timeline=seq;config=c;
    } catch { /* Una partida dañada no debe impedir el inicio. */ }
  }
  restore();
  let selected=null,chosen=null,watching=null,suggested=null,asking=false;
  let task=null,robotTimer=null,winTimer=null,drag=null,bookPage=0;
  let savedFocus=-1,legal=[],options=[];
  function clearChoice(){selected=chosen=watching=suggested=null;asking=false}
  function stopTask(){
    clearTimeout(robotTimer);clearTimeout(winTimer);
    if(task){task.worker?.terminate();clearTimeout(task.timer);task=null}
    asking=false;
  }
  function compute(level,limit,found){
    const snapshot=state();
    const ticket=task={};
    const done=m=>{
      if(task!==ticket||state()!==snapshot)return;
      ticket.worker?.terminate();clearTimeout(ticket.timer);
      task=null;
      found(m);
    };
    const fallback=()=>{
      if(task!==ticket)return;
      ticket.worker?.terminate();clearTimeout(ticket.timer);
      ticket.timer=setTimeout(()=>done(M.best(snapshot,level,Math.min(95,limit))),0);
    };
    // Mismo motor al abrir por file:// y en la web. El cálculo no bloquea la mesa.
    try{
      const code=crearMotor.toString()+'\nonmessage=({data})=>postMessage(crearMotor().best(...data));';
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      try{ticket.worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
      ticket.worker.onmessage=event=>done(event.data);
      ticket.worker.onerror=e=>{e.preventDefault();fallback()};
      ticket.timer=setTimeout(fallback,limit+2000);
      ticket.worker.postMessage([snapshot,level,limit]);
    }catch{fallback()}
  }
  function queueAI(){
    if(!waiting()||task||dialog.open)return;
    clearTimeout(robotTimer);
    robotTimer=setTimeout(()=>{
      if(!waiting()||dialog.open)return;
      compute(config.level,[75,220,570][config.level],m=>{
        if(!dialog.open&&waiting()) commit(m);
      });
    },reduced()?260:725);
  }
  function coin(p){
    return `<span aria-hidden="true" class="coin ${team(Math.sign(p))} ${Math.abs(p)===2?'master':''}"></span>`;
  }
  function art(id){
    return `<span class="animal" aria-hidden="true" style="--x:${id%4*100/3}%;--y:${Math.floor(id/4)*50}%"></span>`;
  }
  function temple(i){
    if(i!==2 && i!==22)return '';
    return `<span aria-hidden="true" class="temple ${i===2?'black':'red'}">${art(11)}</span>`;
  }
  function verbal(card,sign){
    return M.cards[card].steps.map(([x,y])=>[
      y?`${Math.abs(y)} ${y*sign>0?'arriba':'abajo'}`:'',
      x?`${Math.abs(x)} a la ${x*sign>0?'derecha':'izquierda'}`:''
    ].filter(Boolean).join(' y ')).join(', ');
  }
  function grid(card,sign){
    const marks=M.cards[card].steps.map(([x,y])=>12+sign*(x-5*y));
    return `<span aria-hidden="true" class="diagram">${Array.from({length:25},(_,i)=>
      `<i class="${i===12?'origin':marks.includes(i)?'spot':''}"></i>`).join('')}</span>`;
  }
  function cardUI(id,side,orient,kind='table'){
    const neutral=side===0;
    const sign=(side||state().winner||state().turn)*orient;
    const table=kind==='table';
    const active=table&&side===state().turn&&!state().winner&&!waiting();
    const name=cardName(id);
    const txt=neutral?'Reserva bloqueada. Solo consulta':clan(side);
    const used=active&&chosen===id;
    const label=table?`${txt}, ${name}. ${verbal(id,sign)}`:`${name}. ${verbal(id,sign)}`;
    const type=kind==='static'?'div':'button';
    // En la mesa se gira toda la cara una sola vez. En la ampliación el
    // título se lee derecho y solo se orientan las casillas del diagrama.
    const face=`<span class="art">${art(id)}<strong>${name}</strong></span>${grid(id,table?1:sign)}`;
    const contents=table?`<span class="card-face${sign<0?' turned':''}">${face}</span>`:face;
    const action=active?`aria-pressed="${used}"`:table?'aria-haspopup="dialog"':'';
    return `<${type} class="card ${team(side)} ${used?'picked':''}" data-card="${id}" data-side="${side}" aria-label="${label}" ${action}>${contents}</${type}>`;
  }
  function drawDecks(){
    const view=viewpoint(), s=state();
    // En mesa compartida, la derecha de quien mira desde arriba queda a la izquierda de la pantalla.
    const reserveSide=config.mode==='local'?(s.winner||s.turn):view;
    $('table').classList.toggle('stock-up',reserveSide!==view);
    for(const side of [-view,view]){
      const group=$(side===view?'lower':'upper');
      const robot=isRobot(side);
      const role=robot?`IA · ${levels[config.level]}`:config.mode==='local'?`J${side===1?'1':'2'}`:'Tú';
      group.className=`pair ${side===view?'lower':'upper'} ${team(side)}`;
      group.classList.toggle('full-row',side!==reserveSide);
      group.setAttribute('aria-label',`${clan(side)}, ${role}`);
      group.innerHTML=`<div class="player-label">${coin(side*2)}<h2>${clan(side)}</h2><i class="rule"></i>
        <span class="role">${icon(robot?'cpu':'person')}${role}</span></div>
        <div class="pair-cards">${M.hand(s,side).map(id=>cardUI(id,side,view)).join('')}</div>`;
    }
    $('reserve').setAttribute('aria-label',config.mode==='local'?`Reserva junto a los ${clan(reserveSide).toLowerCase()}`:'Carta de reserva');
    $('reserve').innerHTML=`<div class="reserve-label">${icon('lock')}Reserva</div>
      ${cardUI(s.reserve,0,view)}`;
  }
  function roleName(p){return p?`${Math.abs(p)===2?'Maestro':'Discípulo'} ${single(Math.sign(p))}`:'Vacía'}
  function cell(i){return $('squares').querySelector('[data-idx="'+i+'"]')}
  function cardNode(id){return $('decks').querySelector('[data-card="'+id+'"]')}
  function drawBoard(){
    const s=state(), view=viewpoint(), side=s.turn;
    const free=!s.winner&&!waiting();
    const preview=watching!=null;
    const who=preview?-side:side;
    legal=M.moves(s);
    options=preview?M.moves(s,-side).filter(m=>m.from===watching):
      legal.filter(m=>(selected===null||m.from===selected)&&(chosen===null||chosen===m.card));
    let html='';
    for(let n=0;n<25;n++){
      const i=view===1?n:24-n, p=s.board[i];
      const cls=['square',team(who)];
      if(i===2||i===22)cls.push('base');
      if(i===s.last?.from)cls.push('trail');
      if(i===s.last?.to)cls.push('landed');
      if(free&&p*side>0)cls.push('choice');
      if(free&&p*side<0)cls.push('inspect');
      if(chosen!=null&&free&&selected==null&&options.some(m=>m.from===i))cls.push('can-move');
      if(i===selected)cls.push('selected');
      if(i===watching)cls.push('inspecting','selected');
      const hit=free&&(selected!=null||preview)&&options.some(m=>m.to===i);
      if(hit){cls.push('possible');if(p)cls.push('capture')}
      if(suggested?.to===i)cls.push('suggestion');
      let label=`${coord(i)}. ${roleName(p)}`;
      if(i===2||i===22)label+=`. Templo ${single(i===2?-1:1)}`;
      if(hit)label+=preview?'. Amenazada':p?'. Captura posible':'. Destino posible';
      if(i===selected)label+='. Seleccionada';
      html+=`<button data-idx="${i}" aria-label="${label}" class="${cls.join(' ')}" tabindex="${i===savedFocus?0:-1}">${temple(i)}${p?coin(p):''}</button>`;
    }
    $('squares').innerHTML=html;
  }
  function undoTarget(){
    for(let i=timeline.length-2;i>=0;i--)if(!isRobot(timeline[i].turn))return i;
    return -1;
  }
  function status(){
    const s=state(), turn=s.winner||s.turn;
    const title=$('turn-title'),prompt=$('prompt');
    const pass=legal[0]?.from===-1;
    const win=!!s.winner;
    $('turn-seal').className=waiting()||asking?'waiting':'';
    $('turn-seal').innerHTML=coin(turn*2);
    $('undo').disabled=undoTarget()<0;
    $('hint').disabled=win||waiting()||asking||pass;
    title.textContent=win?(config.mode==='local'?clan(turn):isRobot(turn)?'Has perdido':'¡Has ganado!'):
      config.mode==='local'?clan(turn):waiting()?'Turno de la IA':'Tu turno';
    if(win){
      prompt.innerHTML=`${s.reason==='captura'?'Maestro capturado':'Templo alcanzado'}. <button class="prompt-link" id="results">Ver resultado</button>`;
      $('results').onclick=showEnd;
    }else if(waiting())prompt.textContent=clan(turn)+' están pensando…';
    else if(asking)prompt.textContent='Buscando una jugada…';
    else if(pass)prompt.textContent='Sin movimientos. Elige una carta para pasar.';
    else if(watching!==null)prompt.textContent='Ves los destinos de la ficha rival.';
    else if(suggested)prompt.textContent=`${cardName(suggested.card)} · ${coord(suggested.from)} → ${coord(suggested.to)}. Toca el destino.`;
    else if(chosen!=null&&!options.length)prompt.textContent='Sin destino. Cambia de ficha o carta.';
    else if(selected!=null)prompt.textContent=options.length?'Toca una casilla marcada para mover.':'Esta ficha no se puede mover.';
    else if(chosen!=null)prompt.textContent=`${cardName(chosen)}. Elige una ficha marcada.`;
    else prompt.textContent='Elige una ficha o una carta.';
  }
  function render(){
    const focused=document.activeElement;
    const hadCell=focused?.hasAttribute('data-idx');
    const hadCard=$('decks').contains(focused)?focused.dataset.card:null;
    if(savedFocus<0)savedFocus=M.temple(viewpoint());
    drawBoard();drawDecks();status();
    if(hadCell)cell(savedFocus)?.focus({preventScroll:true});
    else if(hadCard!=null)cardNode(hadCard)?.focus({preventScroll:true});
  }

  function travel(node,rect,duration,z){
    if(!node||!rect||reduced())return;
    const dest=node.getBoundingClientRect();
    const x=rect.left-dest.left,y=rect.top-dest.top;
    if(!x&&!y&&rect.width===dest.width&&rect.height===dest.height)return;
    const anim=node.animate([
      {transformOrigin:'top left',transform:`translate(${x}px,${y}px) scale(${rect.width/dest.width},${rect.height/dest.height})`},
      {transform:`translate(${x*.48}px,${y*.48}px) scale(1.05)`,offset:.52},
      {transform:'translate(0,0)'}
    ],{duration,easing:'cubic-bezier(.25,.65,.3,1)'});
    node.style.zIndex=z;
    anim.onfinish=()=>{node.style.zIndex=''};
  }
  function commit(m){
    const previous=state(),before=viewpoint(), next=M.play(previous,m);
    stopTask();
    const moveRect=cell(m.from)?.querySelector('.coin')?.getBoundingClientRect();
    const cards=Array.from($('decks').querySelectorAll('[data-card]'),node=>({
      id:+node.dataset.card,rect:node.getBoundingClientRect()
    }));
    timeline.push(next);clearChoice();savedFocus=m.to>=0?m.to:M.temple(next.turn);
    save();render();
    const rotated=viewpoint()!==before;
    if(!rotated){
      travel(cell(m.to)?.querySelector('.coin'),moveRect,315,11);
    }else if(!reduced()){
      $('squares').animate([{opacity:.25,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:285});
    }
    // Deslizar también las cartas que se recolocan al cambiar de fila la reserva.
    // Al girar la mesa, solo la carta entregada conserva su origen en pantalla.
    for(const {id,rect} of cards){
      if(id===m.card)travel(cardNode(id),rect,430,10);
      else if(!rotated)travel(cardNode(id),rect,320,id===previous.reserve?9:3);
    }
    knock(previous.board[m.to]);
    if(next.winner){
      const lost=isRobot(next.winner);
      (lost?[392,330,294]:[392,494,587,784]).forEach((f,i)=>note(f,.32+i*.13,.7,.062));
      winTimer=setTimeout(()=>{if(state()===next&&!dialog.open)showEnd()},reduced()?20:565);
    }else queueAI();
  }
  function undo(){
    const n=undoTarget();
    if(n===-1)return;
    stopTask();timeline.length=n+1;clearChoice();savedFocus=-1;save();render();click();
  }
  function newGame(cfg,ids,first){
    stopTask();config={...cfg};timeline=[M.start(ids,first)];savedFocus=-1;
    clearChoice();closeModal(false);save();render();knock();queueAI();
  }
  $('undo').onclick=undo;
  $('hint').onclick=()=>{
    if(asking||waiting()||state().winner)return;
    if(suggested){clearChoice();render();return}
    clearChoice();asking=true;render();
    compute(2,340,m=>{
      asking=false;suggested=m;chosen=m.card;selected=m.from;savedFocus=m.from;click();render();
    });
  };
  function chooseDest(list){
    if(list.length===1){commit(list[0]);return}
    openModal('Elige qué carta entregar',`
      <p>Las dos permiten este movimiento. La que elijas pasará a la reserva.</p>
      <div class="offer">${list.map(m=>cardUI(m.card,state().turn,viewpoint(),'option')).join('')}</div>`);
    $('content').querySelectorAll('[data-card]').forEach((button,j)=>{
      button.onclick=()=>{closeModal(false);commit(list[j])};
    });
  }
  function selectSquare(i){
    const s=state();
    if(s.winner||waiting()||dialog.open)return;
    if(asking)stopTask();
    savedFocus=i;
    const list=selected==null?[]:options.filter(m=>m.to===i);
    if(list.length){chooseDest(list);return}
    if(legal[0].from===-1){clearChoice();render();return}
    suggested=null;
    if(s.board[i]*s.turn>0){
      selected=selected===i?null:i;watching=null;
    }else if(s.board[i]*s.turn<0){
      watching=watching===i?null:i;
      selected=chosen=null;
    }else clearChoice();
    click();render();
  }
  $('squares').onclick=e=>{
    const button=e.target.closest('[data-idx]');
    if(button)selectSquare(Number(button.dataset.idx));
  };
  $('squares').onkeydown=e=>{
    const direction={ArrowUp:-5,ArrowDown:5,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!direction)return;
    e.preventDefault();
    const i=+e.target.dataset.idx,dest=i+direction*viewpoint();
    if(dest<0||dest>24||Math.abs(i%5-dest%5)>1)return;
    cell(i).tabIndex=-1;savedFocus=dest;
    cell(dest).tabIndex=0;cell(dest).focus({preventScroll:true});
  };
  // El mismo validador se encarga de los toques y del arrastre.
  const board=$('board');
  board.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||waiting()||state().winner||asking)return;
    const sq=e.target.closest('[data-idx]');
    if(!sq||state().board[+sq.dataset.idx]*state().turn<=0)return;
    drag={from:+sq.dataset.idx,x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  board.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.ghost&&Math.hypot(dx,dy)>9){
      board.setPointerCapture(e.pointerId);
      selected=drag.from;suggested=watching=null;render();
      const p=cell(selected).querySelector('.coin');
      if(!p){drag=null;return}
      drag.ghost=p;drag.ghost.style.zIndex=15;drag.ghost.style.transition='none';
    }
    if(drag.ghost)drag.ghost.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`;
  };
  board.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.ghost;drag=null;
    if(!moved)return;
    const sq=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-idx]');
    const list=sq?options.filter(m=>m.to===+sq.dataset.idx):[];
    moved.removeAttribute('style');
    if(list.length)chooseDest(list);
    else render();
  };
  board.onpointercancel=()=>{if(drag?.ghost)render();drag=null};
  $('decks').onclick=e=>{
    const b=e.target.closest('[data-card]');
    if(!b)return;
    const id=+b.dataset.card,side=+b.dataset.side;
    if(!side||side!==state().turn||state().winner||waiting()){
      showCard(id,side);return;
    }
    if(asking)stopTask();
    if(legal[0].from<0){
      openModal('Pasar el turno',`<p>No hay movimientos legales. Si entregas <b>${cardName(id)}</b>, recibes <b>${cardName(state().reserve)}</b>.</p>
      <button class="primary wide" id="pass">Intercambiar y pasar</button>`);
      $('pass').onclick=()=>{closeModal(false);commit(legal.find(m=>m.card===id))};
      return;
    }
    watching=suggested=null;
    chosen=chosen===id?null:id;
    if(chosen!=null&&selected!==null&&!legal.some(m=>m.card===id&&m.from===selected))selected=null;
    click();render();
  };
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){
      if(asking)stopTask();
      clearChoice();drag=null;render();
    }
    if(e.key==='1'||e.key==='2')cardNode(M.hand(state())[+e.key-1])?.click();
  });

  // Los diálogos pausan la respuesta de la IA hasta que se vuelve a la mesa.
  function openModal(title,content,cls=''){
    if(waiting()||asking){stopTask();status()}
    $('modal-title').textContent=title;
    $('content').innerHTML=content;
    dialog.className=cls;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function closeModal(resume=true){
    if(dialog.open)dialog.close();
    if(resume)queueAI();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
  $('close').onclick=()=>closeModal();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
  });
  function showCard(id,side){
    const description=side?
      `Estos son los saltos de las fichas del bando ${single(side)}. El diagrama está orientado como el tablero.`:
      state().winner?'Esta carta quedó en la reserva al terminar la partida.':
      `<b>Esta carta aún no se puede jugar.</b> Al terminar su turno, los ${clan(state().turn).toLowerCase()} la recibirán a cambio de la que usen. Podrán jugarla en su siguiente turno.`;
    openModal(side?`Carta de ${clan(side)}`:'Carta de reserva',
      `<div class="large-card">${cardUI(id,side,viewpoint(),'static')}</div>
       <p>${description}</p><p>El cuadrado hueco indica el origen. Cada cuadrado relleno es un destino posible.</p>
       <button class="primary wide" id="back-game">Volver a la partida</button>`);
    $('back-game').onclick=()=>closeModal();
  }
  function showRules(){
    openModal('Cómo jugar',`
      <div class="victory">
        <div>${coin(2)}${coin(-2)}</div>
        <p><b>Captura al maestro rival</b> o lleva tu maestro a la pagoda del otro bando. Está en el centro de su fila inicial.</p>
      </div>
      <div class="lesson">
        <div class="demo">${cardUI(2,1,1,'static')}</div>
        <div><h3>Lee las cartas</h3><p>El centro hueco representa tu ficha. Salta directamente a uno de los cuadrados rellenos. El Tigre avanza dos casillas o retrocede una.</p></div>
      </div>
      <div class="lesson">
        <div class="demo figures">${coin(1)}${coin(2)}</div>
        <div><h3>Mueve una ficha</h3><p>El maestro y los discípulos usan las mismas cartas. Toca una ficha y luego un destino, o arrástrala. Si hay un rival allí, lo capturas. No puedes caer sobre una ficha propia.</p></div>
      </div>
      <div class="lesson">
        <div class="demo figures">${icon('swap')}</div>
        <div><h3>Anticipa tu siguiente turno</h3><p>La carta del candado está en reserva. Cuando juegues una de tus dos cartas, recibirás la de reserva y podrás usarla en tu próximo turno. Si no puedes mover, elige una carta para intercambiarla y pasar.</p></div>
      </div>
      <details><summary>Trucos y controles</summary>
        <p>Las cartas de arriba están giradas 180° para que los saltos coincidan con el tablero. Toca una ficha rival para ver sus destinos o una carta rival para ampliarla.</p>
        <p>Puedes elegir la carta primero. Si dos cartas llevan al mismo destino, decide cuál entregar. Toca de nuevo la ficha o una casilla libre sin marcar para cancelar.</p>
        <p>Con teclado, usa el tabulador y las flechas, Intro para elegir, 1 y 2 para las cartas y Esc para cancelar.</p>
        <p>Las once cartas siguen los dibujos de la versión casera. Cada partida usa cinco. El historial usa las coordenadas vistas desde los samuráis.</p>
      </details>
      <button class="primary wide" id="ready">Entendido</button>`, 'guide');
    $('ready').onclick=()=>closeModal();
  }
  $('rules').onclick=showRules;

  function configGroup(title,key,choices,value){
    return `<section class="opt ${key}"><h3>${title}</h3>
      <div role="group" aria-label="${title}" data-key="${key}" class="seg">
      ${choices.map(([v,label])=>`<button type="button" data-val="${v}" aria-pressed="${v===value}">${label}</button>`).join('')}</div>
      </section>`;
  }
  function showSetup(){
    const draft={...config},pool=new Set();
    openModal('Nueva partida',`
      ${configGroup('Rival','mode',[['cpu',icon('cpu')+'Contra la IA'],['local',icon('person')+'Dos jugadores']],draft.mode)}
      <div id="cpu-settings">
        ${configGroup('Dificultad','level',levels.map((name,i)=>[i,name]),draft.level)}
        ${configGroup('Tu bando','me',[[1,coin(2)+'Samuráis'],[-1,coin(-2)+'Ninjas']],draft.me)}
      </div>
      <div class="opt" id="two-settings">
        <label><input id="rotate" type="checkbox" ${draft.rotate?'checked':''}> Girar el tablero al cambiar de turno</label>
        <p>El jugador 1 lleva a los samuráis y el 2 a los ninjas. La reserva se coloca a la derecha de quien tiene el turno.</p>
      </div>
      ${configGroup('Primer turno','first',[[1,'Samuráis'],[-1,'Ninjas'],[0,'Al azar']],draft.first)}
      <details id="choose"><summary>Cartas de la partida <span id="amount"></span></summary>
        <p>Marca cinco cartas o déjalas todas sin marcar para un reparto al azar.</p>
        <div class="catalogue">${M.cards.map(c=>`<button class="filter-card red" aria-pressed="false" aria-label="${c.name}, ${verbal(c.id,1)}" data-pattern="${c.id}">${grid(c.id,1)}${c.name}</button>`).join('')}</div>
        <button id="empty" class="minimal">Borrar selección</button>
      </details>
      <div class="start-row"><button id="start" class="primary wide">Empezar partida</button>
      ${timeline.length>1&&!state().winner?'<p class="warning">Al empezar, se sustituirá la partida actual.</p>':''}</div>`, 'settings');
    const sync=()=>{
      $('cpu-settings').hidden=draft.mode!=='cpu';
      $('two-settings').hidden=draft.mode!=='local';
      $('amount').textContent=pool.size?`${pool.size} / 5`:'Al azar';
      $('start').disabled=pool.size>0&&pool.size!==5;
      $('start').textContent=$('start').disabled?`Elige ${5-pool.size} ${pool.size===4?'carta más':'cartas más'}`:'Empezar partida';
      for(const b of $('content').querySelectorAll('[data-pattern]')){
        const set=pool.has(+b.dataset.pattern);
        b.disabled=!set&&pool.size===5;
        b.setAttribute('aria-pressed',String(set));
      }
    };
    for(const seg of $('content').querySelectorAll('[data-key]')){
      seg.onclick=e=>{
        const chosen=e.target.closest('button');
        if(!chosen)return;
        const key=seg.dataset.key;
        draft[key]=key==='mode'?chosen.dataset.val:+chosen.dataset.val;
        for(const b of seg.children)b.setAttribute('aria-pressed',String(b===chosen));
        click();sync();
      };
    }
    $('rotate').onchange=e=>draft.rotate=e.target.checked;
    for(const b of $('content').querySelectorAll('[data-pattern]')){
      b.onclick=()=>{
        const id=+b.dataset.pattern;
        if(pool.has(id))pool.delete(id);else if(pool.size<5)pool.add(id);
        click();sync();
      };
    }
    $('empty').onclick=()=>{pool.clear();sync()};
    $('start').onclick=()=>newGame(draft,M.deal(pool.size?[...pool]:undefined),draft.first||(Math.random()<.5?1:-1));
    sync();
  }
  $('new').onclick=showSetup;
  function showEnd(){
    const s=state(),lost=isRobot(s.winner), name=clan(s.winner);
    const msg=s.reason==='templo'?'ha llegado al templo rival':'ha capturado al maestro rival';
    openModal(config.mode==='local'?`Ganan los ${name.toLowerCase()}`:lost?'Gana la IA':'¡Victoria!',`
      <div class="end">${coin(s.winner*2)}
        <p>El bando ${single(s.winner)} ${msg} con <b>${cardName(s.last.card)}</b>.</p>
        <p class="summary">${timeline.length-1} movimientos</p>
        <button class="primary wide" id="again">Revancha</button>
        <div class="end-options"><button class="secondary" id="review">Ver historial</button><button class="secondary" id="settings">Nueva partida</button></div>
      </div>`);
    $('again').onclick=()=>{
      const initial=timeline[0];
      newGame(config,[...initial.black,...initial.red,initial.reserve],-initial.turn);
    };
    $('review').onclick=showHistory;$('settings').onclick=showSetup;
  }
  function showHistory(){
    bookPage=timeline.length-1;
    openModal('Historial',`
      <div class="replay">
       <div><div class="mini-board"><div class="mini-grid" id="mini"></div></div>
         <div class="steps">
          <button class="icon" aria-label="Anterior" id="prev">${icon('left')}</button>
          <strong id="step" aria-live="polite"></strong>
          <button class="icon" aria-label="Siguiente" id="next">${icon('right')}</button>
         </div>
       </div>
       <div id="entries">${timeline.map((pos,k)=>{
         if(!k)return '<button data-n="0">Posición inicial</button>';
         const m=pos.last,old=timeline[k-1],hit=old.board[m.to];
         const label=m.from<0?'Pasa':`${coord(m.from)} ${hit?'×':'→'} ${coord(m.to)}`;
         return `<button data-n="${k}"><small>${k}</small>${coin(old.board[m.from]||old.turn)}<b>${cardName(m.card)}</b><span>${label}</span></button>`;
       }).join('')}</div>
      </div>
      <p class="explanation" id="recap"></p>
      <button class="primary wide" id="return">Volver a la partida</button>`,'log');
    function entry(n){
      bookPage=n;
      const pos=timeline[n];
      $('mini').innerHTML=pos.board.map((p,i)=>`<span class="mini-cell ${[pos.last?.to,pos.last?.from].includes(i)?'marked':''}">${temple(i)}${p?coin(p):''}</span>`).join('');
      $('prev').disabled=n===0;$('next').disabled=n===timeline.length-1;
      $('step').textContent=`${n} / ${timeline.length-1}`;
      $('entries').querySelectorAll('button').forEach(button=>button.setAttribute('aria-current',String(+button.dataset.n===n)));
      const active=$('entries').children[n];
      active.scrollIntoView({block:'nearest'});
      const outcome=pos.winner?`Ganan los ${clan(pos.winner).toLowerCase()}.`:`Juegan los ${clan(pos.turn).toLowerCase()}.`;
      $('recap').textContent=`${outcome} Reserva · ${cardName(pos.reserve)}. ${n===0&&timeline.length===1?'Aquí aparecerán tus jugadas.':'Vista desde los samuráis.'}`;
    }
    $('entries').onclick=e=>{const b=e.target.closest('button');if(b)entry(+b.dataset.n)};
    $('prev').onclick=()=>entry(bookPage-1);$('next').onclick=()=>entry(bookPage+1);
    $('return').onclick=()=>closeModal();
    entry(bookPage);
  }
  $('history').onclick=showHistory;
  render();
  queueAI();

})();
