/* ============================================================================
   GAME STATE & VIRTUAL FILE SYSTEM (SANDBOX D:\Lab_DOS_KelompokX)
   ============================================================================ */
const STATE = {
  playerName: '',
  playerClass: '',
  started: false,
  paused: false,
  modalOpen: false,
  seed: 0,
  runCount: 0,
  difficulty: 'easy',
  pendingDifficulty: 'easy',
  materiTabsRead: [true, false, false, false],
  materiActiveTab: 0,
  stage: 1,
  score: 0,
  stageScores: [0, 0, 0, 0],
  mistakes: [],
  mistakeCount: 0,
  timer: 0,
  timerInterval: null,
  player: { x: 80, y: 240, w: 32, h: 32, dir: 'right', frame: 0, animTick: 0, speed: 165 },
  keys: {},
  joy: { active: false, dx: 0, dy: 0 },
  analogMode: 'auto',
  interactTarget: null,
  activeS1Questions: [],
  activeS2Scenario: null,
  activeS3Challenges: [],
  activeEvalQuestions: [],
  evalActive: false,
  evalIdx: 0,
  evalScore: 0,
  evalFirstCorrectCount: 0,
  evalFirstWrong: [],
  evalTriedWrong: [],
  evalSolved: [],
  s1Solved: [false, false, false, false],
  s1FirstWrong: [false, false, false, false],
  s1TriedWrong: [[], [], [], []],
  s2: {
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
  },
  s3Step: 0,
  s4DiagDone: false,
  s4DiagFirstWrong: false,
  s4DiagTriedWrong: [],
  s4CliDone: false,
  _s4Copied: false,
  _s4RdDone: false,
  portalUnlocked: false,
  cliLogs: { 2: [], 4: [] },
  cliHistory: [],
  cliHistIdx: -1,
  tabMatches: [],
  tabIdx: -1,
  lastTabPrefix: ''
};

let VFS = {};

function generateRunSeedData() {
  STATE.runCount++;
  STATE.seed = Math.floor(1000 + Math.random() * 9000);
  const z1Bank = (typeof ACTIVE_QUESTION_BANK !== 'undefined' && ACTIVE_QUESTION_BANK.length)
    ? ACTIVE_QUESTION_BANK
    : QUESTION_BANK;
  const evalBank = (typeof ACTIVE_FINAL_EVAL !== 'undefined' && ACTIVE_FINAL_EVAL.length)
    ? ACTIVE_FINAL_EVAL
    : FINAL_EVAL_BANK;

  STATE.activeS1Questions = shuffleArray(z1Bank)
    .slice(0, 4)
    .map((item, idx) => {
      const correctText = item.opts[item.ans];
      const shuffledOpts = shuffleArray(item.opts);
      return {
        pcName: `PC-PPLG-0${idx + 1} // ${item.topic}`,
        q: item.q,
        opts: shuffledOpts,
        ans: shuffledOpts.indexOf(correctText),
        explain: item.explain
      };
    });

  STATE.activeEvalQuestions = shuffleArray(evalBank)
    .slice(0, 10)
    .map((item, idx) => {
      const correctText = item.opts[item.ans];
      const shuffledOpts = shuffleArray(item.opts);
      return {
        num: idx + 1,
        topic: item.topic,
        q: item.q,
        opts: shuffledOpts,
        ans: shuffledOpts.indexOf(correctText),
        explain: item.explain
      };
    });
  STATE.evalIdx = 0;
  STATE.evalScore = 0;
  STATE.evalFirstCorrectCount = 0;
  STATE.evalFirstWrong = Array(STATE.activeEvalQuestions.length).fill(false);
  STATE.evalTriedWrong = Array.from({ length: STATE.activeEvalQuestions.length }, () => []);
  STATE.evalSolved = Array(STATE.activeEvalQuestions.length).fill(false);

  // Sesi pertama memakai skenario utama Modul Ajar ("AplikasiKasir"); replay merotasi skenario
  if (STATE.runCount === 1) {
    STATE.activeS2Scenario = STAGE2_SCENARIOS[0];
  } else {
    STATE.activeS2Scenario = shuffleArray(STAGE2_SCENARIOS)[0];
  }

  STATE.activeS3Challenges = shuffleArray(STAGE3_POOL).map((ch, i) => ({
    ...ch,
    title: `TANTANGAN PROMPT ${i + 1}/3 // ${ch.title}`
  }));
}

function resetVFS(stageNum) {
  STATE.tabMatches = [];
  STATE.tabIdx = -1;
  STATE.lastTabPrefix = '';
  if (stageNum === 2) {
    const sc = STATE.activeS2Scenario;
    VFS = {
      root: 'D:\\Lab_DOS_KelompokX',
      cwd: 'D:\\Lab_DOS_KelompokX',
      tree: {
        'D:\\Lab_DOS_KelompokX': {
          dirs: [sc.dirtyDir, 'DOKUMEN'],
          files: {
            [sc.readmeName]: `PORT=8080\nAPP=${sc.folderNew}\nSEED=#${STATE.seed}`,
            [sc.tempFile]: 'TEMP_BUILD_CACHE_001'
          }
        },
        [`D:\\Lab_DOS_KelompokX\\${sc.dirtyDir}`]: {
          dirs: [],
          files: {
            'dump1.tmp': 'STALE_CACHE_01',
            'dump2.tmp': 'STALE_CACHE_02'
          }
        },
        'D:\\Lab_DOS_KelompokX\\DOKUMEN': {
          dirs: [],
          files: {
            'catatan_pplg.txt': 'Struktur direktori rapi mengikuti prinsip 5R.'
          }
        }
      }
    };
  } else if (stageNum === 4) {
    VFS = {
      root: 'D:\\ServerLab_AplikasiKasir',
      cwd: 'D:\\ServerLab_AplikasiKasir',
      tree: {
        'D:\\ServerLab_AplikasiKasir': {
          dirs: ['BACKUP', 'CACHE_RUSAK'],
          files: {
            'setup_proyek.bat':
              '@ECHO OFF\nECHO Menyiapkan workspace AplikasiKasir...\nCOPY config.bak config.ini\nPAUSE\nEXIT',
            'config.bak': 'APP_ENV=production\nPORT=8080\nSTATUS=OK',
            'error.log': 'WARNING: config.ini hilang & CACHE_RUSAK penuh!'
          }
        },
        'D:\\ServerLab_AplikasiKasir\\BACKUP': {
          dirs: [],
          files: {
            'info.txt': 'Cadangan konfigurasi tersedia.'
          }
        },
        'D:\\ServerLab_AplikasiKasir\\CACHE_RUSAK': {
          dirs: [],
          files: {
            'dump01.tmp': 'STALE_CACHE_BLOCK',
            'dump02.tmp': 'CORRUPT_INDEX'
          }
        }
      }
    };
  }
}
