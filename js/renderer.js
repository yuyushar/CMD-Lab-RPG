/* ============================================================================
   PIXEL-ART ASSET LOADER, MAP BUILDER & CANVAS RENDERER
   ============================================================================ */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const TILE = 32;
const COLS = 25;
const ROWS = 16;

const ASSETS = {
  tileset: new Image(),
  player: new Image(),
  npc: new Image()
};
ASSETS.tileset.src = 'assets/img/lab_tileset.png';
ASSETS.player.src = 'assets/img/player_sheet.png';
ASSETS.npc.src = 'assets/img/npc_raka_sheet.png';

let currentMap = [];
let interactables = [];

function drawTilesetSlice(col, row, dx, dy) {
  if (ASSETS.tileset.complete && ASSETS.tileset.naturalWidth > 0) {
    ctx.drawImage(ASSETS.tileset, col * TILE, row * TILE, TILE, TILE, dx, dy, TILE, TILE);
    return true;
  }
  return false;
}

function buildStageMap(stageNum) {
  const map = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) =>
      r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1 ? 1 : 0
    )
  );

  // Server rack sudut kanan-kiri atas + tanaman sudut lab
  [3, 4, 20, 21].forEach(c => {
    map[1][c] = 2;
  });
  map[1][1] = 6;
  map[ROWS - 2][1] = 6;

  interactables = [];
  STATE.portalUnlocked = false;

  interactables.push({
    x: 3 * TILE,
    y: 7 * TILE,
    w: TILE,
    h: TILE,
    type: 'npc',
    label: 'KAK RAKA (ASLAB PPLG)'
  });

  if (stageNum === 1) {
    const pcs = [
      { c: 7, r: 4, id: 0, label: 'PC-01: Konsep & Akses CMD' },
      { c: 17, r: 4, id: 1, label: 'PC-02: Fungsi OS Teks' },
      { c: 7, r: 10, id: 2, label: 'PC-03: DIR & Wildcard' },
      { c: 17, r: 10, id: 3, label: 'PC-04: RD & Batch' }
    ];
    pcs.forEach(p => {
      map[p.r][p.c] = 4;
      map[p.r][p.c + 1] = 3;
      interactables.push({
        x: p.c * TILE,
        y: p.r * TILE,
        w: TILE * 2,
        h: TILE,
        type: 's1_pc',
        id: p.id,
        tileC: p.c,
        tileR: p.r,
        label: p.label
      });
    });
  } else if (stageNum === 2) {
    [6, 7, 17, 18].forEach(c => {
      map[4][c] = 3;
      map[11][c] = 3;
    });
    map[7][11] = 7;
    map[7][12] = 7;
    interactables.push({
      x: 11 * TILE,
      y: 7 * TILE,
      w: TILE * 2,
      h: TILE,
      type: 's2_cli',
      label: 'TERMINAL SANDBOX CLI'
    });
  } else if (stageNum === 3) {
    for (let r = 4; r <= 11; r += 3) {
      map[r][7] = 3;
      map[r][17] = 3;
    }
    map[7][11] = 7;
    map[7][12] = 7;
    interactables.push({
      x: 11 * TILE,
      y: 7 * TILE,
      w: TILE * 2,
      h: TILE,
      type: 's3_prompt',
      label: 'KONSOL VARIABEL PROMPT'
    });
  } else if (stageNum === 4) {
    [3, 4, 5].forEach(r => {
      map[r][10] = 2;
      map[r][13] = 2;
    });
    map[8][11] = 7;
    map[8][12] = 7;
    interactables.push({
      x: 11 * TILE,
      y: 8 * TILE,
      w: TILE * 2,
      h: TILE,
      type: 's4_mainframe',
      label: 'MAINFRAME .BAT & RECOVERY'
    });
  }

  map[7][COLS - 1] = 5;
  map[8][COLS - 1] = 5;
  interactables.push({
    x: (COLS - 2) * TILE,
    y: 7 * TILE,
    w: TILE * 2,
    h: TILE * 2,
    type: 'portal',
    label: stageNum < TOTAL_STAGES ? `PORTAL KE ZONA ${stageNum + 1}` : 'SELESAIKAN & LIHAT RAPOR'
  });

  currentMap = map;
  STATE.player.x = 64;
  STATE.player.y = 240;
  STATE.player.dir = 'right';
}

function getPCAtTile(r, c) {
  return interactables.find(o => o.type === 's1_pc' && o.tileR === r && o.tileC === c);
}

function drawTile(r, c, type, timeSec) {
  const x = c * TILE;
  const y = r * TILE;

  // Base floor tile (checker)
  const floorIdx = (r + c) % 2 === 0 ? 0 : 1;
  if (!drawTilesetSlice(floorIdx, 0, x, y)) {
    ctx.fillStyle = floorIdx === 0 ? '#0f1a14' : '#122018';
    ctx.fillRect(x, y, TILE, TILE);
  }

  // Horizontal data carpet runner on row 8
  if (r === 8 && c > 1 && c < COLS - 2) {
    drawTilesetSlice(2, 0, x, y);
  }

  if (type === 1) {
    // Wall & whiteboard at top center (cols 11-12 or 11-14)
    if (r === 0 && c === 11) {
      drawTilesetSlice(4, 0, x, y);
    } else if (r === 0 && c === 12) {
      drawTilesetSlice(5, 0, x, y);
    } else if (r === 0 && c === 13) {
      drawTilesetSlice(4, 0, x, y);
    } else if (r === 0 && c === 14) {
      drawTilesetSlice(5, 0, x, y);
    } else {
      drawTilesetSlice(3, 0, x, y);
    }
  } else if (type === 2) {
    const rackFrame = Math.floor(timeSec * 2 + c) % 2 === 0 ? 6 : 7;
    drawTilesetSlice(rackFrame, 0, x, y);
  } else if (type === 3) {
    drawTilesetSlice(0, 1, x, y);
  } else if (type === 4) {
    const pcObj = getPCAtTile(r, c);
    const solved = pcObj ? STATE.s1Solved[pcObj.id] : false;
    drawTilesetSlice(solved ? 2 : 1, 1, x, y);
  } else if (type === 7) {
    const termFrame = Math.floor(timeSec * 2.5 + c) % 2 === 0 ? 3 : 4;
    drawTilesetSlice(termFrame, 1, x, y);
  } else if (type === 5) {
    if (!STATE.portalUnlocked) {
      drawTilesetSlice(5, 1, x, y);
    } else {
      const pFrame = Math.floor(timeSec * 4 + r) % 2 === 0 ? 6 : 7;
      drawTilesetSlice(pFrame, 1, x, y);
    }
  } else if (type === 6) {
    drawTilesetSlice(0, 2, x, y);
  }
}

function drawPlayer(p) {
  const x = Math.round(p.x);
  const y = Math.round(p.y);
  const bob = p.frame % 2 === 1 ? -1 : 0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(x + 6, y + 27, 20, 4);

  const dirRow = { down: 0, up: 1, right: 2, left: 3 }[p.dir] ?? 0;
  const stepCol = [0, 1, 0, 2][p.frame % 4];

  if (ASSETS.player.complete && ASSETS.player.naturalWidth > 0) {
    ctx.drawImage(
      ASSETS.player,
      stepCol * TILE,
      dirRow * TILE,
      TILE,
      TILE,
      x,
      y + bob,
      TILE,
      TILE
    );
  } else {
    ctx.fillStyle = '#18e6ff';
    ctx.fillRect(x + 6, y + 6 + bob, 20, 22);
  }

  if (STATE.playerName) {
    const shortName = STATE.playerName.split(' ')[0];
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    const w = ctx.measureText(shortName).width + 8;
    ctx.fillStyle = 'rgba(8, 14, 11, 0.84)';
    ctx.fillRect(x + 16 - w / 2, y - 13, w, 12);
    ctx.fillStyle = '#33ff66';
    ctx.fillText(shortName, x + 20 - w / 2, y - 4);
  }
}

function drawNPC(obj, timeSec) {
  const x = obj.x;
  const y = obj.y;
  const col = Math.floor(timeSec * 2) % 2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(x + 6, y + 27, 20, 4);

  if (ASSETS.npc.complete && ASSETS.npc.naturalWidth > 0) {
    ctx.drawImage(ASSETS.npc, col * TILE, 0, TILE, TILE, x, y, TILE, TILE);
  } else {
    ctx.fillStyle = '#ffb81c';
    ctx.fillRect(x + 6, y + 6, 20, 22);
  }

  const floatY = Math.round(Math.sin(timeSec * 5) * 2);
  ctx.fillStyle = '#ffb81c';
  ctx.fillRect(x + 10, y - 16 + floatY, 12, 12);
  ctx.fillStyle = '#080c0a';
  ctx.font = 'bold 10px JetBrains Mono, monospace';
  ctx.fillText('!', x + 13, y - 7 + floatY);
}

function canMoveTo(nx, ny, w, h) {
  const pad = 5;
  const corners = [
    [nx + pad, ny + pad],
    [nx + w - pad, ny + pad],
    [nx + pad, ny + h - pad],
    [nx + w - pad, ny + h - pad]
  ];
  for (const [cx, cy] of corners) {
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
    const t = currentMap[row][col];
    if ([1, 2, 3, 4, 6, 7].includes(t)) return false;
    if (t === 5 && !STATE.portalUnlocked) return false;
  }
  for (const obj of interactables) {
    if (obj.type === 'npc') {
      if (
        nx + pad < obj.x + obj.w - 4 &&
        nx + w - pad > obj.x + 4 &&
        ny + pad < obj.y + obj.h - 4 &&
        ny + h - pad > obj.y + 4
      ) {
        return false;
      }
    }
  }
  return true;
}

function findNearbyInteractable() {
  const p = STATE.player;
  const px = p.x + p.w / 2;
  const py = p.y + p.h / 2;
  let best = null;
  let bestDist = 58;
  for (const obj of interactables) {
    const ox = obj.x + obj.w / 2;
    const oy = obj.y + obj.h / 2;
    const d = Math.hypot(px - ox, py - oy);
    if (d < bestDist) {
      bestDist = d;
      best = obj;
    }
  }
  return best;
}

function updateGame(dt) {
  if (!STATE.started || STATE.paused || STATE.modalOpen) return;

  let vx = 0;
  let vy = 0;
  if (STATE.keys['ArrowUp'] || STATE.keys['KeyW']) vy -= 1;
  if (STATE.keys['ArrowDown'] || STATE.keys['KeyS']) vy += 1;
  if (STATE.keys['ArrowLeft'] || STATE.keys['KeyA']) vx -= 1;
  if (STATE.keys['ArrowRight'] || STATE.keys['KeyD']) vx += 1;

  if (STATE.joy.active) {
    vx = STATE.joy.dx;
    vy = STATE.joy.dy;
  }

  const len = Math.hypot(vx, vy);
  if (len > 0.05) {
    vx /= Math.max(1, len);
    vy /= Math.max(1, len);
    if (Math.abs(vx) > Math.abs(vy)) {
      STATE.player.dir = vx < 0 ? 'left' : 'right';
    } else {
      STATE.player.dir = vy < 0 ? 'up' : 'down';
    }

    const nx = STATE.player.x + vx * STATE.player.speed * dt;
    const ny = STATE.player.y + vy * STATE.player.speed * dt;
    if (canMoveTo(nx, STATE.player.y, STATE.player.w, STATE.player.h)) STATE.player.x = nx;
    if (canMoveTo(STATE.player.x, ny, STATE.player.w, STATE.player.h)) STATE.player.y = ny;

    STATE.player.animTick += dt;
    if (STATE.player.animTick > 0.14) {
      STATE.player.animTick = 0;
      STATE.player.frame = (STATE.player.frame + 1) % 4;
      if (STATE.player.frame % 2 === 1) AudioEngine.step();
    }
  } else {
    STATE.player.frame = 0;
  }

  STATE.interactTarget = findNearbyInteractable();

  if (STATE.portalUnlocked && STATE.player.x > (COLS - 2) * TILE - 10) {
    advanceStage();
  }
}

function renderGame(nowMs) {
  const timeSec = nowMs / 1000;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!STATE.started) return;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      drawTile(r, c, currentMap[r][c], timeSec);
    }
  }

  for (const obj of interactables) {
    if (obj.type === 'npc') {
      drawNPC(obj, timeSec);
    } else if (obj.type === 's1_pc') {
      const done = STATE.s1Solved[obj.id];
      ctx.fillStyle = done ? '#0b2615' : '#261a05';
      ctx.fillRect(obj.x + 6, obj.y - 14, 20, 11);
      ctx.strokeStyle = done ? '#33ff66' : '#ffb81c';
      ctx.lineWidth = 1;
      ctx.strokeRect(obj.x + 6.5, obj.y - 13.5, 19, 10);
      ctx.fillStyle = done ? '#33ff66' : '#ffb81c';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.fillText(done ? 'OK' : 'PC', obj.x + 10, obj.y - 6);
    } else if (obj.type !== 'portal') {
      const done = STATE.portalUnlocked;
      ctx.fillStyle = done ? '#0b2615' : '#051f26';
      ctx.fillRect(obj.x + 12, obj.y - 14, 40, 11);
      ctx.strokeStyle = done ? '#33ff66' : '#18e6ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(obj.x + 12.5, obj.y - 13.5, 39, 10);
      ctx.fillStyle = done ? '#33ff66' : '#18e6ff';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.fillText(done ? 'TUNTAS' : 'KONSOL', obj.x + 15, obj.y - 6);
    }

    if (STATE.interactTarget === obj) {
      ctx.strokeStyle = '#ffb81c';
      ctx.lineWidth = 2;
      ctx.strokeRect(obj.x - 2, obj.y - 2, obj.w + 4, obj.h + 4);

      const promptText = `[F] ${obj.label}`;
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      const tagW = ctx.measureText(promptText).width + 16;
      const tx = Math.min(canvas.width - tagW - 6, Math.max(6, obj.x + obj.w / 2 - tagW / 2));
      const ty = Math.max(8, obj.y - 28);
      ctx.fillStyle = 'rgba(10, 18, 14, 0.94)';
      ctx.fillRect(tx, ty, tagW, 19);
      ctx.strokeStyle = '#ffb81c';
      ctx.strokeRect(tx, ty, tagW, 19);
      ctx.fillStyle = '#ffb81c';
      ctx.fillText(promptText, tx + 8, ty + 13);
    }
  }

  drawPlayer(STATE.player);
}
