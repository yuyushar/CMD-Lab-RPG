/* ============================================================================
   LEADERBOARD & BACKEND AUTO-SYNC
   ============================================================================ */
function getLocalLeaderboard() {
  try {
    const raw = localStorage.getItem('cmd_rpg_leaderboard_v3');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

function saveScoreToDatabase(record) {
  const board = getLocalLeaderboard();
  board.push(record);
  board.sort((a, b) => b.skor - a.skor);
  localStorage.setItem('cmd_rpg_leaderboard_v3', JSON.stringify(board.slice(0, 30)));

  if (isBackendConfigured()) {
    fetch(BACKEND_CONFIG.APPS_SCRIPT_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    }).catch(() => {});
  }
}

async function refreshLeaderboard() {
  const tbody = document.getElementById('lb-tbody');
  const statusEl = document.getElementById('lb-source-status');
  let rows = getLocalLeaderboard();

  if (isBackendConfigured()) {
    statusEl.textContent = 'Menyinkronkan data dari server leaderboard...';
    try {
      const res = await fetch(BACKEND_CONFIG.APPS_SCRIPT_WEB_APP_URL);
      const json = await res.json();
      if (json && json.status === 'ok' && Array.isArray(json.data)) {
        rows = json.data;
        statusEl.textContent = 'Status: Tersinkronisasi Real-Time (Database Kelas)';
      } else {
        statusEl.textContent = 'Status: Data Lokal Aktif';
      }
    } catch (err) {
      statusEl.textContent = 'Status: Mode Luring (Data Lokal Sesi)';
    }
  } else {
    statusEl.textContent = 'Status: Papan Peringkat Sesi Lokal';
  }

  if (rows.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" style="text-align:center; color:#96b8a4;">Belum ada data nilai praktikan. Selesaikan permainan untuk masuk ke peringkat!</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .slice(0, 20)
    .map(
      (r, i) => `
    <tr>
      <td><strong>#${i + 1}</strong></td>
      <td>${r.nama}</td>
      <td>${r.kelas || '-'}</td>
      <td>${r.difficulty}</td>
      <td style="color:var(--phosphor); font-weight:700;">${r.skor}</td>
      <td>${r.nilai}/100</td>
      <td style="color:var(--amber); font-weight:700;">${r.predikat}</td>
    </tr>
  `
    )
    .join('');
}

function openLeaderboardModal() {
  AudioEngine.unlockAndStartBGM();
  AudioEngine.blip();
  if (STATE.started) STATE.paused = true;
  document.getElementById('modal-leaderboard').classList.add('open');
  refreshLeaderboard();
}

function closeLeaderboardModal() {
  if (
    STATE.started &&
    !STATE.modalOpen &&
    !document.getElementById('modal-zone-tut').classList.contains('open')
  ) {
    STATE.paused = false;
  }
  document.getElementById('modal-leaderboard').classList.remove('open');
}
