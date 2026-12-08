/* ============================================================================
   MAIN ENTRY: GUIDE/PAUSE, KEYBOARD ([F] INTERACT), CLICK & TOUCH JOYSTICK
   ============================================================================ */
function syncPauseKamusVisibility() {
  const hideKamus = STATE.started && STATE.difficulty === 'hard';
  const wrap = document.getElementById('pause-kamus-wrap');
  const lockMsg = document.getElementById('pause-sysadmin-lock');
  if (wrap) wrap.style.display = hideKamus ? 'none' : '';
  if (lockMsg) lockMsg.style.display = hideKamus ? 'block' : 'none';
}

function openGuideModal() {
  AudioEngine.unlockAndStartBGM();
  AudioEngine.blip();
  if (STATE.started) STATE.paused = true;
  document.getElementById('pause-actions').style.display = STATE.started ? 'flex' : 'none';
  syncPauseKamusVisibility();
  document.getElementById('modal-pause').classList.add('open');
}

function openPauseMenu() {
  if (!STATE.started) return;
  STATE.paused = true;
  AudioEngine.blip();
  document.getElementById('pause-actions').style.display = 'flex';
  syncPauseKamusVisibility();
  document.getElementById('modal-pause').classList.add('open');
}

function closePauseMenu() {
  if (
    STATE.started &&
    !STATE.modalOpen &&
    !document.getElementById('modal-zone-tut').classList.contains('open')
  ) {
    STATE.paused = false;
  }
  document.getElementById('modal-pause').classList.remove('open');
}

window.addEventListener('keydown', e => {
  if (document.getElementById('modal-alert').classList.contains('open')) {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      closeRetroAlert();
    }
    return;
  }
  if (e.code === 'Escape') {
    if (document.getElementById('modal-eval').classList.contains('open')) return;
    if (document.getElementById('modal-leaderboard').classList.contains('open')) closeLeaderboardModal();
    else if (document.getElementById('modal-materi').classList.contains('open')) backToBootFromMateri();
    else if (document.getElementById('modal-zone-tut').classList.contains('open')) closeZoneTutorial();
    else if (STATE.modalOpen) closeInteractModal();
    else if (document.getElementById('modal-pause').classList.contains('open')) closePauseMenu();
    else if (STATE.started) openPauseMenu();
    return;
  }
  if (STATE.modalOpen || STATE.paused || !STATE.started) return;

  if (!e.repeat) {
    STATE.keys[e.code] = true;
    // Tombol interaksi utama: F (bersama Space / Enter sebagai alternatif aksesibel)
    if (e.code === 'KeyF' || e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      triggerInteract();
    }
  }
});

window.addEventListener('keyup', e => {
  STATE.keys[e.code] = false;
});

window.addEventListener('blur', () => {
  STATE.keys = {};
});

const touchControls = document.getElementById('touch-controls');
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');

function updateAnalogVisibility() {
  const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isCompactScreen = window.innerWidth <= 900;
  // Di laptop/desktop (pointer fine & layar > 900px), OTOMATIS menyembunyikan kontrol sentuh agar keyboard WASD + [F] leluasa
  const autoShouldShow = isCoarsePointer || (hasTouch && isCompactScreen);
  const show = STATE.analogMode === 'on' || (STATE.analogMode === 'auto' && autoShouldShow);
  touchControls.classList.toggle('active', show);
  const keyStrip = document.getElementById('keybind-strip');
  if (keyStrip) {
    keyStrip.style.display = show ? 'none' : '';
  }
  const modeLabels = { auto: 'OTOMATIS', on: 'NYALA', off: 'MATI' };
  document.getElementById('btn-analog-toggle').textContent = `KONTROL: ${modeLabels[STATE.analogMode] || 'OTOMATIS'}`;
}

window.addEventListener('resize', updateAnalogVisibility);

function toggleAnalog() {
  if (STATE.analogMode === 'auto') STATE.analogMode = 'on';
  else if (STATE.analogMode === 'on') STATE.analogMode = 'off';
  else STATE.analogMode = 'auto';
  updateAnalogVisibility();
}

function handleJoyMove(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const maxR = 38;
  let dx = clientX - centerX;
  let dy = clientY - centerY;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  STATE.joy.active = true;
  STATE.joy.dx = dx / maxR;
  STATE.joy.dy = dy / maxR;
}

function resetJoy() {
  STATE.joy.active = false;
  STATE.joy.dx = 0;
  STATE.joy.dy = 0;
  joyKnob.style.transform = 'translate(0px, 0px)';
}

joyZone.addEventListener(
  'touchstart',
  e => {
    e.preventDefault();
    handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
  },
  { passive: false }
);

joyZone.addEventListener(
  'touchmove',
  e => {
    e.preventDefault();
    handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
  },
  { passive: false }
);

joyZone.addEventListener('touchend', resetJoy);
joyZone.addEventListener('touchcancel', resetJoy);

let mouseJoyDown = false;
joyZone.addEventListener('mousedown', e => {
  mouseJoyDown = true;
  handleJoyMove(e.clientX, e.clientY);
});
window.addEventListener('mousemove', e => {
  if (mouseJoyDown) handleJoyMove(e.clientX, e.clientY);
});
window.addEventListener('mouseup', () => {
  if (mouseJoyDown) {
    mouseJoyDown = false;
    resetJoy();
  }
});

let lastFrameTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  updateGame(dt);
  renderGame(now);
  requestAnimationFrame(gameLoop);
}

// Init Boot UI
document.getElementById('boot-highscore').textContent = localStorage.getItem('cmd_rpg_highscore') || '0';
document.getElementById('input-player-name').value = localStorage.getItem('cmd_rpg_player_name') || '';
document.getElementById('input-player-class').value = localStorage.getItem('cmd_rpg_player_class') || '';
updateAnalogVisibility();
loadQuestionsBank();
requestAnimationFrame(gameLoop);
