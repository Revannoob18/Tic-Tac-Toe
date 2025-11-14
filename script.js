document.addEventListener('DOMContentLoaded', ()=>{
  const boardEl = document.getElementById('board');
  const turnEl = document.getElementById('current');
  const msgEl = document.getElementById('message');
  const restartBtn = document.getElementById('restart');
  const resetScoreBtn = document.getElementById('resetScore');
  const modeSelect = document.getElementById('mode');
  const aiLevelSelect = document.getElementById('aiLevel');
  const playXBtn = document.getElementById('playX');
  const playOBtn = document.getElementById('playO');
  const themeToggle = document.getElementById('themeToggle');
  const scoreX = document.getElementById('scoreX');
  const scoreO = document.getElementById('scoreO');
  const scoreT = document.getElementById('scoreT');

  let board = Array(9).fill('');
  let current = 'X';
  let finished = false;
  let scores = {X:0,O:0,T:0};
  let mode = 'pvp';
  let aiLevel = 'easy';
  let humanSymbol = 'X';
  let aiSymbol = 'O';

  const WIN_COMBOS = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  function loadScores(){
    try{ const s = JSON.parse(localStorage.getItem('ttt-scores')||'null'); if(s) scores=s; }catch(e){}
    scoreX.textContent = scores.X; scoreO.textContent = scores.O; scoreT.textContent = scores.T;
  }

  function loadSettings(){
    try{ const s = JSON.parse(localStorage.getItem('ttt-settings')||'null'); if(s){ mode=s.mode||mode; aiLevel=s.aiLevel||aiLevel; humanSymbol=s.humanSymbol||humanSymbol; } }
    catch(e){}
    modeSelect.value = mode; aiLevelSelect.value = aiLevel; playXBtn.classList.toggle('active', humanSymbol==='X'); playOBtn.classList.toggle('active', humanSymbol==='O');
    aiSymbol = humanSymbol === 'X' ? 'O' : 'X';
    const theme = localStorage.getItem('ttt-theme') || 'dark';
    if(theme === 'light') document.body.classList.add('light');
  }

  function saveSettings(){
    localStorage.setItem('ttt-settings', JSON.stringify({mode, aiLevel, humanSymbol}));
  }

  function saveScores(){ localStorage.setItem('ttt-scores', JSON.stringify(scores)); }

  function renderBoard(){
    boardEl.innerHTML = '';
    board.forEach((v,i)=>{
      const cell = document.createElement('button');
      cell.className = 'cell ' + (v? (v==='X'?'x':'o') : 'empty');
      cell.setAttribute('data-index', i);
      cell.setAttribute('aria-label', v? `Cell ${i+1} ${v}` : `Cell ${i+1} empty`);
      if(!v) cell.setAttribute('data-preview', current);
      cell.textContent = v;
      cell.addEventListener('click', onCellClick);
      cell.addEventListener('mouseenter', ()=>{ if(!finished && !v) cell.classList.add('hover'); });
      cell.addEventListener('mouseleave', ()=> cell.classList.remove('hover'));
      boardEl.appendChild(cell);
    });
  }

  function onCellClick(e){
    if(finished) return;
    const idx = Number(e.currentTarget.dataset.index);
    if(board[idx]) return;
    board[idx] = current;
    animatePlacement(e.currentTarget);
    checkState();
    if(!finished) togglePlayer();
    renderBoard();
    // if playing vs computer and it's AI's turn, make AI move
    if(!finished && mode === 'pvc' && current === aiSymbol){
      setTimeout(()=> aiMove(), 350);
    }
  }

  function animatePlacement(cell){
    cell.classList.remove('empty');
    cell.classList.add(current==='X' ? 'x' : 'o');
  }

  function togglePlayer(){ current = current==='X' ? 'O' : 'X'; turnEl.textContent = current; }

  function checkState(){
    const winner = getWinner();
    if(winner){
      finished = true;
      msgEl.textContent = `Pemenang: ${winner}`;
      highlightWin(winner);
      fireConfetti();
      scores[winner]++;
      saveScores(); loadScores();
      return;
    }
    if(board.every(Boolean)){
      finished = true;
      msgEl.textContent = `Hasil: Seri`;
      scores.T++;
      saveScores(); loadScores();
      return;
    }
    msgEl.textContent = '';
  }

  function getWinner(){
    for(const combo of WIN_COMBOS){
      const [a,b,c] = combo;
      if(board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return null;
  }

  function highlightWin(winner){
    const winCombo = WIN_COMBOS.find(combo => {
      const [a,b,c] = combo; return board[a] && board[a] === board[b] && board[a] === board[c];
    });
    if(!winCombo) return;
    winCombo.forEach(i => {
      const cell = boardEl.querySelector(`[data-index='${i}']`);
      if(cell) cell.classList.add('win');
    });
  }

  // Overlay helpers
  const overlay = document.getElementById('overlay');
  const overlayMsg = document.getElementById('overlayMsg');
  const overlayRestart = document.getElementById('overlayRestart');
  const overlayClose = document.getElementById('overlayClose');
  const sr = document.getElementById('sr');

  function showOverlay(title){
    overlay.classList.remove('hidden');
    overlayMsg.textContent = title;
    overlayRestart.focus();
    sr.textContent = title;
  }

  function hideOverlay(){
    overlay.classList.add('hidden');
    sr.textContent = '';
  }

  function restart(){ board = Array(9).fill(''); finished=false; current='X'; turnEl.textContent=current; msgEl.textContent=''; renderBoard(); }

  function maybeAiStarts(){
    // If mode is PvC and AI is X, let AI start
    if(mode === 'pvc' && aiSymbol === 'X'){
      finished = false; board = Array(9).fill(''); current = 'X'; renderBoard(); setTimeout(()=>aiMove(), 400);
    }
  }

  // --- AI implementation ---
  function aiMove(){
    if(finished) return;
    let move;
    const avail = board.map((v,i)=> v? null : i).filter(v=>v!==null);
    if(aiLevel === 'easy'){
      move = avail[Math.floor(Math.random()*avail.length)];
    } else {
      move = findBestMove(board, aiSymbol);
    }
    if(move === undefined || move === null) return;
    board[move] = aiSymbol;
    renderBoard();
    checkState();
    if(!finished) { togglePlayer(); }
  }

  function findBestMove(bd, player){
    // Minimax for unbeatable AI
    const opponent = player === 'X' ? 'O' : 'X';
    function minimax(state, depth, isMax){
      const win = evaluate(state);
      if(win !== null) return win - depth; // prefer faster wins / slower losses
      const moves = state.map((v,i)=> v? null : i).filter(v=>v!==null);
      if(moves.length === 0) return 0;
      if(isMax){
        let best = -Infinity;
        for(const m of moves){
          state[m] = player;
          const val = minimax(state, depth+1, false);
          state[m] = '';
          best = Math.max(best, val);
        }
        return best;
      } else {
        let best = Infinity;
        for(const m of moves){
          state[m] = opponent;
          const val = minimax(state, depth+1, true);
          state[m] = '';
          best = Math.min(best, val);
        }
        return best;
      }
    }
    // find best move index
    let bestVal = -Infinity; let bestMove = null;
    const moves = bd.map((v,i)=> v? null : i).filter(v=>v!==null);
    for(const m of moves){
      bd[m] = player;
      const val = minimax(bd, 0, false);
      bd[m] = '';
      if(val > bestVal){ bestVal = val; bestMove = m; }
    }
    return bestMove;
  }

  function evaluate(state){
    for(const combo of WIN_COMBOS){
      const [a,b,c] = combo;
      if(state[a] && state[a] === state[b] && state[a] === state[c]){
        return state[a] === aiSymbol ? 10 : -10;
      }
    }
    if(state.every(Boolean)) return 0;
    return null;
  }

  // --- confetti ---
  function fireConfetti(){
    const colors = ['#FFB86B','#7C5CFF','#22C55E','#F87171','#60A5FA'];
    const count = 40;
    const pieces = [];
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = (50 + (Math.random()*80-40)) + '%';
      el.style.top = (10 + Math.random()*20) + '%';
      el.style.background = colors[Math.floor(Math.random()*colors.length)];
      el.style.transform = `rotate(${Math.random()*360}deg)`;
      el.style.opacity = String(0.9 + Math.random()*0.1);
      document.body.appendChild(el);
      pieces.push(el);
      // animate
      const dx = (Math.random()*600-300);
      const dy = (Math.random()*400+100);
      el.animate([
        { transform: `translateY(0px) rotate(${Math.random()*360}deg)`, opacity:1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random()*720}deg)`, opacity:0 }
      ], { duration: 1200 + Math.random()*800, easing: 'cubic-bezier(.2,.8,.2,1)'}).onfinish = ()=> el.remove();
    }
  }

  function resetScore(){ scores = {X:0,O:0,T:0}; saveScores(); loadScores(); }

  // event binding
  loadScores(); loadSettings(); renderBoard(); maybeAiStarts();

  restartBtn.addEventListener('click', ()=>{ restart(); maybeAiStarts(); });
  resetScoreBtn.addEventListener('click', ()=>{ if(confirm('Reset semua skor?')) resetScore(); });

  modeSelect.addEventListener('change', (e)=>{ mode = e.target.value; saveSettings(); restart(); maybeAiStarts(); });
  aiLevelSelect.addEventListener('change', (e)=>{ aiLevel = e.target.value; saveSettings(); });
  playXBtn.addEventListener('click', ()=>{ humanSymbol='X'; playXBtn.classList.add('active'); playOBtn.classList.remove('active'); aiSymbol='O'; saveSettings(); restart(); maybeAiStarts(); });
  playOBtn.addEventListener('click', ()=>{ humanSymbol='O'; playOBtn.classList.add('active'); playXBtn.classList.remove('active'); aiSymbol='X'; saveSettings(); restart(); maybeAiStarts(); });
  themeToggle.addEventListener('click', ()=>{ document.body.classList.toggle('light'); localStorage.setItem('ttt-theme', document.body.classList.contains('light') ? 'light' : 'dark'); });

  overlayRestart.addEventListener('click', ()=>{ restart(); hideOverlay(); maybeAiStarts(); });
  overlayClose.addEventListener('click', ()=>{ hideOverlay(); });

  // keyboard support: keys 1..9 map to cells 0..8 (left-to-right, top-to-bottom)
  document.addEventListener('keydown', (ev)=>{
    if(ev.key >= '1' && ev.key <= '9'){
      const idx = Number(ev.key) - 1;
      // only allow keyboard if it's human's turn (in PvC) or always in PvP
      if(mode === 'pvc' && current !== humanSymbol) return;
      if(finished) return;
      if(!board[idx]){
        // find the corresponding cell button and click it
        const cell = boardEl.querySelector(`[data-index='${idx}']`);
        if(cell) cell.click();
      }
    }
  });

  // modify checkState to show overlay instead of just message
  const origCheck = checkState;
  checkState = function(){
    const winner = getWinner();
    if(winner){
      finished = true;
      const text = `Pemenang: ${winner}`;
      msgEl.textContent = text;
      highlightWin(winner);
      fireConfetti();
      scores[winner]++;
      saveScores(); loadScores();
      showOverlay(text);
      return;
    }
    if(board.every(Boolean)){
      finished = true;
      const text = `Hasil: Seri`;
      msgEl.textContent = text;
      scores.T++;
      saveScores(); loadScores();
      showOverlay(text);
      return;
    }
    msgEl.textContent = '';
  };
});
