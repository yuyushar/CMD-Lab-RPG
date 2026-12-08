/* ============================================================================
   STAGE FLOW, TUTORIALS, NPC DIALOGUE, ZONA 1-4 UI & FINAL REPORT
   ============================================================================ */
function addScore(basePoints) {
  const mult = DIFFICULTIES[STATE.difficulty].mult;
  const pts = Math.round(basePoints * mult);
  STATE.score += pts;
  STATE.stageScores[STATE.stage - 1] += pts;
  updateHUD();
  return pts;
}

let _alertCallback = null;

function showRetroAlert({
  title = 'PEMBERITAHUAN SISTEM',
  tag = 'PERINGATAN',
  message = '',
  theme = 'danger',
  btnText = 'MENGERTI [ENTER]',
  onConfirm = null
}) {
  clearInterval(STATE.timerInterval);
  STATE.paused = true;
  _alertCallback = typeof onConfirm === 'function' ? onConfirm : null;

  const win = document.getElementById('alert-window');
  const msgBox = document.getElementById('alert-message-box');
  const btn = document.getElementById('alert-confirm-btn');

  win.className = `pixel-window ${theme}-theme`;
  msgBox.className =
    theme === 'danger' ? 'feedback-box err' : theme === 'amber' ? 'feedback-box' : 'feedback-box ok';
  btn.className = theme === 'danger' ? 'px-btn danger' : theme === 'amber' ? 'px-btn amber' : 'px-btn';

  document.getElementById('alert-title').textContent = title;
  document.getElementById('alert-tag').textContent = tag;
  msgBox.innerHTML = message;
  btn.textContent = btnText;

  document.getElementById('modal-alert').classList.add('open');
  requestAnimationFrame(() => btn.focus());
}

function closeRetroAlert() {
  const modal = document.getElementById('modal-alert');
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  AudioEngine.blip();
  const cb = _alertCallback;
  _alertCallback = null;
  if (cb) {
    cb();
  } else if (
    STATE.started &&
    !STATE.modalOpen &&
    !document.getElementById('modal-zone-tut').classList.contains('open')
  ) {
    STATE.paused = false;
  }
}

function recordMistake(topic, detail) {
  const diffObj = DIFFICULTIES[STATE.difficulty];
  STATE.mistakeCount++;
  STATE.score = Math.max(0, STATE.score - diffObj.penalty);
  STATE.stageScores[STATE.stage - 1] = Math.max(0, STATE.stageScores[STATE.stage - 1] - diffObj.penalty);
  STATE.mistakes.push({ stage: STATE.stage, topic, detail });
  updateHUD();

  if (!STATE.evalActive && STATE.mistakeCount >= diffObj.maxMistakes) {
    AudioEngine.err();
    showRetroAlert({
      title: 'BATAS KESALAHAN TERCAPAI',
      tag: diffObj.name,
      theme: 'danger',
      message: `<strong>[BATAS KESALAHAN TERLAMPAUI]</strong><br>Pada jalur <strong>${diffObj.name}</strong>, batas <strong>${diffObj.maxMistakes}x</strong> kesalahan telah tercapai.<br><br>Zona ${STATE.stage} akan diulang dari awal agar kamu bisa mencoba lagi dengan lebih teliti!`,
      btnText: 'ULANGI ZONA INI [ENTER]',
      onConfirm: () => restartCurrentStage()
    });
  }
}

function updateHUD() {
  const diffObj = DIFFICULTIES[STATE.difficulty];
  document.getElementById('hud-player').textContent = `SISWA: ${STATE.playerName || '-'}`;
  document.getElementById('hud-stage').textContent = `${STATE.stage}/${TOTAL_STAGES}`;
  document.getElementById('hud-diff').textContent = `${diffObj.name} (${diffObj.mult}x)`;
  document.getElementById('hud-score').textContent = STATE.score;

  const maxErrLabel = diffObj.maxMistakes >= 999 ? '∞' : diffObj.maxMistakes;
  document.getElementById('hud-err').textContent = `${STATE.mistakeCount}/${maxErrLabel}`;

  const timerBox = document.getElementById('hud-timer-box');
  if (diffObj.timePerStage === 0) {
    document.getElementById('hud-timer').textContent = 'BEBAS';
    timerBox.className = 'hud-badge';
  } else {
    const m = String(Math.floor(STATE.timer / 60)).padStart(2, '0');
    const s = String(STATE.timer % 60).padStart(2, '0');
    document.getElementById('hud-timer').textContent = `${m}:${s}`;
    timerBox.className = STATE.timer <= 20 ? 'hud-badge danger' : 'hud-badge';
  }
}

function updateMissionBanner() {
  const banner = document.getElementById('mission-banner');
  if (STATE.stage === 1) {
    const count = STATE.s1Solved.filter(Boolean).length;
    banner.textContent =
      count < 4
        ? `ZONA 1: Dekati & periksa ke-4 PC [F] untuk soal diagnostik CMD (${count}/4 selesai).`
        : 'ZONA 1 SELESAI! Masuk ke Portal CYAN di kanan untuk lanjut!';
  } else if (STATE.stage === 2) {
    const doneSteps = [
      STATE.s2.step1_dir,
      STATE.s2.step2_md,
      STATE.s2.step3_entered && STATE.s2.step3_createdFile && STATE.s2.step3_returned,
      STATE.s2.step4_read && STATE.s2.step4_renamed,
      STATE.s2.step5_delTemp && STATE.s2.step5_emptiedDir && STATE.s2.step5_removedDir
    ].filter(Boolean).length;
    banner.textContent = !STATE.portalUnlocked
      ? `ZONA 2: Dekati Terminal Tengah [F] & tuntaskan 5 tahap setup workspace (${doneSteps}/5 selesai).`
      : 'ZONA 2 SELESAI! Masuk ke Portal CYAN di kanan untuk lanjut!';
  } else if (STATE.stage === 3) {
    banner.textContent = !STATE.portalUnlocked
      ? `ZONA 3: Dekati Konsol [F] & susun kode variabel PROMPT (${STATE.s3Step}/3).`
      : 'ZONA 3 SELESAI! Masuk ke Portal CYAN menuju ruang Mainframe!';
  } else if (STATE.stage === 4) {
    banner.textContent = !STATE.portalUnlocked
      ? 'ZONA 4: Dekati Mainframe [F] untuk audit skrip .BAT & pemulihan sistem!'
      : 'ZONA 4 SELESAI! Masuk ke Portal CYAN untuk melihat Rapor Akhir!';
  }
}

function showZoneTutorial(stageNum) {
  const tut = ZONE_TUTORIALS[stageNum];
  const diffObj = DIFFICULTIES[STATE.difficulty];
  if (!tut) return;

  STATE.paused = true;
  document.getElementById('ztut-header').textContent = tut.title;
  document.getElementById('ztut-badge').textContent = `ZONA ${stageNum}/4 • ${diffObj.name}`;

  let diffWarn = '';
  if (STATE.difficulty === 'hard') {
    diffWarn =
      '<div class="feedback-box err" style="margin-bottom:10px;"><strong>[MODE SYSADMIN AKTIF]:</strong> Waktu hanya <strong>75 detik</strong>, batas maksimal <strong>3x salah</strong>, tanpa hint, dan perintah <code>HELP</code> dinonaktifkan!</div>';
  } else if (STATE.difficulty === 'normal') {
    diffWarn =
      '<div class="feedback-box" style="margin-bottom:10px;"><strong>[MODE TECHNICIAN AKTIF]:</strong> Waktu <strong>150 detik</strong>, batas <strong>8x salah</strong>, tanpa contoh sintaks otomatis.</div>';
  }

  document.getElementById('ztut-body').innerHTML = `
    <p style="color:var(--phosphor); font-weight:700; margin-bottom:8px;">Halo, ${STATE.playerName}! ${tut.desc}</p>
    ${diffWarn}
    <div class="bios-box" style="margin-top:0;">
      <strong style="color:var(--amber);">CARA BERMAIN DI ZONA INI:</strong>
      <ul style="margin-left:18px; margin-top:6px; font-size:13px; line-height:1.6;">
        ${tut.bullets.map(b => `<li style="margin-bottom:4px;">${b}</li>`).join('')}
      </ul>
    </div>
    <button class="px-btn" style="margin-top:10px; width:100%; padding:8px;" onclick="closeZoneTutorial()">MULAI ZONA ${stageNum} &gt;&gt;</button>
  `;
  document.getElementById('modal-zone-tut').classList.add('open');
}

function closeZoneTutorial() {
  AudioEngine.blip();
  document.getElementById('modal-zone-tut').classList.remove('open');
  STATE.paused = false;
}

function openNPCDialogue() {
  AudioEngine.npcTalk();
  document.getElementById('interact-title').textContent = 'KAK RAKA // ASISTEN LAB PPLG';
  const body = document.getElementById('interact-body');
  const diff = STATE.difficulty;
  const sc = STATE.activeS2Scenario;

  let msg = '';
  if (diff === 'hard') {
    msg = `Halo <strong>${STATE.playerName}</strong>! Kamu memilih jalur <strong>SYSADMIN (2.25x)</strong>. Di level ini aku tidak boleh memberi bocoran sintaks maupun membuka <code>HELP</code>. Ingat prinsip dasar DOS: folder wajib kosong total sebelum di-<code>RD</code>, dan gunakan flag presisi seperti <code>DIR /W</code> atau <code>DIR /O:-S</code>!`;
  } else if (STATE.stage === 1) {
    msg = `Halo <strong>${STATE.playerName}</strong>! Di Zona 1 ada 4 PC Workstation yang harus kamu cek dengan tombol <code>F</code>. Ingat: wildcard <code>?</code> mewakili tepat 1 karakter, sedangkan <code>*</code> mewakili banyak karakter!`;
  } else if (STATE.stage === 2) {
    msg = `Tips Zona 2, <strong>${STATE.playerName}</strong>: Untuk menghapus folder <code>${sc.dirtyDir}</code> memakai <code>RD ${sc.dirtyDir}</code>, masuk dulu dengan <code>CD ${sc.dirtyDir}</code>, bersihkan semua file memakai <code>DEL *.*</code>, kembali <code>CD ..</code>, lalu jalankan <code>RD ${sc.dirtyDir}</code>!`;
  } else if (STATE.stage === 3) {
    msg = `Di Zona 3, token <code>$_</code> berfungsi membuat baris baru (Enter) pada prompt, <code>$P</code> menampilkan path direktori aktif, dan <code>$$</code> mencetak simbol dolar <code>$</code>.`;
  } else {
    msg = `Di Zona 4, baris pertama skrip Batch <code>setup_proyek.bat</code> sebaiknya diawali <code>@ECHO OFF</code> agar perintah mentahnya tidak tercetak ulang, lalu akhiri dengan <code>PAUSE</code> dan <code>EXIT</code>.`;
  }

  body.innerHTML = `
    <div style="display:flex; gap:14px; align-items:flex-start; flex-wrap:wrap;">
      <div class="portrait-card">
        <img src="assets/img/portrait_raka.png" alt="Kak Raka" class="pixelated">
        <div style="color:var(--amber); font-weight:700; font-size:12px;">KAK RAKA</div>
        <div style="color:var(--phosphor); font-size:10.5px;">ASLAB PPLG • AKTIF</div>
      </div>
      <div class="bios-box" style="margin-top:0; flex:1; min-width:220px;">
        <p>${msg}</p>
      </div>
    </div>
    <button class="px-btn" style="margin-top:12px;" onclick="closeInteractModal()">SIAP, TERIMA KASIH!</button>
  `;
}

function startTimer() {
  clearInterval(STATE.timerInterval);
  const limit = DIFFICULTIES[STATE.difficulty].timePerStage;
  if (limit === 0) return;
  STATE.timer = limit;
  updateHUD();
  STATE.timerInterval = setInterval(() => {
    if (!STATE.started || STATE.paused || STATE.modalOpen) return;
    STATE.timer--;
    updateHUD();
    if (STATE.timer <= 0) {
      clearInterval(STATE.timerInterval);
      AudioEngine.err();
      recordMistake(`Zona ${STATE.stage} Kehabisan Waktu`, 'Waktu habis sebelum misi zona selesai.');
      if (!document.getElementById('modal-alert').classList.contains('open')) {
        showRetroAlert({
          title: `WAKTU HABIS // ZONA ${STATE.stage}`,
          tag: 'ZONA DIULANG',
          theme: 'danger',
          message: `<strong>[WAKTU ZONA HABIS]</strong><br>Batas waktu pengerjaan pada <strong>Zona ${STATE.stage}</strong> telah berakhir.<br><br>Zona saat ini akan diulang dari awal.`,
          btnText: 'ULANGI ZONA INI [ENTER]',
          onConfirm: () => restartCurrentStage()
        });
      }
    }
  }, 1000);
}

function initStage(stageNum, showTut = true) {
  STATE.stage = stageNum;
  STATE.mistakeCount = 0;
  STATE.s1Solved = [false, false, false, false];
  STATE.s1FirstWrong = [false, false, false, false];
  STATE.s1TriedWrong = [[], [], [], []];
  STATE.s2 = {
    step1_dir: false,
    step2_md: false,
    step3_entered: false,
    step3_createdFile: false,
    step3_returned: false,
    step4_read: false,
    step4_renamed: false,
    step5_delTemp: false,
    step5_emptiedDir: false,
    step5_removedDir: false,
    step6_bonusEnrich: false
  };
  if (STATE.cliLogs) {
    STATE.cliLogs[stageNum] = [];
  }
  STATE.s3Step = 0;
  STATE.s4DiagDone = false;
  STATE.s4DiagFirstWrong = false;
  STATE.s4DiagTriedWrong = [];
  STATE.s4CliDone = false;
  STATE._s4Copied = false;
  STATE._s4RdDone = false;
  resetVFS(stageNum);
  buildStageMap(stageNum);
  updateHUD();
  updateMissionBanner();
  startTimer();
  if (showTut) showZoneTutorial(stageNum);
}

const MATERI_TAB_LABELS = [
  '1. Konsep DOS & DIR',
  '2. Manajemen File & RD',
  '3. Variabel PROMPT',
  '4. Batch .BAT & K3LH'
];

function openMateriModal(diff) {
  STATE.pendingDifficulty = diff;
  STATE.materiTabsRead = [true, false, false, false];
  STATE.materiActiveTab = 0;
  const chk = document.getElementById('chk-materi-ready');
  if (chk) chk.checked = false;
  document.getElementById('modal-boot').classList.remove('open');
  document.getElementById('modal-materi').classList.add('open');
  switchMateriTab(0);
}

function switchMateriTab(idx) {
  AudioEngine.blip();
  STATE.materiActiveTab = idx;
  STATE.materiTabsRead[idx] = true;
  for (let i = 0; i < 4; i++) {
    const tab = document.getElementById(`mtab-${i}`);
    const panel = document.getElementById(`mpanel-${i}`);
    const isRead = STATE.materiTabsRead[i];
    if (tab) {
      tab.classList.toggle('active', i === idx);
      tab.classList.toggle('read', isRead);
      tab.textContent = `${isRead ? '[✓]' : '[ ]'} ${MATERI_TAB_LABELS[i]}`;
    }
    if (panel) {
      panel.classList.toggle('active', i === idx);
    }
  }
  updateMateriGate();
}

function updateMateriGate() {
  const readCount = STATE.materiTabsRead.filter(Boolean).length;
  const badge = document.getElementById('materi-progress-badge');
  if (badge) {
    badge.textContent = `DIBACA: ${readCount}/4 TOPIK`;
  }
  const chk = document.getElementById('chk-materi-ready');
  const btn = document.getElementById('btn-materi-start');
  if (btn) {
    btn.disabled = !(readCount === 4 && chk && chk.checked);
  }
}

function backToBootFromMateri() {
  AudioEngine.blip();
  document.getElementById('modal-materi').classList.remove('open');
  document.getElementById('modal-boot').classList.add('open');
}

function confirmStartFromMateri() {
  if (STATE.materiTabsRead.filter(Boolean).length < 4) return;
  const chk = document.getElementById('chk-materi-ready');
  if (!chk || !chk.checked) return;
  document.getElementById('modal-materi').classList.remove('open');
  beginLabSession(STATE.pendingDifficulty);
}

function startGame(diff, skipMateri = false) {
  const nameInput = document.getElementById('input-player-name').value.trim();
  const classInput = document.getElementById('input-player-class').value.trim() || 'X PPLG 1';
  const errEl = document.getElementById('boot-name-error');

  if (!nameInput) {
    errEl.style.display = 'block';
    AudioEngine.err();
    document.getElementById('input-player-name').focus();
    return;
  }
  errEl.style.display = 'none';

  STATE.playerName = nameInput;
  STATE.playerClass = classInput;
  localStorage.setItem('cmd_rpg_player_name', nameInput);
  localStorage.setItem('cmd_rpg_player_class', classInput);

  AudioEngine.unlockAndStartBGM();

  if (!skipMateri) {
    AudioEngine.blip();
    openMateriModal(diff);
    return;
  }

  beginLabSession(diff);
}

function beginLabSession(diff) {
  AudioEngine.ok();
  STATE.difficulty = diff;
  STATE.score = 0;
  STATE.stageScores = [0, 0, 0, 0];
  STATE.mistakes = [];
  STATE.mistakeCount = 0;
  STATE.cliHistory = [];
  STATE.cliHistIdx = -1;
  STATE.started = true;
  STATE.paused = false;
  STATE.modalOpen = false;
  generateRunSeedData();
  document.getElementById('modal-boot').classList.remove('open');
  document.getElementById('modal-materi').classList.remove('open');
  document.getElementById('modal-report').classList.remove('open');
  initStage(1, true);
}

function restartCurrentStage() {
  closePauseMenu();
  closeInteractModal();
  STATE.score -= STATE.stageScores[STATE.stage - 1];
  STATE.stageScores[STATE.stage - 1] = 0;
  initStage(STATE.stage, false);
}

function returnToBoot() {
  clearInterval(STATE.timerInterval);
  STATE.started = false;
  STATE.paused = false;
  STATE.modalOpen = false;
  document.getElementById('modal-pause').classList.remove('open');
  document.getElementById('modal-interact').classList.remove('open');
  document.getElementById('modal-eval').classList.remove('open');
  document.getElementById('modal-report').classList.remove('open');
  document.getElementById('modal-zone-tut').classList.remove('open');
  document.getElementById('modal-materi').classList.remove('open');
  STATE.evalActive = false;
  document.getElementById('boot-highscore').textContent = localStorage.getItem('cmd_rpg_highscore') || '0';
  document.getElementById('modal-boot').classList.add('open');
}

function advanceStage() {
  AudioEngine.portal();
  if (DIFFICULTIES[STATE.difficulty].timePerStage > 0 && STATE.timer > 0) {
    addScore(Math.floor(STATE.timer / 2));
  }
  if (STATE.stage < TOTAL_STAGES) {
    initStage(STATE.stage + 1, true);
  } else {
    openFinalEval();
  }
}

function triggerInteract() {
  if (!STATE.started || STATE.paused || STATE.modalOpen) return;
  const target = STATE.interactTarget;
  if (!target) {
    AudioEngine.blip();
    return;
  }
  if (target.type === 'portal') {
    if (STATE.portalUnlocked) advanceStage();
    return;
  }
  STATE.modalOpen = true;
  document.getElementById('modal-interact').classList.add('open');

  if (target.type === 'npc') openNPCDialogue();
  else if (target.type === 's1_pc') openStage1PC(target.id);
  else if (target.type === 's2_cli') openStage2CLI();
  else if (target.type === 's3_prompt') openStage3Prompt();
  else if (target.type === 's4_mainframe') openStage4Mainframe();
}

function closeInteractModal() {
  STATE.modalOpen = false;
  document.getElementById('modal-interact').classList.remove('open');
  updateMissionBanner();
}

/* --- STAGE 1: MULTIPLE CHOICE WORKSTATIONS --- */
function openStage1PC(id) {
  AudioEngine.blip();
  const item = STATE.activeS1Questions[id];
  document.getElementById('interact-title').textContent = item.pcName;
  const body = document.getElementById('interact-body');

  if (STATE.s1Solved[id]) {
    body.innerHTML = `
      <div class="feedback-box ok">
        <strong>[SUDAH TUNTAS]</strong> Workstation ini sudah berhasil diperiksa.<br><br>
        <em>Catatan Materi:</em> ${item.explain}
      </div>
      <button class="px-btn" style="margin-top:10px;" onclick="closeInteractModal()">KEMBALI KE LAB</button>
    `;
    return;
  }

  let html = `<p style="margin-bottom:12px; color:var(--cyan); font-weight:700;">${item.q}</p>`;
  const tried = STATE.s1TriedWrong[id] || [];
  item.opts.forEach((opt, idx) => {
    const isWrong = tried.includes(idx);
    html += `<button class="quiz-opt${isWrong ? ' wrong' : ''}" id="s1-opt-${idx}" ${isWrong ? 'disabled' : ''} onclick="answerStage1(${id}, ${idx})">[${String.fromCharCode(65 + idx)}] ${opt}</button>`;
  });
  html += '<div id="s1-feedback"></div>';
  body.innerHTML = html;
}

function answerStage1(id, chosen) {
  if (STATE.s1Solved[id]) return;
  const item = STATE.activeS1Questions[id];
  const fb = document.getElementById('s1-feedback');
  const pen = DIFFICULTIES[STATE.difficulty].penalty;
  const tried = STATE.s1TriedWrong[id] || (STATE.s1TriedWrong[id] = []);

  if (chosen === item.ans) {
    AudioEngine.ok();
    STATE.s1Solved[id] = true;
    const isFirstTry = !STATE.s1FirstWrong[id];
    const pts = isFirstTry ? addScore(100) : 0;
    if (STATE.s1Solved.every(Boolean)) {
      STATE.portalUnlocked = true;
    }
    item.opts.forEach((_, idx) => {
      const btn = document.getElementById(`s1-opt-${idx}`);
      if (btn) {
        btn.disabled = true;
        if (idx === chosen) btn.classList.add('correct');
      }
    });
    const scoreTag = isFirstTry
      ? `<strong>BENAR! (+${pts} Poin)</strong>`
      : '<strong>BENAR! (+0 Poin — sempat keliru pada pilihan pertama)</strong>';
    fb.innerHTML = `
      <div class="feedback-box ok">
        ${scoreTag}<br>${item.explain}<br><br>
        <button class="px-btn" onclick="closeInteractModal()">LANJUTKAN</button>
      </div>
    `;
  } else {
    if (tried.includes(chosen)) return;
    tried.push(chosen);
    const isFirstMistakeOnQuestion = !STATE.s1FirstWrong[id];
    STATE.s1FirstWrong[id] = true;
    const wrongBtn = document.getElementById(`s1-opt-${chosen}`);
    if (wrongBtn) {
      wrongBtn.disabled = true;
      wrongBtn.classList.add('wrong');
    }
    AudioEngine.err();
    if (isFirstMistakeOnQuestion) {
      recordMistake(item.pcName, `Salah memilih opsi [${String.fromCharCode(65 + chosen)}]. ${item.explain}`);
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>KELIRU! (-${pen} Poin)</strong> Pilihan tersebut dikunci. Cermati kembali soal dan pilih opsi lain yang tepat (kesalahan berikutnya di soal ini tidak mengurangi nyawa/poin lagi).
        </div>
      `;
    } else {
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>MASIH KELIRU!</strong> (Tidak dihitung salah lagi dalam 1x run). Coba cermati opsi tersisa yang benar!
        </div>
      `;
    }
  }
}

/* --- STAGE 2: SANDBOX CHECKLIST & LIVE CLI --- */
function getStage2ChecklistHTML() {
  const sc = STATE.activeS2Scenario;
  const diff = DIFFICULTIES[STATE.difficulty];
  const s = STATE.s2;

  const t1Done = s.step1_dir;
  const t2Done = s.step2_md;
  const t3Count = [s.step3_entered, s.step3_createdFile, s.step3_returned].filter(Boolean).length;
  const t3Done = t3Count === 3;
  const t4Count = [s.step4_read, s.step4_renamed].filter(Boolean).length;
  const t4Done = t4Count === 2;
  const t5Count = [s.step5_delTemp, s.step5_emptiedDir, s.step5_removedDir].filter(Boolean).length;
  const t5Done = t5Count === 3;
  const isSysadmin = STATE.difficulty === 'hard';
  const t6Done = s.step6_bonusEnrich;

  const coreDoneCount = [t1Done, t2Done, t3Done, t4Done, t5Done].filter(Boolean).length;
  const totalTarget = isSysadmin ? 6 : 5;
  const totalStagesDone = isSysadmin ? coreDoneCount + (t6Done ? 1 : 0) : coreDoneCount;
  const pct = Math.round((totalStagesDone / totalTarget) * 100);

  function renderRow(done, cur, total, text) {
    if (done) {
      return `<li style="color:var(--phosphor); margin-bottom:4px;"><strong>[OK ${total}/${total}]</strong> ${text}</li>`;
    }
    if (cur > 0) {
      return `<li style="color:var(--amber); margin-bottom:4px;"><strong>[PROSES ${cur}/${total}]</strong> ${text}</li>`;
    }
    return `<li style="color:var(--text-main); margin-bottom:4px;">[0/${total}] ${text}</li>`;
  }

  const dirInstruction = diff.strictDirFlag
    ? 'Periksa isi sandbox menggunakan flag tampilan (<code>DIR /W</code> atau <code>DIR /O:-S</code>).'
    : 'Periksa isi sandbox aktif menggunakan perintah <code>DIR</code>.';

  const mdInstruction = diff.showFullHint
    ? `Buat folder proyek baru bernama <code>${sc.folderNew}</code> (<code>MD ${sc.folderNew}</code>).`
    : `Buat direktori proyek baru bernama <code>${sc.folderNew}</code>.`;

  const cdInstruction = diff.showFullHint
    ? `Masuk ke <code>${sc.folderNew}</code> (<code>CD ${sc.folderNew}</code>), buat berkas <code>${sc.innerFile}</code> (<code>COPY NUL ${sc.innerFile}</code>), lalu kembali ke sandbox (<code>CD ..</code>).`
    : `Masuk ke direktori <code>${sc.folderNew}</code>, buat berkas kosong <code>${sc.innerFile}</code> di dalamnya, lalu kembali ke <code>D:\\Lab_DOS_KelompokX</code>.`;

  const typeRenInstruction = diff.showFullHint
    ? `Baca isi <code>${sc.readmeName}</code> (<code>TYPE ${sc.readmeName}</code>) lalu ubah namanya menjadi <code>${sc.renamedTo}</code> (<code>REN ${sc.readmeName} ${sc.renamedTo}</code>).`
    : `Tampilkan isi berkas <code>${sc.readmeName}</code> ke layar, lalu ubah namanya menjadi <code>${sc.renamedTo}</code>.`;

  const delRdInstruction = diff.showFullHint
    ? `Hapus <code>${sc.tempFile}</code> (<code>DEL ${sc.tempFile}</code>), kosongkan isi <code>${sc.dirtyDir}</code> (<code>CD ${sc.dirtyDir}</code> &rarr; <code>DEL *.*</code> &rarr; <code>CD ..</code>), lalu hapus folder tersebut (<code>RD ${sc.dirtyDir}</code>).`
    : `Hapus berkas <code>${sc.tempFile}</code>, kosongkan seluruh isi folder <code>${sc.dirtyDir}</code> tanpa sisa, lalu hapus direktori <code>${sc.dirtyDir}</code> memakai <code>RD</code>.`;

  const enrichInstruction = isSysadmin
    ? `<strong>[WAJIB SYSADMIN]:</strong> Salin <code>${sc.folderNew}</code> ke folder backup baru (mis. <code>XCOPY ${sc.folderNew} &lt;nama_backup&gt; /E</code>) ATAU ekspor pohon direktori (<code>TREE /F &gt; laporan.txt</code>).`
    : `<span style="color:var(--cyan);">[BONUS PENGAYAAN +100]:</span> Coba <code>XCOPY ${sc.folderNew} &lt;nama_backup&gt; /E</code> atau <code>TREE /F &gt; laporan.txt</code>.`;

  return `
    <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--cyan); margin-top:4px;">
      <span>PROGRES TAHAP WORKSPACE</span>
      <span>${totalStagesDone}/${totalTarget} (${pct}%)</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    <ul id="s2-checklist" style="margin-left:18px; font-size:12.5px;">
      ${renderRow(t1Done, t1Done ? 1 : 0, 1, dirInstruction)}
      ${renderRow(t2Done, t2Done ? 1 : 0, 1, mdInstruction)}
      ${renderRow(t3Done, t3Count, 3, cdInstruction)}
      ${renderRow(t4Done, t4Count, 2, typeRenInstruction)}
      ${renderRow(t5Done, t5Count, 3, delRdInstruction)}
      ${renderRow(t6Done, t6Done ? 1 : 0, 1, enrichInstruction)}
    </ul>
  `;
}

function refreshStage2ChecklistUI() {
  const wrap = document.getElementById('s2-checklist-wrap');
  if (wrap) wrap.innerHTML = getStage2ChecklistHTML();
}

function openStage2CLI() {
  AudioEngine.blip();
  document.getElementById('interact-title').textContent = 'C:\\Windows\\System32\\cmd.exe — SANDBOX PROYEK LAB';
  const body = document.getElementById('interact-body');
  const diff = DIFFICULTIES[STATE.difficulty];

  body.innerHTML = `
    <div class="bios-box checklist-compact" style="margin-top:0;">
      <strong style="color:var(--amber);">MISI SETUP RUANG KERJA PROYEK (D:\\Lab_DOS_KelompokX):</strong>
      <div id="s2-checklist-wrap">${getStage2ChecklistHTML()}</div>
      ${diff.showFullHint ? '<p style="margin-top:4px; color:var(--cyan); font-size:11.5px;"><strong>[PETUNJUK TRAINEE]:</strong> Gunakan <code>Tab</code> untuk pelengkapan otomatis dan <code>Panah Atas/Bawah</code> untuk riwayat perintah.</p>' : ''}
    </div>
    <div class="cli-screen" id="cli-output">Microsoft Windows [Version 10.0.22631.4169]
(c) Microsoft Corporation. All rights reserved.

</div>
    <div class="cli-input-row">
      <span class="cli-prompt-label" id="cli-prompt-text">${VFS.cwd}&gt;</span>
      <input type="text" id="cli-input" autocomplete="off" spellcheck="false" placeholder="Ketik perintah CMD lalu Enter...">
      <button class="px-btn" onclick="submitCLI(2)">JALANKAN</button>
    </div>
    <div class="cli-meta-bar">
      <span>[TAB] Pelengkapan otomatis nama berkas/folder</span>
      <span>[↑ / ↓] Riwayat perintah</span>
    </div>
  `;
  bindCLIInput(2);
}

/* --- STAGE 3: PROMPT BUILDER --- */
let currentPromptTokens = [];

function renderPromptPreview(tokens) {
  const map = {
    $P: 'D:\\Lab_DOS_KelompokX',
    $G: '>',
    $D: 'Fri 11/27/2026',
    $T: '13:45:00.00',
    $_: '\n',
    $V: 'Microsoft Windows [Version 10.0.22631]',
    $$: '$'
  };
  return tokens.map(t => (map[t] !== undefined ? map[t] : t)).join('');
}

function openStage3Prompt() {
  AudioEngine.blip();
  document.getElementById('interact-title').textContent = 'KUSTOMISASI VARIABEL LINGKUNGAN PROMPT';
  if (STATE.s3Step >= STATE.activeS3Challenges.length) {
    document.getElementById('interact-body').innerHTML = `
      <div class="feedback-box ok">
        <strong>SEMUA KONFIGURASI PROMPT BERHASIL!</strong><br>
        Portal menuju Zona 4 telah terbuka.
      </div>
      <button class="px-btn" style="margin-top:12px;" onclick="closeInteractModal()">KEMBALI KE LAB</button>
    `;
    return;
  }
  currentPromptTokens = [];
  renderStage3UI();
}

function renderStage3UI() {
  const ch = STATE.activeS3Challenges[STATE.s3Step];
  const diff = DIFFICULTIES[STATE.difficulty];
  const pool = shuffleArray(['$P', '$G', '$D', '$T', '$_', '$V', '$$', ']', ' ']);
  const rawCmd = currentPromptTokens.length
    ? `PROMPT ${currentPromptTokens.join('')}`
    : '(belum ada token dipilih)';
  const liveOut = renderPromptPreview(currentPromptTokens);

  document.getElementById('interact-body').innerHTML = `
    <p style="color:var(--cyan); font-weight:700;">${ch.title}</p>
    <p style="margin:6px 0;">${ch.desc}</p>
    ${diff.showFullHint ? `<p style="font-size:12px; color:var(--amber);"><strong>[PETUNJUK TRAINEE]:</strong> ${ch.hint}</p>` : ''}

    <div class="bios-box">
      <div style="font-size:12px; color:var(--phosphor);">KLIK TOKEN KODE PROMPT UNTUK MENYUSUN SINTAKS:</div>
      <div class="token-pool">
        ${pool.map(tok => `<button class="token-chip" onclick="addPromptToken('${tok}')">${tok === ' ' ? '[SPASI]' : tok}</button>`).join('')}
      </div>
      <div style="margin-top:8px; font-size:12.5px;">
        <strong>Perintah Tersusun:</strong> <code style="color:var(--cyan);">${rawCmd}</code>
      </div>
      <div class="preview-box">
        <div style="font-size:11px; color:#9e6d00; margin-bottom:4px;">PRATINJAU KELUARAN KONSOL:</div>
        <pre style="white-space:pre-wrap; font-family:inherit;">${liveOut}<span class="cursor-blink"></span></pre>
      </div>
      <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
        <button class="px-btn" onclick="verifyPromptPuzzle()">TERAPKAN PROMPT</button>
        <button class="px-btn amber" onclick="popPromptToken()">HAPUS TERAKHIR</button>
        <button class="px-btn danger" onclick="clearPromptTokens()">BERSIHKAN</button>
      </div>
    </div>
    <div id="s3-feedback"></div>
  `;
}

function addPromptToken(tok) {
  AudioEngine.key();
  currentPromptTokens.push(tok);
  renderStage3UI();
}

function popPromptToken() {
  AudioEngine.blip();
  currentPromptTokens.pop();
  renderStage3UI();
}

function clearPromptTokens() {
  AudioEngine.blip();
  currentPromptTokens = [];
  renderStage3UI();
}

function verifyPromptPuzzle() {
  const ch = STATE.activeS3Challenges[STATE.s3Step];
  const actual = renderPromptPreview(currentPromptTokens);
  const fb = document.getElementById('s3-feedback');
  const pen = DIFFICULTIES[STATE.difficulty].penalty;

  if (actual === ch.targetPreview) {
    AudioEngine.ok();
    const pts = addScore(130);
    STATE.s3Step++;
    if (STATE.s3Step >= STATE.activeS3Challenges.length) {
      STATE.portalUnlocked = true;
      fb.innerHTML = `
        <div class="feedback-box ok">
          <strong>SEMPURNA! (+${pts} Poin)</strong> Portal menuju Zona 4 telah aktif!<br><br>
          <button class="px-btn" onclick="closeInteractModal()">LANJUT KE PORTAL</button>
        </div>
      `;
    } else {
      fb.innerHTML = `
        <div class="feedback-box ok">
          <strong>TEPAT! (+${pts} Poin)</strong><br><br>
          <button class="px-btn" onclick="openStage3Prompt()">TANTANGAN BERIKUTNYA &gt;&gt;</button>
        </div>
      `;
    }
  } else {
    AudioEngine.err();
    recordMistake(
      ch.title,
      `Susunan PROMPT menghasilkan "${actual.replace(/\n/g, '\\n')}" alih-alih "${ch.targetPreview.replace(/\n/g, '\\n')}".`
    );
    fb.innerHTML = `
      <div class="feedback-box err">
        <strong>BELUM SESUAI! (-${pen} Poin)</strong> Periksa kembali urutan token, spasi, baris baru (<code>$_</code>), atau tanda (<code>$G</code>).
      </div>
    `;
  }
}

/* --- STAGE 4: BATCH DIAGNOSIS & LIVE RECOVERY --- */
function openStage4Mainframe() {
  AudioEngine.blip();
  document.getElementById('interact-title').textContent = 'MAINFRAME LAB PPLG // SKRIP .BAT & PEMULIHAN';
  const body = document.getElementById('interact-body');

  if (!STATE.s4DiagDone) {
    const diagOpts = [
      '[A] Tambahkan <code>@ECHO OFF</code> di baris teratas agar perintah tidak tercetak ulang, serta <code>PAUSE</code> dan <code>EXIT</code> di akhir skrip.',
      '[B] Ganti ekstensi file menjadi <code>.TXT</code> dan tambahkan <code>CLS</code> di setiap baris.',
      '[C] Hapus semua kata <code>ECHO</code> lalu ganti dengan <code>DEL *.*</code>.'
    ];
    const triedS4 = STATE.s4DiagTriedWrong || [];
    body.innerHTML = `
      <p style="color:var(--amber); font-weight:700;">LANGKAH 1/2 — AUDIT SKRIP BATCH (setup_proyek.bat)</p>
      <p style="margin-top:6px;">Skrip <code>.BAT</code> berikut menampilkan echo perintah mentah berulang dan menutup konsol terlalu cepat:</p>
      <div class="code-block">ECHO Menyiapkan workspace AplikasiKasir...
COPY config.bak config.ini
ECHO Workspace AplikasiKasir siap digunakan!</div>
      <p style="margin-bottom:10px;">Perbaikan struktur skrip <code>.BAT</code> manakah yang paling tepat?</p>
      ${diagOpts
        .map((txt, idx) => {
          const isW = triedS4.includes(idx);
          return `<button class="quiz-opt${isW ? ' wrong' : ''}" id="s4-opt-${idx}" ${isW ? 'disabled' : ''} onclick="answerStage4Diag(${idx})">${txt}</button>`;
        })
        .join('')}
      <div id="s4-diag-fb"></div>
    `;
    return;
  }

  const diff = DIFFICULTIES[STATE.difficulty];
  const t1Str = diff.showFullHint
    ? 'Pulihkan konfigurasi dengan menyalin <code>config.bak</code> ke <code>config.ini</code> (<code>COPY config.bak config.ini</code> atau jalankan <code>setup_proyek.bat</code>).'
    : 'Pulihkan berkas <code>config.ini</code> dari cadangan <code>config.bak</code>.';
  const t2Str = diff.showFullHint
    ? 'Hapus folder <code>CACHE_RUSAK</code> beserta isinya (<code>RD /S CACHE_RUSAK</code>).'
    : 'Bersihkan dan hapus direktori <code>CACHE_RUSAK</code>.';

  body.innerHTML = `
    <div class="bios-box checklist-compact" style="margin-top:0;">
      <strong style="color:var(--cyan);">LANGKAH 2/2 — PEMULIHAN TERMINAL LANGSUNG (D:\\ServerLab_AplikasiKasir):</strong>
      <ol style="margin-left:18px; margin-top:4px; font-size:12px;">
        <li id="s4-t1" style="color:${STATE._s4Copied ? 'var(--phosphor)' : 'var(--text-main)'};">${STATE._s4Copied ? '[OK] ' : '[0/1] '}${t1Str}</li>
        <li id="s4-t2" style="color:${STATE._s4RdDone ? 'var(--phosphor)' : 'var(--text-main)'};">${STATE._s4RdDone ? '[OK] ' : '[0/1] '}${t2Str}</li>
      </ol>
    </div>
    <div class="cli-screen" id="cli-output">Microsoft Windows [Version 10.0.22631.4169]
[PERINGATAN] Konfigurasi proyek hilang! Jalankan perintah pemulihan sekarang.
</div>
    <div class="cli-input-row">
      <span class="cli-prompt-label" id="cli-prompt-text">${VFS.cwd}&gt;</span>
      <input type="text" id="cli-input" autocomplete="off" spellcheck="false" placeholder="Ketik perintah pemulihan...">
      <button class="px-btn" onclick="submitCLI(4)">JALANKAN</button>
    </div>
    <div class="cli-meta-bar">
      <span>[TAB] Pelengkapan otomatis</span>
      <span>[↑ / ↓] Riwayat perintah</span>
    </div>
  `;
  bindCLIInput(4);
}

function answerStage4Diag(idx) {
  if (STATE.s4DiagDone) return;
  const fb = document.getElementById('s4-diag-fb');
  const pen = DIFFICULTIES[STATE.difficulty].penalty;
  const triedS4 = STATE.s4DiagTriedWrong || (STATE.s4DiagTriedWrong = []);

  if (idx === 0) {
    AudioEngine.ok();
    STATE.s4DiagDone = true;
    const isFirstTry = !STATE.s4DiagFirstWrong;
    const pts = isFirstTry ? addScore(120) : 0;
    [0, 1, 2].forEach(i => {
      const b = document.getElementById(`s4-opt-${i}`);
      if (b) {
        b.disabled = true;
        if (i === 0) b.classList.add('correct');
      }
    });
    const scoreTag = isFirstTry
      ? `<strong>DIAGNOSIS TEPAT! (+${pts} Poin)</strong>`
      : '<strong>DIAGNOSIS TEPAT! (+0 Poin — sempat keliru pada pilihan pertama)</strong>';
    fb.innerHTML = `
      <div class="feedback-box ok">
        ${scoreTag}<br>
        <code>@ECHO OFF</code> menyembunyikan echo perintah, <code>PAUSE</code> menahan layar, dan <code>EXIT</code> menutup sesi.<br><br>
        <button class="px-btn" onclick="openStage4Mainframe()">LANJUT KE TERMINAL PEMULIHAN &gt;&gt;</button>
      </div>
    `;
  } else {
    if (triedS4.includes(idx)) return;
    triedS4.push(idx);
    const isFirstMistakeS4 = !STATE.s4DiagFirstWrong;
    STATE.s4DiagFirstWrong = true;
    const wb = document.getElementById(`s4-opt-${idx}`);
    if (wb) {
      wb.disabled = true;
      wb.classList.add('wrong');
    }
    AudioEngine.err();
    if (isFirstMistakeS4) {
      recordMistake('Diagnosis Skrip .BAT', 'Keliru mengidentifikasi fungsi @ECHO OFF, PAUSE, dan EXIT.');
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>KURANG TEPAT! (-${pen} Poin)</strong> Opsi tersebut dikunci. Periksa kembali fungsi directive untuk menyembunyikan echo perintah dan menjeda layar sebelum keluar (kesalahan berikutnya di soal ini tidak mengurangi nyawa/poin lagi).
        </div>
      `;
    } else {
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>MASIH KURANG TEPAT!</strong> (Tidak dihitung salah lagi dalam 1x run). Silakan pilih opsi tersisa yang tepat!
        </div>
      `;
    }
  }
}

function checkStage4Completion() {
  if (STATE._s4Copied) {
    const el1 = document.getElementById('s4-t1');
    if (el1) {
      el1.style.color = 'var(--phosphor)';
      el1.innerHTML = el1.innerHTML.replace('[0/1]', '[OK]');
    }
  }
  if (STATE._s4RdDone) {
    const el2 = document.getElementById('s4-t2');
    if (el2) {
      el2.style.color = 'var(--phosphor)';
      el2.innerHTML = el2.innerHTML.replace('[0/1]', '[OK]');
    }
  }
  if (STATE._s4Copied && STATE._s4RdDone && !STATE.s4CliDone) {
    STATE.s4CliDone = true;
    STATE.portalUnlocked = true;
    const pts = addScore(180);
    AudioEngine.ok();
    appendCLI(`\n[PEMULIHAN SISTEM TUNTAS] Konfigurasi & direktori pulih! (+${pts} Poin)`, '#33ff66');
    appendCLI('Tutup jendela ini [ESC] lalu masuk ke Portal CYAN di kanan untuk Evaluasi Akhir!', '#18e6ff');
  }
}

/* --- EVALUASI AKHIR (10 SOAL SEBELUM RAPOR) --- */
function openFinalEval() {
  clearInterval(STATE.timerInterval);
  STATE.paused = true;
  STATE.evalActive = true;
  STATE.evalIdx = 0;
  document.getElementById('modal-eval').classList.add('open');
  renderFinalEvalQuestion();
}

function renderFinalEvalQuestion() {
  const total = STATE.activeEvalQuestions.length;
  const idx = STATE.evalIdx;
  const item = STATE.activeEvalQuestions[idx];
  const pct = Math.round(((idx + (STATE.evalSolved[idx] ? 1 : 0)) / total) * 100);
  document.getElementById('eval-progress-badge').textContent = `SOAL ${idx + 1}/${total}`;

  const tried = STATE.evalTriedWrong[idx] || [];
  const solved = STATE.evalSolved[idx];

  document.getElementById('eval-body').innerHTML = `
    <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--cyan);">
      <span>${item.topic}</span>
      <span>SKOR EVALUASI: ${STATE.evalScore} pts</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    <p style="margin:10px 0 12px; color:var(--text-main); font-weight:700;">${idx + 1}. ${item.q}</p>
    ${item.opts
      .map((opt, optIdx) => {
        const isW = tried.includes(optIdx);
        const isC = solved && optIdx === item.ans;
        return `<button class="quiz-opt${isW ? ' wrong' : ''}${isC ? ' correct' : ''}" id="eval-opt-${optIdx}" ${
          isW || solved ? 'disabled' : ''
        } onclick="answerFinalEval(${optIdx})">[${String.fromCharCode(65 + optIdx)}] ${opt}</button>`;
      })
      .join('')}
    <div id="eval-feedback"></div>
  `;
}

function answerFinalEval(chosen) {
  const idx = STATE.evalIdx;
  if (STATE.evalSolved[idx]) return;
  const item = STATE.activeEvalQuestions[idx];
  const fb = document.getElementById('eval-feedback');
  const pen = DIFFICULTIES[STATE.difficulty].penalty;
  const tried = STATE.evalTriedWrong[idx] || (STATE.evalTriedWrong[idx] = []);
  const total = STATE.activeEvalQuestions.length;

  if (chosen === item.ans) {
    AudioEngine.ok();
    STATE.evalSolved[idx] = true;
    const isFirstTry = !STATE.evalFirstWrong[idx];
    let pts = 0;
    if (isFirstTry) {
      const mult = DIFFICULTIES[STATE.difficulty].mult;
      pts = Math.round(50 * mult);
      STATE.score += pts;
      STATE.evalScore += pts;
      STATE.evalFirstCorrectCount++;
      updateHUD();
    }
    item.opts.forEach((_, optIdx) => {
      const btn = document.getElementById(`eval-opt-${optIdx}`);
      if (btn) {
        btn.disabled = true;
        if (optIdx === chosen) btn.classList.add('correct');
      }
    });
    const nextLabel = idx + 1 < total ? 'SOAL BERIKUTNYA &gt;&gt;' : 'LIHAT RAPOR AKHIR &gt;&gt;';
    const scoreTag = isFirstTry
      ? `<strong>BENAR! (+${pts} Poin)</strong>`
      : '<strong>BENAR! (+0 Poin — sempat keliru pada pilihan pertama)</strong>';
    fb.innerHTML = `
      <div class="feedback-box ok">
        ${scoreTag}<br>${item.explain}<br><br>
        <button class="px-btn" onclick="nextFinalEvalQuestion()">${nextLabel}</button>
      </div>
    `;
  } else {
    if (tried.includes(chosen)) return;
    tried.push(chosen);
    const isFirstMistake = !STATE.evalFirstWrong[idx];
    STATE.evalFirstWrong[idx] = true;
    const wb = document.getElementById(`eval-opt-${chosen}`);
    if (wb) {
      wb.disabled = true;
      wb.classList.add('wrong');
    }
    AudioEngine.err();
    if (isFirstMistake) {
      recordMistake(`Eval #${idx + 1} (${item.topic})`, `Salah memilih opsi [${String.fromCharCode(65 + chosen)}]. ${item.explain}`);
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>KELIRU! (-${pen} Poin)</strong> Pilihan tersebut dikunci. Coba pilih opsi tepat lainnya (tidak dihitung salah lagi di soal ini).
        </div>
      `;
    } else {
      fb.innerHTML = `
        <div class="feedback-box err">
          <strong>MASIH KELIRU!</strong> (Tidak mengurangi nyawa/poin lagi). Pilih opsi tersisa yang tepat!
        </div>
      `;
    }
  }
}

function nextFinalEvalQuestion() {
  AudioEngine.blip();
  if (STATE.evalIdx + 1 < STATE.activeEvalQuestions.length) {
    STATE.evalIdx++;
    renderFinalEvalQuestion();
  } else {
    STATE.evalActive = false;
    document.getElementById('modal-eval').classList.remove('open');
    showFinalReport();
  }
}

/* --- FINAL REPORT CARD --- */
function showFinalReport() {
  clearInterval(STATE.timerInterval);
  STATE.started = false;
  STATE.evalActive = false;
  AudioEngine.ok();

  const diffObj = DIFFICULTIES[STATE.difficulty];
  const maxRef = Math.round(2350 * diffObj.mult);
  let rawPct = Math.min(100, Math.max(0, Math.round((STATE.score / maxRef) * 100)));
  if (STATE.mistakes.length > 0 && rawPct >= 100) {
    rawPct = Math.max(0, 100 - STATE.mistakes.length * 3);
  }
  let grade = 'D';
  if (rawPct >= 92) grade = 'S';
  else if (rawPct >= 80) grade = 'A';
  else if (rawPct >= 68) grade = 'B';
  else if (rawPct >= 55) grade = 'C';

  const prevHigh = parseInt(localStorage.getItem('cmd_rpg_highscore') || '0', 10);
  const isNewHigh = STATE.score > prevHigh;
  if (isNewHigh) {
    localStorage.setItem('cmd_rpg_highscore', String(STATE.score));
  }

  saveScoreToDatabase({
    nama: STATE.playerName,
    kelas: STATE.playerClass,
    difficulty: diffObj.name,
    skor: STATE.score,
    nilai: rawPct,
    predikat: grade,
    seed: STATE.seed
  });

  let mistakesHtml =
    '<p style="color:var(--phosphor);">Tidak ada kesalahan tercatat — eksekusi perintah sangat presisi!</p>';
  if (STATE.mistakes.length > 0) {
    mistakesHtml =
      '<ul style="margin-left:18px; font-size:12.5px; color:var(--amber);">' +
      STATE.mistakes
        .slice(0, 7)
        .map(m => `<li><strong>[Zona ${m.stage} - ${m.topic}]:</strong> ${m.detail}</li>`)
        .join('') +
      '</ul>';
  }

  const syncLabel = isBackendConfigured()
    ? '<span style="color:var(--phosphor);">[TERKIRIM OTOMATIS KE DATABASE KELAS]</span>'
    : '<span style="color:var(--cyan);">[TERSIMPAN DI LEADERBOARD LOKAL]</span>';

  window._lastReportMeta = { rawPct, grade, diffName: diffObj.name, mult: diffObj.mult };

  document.getElementById('report-body').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; border-bottom:2px solid var(--amber); padding-bottom:12px; margin-bottom:12px;">
      <div style="display:flex; gap:12px; align-items:center;">
        <div class="portrait-card cyan" style="padding:5px; min-width:74px;">
          <img src="assets/img/portrait_student.png" alt="Avatar Siswa" class="pixelated" style="width:58px; height:58px; margin-bottom:0;">
        </div>
        <div>
          <div style="font-size:13px; color:var(--text-main); font-weight:700;">PRAKTIKAN: ${STATE.playerName} (${STATE.playerClass})</div>
          <div style="font-size:12px; color:var(--cyan);">JALUR: ${diffObj.name} (${diffObj.mult}x) • SESI #${STATE.seed}</div>
          <div style="font-size:20px; font-weight:700; color:var(--phosphor);">TOTAL SKOR: ${STATE.score} ${isNewHigh ? '<span style="color:var(--amber); font-size:12px;">[REKOR SKOR BARU!]</span>' : ''}</div>
          <div style="font-size:11.5px; margin-top:2px;">${syncLabel}</div>
        </div>
      </div>
      <div style="text-align:center; border:3px solid var(--amber); padding:6px 16px; background:#140e00;">
        <div style="font-size:11px; color:var(--amber);">PREDIKAT</div>
        <div style="font-size:32px; font-weight:700; color:var(--phosphor);">${grade}</div>
        <div style="font-size:12px;">NILAI: ${rawPct}/100</div>
      </div>
    </div>

    <table class="retro-table">
      <thead>
        <tr>
          <th>Zona / Tahap</th>
          <th>Materi Utama (Dasar-Dasar PPLG)</th>
          <th>Perolehan Poin</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Zona 1</td><td>Konsep Dasar, Akses CMD, DIR &amp; Wildcard</td><td>${STATE.stageScores[0]} pts</td></tr>
        <tr><td>Zona 2</td><td>Setup Ruang Kerja Proyek &amp; Manajemen Berkas (CLI)</td><td>${STATE.stageScores[1]} pts</td></tr>
        <tr><td>Zona 3</td><td>Kustomisasi Variabel Lingkungan PROMPT</td><td>${STATE.stageScores[2]} pts</td></tr>
        <tr><td>Zona 4</td><td>Otomasi Skrip Batch (.BAT) &amp; Pemulihan Sistem</td><td>${STATE.stageScores[3]} pts</td></tr>
        <tr><td>Evaluasi Akhir</td><td>Tes Sumatif (${STATE.evalFirstCorrectCount}/${STATE.activeEvalQuestions.length} benar percobaan pertama)</td><td>${STATE.evalScore} pts</td></tr>
      </tbody>
    </table>

    <div class="bios-box">
      <strong style="color:var(--cyan);">CATATAN EVALUASI &amp; MATERI PERBAIKAN:</strong>
      <div style="margin-top:6px;">${mistakesHtml}</div>
    </div>

    <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
      <button class="px-btn" onclick="exportFinalReportTxt()">UNDUH BUKTI (.TXT)</button>
      <button class="px-btn amber" onclick="openLeaderboardModal()">PAPAN PERINGKAT</button>
      <button class="px-btn" onclick="startGame('${STATE.difficulty}', true)">MAIN LAGI (SOAL BARU)</button>
      <button class="px-btn cyan" onclick="returnToBoot()">MENU UTAMA</button>
    </div>
  `;

  document.getElementById('modal-report').classList.add('open');
}

function exportFinalReportTxt() {
  const meta = window._lastReportMeta || { rawPct: 0, grade: '-', diffName: '-', mult: 1 };
  const errLines =
    STATE.mistakes.length > 0
      ? STATE.mistakes.map((m, i) => `  ${i + 1}. [Zona ${m.stage} - ${m.topic}] ${m.detail}`).join('\n')
      : '  Tidak ada kesalahan tercatat.';
  const txt = [
    '====================================================',
    'RAPOR EVALUASI PRAKTIKUM CLI // X-PPLG LAB RETRO RPG',
    'SMK Negeri 2 Surakarta - Dasar-Dasar PPLG (Fase E)',
    '====================================================',
    `Nama Siswa   : ${STATE.playerName}`,
    `Kelas        : ${STATE.playerClass}`,
    `Jalur        : ${meta.diffName} (${meta.mult}x)`,
    `Seed Sesi    : #${STATE.seed}`,
    `Total Skor   : ${STATE.score}`,
    `Nilai / Pred : ${meta.rawPct}/100 (Predikat ${meta.grade})`,
    '----------------------------------------------------',
    `Zona 1 (Konsep, DIR & Wildcard) : ${STATE.stageScores[0]} pts`,
    `Zona 2 (Workspace Live CLI)     : ${STATE.stageScores[1]} pts`,
    `Zona 3 (Variabel PROMPT)        : ${STATE.stageScores[2]} pts`,
    `Zona 4 (.BAT & Pemulihan)       : ${STATE.stageScores[3]} pts`,
    `Evaluasi Akhir (${STATE.evalFirstCorrectCount}/${STATE.activeEvalQuestions.length} coba 1)    : ${STATE.evalScore} pts`,
    '----------------------------------------------------',
    'Catatan Evaluasi:',
    errLines,
    '===================================================='
  ].join('\n');

  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (STATE.playerName || 'siswa').replace(/[^a-z0-9_-]+/gi, '_');
  a.href = url;
  a.download = `Rapor_CMD_Lab_${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
