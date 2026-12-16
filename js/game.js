// Bagian 1: Seleksi simpul DOM & pembangkit grid
const GRID_SIZE = 8;
const boardPlayerEl = document.querySelector('#board-player');
const boardBotEl    = document.querySelector('#board-bot');
const playerHpEl    = document.querySelector('#player-hp');
const botHpEl       = document.querySelector('#bot-hp');
const turnStatusEl  = document.querySelector('#turn-indicator');
const battleLogEl   = document.querySelector('#battle-log');
const resultModalEl = document.querySelector('#result-modal');

// Elemen untuk Lab Challenge
const statShotsEl    = document.querySelector('#stat-shots');
const statHitsEl     = document.querySelector('#stat-hits');
const statAccuracyEl = document.querySelector('#stat-accuracy');
const enemyFleetEl   = document.querySelector('#enemy-fleet');

// Konfigurasi armada kapal (array of objects)
const FLEET_CONFIG = [
  { name: 'Kapal Induk', size: 4 },
  { name: 'Kapal Penjelajah', size: 3 },
  { name: 'Kapal Perusak', size: 2 },
  { name: 'Kapal Selam', size: 2 }
];

// Fungsi pembangkit matriks grid DOM dinamis
const renderOceanGrid = (containerEl, owner) => {
  // DocumentFragment: wadah virtual di luar DOM aktif
  const fragment = document.createDocumentFragment();

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      // Metadata koordinat lewat dataset API (data-row, data-col, data-owner)
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.dataset.owner = owner;
      fragment.appendChild(cell);
    }
  }

  // Ganti seluruh isi kontainer dalam satu operasi
  containerEl.replaceChildren(fragment);
};

// Bagian 2: Penempatan kapal & seleksi atribut
let state = {};

const createEmptyMatrix = () =>
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));

// Peta { namaKapal: sisaPetak } untuk melacak kapal yang tenggelam
const createShipHpMap = () =>
  Object.fromEntries(FLEET_CONFIG.map(({ name, size }) => [name, size]));

const placeShipsRandomly = (matrix, boardEl, revealShips) => {
  FLEET_CONFIG.forEach(({ name, size }) => {
    let placed = false;

    while (!placed) {
      const isHorizontal = Math.random() < 0.5;
      const startRow = Math.floor(Math.random() * GRID_SIZE);
      const startCol = Math.floor(Math.random() * GRID_SIZE);
      const coords = [];

      for (let i = 0; i < size; i++) {
        const r = isHorizontal ? startRow : startRow + i;
        const c = isHorizontal ? startCol + i : startCol;
        if (r < GRID_SIZE && c < GRID_SIZE && matrix[r][c] === null) {
          coords.push({ r, c });
        }
      }

      // Valid hanya jika semua petak muat di grid dan tidak bertumpuk
      if (coords.length === size) {
        coords.forEach(({ r, c }) => {
          matrix[r][c] = { shipName: name, hit: false };

          if (revealShips) {
            // Seleksi sel spesifik lewat atribut data-row dan data-col
            const targetCell = boardEl.querySelector(
              `[data-row="${r}"][data-col="${c}"]`
            );
            const shipImg = document.createElement('img');
            shipImg.src = 'assets/images/ship-player.png';
            shipImg.alt = name;
            targetCell.appendChild(shipImg);
          }
        });
        placed = true;
      }
    }
  });
};

// Bagian 3: Log, skor, modal, dan Lab Challenge
const addBattleLog = (message) => {
  const li = document.createElement('li');
  const time = new Date().toLocaleTimeString('id-ID');
  // textContent (bukan innerHTML) agar aman dari XSS
  li.textContent = `[${time}] ${message}`;
  battleLogEl.prepend(li);
};

const updateScoreboard = () => {
  playerHpEl.textContent = state.playerHp;
  botHpEl.textContent = state.botHp;
};

/* ---- Lab Challenge 1: Panel statistik akurasi real-time ---- */
const updateAccuracyPanel = () => {
  const { totalShots, totalHits } = state;
  const accuracy = totalShots > 0 ? (totalHits / totalShots) * 100 : 0;
  statShotsEl.textContent = totalShots;
  statHitsEl.textContent = totalHits;
  statAccuracyEl.textContent = `${accuracy.toFixed(1)}%`;
};

/* ---- Lab Challenge 3: Indikator status tenggelam per kapal ---- */
const renderEnemyFleetList = () => {
  const fragment = document.createDocumentFragment();
  FLEET_CONFIG.forEach(({ name, size }) => {
    const li = document.createElement('li');
    li.textContent = `${name} (${size} petak)`;
    li.dataset.ship = name;
    fragment.appendChild(li);
  });
  enemyFleetEl.replaceChildren(fragment);
};

const markEnemyShipSunk = (shipName) => {
  const li = enemyFleetEl.querySelector(`[data-ship="${shipName}"]`);
  if (li) li.classList.add('sunk');
};

const showGameOverModal = (isPlayerWin) => {
  state.isGameOver = true;
  clearTimeout(state.botTimer);
  const titleEl = document.querySelector('#modal-title');
  const msgEl = document.querySelector('#modal-message');

  titleEl.textContent = isPlayerWin ? 'KEMENANGAN ARMADA!' : 'ARMADA ANDA TENGGELAM!';
  msgEl.textContent = isPlayerWin
    ? 'Selamat Komandan! Seluruh kapal Bot AI berhasil dihancurkan.'
    : 'Bot AI berhasil menenggelamkan seluruh kapal Anda. Coba strategi lain!';

  // Tampilkan modal dengan menghapus class 'hidden' lewat classList
  resultModalEl.classList.remove('hidden');
};

const renderAttackEffect = (cellEl, isHit) => {
  const effectImg = document.createElement('img');
  effectImg.src = isHit ? 'assets/images/explosion.png' : 'assets/images/splash.png';
  effectImg.alt = isHit ? 'Ledakan' : 'Meleset';

  cellEl.classList.add(isHit ? 'cell-hit' : 'cell-miss');
  cellEl.replaceChildren(effectImg);
};

/* ---- Lab Challenge 2: Target Mode untuk Bot AI ---- */
const isInsideGrid = (r, c) => r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;

// Masukkan petak bertetangga (atas, bawah, kiri, kanan) ke antrean target
const queueAdjacentTargets = (r, c) => {
  const neighbors = [
    { r: r - 1, c },
    { r: r + 1, c },
    { r, c: c - 1 },
    { r, c: c + 1 }
  ];
  neighbors
    .filter(({ r: nr, c: nc }) => isInsideGrid(nr, nc) && !state.playerShots[nr][nc])
    .filter(({ r: nr, c: nc }) => !state.targetQueue.some((t) => t.r === nr && t.c === nc))
    .forEach((t) => state.targetQueue.push(t));
};

const pickBotTarget = () => {
  // Target Mode: ambil dari antrean (lewati petak yang sudah ditembak)
  while (state.targetQueue.length > 0) {
    const next = state.targetQueue.shift();
    if (!state.playerShots[next.r][next.c]) return next;
  }

  // Hunt Mode: tembak acak pada petak yang belum pernah ditembak
  const availableTargets = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!state.playerShots[r][c]) availableTargets.push({ r, c });
    }
  }
  return availableTargets[Math.floor(Math.random() * availableTargets.length)];
};

// Giliran serangan Bot AI
const executeBotTurn = () => {
  if (state.isGameOver) return;

  const pick = pickBotTarget();
  state.playerShots[pick.r][pick.c] = true;

  const targetCell = boardPlayerEl.querySelector(
    `[data-row="${pick.r}"][data-col="${pick.c}"]`
  );
  const shipData = state.playerMatrix[pick.r][pick.c];

  if (shipData) {
    shipData.hit = true;
    state.playerHp--;
    state.playerShipHp[shipData.shipName]--;
    renderAttackEffect(targetCell, true);
    addBattleLog(`BOT MENEMBAK (${pick.r + 1}, ${pick.c + 1}) -> HIT! ${shipData.shipName} terkena!`);
    queueAdjacentTargets(pick.r, pick.c);

    if (state.playerShipHp[shipData.shipName] === 0) {
      addBattleLog(`${shipData.shipName} Anda tenggelam!`);
    }
  } else {
    renderAttackEffect(targetCell, false);
    addBattleLog(`BOT MENEMBAK (${pick.r + 1}, ${pick.c + 1}) -> Meleset ke laut.`);
  }

  updateScoreboard();

  if (state.playerHp <= 0) {
    showGameOverModal(false);
  } else {
    state.isPlayerTurn = true;
    turnStatusEl.textContent = 'Giliran Anda: Klik Radar Musuh!';
  }
};

// EVENT DELEGATION: cukup 1 listener pada kontainer #board-bot
boardBotEl.addEventListener('click', (event) => {
  if (!state.isPlayerTurn || state.isGameOver) return;

  // Telusuri sel terdekat dari titik klik
  const cell = event.target.closest('.cell');
  if (!cell) return;

  const r = Number(cell.dataset.row);
  const c = Number(cell.dataset.col);

  // Abaikan jika petak sudah pernah ditembak
  if (state.botShots[r][c]) return;

  state.botShots[r][c] = true;
  state.isPlayerTurn = false;
  state.totalShots++;

  const targetShip = state.botMatrix[r][c];
  if (targetShip) {
    state.botHp--;
    state.totalHits++;
    state.botShipHp[targetShip.shipName]--;
    renderAttackEffect(cell, true);
    addBattleLog(`ANDA MENEMBAK (${r + 1}, ${c + 1}) -> HIT! Mengenai kapal musuh!`);

    if (state.botShipHp[targetShip.shipName] === 0) {
      markEnemyShipSunk(targetShip.shipName);
      addBattleLog(`${targetShip.shipName} musuh berhasil ditenggelamkan!`);
    }
  } else {
    renderAttackEffect(cell, false);
    addBattleLog(`ANDA MENEMBAK (${r + 1}, ${c + 1}) -> Meleset.`);
  }

  updateScoreboard();
  updateAccuracyPanel();

  if (state.botHp <= 0) {
    showGameOverModal(true);
    return;
  }

  turnStatusEl.textContent = 'Bot AI sedang membidik koordinat...';
  // Jeda berpikir acak 600-800 ms
  const thinkingDelay = 600 + Math.floor(Math.random() * 201);
  state.botTimer = setTimeout(executeBotTurn, thinkingDelay);
});

const initGame = () => {
  // Batalkan giliran bot yang masih tertunda jika game di-reset
  if (state.botTimer) clearTimeout(state.botTimer);

  state = {
    playerMatrix: createEmptyMatrix(),
    botMatrix: createEmptyMatrix(),
    playerShots: createEmptyMatrix(),
    botShots: createEmptyMatrix(),
    playerHp: 11,
    botHp: 11,
    playerShipHp: createShipHpMap(),
    botShipHp: createShipHpMap(),
    targetQueue: [],
    totalShots: 0,
    totalHits: 0,
    botTimer: null,
    isPlayerTurn: true,
    isGameOver: false
  };

  resultModalEl.classList.add('hidden');
  battleLogEl.replaceChildren();
  turnStatusEl.textContent = 'Giliran Anda: Klik Radar Musuh!';

  renderOceanGrid(boardPlayerEl, 'player');
  renderOceanGrid(boardBotEl, 'bot');
  placeShipsRandomly(state.playerMatrix, boardPlayerEl, true);
  placeShipsRandomly(state.botMatrix, boardBotEl, false);
  renderEnemyFleetList();
  updateScoreboard();
  updateAccuracyPanel();
  addBattleLog('Pertempuran dimulai! Bidik koordinat pada Radar Musuh.');
};

document.querySelector('#btn-reset').addEventListener('click', initGame);
document.querySelector('#btn-play-again').addEventListener('click', initGame);

// Jalankan permainan saat halaman siap
initGame();