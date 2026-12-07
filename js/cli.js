/* ============================================================================
   AUTHENTIC WINDOWS DOS / CMD VIRTUAL SHELL (STAGE 2 & STAGE 4)
   Mendukung DIR (/W /B /O:-S /S), MD, CD, TREE [/F], TYPE, COPY, XCOPY, REN,
   DEL [*.*], RD [/S], ECHO + Redirection (> & >>), dan eksekusi skrip .BAT
   ============================================================================ */
const ALL_CMD_WORDS = [
  'DIR', 'CLS', 'VER', 'VOL', 'DATE', 'TIME', 'MD', 'MKDIR', 'CD', 'CD..',
  'TREE', 'TYPE', 'COPY', 'XCOPY', 'REN', 'RENAME', 'DEL', 'RD', 'RMDIR', 'ECHO', 'HELP',
  'ls', 'pwd', 'mkdir', 'cat', 'cp', 'mv', 'rm', 'clear'
];

function wildcardToRegex(pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i');
}

function getTabCandidates(fullLine) {
  const node = VFS.tree[VFS.cwd] || { dirs: [], files: {} };
  const fsEntries = [...node.dirs, ...Object.keys(node.files)];
  const parts = fullLine.split(/\s+/);

  if (parts.length <= 1) {
    const prefix = parts[0] || '';
    return ALL_CMD_WORDS.filter(w => w.toLowerCase().startsWith(prefix.toLowerCase()));
  }
  const cmdPart = parts.slice(0, -1).join(' ');
  const argPrefix = parts[parts.length - 1] || '';
  const matches = fsEntries.filter(name =>
    name.toLowerCase().startsWith(argPrefix.toLowerCase())
  );
  return matches.map(name => `${cmdPart} ${name}`);
}

function bindCLIInput(stageMode) {
  const inp = document.getElementById('cli-input');
  if (!inp) return;
  // Pulihkan log terminal sebelumnya saat terminal dibuka kembali
  const savedLog = STATE.cliLogs && STATE.cliLogs[stageMode];
  const out = document.getElementById('cli-output');
  if (out && Array.isArray(savedLog) && savedLog.length > 0) {
    savedLog.forEach(entry => {
      const span = document.createElement('div');
      span.style.color = entry.color || '#e8fff1';
      span.textContent = entry.text;
      out.appendChild(span);
    });
    out.scrollTop = out.scrollHeight;
  }
  // Tunda fokus satu frame agar penekanan tombol [F] pemicu interaksi tidak ikut tertulis ke input CLI
  inp.value = '';
  requestAnimationFrame(() => {
    const el = document.getElementById('cli-input');
    if (el) {
      el.value = '';
      el.focus();
    }
  });
  STATE.cliHistIdx = STATE.cliHistory.length;
  STATE.tabMatches = [];
  STATE.tabIdx = -1;
  STATE.lastTabPrefix = '';

  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      STATE.tabMatches = [];
      STATE.tabIdx = -1;
      submitCLI(stageMode);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (STATE.cliHistory.length > 0) {
        if (STATE.cliHistIdx > 0) STATE.cliHistIdx--;
        inp.value = STATE.cliHistory[STATE.cliHistIdx];
        if (!e.repeat) AudioEngine.history();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (STATE.cliHistory.length > 0) {
        if (STATE.cliHistIdx < STATE.cliHistory.length - 1) {
          STATE.cliHistIdx++;
          inp.value = STATE.cliHistory[STATE.cliHistIdx];
        } else {
          STATE.cliHistIdx = STATE.cliHistory.length;
          inp.value = '';
        }
        if (!e.repeat) AudioEngine.history();
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const cur = inp.value;
      if (cur !== STATE.lastTabPrefix || STATE.tabMatches.length === 0) {
        STATE.tabMatches = getTabCandidates(cur);
        STATE.tabIdx = -1;
      }
      if (STATE.tabMatches.length > 0) {
        STATE.tabIdx = (STATE.tabIdx + 1) % STATE.tabMatches.length;
        const completed = STATE.tabMatches[STATE.tabIdx];
        inp.value = completed;
        STATE.lastTabPrefix = completed;
        if (!e.repeat) AudioEngine.tab();
      }
    } else {
      STATE.tabMatches = [];
      STATE.tabIdx = -1;
      if (!e.repeat && !['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) {
        AudioEngine.key();
      }
    }
  });
}

function appendCLI(text, color = '#e8fff1', record = true) {
  const out = document.getElementById('cli-output');
  if (!out) return;
  const span = document.createElement('div');
  span.style.color = color;
  span.textContent = text;
  out.appendChild(span);
  out.scrollTop = out.scrollHeight;
  if (record && STATE.cliLogs && Array.isArray(STATE.cliLogs[STATE.stage])) {
    STATE.cliLogs[STATE.stage].push({ text, color });
  }
}

function resolvePath(target) {
  if (!target) return VFS.cwd;
  const clean = target.replace(/\//g, '\\').trim();
  if (clean === '..') {
    if (VFS.cwd.toUpperCase() === VFS.root.toUpperCase()) return VFS.cwd;
    const parts = VFS.cwd.split('\\');
    parts.pop();
    return parts.join('\\');
  }
  if (clean === '.' || clean === '') return VFS.cwd;
  if (/^[A-Za-z]:\\/.test(clean)) return clean;
  return `${VFS.cwd}\\${clean}`;
}

function buildTreeLines(path, prefix, showFiles) {
  const n = VFS.tree[path];
  if (!n) return [];
  const lines = [];
  if (showFiles) {
    Object.keys(n.files).forEach(fn => lines.push(`${prefix}│   ${fn}`));
  }
  n.dirs.forEach((d, idx) => {
    const isLast = idx === n.dirs.length - 1;
    lines.push(`${prefix}${isLast ? '└───' : '├───'}${d}`);
    const childPrefix = prefix + (isLast ? '    ' : '│   ');
    lines.push(...buildTreeLines(`${path}\\${d}`, childPrefix, showFiles));
  });
  return lines;
}

function copyDirRecursive(srcPath, dstPath) {
  const srcNode = VFS.tree[srcPath];
  if (!srcNode) return 0;
  if (!VFS.tree[dstPath]) {
    VFS.tree[dstPath] = { dirs: [], files: {} };
  }
  let count = 0;
  for (const [fn, content] of Object.entries(srcNode.files)) {
    VFS.tree[dstPath].files[fn] = content;
    count++;
  }
  for (const sub of srcNode.dirs) {
    if (!VFS.tree[dstPath].dirs.includes(sub)) {
      VFS.tree[dstPath].dirs.push(sub);
    }
    count += copyDirRecursive(`${srcPath}\\${sub}`, `${dstPath}\\${sub}`);
  }
  return count;
}

function evaluateStage2Completion() {
  const s = STATE.s2;
  refreshStage2ChecklistUI();
  const baseDone =
    s.step1_dir &&
    s.step2_md &&
    s.step3_entered &&
    s.step3_createdFile &&
    s.step3_returned &&
    s.step4_read &&
    s.step4_renamed &&
    s.step5_delTemp &&
    s.step5_emptiedDir &&
    s.step5_removedDir;

  const needsEnrich = STATE.difficulty === 'hard';
  const allDone = needsEnrich ? baseDone && s.step6_bonusEnrich : baseDone;

  if (allDone && !STATE.portalUnlocked) {
    STATE.portalUnlocked = true;
    const bonus = addScore(120);
    AudioEngine.ok();
    appendCLI(
      `\n=== SELURUH TAHAP ZONA 2 TUNTAS! (+${bonus} Bonus Poin) ===`,
      '#33ff66'
    );
    appendCLI('Tutup jendela terminal [ESC] dan masuk ke Portal CYAN di kanan!', '#18e6ff');
  }
}

function submitCLI(stageMode) {
  const inp = document.getElementById('cli-input');
  if (!inp) return;
  const raw = inp.value.trim();
  inp.value = '';
  if (!raw) return;

  STATE.cliHistory.push(raw);
  STATE.cliHistIdx = STATE.cliHistory.length;
  appendCLI(`${VFS.cwd}>${raw}`, '#ffffff');

  // Check output redirection (> atau >>)
  let redirMode = null;
  let redirFile = null;
  let cmdString = raw;
  const redirMatch = raw.match(/^(.*?)\s*(>>|>)\s*([^\s>]+)\s*$/);
  if (redirMatch) {
    cmdString = redirMatch[1].trim();
    redirMode = redirMatch[2];
    redirFile = redirMatch[3];
  }

  const tokens = cmdString.split(/\s+/);
  let cmd = tokens[0].toUpperCase();
  const args = tokens.slice(1);
  const diff = DIFFICULTIES[STATE.difficulty];
  const node = VFS.tree[VFS.cwd];

  const linuxAliases = {
    LS: { win: 'DIR', note: 'Di Windows CMD, perintah melihat isi direktori adalah DIR.' },
    PWD: { win: 'CD', note: 'Mengetik CD tanpa argumen di Windows CMD menampilkan path aktif.' },
    MKDIR: { win: 'MD', note: 'Windows CMD mendukung MKDIR maupun singkatan MD.' },
    CAT: { win: 'TYPE', note: 'Di Windows CMD, perintah membaca file teks adalah TYPE.' },
    CP: { win: 'COPY', note: 'Di Windows CMD, penyalinan file menggunakan COPY.' },
    MV: { win: 'REN', note: 'Di Windows CMD, mengubah nama file menggunakan REN.' },
    RM: { win: 'DEL', note: 'Di Windows CMD, hapus file dengan DEL (dan RD untuk folder kosong).' },
    CLEAR: { win: 'CLS', note: 'Di Windows CMD, bersihkan layar dengan CLS.' }
  };

  if (linuxAliases[cmd]) {
    appendCLI(`[PADANAN LINUX] "${tokens[0]}" dikenali! Catatan: ${linuxAliases[cmd].note}`, '#18e6ff');
    cmd = linuxAliases[cmd].win;
  }

  function writeOrPrint(outputText, color = '#e8fff1') {
    if (redirFile) {
      if (redirMode === '>>' && node.files[redirFile] !== undefined) {
        node.files[redirFile] += '\n' + outputText;
      } else {
        node.files[redirFile] = outputText;
      }
      appendCLI(`Output dialihkan ke "${redirFile}" (${redirMode}).`, '#33ff66');
    } else {
      appendCLI(outputText, color);
    }
  }

  if (cmd === 'CLS') {
    document.getElementById('cli-output').innerHTML = '';
    if (STATE.cliLogs && Array.isArray(STATE.cliLogs[STATE.stage])) {
      STATE.cliLogs[STATE.stage] = [];
    }
    return;
  }

  if (cmd === 'HELP') {
    if (diff.allowHelp === 'denied') {
      AudioEngine.err();
      appendCLI(
        'Access is denied.\n[MODE SYSADMIN]: Perintah HELP dinonaktifkan pada Jalur C!',
        '#ff4747'
      );
    } else if (diff.allowHelp === 'minimal') {
      appendCLI(
        'Commands: DIR, MD, CD, TREE, TYPE, COPY, XCOPY, REN, DEL, RD, ECHO, VER, VOL, CLS',
        '#ffb81c'
      );
    } else {
      appendCLI(
        'Perintah: DIR [/W|/B|/O:-S], MD, CD, CD .., TREE [/F], TYPE, COPY, XCOPY [/E], REN, DEL [*.*], RD [/S], ECHO, CLS',
        '#ffb81c'
      );
    }
    return;
  }

  if (cmd === 'VER') {
    writeOrPrint('\nMicrosoft Windows [Version 10.0.22631.4169]\n');
    return;
  }

  if (cmd === 'VOL') {
    writeOrPrint(' Volume in drive D is PPLG_SANDBOX\n Volume Serial Number is 2026-8A4F\n');
    return;
  }

  if (cmd === 'DATE') {
    writeOrPrint(
      args[0] && args[0].toUpperCase() === '/T'
        ? 'Sat 11/28/2026'
        : 'The current date is: Sat 11/28/2026 (Gunakan DATE /T)',
      '#ffb81c'
    );
    return;
  }

  if (cmd === 'TIME') {
    writeOrPrint(
      args[0] && args[0].toUpperCase() === '/T'
        ? '09:15 AM'
        : 'The current time is: 09:15:00.00 (Gunakan TIME /T)',
      '#ffb81c'
    );
    return;
  }

  if (cmd === 'ECHO') {
    const msg = args.join(' ');
    writeOrPrint(msg || 'ECHO is on.');
    return;
  }

  // Eksekusi berkas .BAT
  const batCandidate = Object.keys(node.files).find(
    f => f.toUpperCase() === cmd || f.toUpperCase() === `${cmd}.BAT`
  );
  if (batCandidate && batCandidate.toUpperCase().endsWith('.BAT')) {
    const scriptLines = node.files[batCandidate].split('\n');
    appendCLI(`[MENJALANKAN SKRIP BATCH: ${batCandidate}]`, '#18e6ff');
    for (const line of scriptLines) {
      const clean = line.trim();
      const upper = clean.toUpperCase();
      if (!clean || upper === '@ECHO OFF') continue;
      if (upper.startsWith('ECHO ')) {
        appendCLI(clean.slice(5), '#e8fff1');
      } else if (upper.startsWith('MD ') || upper.startsWith('MKDIR ')) {
        clean
          .split(/\s+/)
          .slice(1)
          .forEach(arg => createNestedDir(arg));
      } else if (upper.startsWith('COPY CONFIG.BAK CONFIG.INI')) {
        if (node.files['config.bak']) {
          node.files['config.ini'] = node.files['config.bak'];
          appendCLI('        1 file(s) copied.', '#33ff66');
          if (stageMode === 4) {
            STATE._s4Copied = true;
            checkStage4Completion();
          }
        }
      } else if (upper === 'PAUSE') {
        appendCLI('Tekan sembarang tombol untuk melanjutkan . . . [LANJUT OTOMATIS]', '#ffb81c');
      } else if (upper === 'EXIT') {
        appendCLI(`[SKRIP ${batCandidate} SELESAI]`, '#33ff66');
      }
    }
    return;
  }

  if (cmd === 'DIR') {
    const flags = args.filter(a => a.startsWith('/')).map(a => a.toUpperCase());
    const patArg = args.find(a => !a.startsWith('/'));
    const rx = patArg ? wildcardToRegex(patArg) : null;

    const dirsFiltered = rx ? node.dirs.filter(d => rx.test(d)) : [...node.dirs];
    let filesFiltered = Object.entries(node.files).filter(([fn]) => !rx || rx.test(fn));

    if (flags.includes('/O:-S')) {
      filesFiltered.sort((a, b) => b[1].length - a[1].length);
    }

    const lines = [` Volume in drive D is PPLG_SANDBOX\n Directory of ${VFS.cwd}\n`];
    if (flags.includes('/W')) {
      const list = [...dirsFiltered.map(d => `[${d}]`), ...filesFiltered.map(([fn]) => fn)];
      lines.push(list.join('    '));
    } else if (flags.includes('/B')) {
      [...dirsFiltered, ...filesFiltered.map(([fn]) => fn)].forEach(item => lines.push(item));
    } else {
      dirsFiltered.forEach(d => lines.push(`11/28/2026  09:15 AM    <DIR>          ${d}`));
      filesFiltered.forEach(([fn, content]) => {
        const sz = String(content.length * 16).padStart(14, ' ');
        lines.push(`11/28/2026  09:15 AM${sz} ${fn}`);
      });
    }
    writeOrPrint(lines.join('\n'), flags.includes('/W') ? '#33ff66' : '#e8fff1');

    if (stageMode === 2 && !STATE.s2.step1_dir) {
      if (diff.strictDirFlag && flags.length === 0) {
        appendCLI(
          '[PERINGATAN SYSADMIN]: Gunakan flag DIR seperti DIR /W atau DIR /O:-S untuk menuntaskan Tahap 1!',
          '#ffb81c'
        );
      } else {
        STATE.s2.step1_dir = true;
        const pts = addScore(60);
        AudioEngine.blip();
        appendCLI(`[TAHAP 1/5 SELESAI] (+${pts} Poin)`, '#33ff66');
        evaluateStage2Completion();
      }
    }
    return;
  }

  if (cmd === 'TREE') {
    const showFiles = args.some(a => a.toUpperCase() === '/F');
    const lines = [`Folder PATH listing for volume PPLG_SANDBOX`, VFS.cwd];
    lines.push(...buildTreeLines(VFS.cwd, '', showFiles));
    writeOrPrint(lines.join('\n'));
    if (stageMode === 2 && redirFile && !STATE.s2.step6_bonusEnrich) {
      STATE.s2.step6_bonusEnrich = true;
      const pts = addScore(100);
      appendCLI(`[PENGAYAAN JALUR C / SYSADMIN SELESAI] (+${pts} Poin)`, '#18e6ff');
      evaluateStage2Completion();
    }
    return;
  }

  function createNestedDir(rawPath) {
    const segments = rawPath.replace(/\//g, '\\').split('\\').filter(Boolean);
    let curPath = VFS.cwd;
    let firstTop = null;
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const curNode = VFS.tree[curPath];
      if (!curNode) break;
      const existing = curNode.dirs.find(d => d.toUpperCase() === seg.toUpperCase());
      if (existing) {
        if (i === 0 && segments.length === 1) {
          appendCLI(`A subdirectory or file ${existing} already exists.`, '#ffb81c');
          return null;
        }
        curPath = `${curPath}\\${existing}`;
      } else {
        curNode.dirs.push(seg);
        curPath = `${curPath}\\${seg}`;
        VFS.tree[curPath] = { dirs: [], files: {} };
        if (!firstTop) firstTop = seg;
      }
    }
    appendCLI(`Direktori "${rawPath}" berhasil dibuat.`, '#33ff66');
    return firstTop;
  }

  if (cmd === 'MD' || cmd === 'MKDIR') {
    if (!args[0]) {
      AudioEngine.err();
      appendCLI(
        `The syntax of the command is incorrect.\n[Penjelasan]: Contoh: MD ${STATE.activeS2Scenario ? STATE.activeS2Scenario.folderNew : 'AplikasiKasir'}`,
        '#ff4747'
      );
      return;
    }
    const createdNames = args.map(a => createNestedDir(a)).filter(Boolean);

    if (
      stageMode === 2 &&
      VFS.cwd.toUpperCase() === VFS.root.toUpperCase() &&
      createdNames.some(
        n => n.toUpperCase() === STATE.activeS2Scenario.folderNew.toUpperCase()
      ) &&
      !STATE.s2.step2_md
    ) {
      STATE.s2.step2_md = true;
      const pts = addScore(70);
      AudioEngine.blip();
      appendCLI(`[TAHAP 2/5 SELESAI] (+${pts} Poin)`, '#33ff66');
      evaluateStage2Completion();
    }
    return;
  }

  if (cmd === 'CD') {
    if (!args[0]) {
      appendCLI(VFS.cwd);
      return;
    }
    if (args[0] === '..') {
      const prevCwd = VFS.cwd;
      const parent = resolvePath('..');
      if (parent !== prevCwd) {
        VFS.cwd = parent;
        document.getElementById('cli-prompt-text').textContent = `${VFS.cwd}>`;
        if (
          stageMode === 2 &&
          prevCwd.toUpperCase() ===
            `${VFS.root}\\${STATE.activeS2Scenario.folderNew}`.toUpperCase() &&
          STATE.s2.step3_entered &&
          STATE.s2.step3_createdFile &&
          !STATE.s2.step3_returned
        ) {
          STATE.s2.step3_returned = true;
          const pts = addScore(80);
          AudioEngine.blip();
          appendCLI(`[TAHAP 3/5 SELESAI] (+${pts} Poin)`, '#33ff66');
          evaluateStage2Completion();
        }
      }
      return;
    }
    const targetDir = node.dirs.find(d => d.toUpperCase() === args[0].toUpperCase());
    if (targetDir) {
      VFS.cwd = `${VFS.cwd}\\${targetDir}`;
      document.getElementById('cli-prompt-text').textContent = `${VFS.cwd}>`;
      if (
        stageMode === 2 &&
        targetDir.toUpperCase() === STATE.activeS2Scenario.folderNew.toUpperCase() &&
        !STATE.s2.step3_entered
      ) {
        STATE.s2.step3_entered = true;
        refreshStage2ChecklistUI();
        appendCLI(
          `[PROGRES 1/3 Tahap 3]: Berhasil masuk ke ${targetDir}. Sekarang buat berkas ${STATE.activeS2Scenario.innerFile}!`,
          '#ffb81c'
        );
      }
    } else {
      AudioEngine.err();
      appendCLI(
        'The system cannot find the path specified.\n[Penjelasan]: Cek daftar folder dengan DIR.',
        '#ff4747'
      );
    }
    return;
  }

  if (cmd === 'TYPE') {
    if (!args[0]) {
      AudioEngine.err();
      appendCLI('The syntax of the command is incorrect.\n[Penjelasan]: Gunakan TYPE <nama_file>.', '#ff4747');
      return;
    }
    const foundFile = Object.keys(node.files).find(f => f.toUpperCase() === args[0].toUpperCase());
    if (foundFile) {
      appendCLI(`\n--- ISI BERKAS ${foundFile} ---\n${node.files[foundFile]}\n`, '#ffb81c');
      if (
        stageMode === 2 &&
        VFS.cwd.toUpperCase() === VFS.root.toUpperCase() &&
        foundFile.toLowerCase() === STATE.activeS2Scenario.readmeName.toLowerCase() &&
        !STATE.s2.step4_read
      ) {
        STATE.s2.step4_read = true;
        refreshStage2ChecklistUI();
        if (STATE.s2.step4_renamed) {
          const pts = addScore(80);
          appendCLI(`[TAHAP 4/5 SELESAI] (+${pts} Poin)`, '#33ff66');
        } else {
          appendCLI(
            `[PROGRES 1/2 Tahap 4]: Berkas dibaca! Sekarang ubah namanya menjadi ${STATE.activeS2Scenario.renamedTo}.`,
            '#ffb81c'
          );
        }
        evaluateStage2Completion();
      }
    } else {
      AudioEngine.err();
      appendCLI('The system cannot find the file specified.', '#ff4747');
    }
    return;
  }

  if (cmd === 'COPY') {
    if (args.length < 2) {
      AudioEngine.err();
      appendCLI('The syntax of the command is incorrect.\n[Penjelasan]: Format: COPY <sumber> <tujuan>.', '#ff4747');
      return;
    }
    if (args[0].toUpperCase() === 'NUL') {
      const newFn = args[1];
      node.files[newFn] = 'FILE_BARU';
      appendCLI('        1 file(s) copied.', '#33ff66');

      if (
        stageMode === 2 &&
        VFS.cwd.toUpperCase() ===
          `${VFS.root}\\${STATE.activeS2Scenario.folderNew}`.toUpperCase() &&
        newFn.toLowerCase() === STATE.activeS2Scenario.innerFile.toLowerCase() &&
        !STATE.s2.step3_createdFile
      ) {
        STATE.s2.step3_createdFile = true;
        refreshStage2ChecklistUI();
        appendCLI(
          `[PROGRES 2/3 Tahap 3]: Berkas ${newFn} dibuat! Kembali ke folder induk dengan CD ..`,
          '#ffb81c'
        );
        evaluateStage2Completion();
      }
      return;
    }
    const foundSrc = Object.keys(node.files).find(f => f.toUpperCase() === args[0].toUpperCase());
    if (!foundSrc) {
      AudioEngine.err();
      appendCLI('The system cannot find the file specified.', '#ff4747');
      return;
    }
    node.files[args[1]] = node.files[foundSrc];
    appendCLI('        1 file(s) copied.', '#33ff66');
    if (
      stageMode === 4 &&
      foundSrc.toLowerCase() === 'config.bak' &&
      args[1].toLowerCase() === 'config.ini'
    ) {
      STATE._s4Copied = true;
      checkStage4Completion();
    }
    return;
  }

  if (cmd === 'XCOPY') {
    const cleanArgs = args.filter(a => !a.startsWith('/'));
    if (cleanArgs.length < 2) {
      AudioEngine.err();
      appendCLI('Invalid number of parameters.\n[Contoh]: XCOPY AplikasiKasir Backup_App /E /I /Y', '#ff4747');
      return;
    }
    const srcName = node.dirs.find(d => d.toUpperCase() === cleanArgs[0].toUpperCase());
    if (!srcName) {
      AudioEngine.err();
      appendCLI(`File not found - ${cleanArgs[0]}`, '#ff4747');
      return;
    }
    const dstName = cleanArgs[1];
    if (!node.dirs.some(d => d.toUpperCase() === dstName.toUpperCase())) {
      node.dirs.push(dstName);
    }
    const copiedCount = copyDirRecursive(`${VFS.cwd}\\${srcName}`, `${VFS.cwd}\\${dstName}`);
    appendCLI(`${copiedCount} File(s) copied (beserta struktur subfolder).`, '#33ff66');
    if (stageMode === 2 && !STATE.s2.step6_bonusEnrich) {
      STATE.s2.step6_bonusEnrich = true;
      const pts = addScore(100);
      appendCLI(`[PENGAYAAN JALUR C / SYSADMIN SELESAI] (+${pts} Poin)`, '#18e6ff');
      evaluateStage2Completion();
    }
    return;
  }

  if (cmd === 'REN' || cmd === 'RENAME') {
    if (args.length < 2) {
      AudioEngine.err();
      appendCLI('The syntax of the command is incorrect.\n[Penjelasan]: Format: REN <nama_lama> <nama_baru>.', '#ff4747');
      return;
    }
    const foundSrc = Object.keys(node.files).find(f => f.toUpperCase() === args[0].toUpperCase());
    if (!foundSrc) {
      AudioEngine.err();
      appendCLI('The system cannot find the file specified.', '#ff4747');
      return;
    }
    node.files[args[1]] = node.files[foundSrc];
    delete node.files[foundSrc];
    appendCLI(`Berhasil mengubah nama "${foundSrc}" menjadi "${args[1]}".`, '#33ff66');
    if (
      stageMode === 2 &&
      VFS.cwd.toUpperCase() === VFS.root.toUpperCase() &&
      foundSrc.toLowerCase() === STATE.activeS2Scenario.readmeName.toLowerCase() &&
      args[1].toLowerCase() === STATE.activeS2Scenario.renamedTo.toLowerCase() &&
      !STATE.s2.step4_renamed
    ) {
      STATE.s2.step4_renamed = true;
      refreshStage2ChecklistUI();
      if (STATE.s2.step4_read) {
        const pts = addScore(80);
        appendCLI(`[TAHAP 4/5 SELESAI] (+${pts} Poin)`, '#33ff66');
      } else {
        appendCLI(
          '[PROGRES 1/2 Tahap 4]: Nama file diubah! Jangan lupa baca isinya dulu dengan TYPE.',
          '#ffb81c'
        );
      }
      evaluateStage2Completion();
    }
    return;
  }

  if (cmd === 'DEL' || cmd === 'ERASE') {
    if (!args[0]) {
      AudioEngine.err();
      appendCLI('The syntax of the command is incorrect.\n[Penjelasan]: Gunakan DEL <nama_file> atau DEL *.*.', '#ff4747');
      return;
    }
    const rx = wildcardToRegex(args[0]);
    const matchedFiles = Object.keys(node.files).filter(f => rx.test(f));

    if (matchedFiles.length === 0) {
      AudioEngine.err();
      appendCLI(`Could Not Find ${VFS.cwd}\\${args[0]}`, '#ff4747');
      return;
    }

    matchedFiles.forEach(fn => delete node.files[fn]);
    appendCLI(`Berhasil menghapus ${matchedFiles.length} berkas (${matchedFiles.join(', ')}).`, '#33ff66');

    if (stageMode === 2) {
      const sc = STATE.activeS2Scenario;
      if (
        VFS.cwd.toUpperCase() === VFS.root.toUpperCase() &&
        matchedFiles.some(f => f.toLowerCase() === sc.tempFile.toLowerCase())
      ) {
        STATE.s2.step5_delTemp = true;
      }
      const dirtyPath = `${VFS.root}\\${sc.dirtyDir}`;
      const dirtyNode = VFS.tree[dirtyPath];
      if (dirtyNode && Object.keys(dirtyNode.files).length === 0 && dirtyNode.dirs.length === 0) {
        STATE.s2.step5_emptiedDir = true;
      }
      refreshStage2ChecklistUI();
      evaluateStage2Completion();
    }
    return;
  }

  if (cmd === 'RD' || cmd === 'RMDIR') {
    const hasSlashS = args.some(a => a.toUpperCase() === '/S' || a.toUpperCase() === '/S/Q');
    const dirArg = args.find(a => !a.startsWith('/'));
    if (!dirArg) {
      AudioEngine.err();
      appendCLI('The syntax of the command is incorrect.', '#ff4747');
      return;
    }
    const dirIdx = node.dirs.findIndex(d => d.toUpperCase() === dirArg.toUpperCase());
    if (dirIdx === -1) {
      AudioEngine.err();
      appendCLI('The system cannot find the file specified.', '#ff4747');
      return;
    }
    const actualName = node.dirs[dirIdx];
    const subNode = VFS.tree[`${VFS.cwd}\\${actualName}`];
    const remFiles = subNode ? Object.keys(subNode.files) : [];
    const remDirs = subNode ? subNode.dirs : [];
    const isEmpty = remFiles.length === 0 && remDirs.length === 0;

    if (!isEmpty && !hasSlashS) {
      AudioEngine.err();
      recordMistake(
        'Perintah RD pada Folder Berisi',
        `Mencoba menghapus "${actualName}" yang masih berisi: ${[...remDirs, ...remFiles].join(', ')}.`
      );
      appendCLI(
        `The directory is not empty.\n[Penjelasan DOS]: Folder "${actualName}" masih berisi ${remFiles.length + remDirs.length} item (${[...remDirs, ...remFiles].join(', ')}). Kosongkan isi folder dulu sebelum memakai RD!`,
        '#ff4747'
      );
      return;
    }

    node.dirs.splice(dirIdx, 1);
    delete VFS.tree[`${VFS.cwd}\\${actualName}`];
    appendCLI(`Direktori "${actualName}" berhasil dihapus.`, '#33ff66');

    if (
      stageMode === 2 &&
      actualName.toUpperCase() === STATE.activeS2Scenario.dirtyDir.toUpperCase()
    ) {
      STATE.s2.step5_emptiedDir = true;
      STATE.s2.step5_removedDir = true;
      const pts = addScore(100);
      appendCLI(`[TAHAP 5/5 SELESAI] (+${pts} Poin)`, '#33ff66');
      evaluateStage2Completion();
    }
    if (stageMode === 4 && actualName.toUpperCase() === 'CACHE_RUSAK') {
      STATE._s4RdDone = true;
      checkStage4Completion();
    }
    return;
  }

  AudioEngine.err();
  recordMistake(`Perintah Tidak Dikenal (${tokens[0]})`, `Mengetik "${tokens[0]}".`);
  appendCLI(
    `'${tokens[0]}' is not recognized as an internal or external command,\noperable program or batch file.`,
    '#ff4747'
  );
}
