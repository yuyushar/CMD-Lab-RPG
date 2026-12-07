/* ============================================================================
   CONFIG & DIFFICULTY TIERS (SELARAS MODUL AJAR X PPLG)
   ============================================================================ */
const BACKEND_CONFIG = {
  APPS_SCRIPT_WEB_APP_URL:
    'https://script.google.com/macros/s/AKfycbwwHS8arnpdtNEanjicbC06ygal0JAzWkMJk3n5XJlNdmeJWXnrJDc0GVAYBZtYqvW9fw/exec',
  AUTO_SYNC: true
};

function isBackendConfigured() {
  const url = (BACKEND_CONFIG.APPS_SCRIPT_WEB_APP_URL || '').trim();
  return BACKEND_CONFIG.AUTO_SYNC && url.startsWith('https://script.google.com/');
}

const TOTAL_STAGES = 4;

const DIFFICULTIES = {
  easy: {
    name: 'TRAINEE',
    mult: 1.0,
    timePerStage: 0,
    maxMistakes: 999,
    penalty: 10,
    showFullHint: true,
    allowHelp: 'full',
    strictDirFlag: false
  },
  normal: {
    name: 'TECHNICIAN',
    mult: 1.5,
    timePerStage: 150,
    maxMistakes: 8,
    penalty: 20,
    showFullHint: false,
    allowHelp: 'minimal',
    strictDirFlag: false
  },
  hard: {
    name: 'SYSADMIN',
    mult: 2.25,
    timePerStage: 75,
    maxMistakes: 3,
    penalty: 35,
    showFullHint: false,
    allowHelp: 'denied',
    strictDirFlag: true
  }
};
