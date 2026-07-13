(() => {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');

  const GRID = 20;
  let cell = canvas.width / GRID;

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('highScore');
  const finalScoreEl = document.getElementById('finalScore');
  const hintEl = document.getElementById('hint');

  const diffOverlay = document.getElementById('diffOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const pausedOverlay = document.getElementById('pausedOverlay');

  const SPEEDS = { easy: 160, medium: 110, hard: 70 };
  let difficulty = 'medium';

  let snake, dir, nextDir, food, score, highScore, running, paused, loopId, tickMs;

  highScore = Number(localStorage.getItem('ngalaSnakeHighScore') || 0);
  highScoreEl.textContent = highScore;

  function resetState(){
    snake = [
      {x: 9, y: 10},
      {x: 8, y: 10},
      {x: 7, y: 10}
    ];
    dir = {x: 1, y: 0};
    nextDir = {x: 1, y: 0};
    food = randomFood();
    score = 0;
    scoreEl.textContent = score;
  }

  function randomFood(){
    let pos;
    do {
      pos = { x: Math.floor(Math.random()*GRID), y: Math.floor(Math.random()*GRID) };
    } while (snake && snake.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
  }

  function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // food
    ctx.fillStyle = '#e0665a';
    roundRect(food.x*cell+2, food.y*cell+2, cell-4, cell-4, 6);
    ctx.fill();

    // snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? '#6fcf97' : '#4d9c72';
      roundRect(seg.x*cell+1, seg.y*cell+1, cell-2, cell-2, 5);
      ctx.fill();
    });
  }

  function roundRect(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
  }

  function tick(){
    if (paused || !running) return;

    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // wall collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID){
      return gameOver();
    }
    // self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)){
      return gameOver();
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y){
      score += 10;
      scoreEl.textContent = score;
      food = randomFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function startLoop(){
    clearInterval(loopId);
    loopId = setInterval(tick, tickMs);
  }

  function startGame(){
    tickMs = SPEEDS[difficulty];
    resetState();
    running = true;
    paused = false;
    diffOverlay.classList.remove('show');
    gameOverOverlay.classList.remove('show');
    pausedOverlay.classList.remove('show');
    hintEl.textContent = 'press space to pause';
    draw();
    startLoop();
  }

  function gameOver(){
    running = false;
    clearInterval(loopId);
    if (score > highScore){
      highScore = score;
      localStorage.setItem('ngalaSnakeHighScore', highScore);
      highScoreEl.textContent = highScore;
    }
    finalScoreEl.textContent = score;
    gameOverOverlay.classList.add('show');
  }

  function togglePause(){
    if (!running) return;
    paused = !paused;
    pausedOverlay.classList.toggle('show', paused);
  }

  // Difficulty buttons (pre-game)
  document.querySelectorAll('.diffBtn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diffBtn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      difficulty = btn.dataset.speed;
    });
  });

  // Difficulty buttons (game over screen) — picking one restarts immediately
  document.querySelectorAll('.diffBtn2').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diffBtn2').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      difficulty = btn.dataset.speed;
      startGame();
    });
  });

  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('playAgainBtn').addEventListener('click', startGame);
  document.getElementById('resumeBtn').addEventListener('click', togglePause);
  document.getElementById('quitBtn').addEventListener('click', () => {
    running = false;
    paused = false;
    clearInterval(loopId);
    pausedOverlay.classList.remove('show');
    diffOverlay.classList.add('show');
  });

  // On-screen D-pad for mobile / touch devices
  function setDirection(name){
    if (paused || !running) return;
    if (name === 'up' && dir.y === 0) nextDir = {x:0, y:-1};
    else if (name === 'down' && dir.y === 0) nextDir = {x:0, y:1};
    else if (name === 'left' && dir.x === 0) nextDir = {x:-1, y:0};
    else if (name === 'right' && dir.x === 0) nextDir = {x:1, y:0};
  }

  document.querySelectorAll('#dpad button[data-dir]').forEach(btn => {
    const handler = (e) => {
      e.preventDefault();
      setDirection(btn.dataset.dir);
    };
    btn.addEventListener('touchstart', handler, {passive:false});
    btn.addEventListener('click', handler);
  });

  document.getElementById('dpadPause').addEventListener('touchstart', (e) => {
    e.preventDefault();
    togglePause();
  }, {passive:false});
  document.getElementById('dpadPause').addEventListener('click', togglePause);

  // Swipe gestures anywhere on the canvas as an alternative to the D-pad
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, {passive:true});

  canvas.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const absX = Math.abs(dx), absY = Math.abs(dy);
    const THRESHOLD = 24;
    if (Math.max(absX, absY) < THRESHOLD) return;
    if (absX > absY){
      setDirection(dx > 0 ? 'right' : 'left');
    } else {
      setDirection(dy > 0 ? 'down' : 'up');
    }
  }, {passive:true});

  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key === ' '){
      e.preventDefault();
      togglePause();
      return;
    }
    if (paused || !running) return;

    if ((key === 'ArrowUp' || key === 'w') && dir.y === 0) nextDir = {x:0, y:-1};
    else if ((key === 'ArrowDown' || key === 's') && dir.y === 0) nextDir = {x:0, y:1};
    else if ((key === 'ArrowLeft' || key === 'a') && dir.x === 0) nextDir = {x:-1, y:0};
    else if ((key === 'ArrowRight' || key === 'd') && dir.x === 0) nextDir = {x:1, y:0};
  });

  // initial idle draw
  resetState();
  draw();
})();