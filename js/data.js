/* ============================================================================
   CURRICULUM DATA: ZONES, QUESTION BANK, SANDBOX SCENARIOS & PROMPT PUZZLES
   Selaras dengan Modul Ajar Dasar-Dasar PPLG Kelas X (DOS / CMD)
   ============================================================================ */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ZONE_TUTORIALS = {
  1: {
    title: 'ZONA 1 // KONSEP DASAR & EKSPLORASI CMD',
    desc: 'Selamat datang di Laboratorium Dasar-Dasar PPLG SMK Negeri 2 Surakarta!',
    bullets: [
      'Gunakan tombol <code>WASD</code> / <code>Panah</code> untuk berjalan mendekati ke-4 unit <strong>PC Workstation</strong> yang bertanda <code>PC</code>, lalu tekan <code>F</code> / <code>Space</code>.',
      'Pecahkan kasus seputar akses Windows CMD (<code>Win + R &rarr; cmd</code>), perintah internal vs eksternal, flag <code>DIR</code>, serta wildcard (<code>*</code> &amp; <code>?</code>).',
      'Butuh petunjuk konsep? Berjalanlah ke <strong>NPC Kak Raka (Aslab PPLG)</strong> di sisi kiri ruangan lalu tekan <code>F</code>.'
    ]
  },
  2: {
    title: 'ZONA 2 // SETUP RUANG KERJA PROYEK VIA CLI',
    desc: 'Saatnya menyiapkan struktur ruang kerja proyek aplikasi di folder aman <code>D:\\Lab_DOS_KelompokX</code> tanpa mouse!',
    bullets: [
      'Kerjakan misi secara <strong>bertahap</strong>. Pantau indikator <code>[PROSES]</code> hingga berubah hijau <code>[OK]</code>.',
      '<strong>Aturan DOS Otentik:</strong> Perintah <code>RD &lt;folder&gt;</code> hanya bisa menghapus folder yang <strong>benar-benar kosong</strong>. Masuk ke folder sampah dan jalankan <code>DEL *.*</code> sebelum menjalankan <code>RD</code>!',
      'Gunakan tombol <code>Tab</code> untuk pelengkapan otomatis dan <code>Panah Atas/Bawah</code> untuk riwayat perintah.'
    ]
  },
  3: {
    title: 'ZONA 3 // KUSTOMISASI VARIABEL PROMPT',
    desc: 'Atur tampilan prompt konsol pengembang memakai kode variabel lingkungan Windows CMD.',
    bullets: [
      'Susun token kode seperti <code>$P</code> (path aktif), <code>$G</code> (<code>&gt;</code>), <code>$D</code> (tanggal), <code>$T</code> (waktu), <code>$_</code> (baris baru), <code>$V</code> (versi OS), dan <code>$$</code> (simbol <code>$</code>).',
      'Cocokkan hasil pada kotak <strong>Pratinjau Keluaran Konsol</strong> hingga sama persis dengan target yang diminta.'
    ]
  },
  4: {
    title: 'ZONA 4 // OTOMASI SKRIP BATCH (.BAT) & PEMULIHAN SISTEM',
    desc: 'Tantangan puncak: periksa skrip otomasi <code>setup_proyek.bat</code> dan pulihkan ruang kerja server!',
    bullets: [
      '<strong>Tahap 1:</strong> Audit kesalahan pada skrip <code>setup_proyek.bat</code> (fungsi <code>@ECHO OFF</code>, <code>PAUSE</code>, dan <code>EXIT</code>).',
      '<strong>Tahap 2:</strong> Eksekusi perintah pemulihan berkas konfigurasi dan pembersihan direktori <code>CACHE_RUSAK</code> langsung di terminal, lalu lanjutkan ke Evaluasi Akhir.'
    ]
  }
};

const QUESTION_BANK = [
  {
    topic: 'AKSES & PERINTAH INTERNAL VS EKSTERNAL',
    q: 'Untuk membuka Windows Command Prompt via kotak dialog Run, siswa menekan Win + R lalu mengetik "cmd". Manakah perbedaan yang tepat antara perintah internal dan eksternal?',
    opts: [
      'Perintah internal (DIR, CLS, CD, COPY, TYPE, MD) menyatu di dalam cmd.exe; perintah eksternal (TREE, XCOPY, CHKDSK) berupa file program terpisah (.exe/.com).',
      'Perintah internal hanya bisa dijalankan saat mode Administrator; perintah eksternal hanya berjalan di drive C:.',
      'Perintah internal hanya berjalan di Linux Bash; di Windows semua perintah berakhiran .bat.',
      'Perintah eksternal otomatis menghapus folder aktif setiap kali selesai dieksekusi.'
    ],
    ans: 0,
    explain: 'Perintah internal tertanam langsung di interpreter cmd.exe, sedangkan perintah eksternal disimpan sebagai executable terpisah pada sistem Windows.'
  },
  {
    topic: '5 FUNGSI UTAMA OS BERBASIS TEKS',
    q: 'Sebagai calon junior developer PPLG, manakah yang merangkum fungsi utama pengoperasian sistem berbasis teks (CLI) di dunia kerja?',
    opts: [
      'Manajemen berkas/direktori, eksekusi program & skrip otomasi (.BAT), konfigurasi lingkungan, pemeliharaan sistem, dan diagnostik cepat.',
      'Mengganti seluruh software desain grafis untuk merender model 3D beresolusi tinggi.',
      'Mematikan sistem berkas permanen agar seluruh proyek hanya hidup sementara di RAM.',
      'Menutup akses terhadap variabel lingkungan dan riwayat versi kode.'
    ],
    ans: 0,
    explain: 'CLI dipakai programmer modern (Git, Node/Python CLI, server Linux, batch automation) karena ringan, presisi, dan mudah diotomasi.'
  },
  {
    topic: 'PARAMETER PERINTAH DIR',
    q: 'Saat meninjau isi folder AplikasiKasir\\src, kamu ingin melihat daftar secara melebar (multi-kolom) atau mengurutkan berkas dari ukuran TERBESAR ke terkecil. Perintah mana yang tepat?',
    opts: [
      'DIR /W untuk tampilan melebar (wide), dan DIR /O:-S untuk mengurutkan ukuran dari terbesar ke terkecil.',
      'DIR /P untuk tampilan melebar, dan DIR /O:N untuk mengurutkan ukuran terbesar.',
      'DIR /B untuk menampilkan file tersembunyi, dan DIR /S untuk menghapus subdirektori.',
      'DIR /A untuk tampilan per halaman, dan DIR /O:D untuk mengurutkan nama terbalik.'
    ],
    ans: 0,
    explain: 'DIR /W menampilkan daftar secara horizontal melebar (/W = wide), sedangkan /O:-S mengurutkan berdasarkan size (S) secara menurun (-).'
  },
  {
    topic: 'WILDCARD * DAN ?',
    q: 'Di folder src\\ terdapat berkas: modul1.js, modul2.js, modul10.js, dan index.js. Perintah manakah yang HANYA cocok dengan modul1.js dan modul2.js?',
    opts: [
      'DIR modul?.js',
      'DIR modul*.js',
      'DIR *.js',
      'DIR ?modul.js'
    ],
    ans: 0,
    explain: 'Wildcard "?" mewakili tepat 1 karakter, sehingga modul?.js cocok dengan modul1.js & modul2.js tanpa menjaring modul10.js.'
  },
  {
    topic: 'SYARAT PENGHAPUSAN FOLDER (RD)',
    q: 'Mengapa perintah RD cache_lama ditolak dengan pesan "The directory is not empty", dan bagaimana prosedur penyelesaiannya di Windows CMD?',
    opts: [
      'RD standar mewajibkan folder kosong total. Masuk ke folder lalu jalankan DEL *.* sebelum RD, atau gunakan RD /S untuk menghapus beserta seluruh isinya.',
      'Perintah RD hanya menghapus berkas tunggal; gunakan TYPE /S untuk menghapus direktori.',
      'Pesan tersebut berarti nama folder wajib ditulis menggunakan tanda garis miring (/).',
      'Ketik CLS terlebih dahulu agar isi folder otomatis terhapus.'
    ],
    ans: 0,
    explain: 'RD/RMDIR standar mencegah penghapusan tak sengaja pada folder berisi. Kosongkan isi folder dulu atau gunakan /S dengan penuh kesadaran.'
  },
  {
    topic: 'SKRIP BATCH (.BAT) & K3LH',
    q: 'Pada skrip otomasi setup_proyek.bat, mengapa programmer menulis @ECHO OFF di baris pertama dan PAUSE sebelum EXIT di bagian akhir?',
    opts: [
      '@ECHO OFF menyembunyikan baris perintah mentah agar output bersih, dan PAUSE menahan layar konsol agar hasil eksekusi sempat dibaca user.',
      '@ECHO OFF mematikan PC otomatis setelah selesai, dan PAUSE menghapus isi folder backup.',
      '@ECHO OFF mengubah berkas .BAT menjadi .PDF secara otomatis.',
      'PAUSE mengulang perintah di baris pertama secara terus-menerus.'
    ],
    ans: 0,
    explain: '@ECHO OFF membuat tampilan log rapi tanpa echo perintah berulang, sedangkan PAUSE memberi jeda agar pengguna dapat memverifikasi hasil eksekusi.'
  },
  {
    topic: 'NAVIGASI PATH RELATIF (CD ..)',
    q: 'Kamu sedang berada di D:\\Lab_DOS_Kelompok3\\AplikasiKasir\\src lalu menjalankan perintah CD .. dan dilanjutkan DIR. Direktori manakah yang sedang ditampilkan isinya?',
    opts: [
      'D:\\Lab_DOS_Kelompok3\\AplikasiKasir',
      'D:\\Lab_DOS_Kelompok3',
      'D:\\',
      'C:\\Windows\\System32'
    ],
    ans: 0,
    explain: 'Simbol dua titik (..) merujuk ke satu tingkat direktori induk di atas posisi aktif (parent directory).'
  },
  {
    topic: 'PADANAN LINTAS OS (CMD VS LINUX)',
    q: 'Saat bekerja di server Linux setelah terbiasa memakai Windows CMD, padanan perintah yang tepat untuk DIR dan TYPE adalah...',
    opts: [
      'DIR = ls, dan TYPE = cat',
      'DIR = pwd, dan TYPE = mkdir',
      'DIR = cd, dan TYPE = cp',
      'DIR = clear, dan TYPE = rm'
    ],
    ans: 0,
    explain: 'Di Linux/macOS Bash, ls menampilkan isi direktori (sepadan DIR) dan cat menampilkan isi berkas teks (sepadan TYPE).'
  },
  {
    topic: 'REDIRECTION OUTPUT (> VS >>)',
    q: 'Apa perbedaan perintah TREE /F > laporan.txt dengan TREE /F >> laporan.txt di Windows Command Prompt?',
    opts: [
      'Tanda > membuat/menimpa penuh isi laporan.txt, sedangkan >> menambahkan output baru ke baris paling bawah tanpa menghapus isi lama.',
      'Tanda > menghapus file laporan.txt, sedangkan >> memindahkannya ke Recycle Bin.',
      'Keduanya hanya mencetak output ke layar monitor tanpa menyentuh file.',
      'Tanda > khusus untuk Linux, sedangkan >> khusus untuk drive A:.'
    ],
    ans: 0,
    explain: 'Operator > melakukan overwrite (timpa), sedangkan >> melakukan append (tambah di akhir berkas).'
  },
  {
    topic: 'KESELAMATAN KERJA SANDBOX (K3LH)',
    q: 'Mengapa instruksi praktikum mewajibkan perintah DEL dan RD hanya dijalankan di dalam folder sandbox seperti D:\\Lab_DOS_KelompokX?',
    opts: [
      'Karena penghapusan melalui CMD (DEL/RD) bersifat permanen tanpa melewati Recycle Bin, sehingga salah path dapat merusak berkas sistem atau data penting.',
      'Karena perintah DEL dan RD tidak bisa berfungsi di drive selain D:.',
      'Agar Windows Explorer otomatis menutup semua jendela aplikasi.',
      'Karena folder sandbox otomatis mengompres semua file menjadi ZIP.'
    ],
    ans: 0,
    explain: 'Berbeda dari GUI File Explorer, penghapusan CLI melewati Recycle Bin sehingga isolasi sandbox mencegah kehilangan data kritis.'
  }
];

const FINAL_EVAL_BANK = [
  {
    topic: 'TP 1 // KONSEP CLI & AKSES',
    q: 'Manakah kombinasi tombol paling efisien untuk membuka jendela Run lalu menjalankan Windows Command Prompt?',
    opts: [
      'Win + R -> ketik cmd -> Enter',
      'Ctrl + Alt + Del -> ketik dos -> Enter',
      'Alt + F4 -> ketik terminal -> Space',
      'Win + L -> ketik run -> Tab'
    ],
    ans: 0,
    explain: 'Win + R membuka kotak dialog Run Windows, lalu mengetik "cmd" dan menekan Enter langsung meluncurkan cmd.exe.'
  },
  {
    topic: 'TP 1 // INTERNAL VS EKSTERNAL',
    q: 'Di antara pasangan perintah berikut, manakah yang seluruhnya tergolong perintah EKSTERNAL pada Windows CMD?',
    opts: [
      'TREE, XCOPY, ATTRIB',
      'DIR, CLS, CD',
      'MD, REN, TYPE',
      'COPY, DEL, PROMPT'
    ],
    ans: 0,
    explain: 'TREE, XCOPY, dan ATTRIB berada sebagai file program terpisah (.exe/.com) di System32, sedangkan DIR, CLS, CD, MD, REN, TYPE, COPY, DEL, PROMPT adalah internal.'
  },
  {
    topic: 'TP 2 // PARAMETER DIR',
    q: 'Kamu ingin memeriksa nama file saja secara ringkas tanpa detail tanggal dan ukuran agar mudah disalin ke dokumentasi. Flag DIR mana yang paling cocok?',
    opts: [
      'DIR /B (Bare format)',
      'DIR /O:-S',
      'DIR /P',
      'DIR /T'
    ],
    ans: 0,
    explain: 'DIR /B menampilkan daftar nama berkas/folder polos (bare format) tanpa header, ringkasan ukuran, ataupun tanggal.'
  },
  {
    topic: 'TP 2 // WILDCARD PRESISI',
    q: 'Di folder config\\ ada file: db1.ini, db2.ini, db12.ini, dan db_prod.ini. Perintah manakah yang HANYA menampilkan db1.ini dan db2.ini?',
    opts: [
      'DIR db?.ini',
      'DIR db*.ini',
      'DIR *db.ini',
      'DIR db??.ini'
    ],
    ans: 0,
    explain: 'Satu tanda tanya (?) mewakili tepat satu karakter, sehingga db?.ini hanya cocok untuk db1.ini dan db2.ini.'
  },
  {
    topic: 'TP 2 // NAVIGASI RELATIF',
    q: 'Jika posisi prompt aktif adalah D:\\Lab_DOS_Kelompok1\\AplikasiKasir\\src\\pages> dan kamu mengetik CD ..\\.. lalu Enter, di folder mana posisi barumu?',
    opts: [
      'D:\\Lab_DOS_Kelompok1\\AplikasiKasir',
      'D:\\Lab_DOS_Kelompok1\\AplikasiKasir\\src',
      'D:\\Lab_DOS_Kelompok1',
      'D:\\'
    ],
    ans: 0,
    explain: 'Setiap ".." naik satu tingkat. Dua kali ("..\\..") naik dari pages -> src -> AplikasiKasir.'
  },
  {
    topic: 'TP 2 // MANAJEMEN BERKAS',
    q: 'Urutan perintah paling aman untuk menyalin isi setting.bak menjadi setting.ini lalu memeriksa apakah isinya benar-benar sama di layar adalah...',
    opts: [
      'COPY setting.bak setting.ini lalu TYPE setting.ini',
      'REN setting.bak setting.ini lalu DEL setting.bak',
      'MD setting.ini lalu CD setting.bak',
      'RD setting.bak lalu TREE /F'
    ],
    ans: 0,
    explain: 'COPY menyalin berkas tanpa menghapus aslinya, dan TYPE menampilkan isi berkas teks ke konsol untuk verifikasi.'
  },
  {
    topic: 'TP 2 // MEMBUAT MULTI-FOLDER',
    q: 'Dalam satu baris perintah CMD, bagaimana cara tercepat membuat sekaligus folder src, config, docs, dan cache_lama di dalam AplikasiKasir?',
    opts: [
      'MD src config docs cache_lama',
      'COPY src config docs cache_lama',
      'DIR src config docs cache_lama',
      'TYPE src config docs cache_lama'
    ],
    ans: 0,
    explain: 'Perintah MD (atau MKDIR) menerima banyak argumen nama direktori sekaligus dipisahkan spasi.'
  },
  {
    topic: 'TP 2 // PENGAYAAN XCOPY',
    q: 'Mengapa perintah XCOPY AplikasiKasir Backup_App /E /I /Y lebih unggul daripada COPY saat mem-backup proyek AplikasiKasir?',
    opts: [
      'Karena XCOPY /E menyalin folder beserta seluruh subdirektori (termasuk folder kosong) sekaligus, sedangkan COPY standar hanya menyalin file.',
      'Karena XCOPY otomatis menghapus folder sumber setelah selesai.',
      'Karena XCOPY mengubah seluruh file .js menjadi .exe.',
      'Karena XCOPY hanya dapat dipakai oleh pengguna mode TRAINEE.'
    ],
    ans: 0,
    explain: 'XCOPY dengan flag /E (termasuk subfolder kosong), /I (asumsi target direktori), dan /Y (timpa tanpa konfirmasi) ideal untuk backup struktur folder proyek.'
  },
  {
    topic: 'TP 3 // TOKEN VARIABEL PROMPT',
    q: 'Seorang teknisi mengetik perintah: PROMPT [DEV] $P$G di Command Prompt saat berada di D:\\Lab_DOS_Kelompok2. Tampilan prompt yang muncul adalah...',
    opts: [
      '[DEV] D:\\Lab_DOS_Kelompok2>',
      '[DEV] $P$G>',
      'D:\\Lab_DOS_Kelompok2 [DEV]',
      'DEV> D:\\Lab_DOS_Kelompok2$'
    ],
    ans: 0,
    explain: 'Teks biasa "[DEV] " dicetak apa adanya, diikuti $P (path aktif) dan $G (>).'
  },
  {
    topic: 'TP 3 // PROMPT BARIS BARU',
    q: 'Token kode PROMPT manakah yang wajib dipakai untuk memindahkan posisi kursor ke baris baru (Enter) di bawah tampilan tanggal ($D)?',
    opts: [
      '$_',
      '$$',
      '$G',
      '$V'
    ],
    ans: 0,
    explain: 'Token $_ menghasilkan newline/baris baru pada tampilan prompt, sedangkan $$ mencetak simbol dolar literal.'
  },
  {
    topic: 'TP 3 // OTOMASI SKRIP .BAT',
    q: 'Apa akibatnya jika baris pertama skrip setup_proyek.bat TIDAK menuliskan @ECHO OFF (hanya langsung ECHO Memulai setup...)?',
    opts: [
      'Setiap baris perintah mentah ikut tercetak di layar sebelum output-nya sehingga konsol terlihat penuh dan berulang.',
      'Skrip gagal berjalan dan langsung memformat drive D:.',
      'Windows otomatis mengubah ekstensi file menjadi .TXT.',
      'Perintah COPY tidak dapat menyalin file.'
    ],
    ans: 0,
    explain: 'Secara default ECHO berstatus ON sehingga CMD mencetak prompt + perintah sebelum hasilnya; @ECHO OFF menonaktifkan echo tersebut.'
  },
  {
    topic: 'TP 3 // REDIRECTION LOG .BAT',
    q: 'Perintah TREE /F AplikasiKasir > laporan_tree.txt dalam alur kerja developer berfungsi untuk...',
    opts: [
      'Menyimpan output struktur pohon folder beserta berkas ke dalam file laporan_tree.txt untuk dokumentasi atau audit.',
      'Menghapus berkas laporan_tree.txt dari dalam folder AplikasiKasir.',
      'Menjalankan file laporan_tree.txt sebagai program batch.',
      'Menyalin seluruh isi AplikasiKasir ke drive C:.'
    ],
    ans: 0,
    explain: 'Operator ">" mengarahkan keluaran teks perintah TREE /F ke berkas laporan_tree.txt alih-alih sekadar tampil di layar.'
  },
  {
    topic: 'TP 4 // TROUBLESHOOTING RD',
    q: 'Siswa sedang berada DI DALAM folder D:\\...\\AplikasiKasir\\cache_lama> (masih berisi dump1.tmp) lalu mengetik RD cache_lama. Mengapa gagal dan bagaimana perbaikannya?',
    opts: [
      'Gagal karena folder tidak ditemukan di dalam dirinya sendiri / masih dipakai dan belum kosong. Perbaiki: DEL *.* -> CD .. -> RD cache_lama.',
      'Gagal karena nama folder harus diawali huruf kapital semua.',
      'Gagal karena belum mengetik VER dan VOL.',
      'Perbaiki dengan mengetik TYPE cache_lama lalu CLS.'
    ],
    ans: 0,
    explain: 'RD standar harus dijalankan dari folder induk setelah folder target kosong total dan tidak sedang menjadi current working directory.'
  },
  {
    topic: 'TP 4 // DIAGNOSIS BUG SKRIP',
    q: 'Saat file setup_proyek.bat diklik dua kali di Windows, jendela hitam terbuka sepersekian detik lalu langsung menutup sebelum siswa sempat membaca pesan statusnya. Baris apa yang lupa ditambahkan?',
    opts: [
      'PAUSE sebelum EXIT',
      'CLS di baris paling bawah',
      'DEL *.* di baris kedua',
      'VOL di baris pertama'
    ],
    ans: 0,
    explain: 'PAUSE menahan eksekusi skrip ("Press any key to continue...") agar pengguna bisa membaca output sebelum EXIT menutup konsol.'
  },
  {
    topic: 'LINTAS OS // CMD VS LINUX BASH',
    q: 'Dalam proyek tim yang server produksinya memakai Linux, perintah bash manakah yang sepadan dengan MD src dan DEL log.tmp di Windows CMD?',
    opts: [
      'mkdir src dan rm log.tmp',
      'ls src dan cat log.tmp',
      'pwd src dan mv log.tmp',
      'clear src dan cp log.tmp'
    ],
    ans: 0,
    explain: 'mkdir di Linux Bash sepadan dengan MD/MKDIR, dan rm sepadan dengan DEL.'
  },
  {
    topic: 'K3LH & BUDAYA KERJA 5R',
    q: 'Salah satu penerapan prinsip 5R (Ringkas, Rapi, Resik, Rawat, Rajin) saat mengakhiri praktik CLI di ruang kerja proyek adalah...',
    opts: [
      'Membersihkan folder cache sementara (cache_lama/*.tmp), merapikan penamaan berkas, memverifikasi struktur dengan TREE /F, lalu shut down PC sesuai prosedur.',
      'Membiarkan semua berkas sampah .tmp menumpuk agar terlihat sibuk.',
      'Menghapus folder C:\\Windows\\System32 sebelum pulang.',
      'Langsung mencabut kabel listrik PC tanpa proses shut down.'
    ],
    ans: 0,
    explain: 'Budaya 5R & K3LH mencakup kebersihan struktur direktori proyek (menghapus sampah sementara di sandbox) dan prosedur shut down aman.'
  }
];

let ACTIVE_QUESTION_BANK = [...QUESTION_BANK];
let ACTIVE_FINAL_EVAL = [...FINAL_EVAL_BANK];

async function loadQuestionsBank() {
  // Saat berjalan di http/https, muat data/questions.json; saat file:// gunakan salinan lokal bebas CORS
  if (window.location.protocol === 'file:') return;
  try {
    const res = await fetch('data/questions.json', { cache: 'no-store' });
    if (!res.ok) return;
    const json = await res.json();
    if (Array.isArray(json.zone1) && json.zone1.length >= 4) {
      ACTIVE_QUESTION_BANK = json.zone1;
    }
    if (Array.isArray(json.finalEval) && json.finalEval.length >= 10) {
      ACTIVE_FINAL_EVAL = json.finalEval;
    }
  } catch (e) {}
}

const STAGE2_SCENARIOS = [
  {
    folderNew: 'AplikasiKasir',
    innerFile: 'main.js',
    readmeName: 'setting.bak',
    renamedTo: 'setting.ini',
    tempFile: 'log_lama.tmp',
    dirtyDir: 'cache_lama'
  },
  {
    folderNew: 'SistemInventori',
    innerFile: 'app.js',
    readmeName: 'readme.txt',
    renamedTo: 'panduan.txt',
    tempFile: 'cache_lawas.tmp',
    dirtyDir: 'SAMPAH_BUILD'
  },
  {
    folderNew: 'PortalSekolah',
    innerFile: 'config.txt',
    readmeName: 'catatan.txt',
    renamedTo: 'ringkasan.txt',
    tempFile: 'debug_old.tmp',
    dirtyDir: 'ARSIP_LAMA'
  }
];

const STAGE3_POOL = [
  {
    title: 'STANDAR SANDBOX WINDOWS',
    desc: 'Susun kode PROMPT agar menampilkan path sandbox aktif diikuti tanda lebih besar (&gt;):<span class="prompt-target-scroll">D:\\Lab_DOS_KelompokX&gt;</span>',
    targetPreview: 'D:\\Lab_DOS_KelompokX>',
    hint: 'Gunakan $P untuk path aktif lalu $G untuk tanda >.'
  },
  {
    title: 'AUDIT TANGGAL & BARIS BARU',
    desc: 'Tampilkan tanggal sistem di baris pertama, lalu baris baru berisi path aktif dan tanda kurung siku tutup <code>]</code>:<span class="prompt-target-scroll">Fri 11/27/2026\nD:\\Lab_DOS_KelompokX]</span>',
    targetPreview: 'Fri 11/27/2026\nD:\\Lab_DOS_KelompokX]',
    hint: 'Gabungkan $D, baris baru $_, path $P, dan karakter ].'
  },
  {
    title: 'INFO VERSI OS & WAKTU',
    desc: 'Susun prompt yang menampilkan Versi Windows, diikuti simbol dolar ($), lalu spasi, waktu, dan tanda panah (&gt;):<span class="prompt-target-scroll">Microsoft Windows [Version 10.0.22631]$ 13:45:00.00&gt;</span>',
    targetPreview: 'Microsoft Windows [Version 10.0.22631]$ 13:45:00.00>',
    hint: 'Gunakan $V, $$, spasi, $T, dan $G.'
  }
];
