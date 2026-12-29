/* ==========================================================================
   Our Little Universe — Interactive Logic (Vanilla JS)
   Raffy ♡ Velin | New Year 2027
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     EASY CONFIGURATION (Edit here when preparing the final WhatsApp link!)
     ------------------------------------------------------------------------
     1. To hardcode permanent couple photos inside assets/images/, fill `src`
        and `caption` below (leave empty string '' to keep uploadable slot).
     2. Put your romantic MP3 file at `assets/music/our-song.mp3` (or update
        `MUSIC_SRC` below).
  ------------------------------------------------------------------------- */
  const CONFIG = {
    ANNIVERSARY_DATE: new Date(2026, 7, 12), // 12 August 2026 (month is 0-indexed)
    MEMORY_SLOTS: 15,
    MUSIC_SRC: 'assets/music/our-song.mp3',
    PRESET_MEMORIES: [
      // Example:
      // { slot: 1, src: 'assets/images/memory-01.jpg', caption: 'Our favorite day' },
    ],
  };

  const DEFAULT_TIMELINE = [
    {
      id: 'tl-beginning',
      date: '12 August 2026',
      title: 'The Beginning of Us',
      story: '',
      photo: '',
      isStarter: true,
    },
    {
      id: 'tl-placeholder-1',
      date: 'Tanggal — Edit',
      title: 'Judul Kenangan',
      story: '',
      photo: '',
      isStarter: false,
    },
    {
      id: 'tl-placeholder-2',
      date: 'Tanggal — Edit',
      title: 'Judul Kenangan',
      story: '',
      photo: '',
      isStarter: false,
    },
    {
      id: 'tl-placeholder-3',
      date: 'Tanggal — Edit',
      title: 'Judul Kenangan',
      story: '',
      photo: '',
      isStarter: false,
    },
  ];

  const POLAROID_TILTS = [-2.2, 1.8, -1.3, 2.4, -1.9, 1.5, -2.5, 1.2, -1.6, 2.1, -1.2, 1.9, -2.3, 1.4, -1.7];

  /* ------------------------------------------------------------------------
     IndexedDB Storage Helper (holds 15+ photos & timeline smoothly)
  ------------------------------------------------------------------------- */
  const DB_NAME = 'OurLittleUniverseDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'kv';
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!('indexedDB' in window)) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return dbPromise;
  }

  async function dbGet(key) {
    const db = await openDB();
    if (!db) {
      try {
        const raw = localStorage.getItem('olu_' + key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function dbSet(key, val) {
    const db = await openDB();
    if (!db) {
      try {
        localStorage.setItem('olu_' + key, JSON.stringify(val));
      } catch {
        // Storage full fallback ignored gracefully
      }
      return;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(val, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  const DEFAULT_CONTENT = {
    welcomeEyebrow: 'New Year 2027 Gift',
    welcomeTitle: 'Our Little Universe',
    welcomeSubtitle: 'A little website, made with a lot of love.',
    welcomeNote: 'Hi, my favorite person. This little universe is just for you.',
    creatorName: 'Raffy',
    partnerName: 'Velin',
    welcomeDate: '12 August 2026',
    openSurpriseText: 'Open Your Surprise ❤️',
    memoriesEyebrow: 'Chapter 01',
    memoriesTitle: 'Our Memories',
    memoriesSubtitle: 'Every picture has a story, and every story has you.',
    letterEyebrow: 'Chapter 02',
    letterTitle: 'A Letter For You',
    envelopeHint: 'Ketuk amplop untuk membuka suratnya ya, sayangg.',
    waxSealText: 'R♡V',
    letterSalutation: 'Hai sayangg,',
    letterParagraphs: [
      'Terima kasih sudah hadir di hidup aku. Sejak 12 Agustus 2026, banyak hal sederhana yang terasa lebih indah karena ada kamu di dalamnya.',
      'Aku tahu aku belum sempurna. Masih banyak hal yang harus aku pelajari, termasuk bagaimana cara membuat kamu selalu merasa dihargai dan disayangi.',
      'Aku berharap di tahun 2027 kita bisa menjadi lebih baik. Lebih saling memahami, lebih sabar, lebih banyak tertawa, dan selalu berusaha menjaga hubungan ini.',
      'Aku tidak bisa menjanjikan bahwa semuanya akan selalu mudah, tetapi aku ingin terus berusaha melewati setiap cerita bersama kamu.',
      'Terima kasih sudah menjadi bagian dari hidup aku.',
    ],
    letterLove: 'I love you, Velin.',
    letterSignFrom: 'Raffy ❤️',
    wishesEyebrow: 'Chapter 03',
    wishesTitle: 'My Wishes For Us',
    wishesSubtitle: 'Tiga doa kecil yang selalu ingin aku jaga bareng kamu.',
    wishes: [
      { title: 'More Laughter', text: 'Semoga kita punya lebih banyak cerita, tawa, dan kebahagiaan.' },
      { title: 'More Understanding', text: 'Semoga kita semakin memahami dan menghargai satu sama lain.' },
      { title: 'Still Together', text: 'Semoga kita terus tumbuh dan melewati banyak cerita bersama.' },
    ],
    timelineEyebrow: 'Chapter 04',
    timelineTitle: 'Our Little Journey',
    timelineSubtitle: 'Setiap langkah kecil yang berarti sejak awal cerita kita.',
    nyEyebrow: 'A New Chapter Awaits',
    nyLineTop: 'HAPPY NEW YEAR',
    nyYear: '2027',
    nyTagline: 'Another year, another chapter. I still choose you.',
    nyMessage:
      'Sayangg, terima kasih sudah menjadi bagian dari cerita indah aku di tahun ini. Semoga tahun 2027 membawa lebih banyak kebahagiaan untuk kita. Aku berharap masih banyak tahun baru yang bisa kita sambut bersama.',
    makeWishBtnText: 'Make a Wish ✨',
    nySecretWish: 'My only wish is to keep making beautiful memories with you, Velin. ❤️',
    footerCredit: 'Made with love by Raffy for Velin • Our Little Universe',
    lockTitle: 'Just For You, Velin',
    lockEnabled: true,
    lockPin: '12082026',
    lockHint: 'Masukkan tanggal jadian kita (DDMMYYYY) untuk membuka hadiah ini.',
    showEditControls: true,
  };

  /* ------------------------------------------------------------------------
     State
  ------------------------------------------------------------------------- */
  let siteContent = structuredClone(DEFAULT_CONTENT);
  let memories = [];
  let timeline = [];
  let activeSlotIndex = -1;
  let pendingSingleSlot = null;
  let editingTimelineId = null;
  let editingTimelinePhoto = '';
  let confirmCallback = null;
  let customAudioUrl = null;
  let toastTimer = null;
  let isEditQueryParam = false;

  /* ------------------------------------------------------------------------
     DOM References
  ------------------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  const siteHeader = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const daysCounter = document.getElementById('daysCounter');
  const toastEl = document.getElementById('toast');

  // Navigation
  const openSurpriseBtn = document.getElementById('openSurpriseBtn');
  const backHomeBtn = document.getElementById('backHomeBtn');
  const navLinks = document.querySelectorAll('[data-nav]');
  const chapters = document.querySelectorAll('.chapter');

  // Music
  const bgAudio = document.getElementById('bgAudio');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicLabel = document.getElementById('musicLabel');
  const musicPopover = document.getElementById('musicPopover');
  const musicPopoverMsg = document.getElementById('musicPopoverMsg');
  const closeMusicPopover = document.getElementById('closeMusicPopover');
  const pickAudioBtn = document.getElementById('pickAudioBtn');
  const audioFileInput = document.getElementById('audioFileInput');
  const currentTrackName = document.getElementById('currentTrackName');

  // Memories
  const memoriesGrid = document.getElementById('memoriesGrid');
  const memoryCountText = document.getElementById('memoryCountText');
  const bulkUploadInput = document.getElementById('bulkUploadInput');
  const singleSlotInput = document.getElementById('singleSlotInput');
  const clearMemoriesBtn = document.getElementById('clearMemoriesBtn');

  // Lightbox
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxEmpty = document.getElementById('lightboxEmpty');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaptionInput = document.getElementById('lightboxCaptionInput');
  const lightboxSaveHint = document.getElementById('lightboxSaveHint');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxUploadBtn = document.getElementById('lightboxUploadBtn');
  const lightboxReplaceBtn = document.getElementById('lightboxReplaceBtn');
  const lightboxRemoveBtn = document.getElementById('lightboxRemoveBtn');

  // Love Letter
  const envelopeBtn = document.getElementById('envelopeBtn');
  const envelopeHint = document.getElementById('envelopeHint');
  const envelopeHearts = document.getElementById('envelopeHearts');
  const letterCard = document.getElementById('letterCard');
  const closeLetterBtn = document.getElementById('closeLetterBtn');

  // Timeline
  const timelineList = document.getElementById('timelineList');
  const addTimelineBtn = document.getElementById('addTimelineBtn');
  const timelineModal = document.getElementById('timelineModal');
  const timelineModalTitle = document.getElementById('timelineModalTitle');
  const timelineForm = document.getElementById('timelineForm');
  const tlDateInput = document.getElementById('tlDateInput');
  const tlTitleInput = document.getElementById('tlTitleInput');
  const tlStoryInput = document.getElementById('tlStoryInput');
  const tlPhotoPreview = document.getElementById('tlPhotoPreview');
  const tlChoosePhotoBtn = document.getElementById('tlChoosePhotoBtn');
  const tlRemovePhotoBtn = document.getElementById('tlRemovePhotoBtn');
  const timelinePhotoInput = document.getElementById('timelinePhotoInput');
  const tlDeleteBtn = document.getElementById('tlDeleteBtn');
  const tlCancelBtn = document.getElementById('tlCancelBtn');
  const closeTimelineModalBtn = document.getElementById('closeTimelineModalBtn');

  // Confirm Modal
  const confirmModal = document.getElementById('confirmModal');
  const confirmTitle = document.getElementById('confirmTitle');
  const confirmMessage = document.getElementById('confirmMessage');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');
  const confirmOkBtn = document.getElementById('confirmOkBtn');

  // New Year 2027
  const makeWishBtn = document.getElementById('makeWishBtn');
  const wishRevealCard = document.getElementById('wishRevealCard');
  const newYearSection = document.getElementById('newyear');

  // Lock Screen & Editor
  const lockScreen = document.getElementById('lockScreen');
  const lockTitle = document.getElementById('lockTitle');
  const lockHint = document.getElementById('lockHint');
  const lockForm = document.getElementById('lockForm');
  const lockPinInput = document.getElementById('lockPinInput');
  const lockError = document.getElementById('lockError');
  const lockCard = lockScreen.querySelector('.lock-card');

  const openEditorTrigger = document.getElementById('openEditorTrigger');
  const floatingEditBtn = document.getElementById('floatingEditBtn');
  const editorModal = document.getElementById('editorModal');
  const closeEditorBtn = document.getElementById('closeEditorBtn');
  const editorCancelBtn = document.getElementById('editorCancelBtn');
  const editorForm = document.getElementById('editorForm');
  const exportGiftDataBtn = document.getElementById('exportGiftDataBtn');
  const importGiftDataBtn = document.getElementById('importGiftDataBtn');
  const importGiftFileInput = document.getElementById('importGiftFileInput');

  /* ------------------------------------------------------------------------
     Helpers
  ------------------------------------------------------------------------- */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(msg, duration = 2800) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, duration);
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function compressImage(file, maxDim = 1200, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read error'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Image decode error'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function updateDaysTogether() {
    const now = new Date();
    const start = CONFIG.ANNIVERSARY_DATE;
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const diffDays = Math.floor((todayUtc - startUtc) / 86400000);
    if (diffDays >= 0) {
      daysCounter.textContent = `${diffDays} days of us since 12 August 2026 ♡`;
    } else {
      daysCounter.textContent = '';
    }
  }

  function buildInitialMemories() {
    const arr = Array.from({ length: CONFIG.MEMORY_SLOTS }, (_, i) => ({
      slot: i + 1,
      src: '',
      caption: '',
    }));
    for (const preset of CONFIG.PRESET_MEMORIES) {
      if (preset.slot >= 1 && preset.slot <= CONFIG.MEMORY_SLOTS) {
        arr[preset.slot - 1].src = preset.src || '';
        arr[preset.slot - 1].caption = preset.caption || '';
      }
    }
    return arr;
  }

  function openConfirm(title, message, onConfirm) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmCallback = onConfirm;
    confirmModal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeConfirm() {
    confirmModal.hidden = true;
    confirmCallback = null;
    if (lightboxModal.hidden && timelineModal.hidden && editorModal.hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  /* ------------------------------------------------------------------------
     Starfield Background Canvas & Ambient Floating Hearts
  ------------------------------------------------------------------------- */
  function initStarfield() {
    const canvas = document.getElementById('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let stars = [];
    let shootingStar = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(130, Math.max(55, Math.floor((width * height) / 11000)));
      const palette = ['#FFF0E8', '#E9B9D5', '#B9A2D8', '#D8B56D'];
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.45 + 0.35,
        baseAlpha: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.006,
        color: palette[Math.floor(Math.random() * palette.length)],
      }));
    }

    function maybeSpawnShootingStar() {
      if (prefersReduced || shootingStar || Math.random() > 0.004) return;
      shootingStar = {
        x: Math.random() * width * 0.75,
        y: Math.random() * height * 0.4,
        len: 90 + Math.random() * 60,
        vx: 7 + Math.random() * 4,
        vy: 3.2 + Math.random() * 2,
        life: 1,
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (!prefersReduced) s.phase += s.speed;
        const alpha = s.baseAlpha + Math.sin(s.phase) * 0.28;
        ctx.globalAlpha = Math.max(0.08, Math.min(1, alpha));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      maybeSpawnShootingStar();
      if (shootingStar) {
        const st = shootingStar;
        ctx.globalAlpha = st.life * 0.75;
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * (st.vy / st.vx));
        grad.addColorStop(0, '#FFF0E8');
        grad.addColorStop(1, 'rgba(233, 185, 213, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.len, st.y - st.len * (st.vy / st.vx));
        ctx.stroke();

        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.024;
        if (st.life <= 0) shootingStar = null;
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        requestAnimationFrame(draw);
      }
    }

    resize();
    draw();
    window.addEventListener('resize', resize, { passive: true });
  }

  function initFloatingHearts() {
    const layer = document.getElementById('floatingHeartsLayer');
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function spawnHeart() {
      if (document.hidden || layer.childElementCount > 14) return;
      const el = document.createElement('span');
      el.className = 'ambient-heart';
      el.textContent = Math.random() > 0.3 ? '♡' : '♥';
      const size = 10 + Math.random() * 12;
      const duration = 12 + Math.random() * 10;
      el.style.left = `${Math.random() * 96}%`;
      el.style.fontSize = `${size}px`;
      el.style.animationDuration = `${duration}s`;
      el.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 90}px`);
      el.style.color = Math.random() > 0.45 ? '#E9B9D5' : '#B9A2D8';
      layer.appendChild(el);
      setTimeout(() => el.remove(), duration * 1000 + 200);
    }

    for (let i = 0; i < 5; i++) {
      setTimeout(spawnHeart, i * 700);
    }
    setInterval(spawnHeart, 2100);
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal, Progress Bar & Active Navigation
  ------------------------------------------------------------------------- */
  function initScrollTracking() {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.chapter;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.nav === id);
            });
            if (id === 'newyear') {
              triggerNewYearEntryCelebration();
            }
          }
        });
      },
      { threshold: 0.4 }
    );

    chapters.forEach((ch) => chapterObserver.observe(ch));

    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        siteHeader.classList.toggle('scrolled', y > 24);
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
        scrollProgress.style.width = `${pct}%`;
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Music Player (No Autoplay!)
  ------------------------------------------------------------------------- */
  function initMusicPlayer() {
    bgAudio.src = CONFIG.MUSIC_SRC;

    function setPlayingUI(isPlaying) {
      musicToggleBtn.classList.toggle('is-playing', isPlaying);
      musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
      musicToggleBtn.setAttribute('aria-label', isPlaying ? 'Pause romantic music' : 'Play romantic music');
      musicLabel.textContent = isPlaying ? 'Playing' : 'Music';
    }

    musicToggleBtn.addEventListener('click', async () => {
      if (!bgAudio.paused) {
        bgAudio.pause();
        setPlayingUI(false);
        return;
      }

      try {
        await bgAudio.play();
        setPlayingUI(true);
        musicPopover.hidden = true;
      } catch {
        setPlayingUI(false);
        musicPopover.hidden = false;
        musicPopoverMsg.innerHTML =
          'File <code>assets/music/our-song.mp3</code> belum ditemukan. Tambahkan file MP3 kamu ke folder tersebut, atau pilih lagu dari perangkat untuk diputar sekarang.';
        refreshIcons();
      }
    });

    closeMusicPopover.addEventListener('click', () => {
      musicPopover.hidden = true;
    });

    pickAudioBtn.addEventListener('click', () => audioFileInput.click());

    audioFileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
      customAudioUrl = URL.createObjectURL(file);
      bgAudio.src = customAudioUrl;
      currentTrackName.textContent = file.name;
      try {
        await bgAudio.play();
        setPlayingUI(true);
        musicPopover.hidden = true;
        showToast(`Memutar: ${file.name}`);
      } catch {
        showToast('Tidak dapat memutar file audio ini.');
      }
      audioFileInput.value = '';
    });

    bgAudio.addEventListener('ended', () => setPlayingUI(false));
    bgAudio.addEventListener('pause', () => setPlayingUI(false));
    bgAudio.addEventListener('play', () => setPlayingUI(true));
  }

  /* ------------------------------------------------------------------------
     PAGE 2 — Memories Gallery (15 Slots, Bulk Upload, Lightbox, IndexedDB)
  ------------------------------------------------------------------------- */
  function renderMemories() {
    memoriesGrid.innerHTML = '';
    let filledCount = 0;

    memories.forEach((mem, idx) => {
      if (mem.src) filledCount++;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'polaroid-card';
      card.dataset.index = String(idx);
      card.style.setProperty('--tilt', `${POLAROID_TILTS[idx % POLAROID_TILTS.length]}deg`);
      card.style.setProperty('--tape-rot', `${idx % 2 === 0 ? -3 : 3}deg`);
      card.setAttribute(
        'aria-label',
        mem.src
          ? `Buka foto ${mem.slot}: ${mem.caption || 'tanpa caption'}`
          : `Tambah foto pada slot ${mem.slot}`
      );

      const frame = document.createElement('div');
      frame.className = 'polaroid-frame';

      if (mem.src) {
        const img = document.createElement('img');
        img.src = mem.src;
        img.alt = mem.caption || `Memory #${mem.slot}`;
        img.loading = 'lazy';
        frame.appendChild(img);
      } else {
        const ph = document.createElement('div');
        ph.className = 'polaroid-placeholder';
        ph.innerHTML = `
          <i data-lucide="camera"></i>
          <span class="placeholder-num">#${String(mem.slot).padStart(2, '0')}</span>
          <span class="placeholder-text">Tap to add photo</span>
        `;
        frame.appendChild(ph);
      }

      const capWrap = document.createElement('div');
      capWrap.className = 'polaroid-caption-wrap';
      const cap = document.createElement('span');
      cap.className = `polaroid-caption${mem.caption ? '' : ' is-empty'}`;
      cap.textContent = mem.caption || `Memory #${mem.slot}`;
      capWrap.appendChild(cap);

      card.appendChild(frame);
      card.appendChild(capWrap);

      card.addEventListener('click', () => {
        if (document.body.classList.contains('viewer-mode')) {
          if (mem.src) openLightbox(idx);
          return;
        }
        if (!mem.src) {
          pendingSingleSlot = idx;
          singleSlotInput.click();
        } else {
          openLightbox(idx);
        }
      });

      memoriesGrid.appendChild(card);
    });

    memoryCountText.textContent = `${filledCount} / ${memories.length} memories added`;
    clearMemoriesBtn.hidden = filledCount === 0 && memories.every((m) => !m.caption);
    refreshIcons();
  }

  async function saveMemories() {
    await dbSet('memories', memories);
  }

  async function handleBulkFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    const emptyIndices = memories
      .map((m, i) => (!m.src ? i : -1))
      .filter((i) => i !== -1);

    let added = 0;
    for (let i = 0; i < files.length; i++) {
      let targetIdx = emptyIndices[i];
      if (targetIdx === undefined) {
        // Overflow beyond 15 slots: append gracefully if user uploads more
        memories.push({
          slot: memories.length + 1,
          src: '',
          caption: '',
        });
        targetIdx = memories.length - 1;
      }
      try {
        memories[targetIdx].src = await compressImage(files[i]);
        added++;
      } catch {
        // skip unreadable image
      }
    }

    if (added > 0) {
      await saveMemories();
      renderMemories();
      showToast(`${added} foto berhasil ditambahkan ✨`);
    }
  }

  function openLightbox(idx) {
    activeSlotIndex = idx;
    const mem = memories[idx];
    if (!mem) return;

    lightboxTitle.textContent = `Memory #${mem.slot}`;
    lightboxCaptionInput.value = mem.caption || '';
    const isViewer = document.body.classList.contains('viewer-mode');
    lightboxCaptionInput.readOnly = isViewer;
    lightboxCaptionInput.style.height = '';
    lightboxSaveHint.textContent = 'Caption tersimpan otomatis.';

    if (mem.src) {
      lightboxImg.src = mem.src;
      lightboxImg.alt = mem.caption || `Memory #${mem.slot}`;
      lightboxImg.hidden = false;
      lightboxEmpty.hidden = true;
      lightboxReplaceBtn.hidden = false;
      lightboxRemoveBtn.hidden = false;
    } else {
      lightboxImg.hidden = true;
      lightboxImg.src = '';
      lightboxEmpty.hidden = false;
      lightboxReplaceBtn.hidden = true;
      lightboxRemoveBtn.hidden = true;
    }

    lightboxModal.hidden = false;
    document.body.classList.add('modal-open');
    if (isViewer) {
      lightboxCaptionInput.style.height = `${lightboxCaptionInput.scrollHeight}px`;
    }
    refreshIcons();
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
    activeSlotIndex = -1;
    if (timelineModal.hidden && confirmModal.hidden && editorModal.hidden && lockScreen.hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  function stepLightbox(delta) {
    if (activeSlotIndex < 0 || !memories.length) return;
    const nextIdx = (activeSlotIndex + delta + memories.length) % memories.length;
    openLightbox(nextIdx);
  }

  function initMemories() {
    bulkUploadInput.addEventListener('change', async (e) => {
      await handleBulkFiles(e.target.files);
      bulkUploadInput.value = '';
    });

    singleSlotInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || pendingSingleSlot === null) return;
      try {
        memories[pendingSingleSlot].src = await compressImage(file);
        await saveMemories();
        renderMemories();
        if (!lightboxModal.hidden && activeSlotIndex === pendingSingleSlot) {
          openLightbox(pendingSingleSlot);
        }
        showToast('Foto berhasil dipasang ♡');
      } catch {
        showToast('Gagal memuat foto.');
      }
      pendingSingleSlot = null;
      singleSlotInput.value = '';
    });

    clearMemoriesBtn.addEventListener('click', () => {
      openConfirm(
        'Reset Galeri?',
        'Semua foto dan caption yang diunggah dari perangkat ini akan dikosongkan kembali.',
        async () => {
          memories = buildInitialMemories();
          await saveMemories();
          renderMemories();
          showToast('Galeri telah direset.');
        }
      );
    });

    lightboxCloseBtn.addEventListener('click', closeLightbox);
    document.querySelector('[data-close-lightbox]').addEventListener('click', closeLightbox);
    lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

    lightboxUploadBtn.addEventListener('click', () => {
      pendingSingleSlot = activeSlotIndex;
      singleSlotInput.click();
    });

    lightboxReplaceBtn.addEventListener('click', () => {
      pendingSingleSlot = activeSlotIndex;
      singleSlotInput.click();
    });

    lightboxRemoveBtn.addEventListener('click', async () => {
      if (activeSlotIndex < 0) return;
      memories[activeSlotIndex].src = '';
      await saveMemories();
      renderMemories();
      openLightbox(activeSlotIndex);
      showToast('Foto dihapus dari slot ini.');
    });

    let captionDebounce = null;
    lightboxCaptionInput.addEventListener('input', () => {
      if (activeSlotIndex < 0) return;
      memories[activeSlotIndex].caption = lightboxCaptionInput.value;
      lightboxSaveHint.textContent = 'Menyimpan...';
      clearTimeout(captionDebounce);
      captionDebounce = setTimeout(async () => {
        await saveMemories();
        renderMemories();
        lightboxSaveHint.textContent = 'Tersimpan ✓';
      }, 300);
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.hidden) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft' && document.activeElement !== lightboxCaptionInput) stepLightbox(-1);
        if (e.key === 'ArrowRight' && document.activeElement !== lightboxCaptionInput) stepLightbox(1);
      } else if (!editorModal.hidden && e.key === 'Escape') {
        closeEditorModal();
      } else if (!timelineModal.hidden && e.key === 'Escape') {
        closeTimelineModal();
      } else if (!confirmModal.hidden && e.key === 'Escape') {
        closeConfirm();
      }
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 3 — Love Letter Interactive Envelope
  ------------------------------------------------------------------------- */
  function burstEnvelopeHearts() {
    envelopeHearts.innerHTML = '';
    const symbols = ['♡', '♥', '❤', '✨'];
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'burst-heart';
      el.textContent = symbols[i % symbols.length];
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const dist = 75 + Math.random() * 115;
      el.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--by', `${Math.sin(angle) * dist - 55}px`);
      el.style.setProperty('--bs', `${0.7 + Math.random() * 0.7}`);
      el.style.setProperty('--br', `${(Math.random() - 0.5) * 40}deg`);
      el.style.animationDelay = `${Math.random() * 0.25}s`;
      el.style.color = i % 3 === 0 ? '#D8B56D' : '#E9B9D5';
      envelopeHearts.appendChild(el);
    }
    setTimeout(() => {
      envelopeHearts.innerHTML = '';
    }, 2000);
  }

  function initLoveLetter() {
    envelopeBtn.addEventListener('click', () => {
      if (envelopeBtn.classList.contains('is-opening')) return;
      envelopeBtn.classList.add('is-opening');
      envelopeBtn.setAttribute('aria-expanded', 'true');
      envelopeHint.textContent = `For my favorite person, ${siteContent.partnerName || 'Velin'}. ♡`;
      burstEnvelopeHearts();

      setTimeout(() => {
        envelopeBtn.classList.add('is-hidden');
        letterCard.hidden = false;
        refreshIcons();
      }, 650);
    });

    closeLetterBtn.addEventListener('click', () => {
      letterCard.hidden = true;
      envelopeBtn.classList.remove('is-hidden', 'is-opening');
      envelopeBtn.setAttribute('aria-expanded', 'false');
      envelopeHint.textContent = siteContent.envelopeHint || DEFAULT_CONTENT.envelopeHint;
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 4 — Wishes Card Gentle Tap Interaction
  ------------------------------------------------------------------------- */
  function initWishCards() {
    document.querySelectorAll('.wish-card').forEach((card) => {
      card.addEventListener('click', () => {
        card.classList.add('is-tapped');
        setTimeout(() => card.classList.remove('is-tapped'), 500);
      });
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 5 — Editable Timeline
  ------------------------------------------------------------------------- */
  function renderTimeline() {
    timelineList.innerHTML = '';

    timeline.forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = 'timeline-item reveal is-visible';

      const dot = document.createElement('span');
      dot.className = 'timeline-dot';
      dot.setAttribute('aria-hidden', 'true');

      const card = document.createElement('article');
      card.className = 'timeline-card';

      const top = document.createElement('div');
      top.className = 'timeline-card-top';

      const dateEl = document.createElement('span');
      dateEl.className = 'timeline-date';
      dateEl.textContent = item.date || 'Tanggal — Edit';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'timeline-edit-btn';
      editBtn.innerHTML = '<i data-lucide="pencil"></i><span>Edit</span>';
      editBtn.addEventListener('click', () => openTimelineModal(item.id));

      top.appendChild(dateEl);
      top.appendChild(editBtn);

      const titleEl = document.createElement('h3');
      titleEl.className = 'timeline-title';
      titleEl.textContent = item.title || 'Judul Kenangan';

      const storyEl = document.createElement('p');
      storyEl.className = `timeline-story${item.story ? '' : ' is-placeholder'}`;
      storyEl.textContent = item.story || 'Ketuk Edit untuk menambahkan cerita singkat momen ini...';

      card.appendChild(top);
      card.appendChild(titleEl);
      card.appendChild(storyEl);

      if (item.photo) {
        const media = document.createElement('div');
        media.className = 'timeline-media';
        const img = document.createElement('img');
        img.src = item.photo;
        img.alt = item.title || 'Foto kenangan';
        img.loading = 'lazy';
        media.appendChild(img);
        card.appendChild(media);
      } else {
        const phBtn = document.createElement('button');
        phBtn.type = 'button';
        phBtn.className = 'timeline-media-placeholder';
        phBtn.innerHTML = '<i data-lucide="image-plus"></i><span>Tambahkan foto untuk kenangan ini</span>';
        phBtn.addEventListener('click', () => openTimelineModal(item.id));
        card.appendChild(phBtn);
      }

      wrap.appendChild(dot);
      wrap.appendChild(card);
      timelineList.appendChild(wrap);
    });

    refreshIcons();
  }

  async function saveTimeline() {
    await dbSet('timeline', timeline);
  }

  function openTimelineModal(id = null) {
    editingTimelineId = id;
    if (id) {
      const item = timeline.find((t) => t.id === id);
      if (!item) return;
      timelineModalTitle.textContent = 'Edit Kenangan';
      tlDateInput.value = item.date || '';
      tlTitleInput.value = item.title || '';
      tlStoryInput.value = item.story || '';
      editingTimelinePhoto = item.photo || '';
      tlDeleteBtn.hidden = !!item.isStarter;
    } else {
      timelineModalTitle.textContent = 'Tambah Kenangan';
      tlDateInput.value = '';
      tlTitleInput.value = '';
      tlStoryInput.value = '';
      editingTimelinePhoto = '';
      tlDeleteBtn.hidden = true;
    }

    syncTimelinePhotoPreview();
    timelineModal.hidden = false;
    document.body.classList.add('modal-open');
    refreshIcons();
  }

  function syncTimelinePhotoPreview() {
    if (editingTimelinePhoto) {
      tlPhotoPreview.src = editingTimelinePhoto;
      tlPhotoPreview.hidden = false;
      tlRemovePhotoBtn.hidden = false;
    } else {
      tlPhotoPreview.src = '';
      tlPhotoPreview.hidden = true;
      tlRemovePhotoBtn.hidden = true;
    }
  }

  function closeTimelineModal() {
    timelineModal.hidden = true;
    editingTimelineId = null;
    editingTimelinePhoto = '';
    if (lightboxModal.hidden && confirmModal.hidden && editorModal.hidden && lockScreen.hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  function initTimeline() {
    addTimelineBtn.addEventListener('click', () => openTimelineModal(null));
    closeTimelineModalBtn.addEventListener('click', closeTimelineModal);
    tlCancelBtn.addEventListener('click', closeTimelineModal);
    document.querySelector('[data-close-timeline-modal]').addEventListener('click', closeTimelineModal);

    tlChoosePhotoBtn.addEventListener('click', () => timelinePhotoInput.click());
    tlRemovePhotoBtn.addEventListener('click', () => {
      editingTimelinePhoto = '';
      syncTimelinePhotoPreview();
    });

    timelinePhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        editingTimelinePhoto = await compressImage(file, 1000, 0.82);
        syncTimelinePhotoPreview();
      } catch {
        showToast('Gagal memuat foto.');
      }
      timelinePhotoInput.value = '';
    });

    timelineForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dateVal = tlDateInput.value.trim();
      const titleVal = tlTitleInput.value.trim();
      const storyVal = tlStoryInput.value.trim();
      if (!dateVal || !titleVal) return;

      if (editingTimelineId) {
        const idx = timeline.findIndex((t) => t.id === editingTimelineId);
        if (idx !== -1) {
          timeline[idx] = {
            ...timeline[idx],
            date: dateVal,
            title: titleVal,
            story: storyVal,
            photo: editingTimelinePhoto,
          };
        }
      } else {
        timeline.push({
          id: `tl-${Date.now()}`,
          date: dateVal,
          title: titleVal,
          story: storyVal,
          photo: editingTimelinePhoto,
          isStarter: false,
        });
      }

      await saveTimeline();
      renderTimeline();
      closeTimelineModal();
      showToast('Kenangan tersimpan ♡');
    });

    tlDeleteBtn.addEventListener('click', async () => {
      if (!editingTimelineId) return;
      timeline = timeline.filter((t) => t.id !== editingTimelineId);
      await saveTimeline();
      renderTimeline();
      closeTimelineModal();
      showToast('Kenangan dihapus.');
    });
  }

  /* ------------------------------------------------------------------------
     PAGE 6 — Fireworks & Confetti Engine (Happy New Year 2027)
  ------------------------------------------------------------------------- */
  let fireworksApi = null;
  let confettiApi = null;
  let newYearCelebratedOnce = false;

  function initFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let particles = [];
    let running = false;
    const colors = ['#D8B56D', '#E9B9D5', '#B9A2D8', '#FFF0E8', '#F6D78F'];

    function resize() {
      const rect = newYearSection.getBoundingClientRect();
      w = Math.max(300, rect.width);
      h = Math.max(400, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(cx = w * (0.18 + Math.random() * 0.64), cy = h * (0.14 + Math.random() * 0.4)) {
      if (prefersReduced) return;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = window.innerWidth < 600 ? 32 : 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 1.4 + Math.random() * 3.6;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          r: 1.6 + Math.random() * 1.8,
          color,
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      particles = particles.filter((p) => p.alpha > 0.02);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.036; // gentle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Gentle periodic sky fireworks when New Year section is visible
    setInterval(() => {
      if (document.hidden || prefersReduced) return;
      const rect = newYearSection.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        burst();
      }
    }, 2400);

    return {
      salvo(rounds = 4) {
        resize();
        for (let i = 0; i < rounds; i++) {
          setTimeout(() => burst(), i * 260);
        }
      },
    };
  }

  function initConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let pieces = [];
    let running = false;
    const colors = ['#E9B9D5', '#D8B56D', '#B9A2D8', '#FFF0E8'];

    function resize() {
      const rect = newYearSection.getBoundingClientRect();
      w = Math.max(300, rect.width);
      h = Math.max(400, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launch(amount = 65) {
      if (prefersReduced) return;
      resize();
      const total = window.innerWidth < 600 ? Math.min(amount, 45) : amount;
      for (let i = 0; i < total; i++) {
        pieces.push({
          x: Math.random() * w,
          y: -14 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.8 + Math.random() * 2.8,
          w: 5 + Math.random() * 5,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          color: colors[i % colors.length],
          alpha: 0.92,
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      pieces = pieces.filter((p) => p.y < h + 24 && p.alpha > 0.05);

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h * 0.72) p.alpha -= 0.015;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (pieces.length > 0) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    return { launch };
  }

  function triggerNewYearEntryCelebration() {
    if (newYearCelebratedOnce) return;
    newYearCelebratedOnce = true;
    fireworksApi?.salvo(3);
    confettiApi?.launch(55);
  }

  function initNewYearActions() {
    fireworksApi = initFireworks();
    confettiApi = initConfetti();

    makeWishBtn.addEventListener('click', () => {
      wishRevealCard.hidden = false;
      wishRevealCard.style.animation = 'none';
      void wishRevealCard.offsetWidth;
      wishRevealCard.style.animation = '';
      fireworksApi?.salvo(6);
      confettiApi?.launch(95);
    });

    backHomeBtn.addEventListener('click', () => scrollToSection('welcome'));
  }

  /* ------------------------------------------------------------------------
     Site Content, Lock Screen & Full Mobile Editor (with Export/Import)
  ------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applySiteContent() {
    const c = siteContent;
    document.title = `${c.welcomeTitle} — ${c.creatorName} ♡ ${c.partnerName}`;

    const headerBrand = document.querySelector('.brand-mark');
    if (headerBrand) {
      headerBrand.innerHTML = `<span class="brand-dot" aria-hidden="true"></span><span>${escapeHtml(c.creatorName)} <span class="heart-inline">♡</span> ${escapeHtml(c.partnerName)}</span>`;
    }

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    // Welcome
    setText('welcomeEyebrow', c.welcomeEyebrow ?? DEFAULT_CONTENT.welcomeEyebrow);
    setText('welcomeTitle', c.welcomeTitle);
    setText('welcomeSubtitle', c.welcomeSubtitle);
    setText('welcomeNote', c.welcomeNote);
    document.getElementById('welcomeNames').innerHTML = `${escapeHtml(c.creatorName)} <span class="badge-heart" aria-hidden="true">♡</span> ${escapeHtml(c.partnerName)}`;
    setText('welcomeDate', c.welcomeDate);
    setText('openSurpriseText', c.openSurpriseText ?? DEFAULT_CONTENT.openSurpriseText);

    // Memories header
    setText('memoriesEyebrow', c.memoriesEyebrow ?? DEFAULT_CONTENT.memoriesEyebrow);
    setText('memoriesTitle', c.memoriesTitle ?? DEFAULT_CONTENT.memoriesTitle);
    setText('memoriesSubtitle', c.memoriesSubtitle ?? DEFAULT_CONTENT.memoriesSubtitle);

    // Letter header & envelope
    setText('letterEyebrow', c.letterEyebrow ?? DEFAULT_CONTENT.letterEyebrow);
    setText('letterTitle', c.letterTitle ?? DEFAULT_CONTENT.letterTitle);
    setText('envelopeHint', c.envelopeHint ?? DEFAULT_CONTENT.envelopeHint);
    setText('waxSealText', c.waxSealText ?? DEFAULT_CONTENT.waxSealText);

    // Letter body
    const letterContainer = document.getElementById('letterBodyDisplay');
    if (letterContainer) {
      const paras = Array.isArray(c.letterParagraphs) ? c.letterParagraphs : [];
      letterContainer.innerHTML = [
        `<p class="letter-salutation">${escapeHtml(c.letterSalutation)}</p>`,
        ...paras.map((p) => `<p>${escapeHtml(p)}</p>`),
        `<p class="letter-love">${escapeHtml(c.letterLove)}</p>`,
        `<p class="letter-signature">With love,<br><span>${escapeHtml(c.letterSignFrom)}</span></p>`,
      ].join('');
    }
    const stamp = document.querySelector('.letter-stamp');
    if (stamp) {
      stamp.innerHTML = `<span>From ${escapeHtml(c.creatorName)}</span><span class="stamp-heart">♡</span><span>For ${escapeHtml(c.partnerName)}</span>`;
    }

    // Wishes
    setText('wishesEyebrow', c.wishesEyebrow ?? DEFAULT_CONTENT.wishesEyebrow);
    setText('wishesTitle', c.wishesTitle ?? DEFAULT_CONTENT.wishesTitle);
    setText('wishesSubtitle', c.wishesSubtitle ?? DEFAULT_CONTENT.wishesSubtitle);
    if (Array.isArray(c.wishes)) {
      c.wishes.slice(0, 3).forEach((w, i) => {
        setText(`wish${i + 1}Title`, w.title || '');
        setText(`wish${i + 1}Text`, w.text || '');
      });
    }

    // Timeline header
    setText('timelineEyebrow', c.timelineEyebrow ?? DEFAULT_CONTENT.timelineEyebrow);
    setText('timelineTitle', c.timelineTitle ?? DEFAULT_CONTENT.timelineTitle);
    setText('timelineSubtitle', c.timelineSubtitle ?? DEFAULT_CONTENT.timelineSubtitle);

    // New Year 2027
    setText('nyEyebrow', c.nyEyebrow ?? DEFAULT_CONTENT.nyEyebrow);
    setText('nyLineTop', c.nyLineTop ?? DEFAULT_CONTENT.nyLineTop);
    setText('nyYear', c.nyYear ?? DEFAULT_CONTENT.nyYear);
    setText('newyearTagline', c.nyTagline);
    setText('newyearMessage', c.nyMessage);
    setText('makeWishBtnText', c.makeWishBtnText ?? DEFAULT_CONTENT.makeWishBtnText);
    setText('newyearSecretWish', c.nySecretWish);

    // Footer & lock screen labels
    setText('footerCredit', c.footerCredit || `Made with love by ${c.creatorName} for ${c.partnerName} • ${c.welcomeTitle}`);
    lockTitle.textContent = c.lockTitle || `Just For You, ${c.partnerName}`;
    lockHint.textContent = c.lockHint || DEFAULT_CONTENT.lockHint;

    // Viewer mode hides edit/upload buttons cleanly when sending to Velin
    const hasExportedGiftData = !!(window.GIFT_DATA && typeof window.GIFT_DATA === 'object');
    const shouldEdit = isEditQueryParam || (c.showEditControls && !hasExportedGiftData);
    document.body.classList.toggle('viewer-mode', !shouldEdit);
    openEditorTrigger.hidden = hasExportedGiftData && !isEditQueryParam;
    if (floatingEditBtn) {
      floatingEditBtn.hidden = !shouldEdit;
    }
  }

  function initLockScreen() {
    const alreadyUnlocked = sessionStorage.getItem('olu_unlocked') === '1';
    if (siteContent.lockEnabled && siteContent.lockPin && !alreadyUnlocked && !isEditQueryParam) {
      lockScreen.hidden = false;
      lockScreen.classList.remove('is-unlocked');
      document.body.classList.add('modal-open');
    } else {
      lockScreen.hidden = true;
    }

    lockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = lockPinInput.value.trim();
      const target = String(siteContent.lockPin || '').trim();
      if (entered.toLowerCase() === target.toLowerCase()) {
        sessionStorage.setItem('olu_unlocked', '1');
        lockError.hidden = true;
        lockScreen.classList.add('is-unlocked');
        document.body.classList.remove('modal-open');
        setTimeout(() => {
          lockScreen.hidden = true;
        }, 560);
        showToast(`Welcome home, ${siteContent.partnerName} ♡`);
      } else {
        lockError.hidden = false;
        lockCard.classList.remove('is-shaking');
        void lockCard.offsetWidth;
        lockCard.classList.add('is-shaking');
        lockPinInput.select();
      }
    });
  }

  function fillEditorForm() {
    const c = { ...DEFAULT_CONTENT, ...siteContent };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val ?? '';
    };

    // Welcome
    setVal('edWelcomeEyebrow', c.welcomeEyebrow);
    setVal('edWelcomeTitle', c.welcomeTitle);
    setVal('edWelcomeSubtitle', c.welcomeSubtitle);
    setVal('edWelcomeNote', c.welcomeNote);
    setVal('edCreatorName', c.creatorName);
    setVal('edPartnerName', c.partnerName);
    setVal('edWelcomeDate', c.welcomeDate);
    setVal('edOpenSurpriseText', c.openSurpriseText);

    // Memories
    setVal('edMemoriesEyebrow', c.memoriesEyebrow);
    setVal('edMemoriesTitle', c.memoriesTitle);
    setVal('edMemoriesSubtitle', c.memoriesSubtitle);

    // Wishes
    setVal('edWishesEyebrow', c.wishesEyebrow);
    setVal('edWishesTitle', c.wishesTitle);
    setVal('edWishesSubtitle', c.wishesSubtitle);
    setVal('edWish1Title', c.wishes[0]?.title);
    setVal('edWish1Text', c.wishes[0]?.text);
    setVal('edWish2Title', c.wishes[1]?.title);
    setVal('edWish2Text', c.wishes[1]?.text);
    setVal('edWish3Title', c.wishes[2]?.title);
    setVal('edWish3Text', c.wishes[2]?.text);

    // Timeline
    setVal('edTimelineEyebrow', c.timelineEyebrow);
    setVal('edTimelineTitle', c.timelineTitle);
    setVal('edTimelineSubtitle', c.timelineSubtitle);

    // New Year 2027
    setVal('edNyEyebrow', c.nyEyebrow);
    setVal('edNyLineTop', c.nyLineTop);
    setVal('edNyYear', c.nyYear);
    setVal('edNyTagline', c.nyTagline);
    setVal('edNyMessage', c.nyMessage);
    setVal('edMakeWishBtnText', c.makeWishBtnText);
    setVal('edNySecretWish', c.nySecretWish);
    setVal('edFooterCredit', c.footerCredit);

    // Letter
    setVal('edLetterEyebrow', c.letterEyebrow);
    setVal('edLetterTitle', c.letterTitle);
    setVal('edEnvelopeHint', c.envelopeHint);
    setVal('edWaxSealText', c.waxSealText);
    setVal('edLetterSalutation', c.letterSalutation);
    setVal('edLetterParagraphs', (c.letterParagraphs || []).join('\n\n'));
    setVal('edLetterLove', c.letterLove);
    setVal('edLetterSignFrom', c.letterSignFrom);

    // Privacy
    document.getElementById('edLockEnabled').checked = !!c.lockEnabled;
    setVal('edLockTitle', c.lockTitle || `Just For You, ${c.partnerName}`);
    setVal('edLockPin', c.lockPin);
    setVal('edLockHint', c.lockHint);
    document.getElementById('edShowEditControls').checked = c.showEditControls !== false;
  }

  function openEditorModal() {
    fillEditorForm();
    editorModal.hidden = false;
    document.body.classList.add('modal-open');
    refreshIcons();
  }

  function closeEditorModal() {
    editorModal.hidden = true;
    if (lightboxModal.hidden && timelineModal.hidden && confirmModal.hidden && lockScreen.hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  function initEditor() {
    openEditorTrigger.addEventListener('click', openEditorModal);
    if (floatingEditBtn) {
      floatingEditBtn.addEventListener('click', openEditorModal);
    }
    closeEditorBtn.addEventListener('click', closeEditorModal);
    editorCancelBtn.addEventListener('click', closeEditorModal);
    document.querySelector('[data-close-editor]').addEventListener('click', closeEditorModal);

    editorModal.querySelectorAll('.editor-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        editorModal.querySelectorAll('.editor-tab').forEach((t) => t.classList.toggle('active', t === tab));
        editorModal.querySelectorAll('.editor-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === target));
      });
    });

    editorForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const getVal = (id) => document.getElementById(id)?.value.trim() ?? '';
      const rawParas = getVal('edLetterParagraphs')
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);

      siteContent = {
        ...siteContent,
        welcomeEyebrow: getVal('edWelcomeEyebrow'),
        welcomeTitle: getVal('edWelcomeTitle') || DEFAULT_CONTENT.welcomeTitle,
        welcomeSubtitle: getVal('edWelcomeSubtitle'),
        welcomeNote: getVal('edWelcomeNote'),
        creatorName: getVal('edCreatorName') || 'Raffy',
        partnerName: getVal('edPartnerName') || 'Velin',
        welcomeDate: getVal('edWelcomeDate') || '12 August 2026',
        openSurpriseText: getVal('edOpenSurpriseText') || DEFAULT_CONTENT.openSurpriseText,
        memoriesEyebrow: getVal('edMemoriesEyebrow'),
        memoriesTitle: getVal('edMemoriesTitle') || DEFAULT_CONTENT.memoriesTitle,
        memoriesSubtitle: getVal('edMemoriesSubtitle'),
        wishesEyebrow: getVal('edWishesEyebrow'),
        wishesTitle: getVal('edWishesTitle') || DEFAULT_CONTENT.wishesTitle,
        wishesSubtitle: getVal('edWishesSubtitle'),
        wishes: [
          { title: getVal('edWish1Title'), text: getVal('edWish1Text') },
          { title: getVal('edWish2Title'), text: getVal('edWish2Text') },
          { title: getVal('edWish3Title'), text: getVal('edWish3Text') },
        ],
        timelineEyebrow: getVal('edTimelineEyebrow'),
        timelineTitle: getVal('edTimelineTitle') || DEFAULT_CONTENT.timelineTitle,
        timelineSubtitle: getVal('edTimelineSubtitle'),
        nyEyebrow: getVal('edNyEyebrow'),
        nyLineTop: getVal('edNyLineTop') || DEFAULT_CONTENT.nyLineTop,
        nyYear: getVal('edNyYear') || DEFAULT_CONTENT.nyYear,
        nyTagline: getVal('edNyTagline'),
        nyMessage: getVal('edNyMessage'),
        makeWishBtnText: getVal('edMakeWishBtnText') || DEFAULT_CONTENT.makeWishBtnText,
        nySecretWish: getVal('edNySecretWish'),
        footerCredit: getVal('edFooterCredit'),
        letterEyebrow: getVal('edLetterEyebrow'),
        letterTitle: getVal('edLetterTitle') || DEFAULT_CONTENT.letterTitle,
        envelopeHint: getVal('edEnvelopeHint'),
        waxSealText: getVal('edWaxSealText') || DEFAULT_CONTENT.waxSealText,
        letterSalutation: getVal('edLetterSalutation'),
        letterParagraphs: rawParas.length ? rawParas : DEFAULT_CONTENT.letterParagraphs,
        letterLove: getVal('edLetterLove'),
        letterSignFrom: getVal('edLetterSignFrom'),
        lockEnabled: document.getElementById('edLockEnabled').checked,
        lockTitle: getVal('edLockTitle'),
        lockPin: getVal('edLockPin') || '12082026',
        lockHint: getVal('edLockHint'),
        showEditControls: document.getElementById('edShowEditControls').checked,
      };

      await dbSet('content', siteContent);
      applySiteContent();
      closeEditorModal();
      showToast('Semua perubahan tersimpan ♡');
    });

    exportGiftDataBtn.addEventListener('click', () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        content: siteContent,
        memories,
        timeline,
      };
      const fileText = `/* Exported from Our Little Universe */\nwindow.GIFT_DATA = ${JSON.stringify(payload, null, 2)};\n`;
      const blob = new Blob([fileText], { type: 'text/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gift-data.js';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('gift-data.js berhasil didownload ✨');
    });

    importGiftDataBtn.addEventListener('click', () => importGiftFileInput.click());

    importGiftFileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        let text = await file.text();
        // Support both raw JSON and exported gift-data.js format
        text = text.replace(/^\s*\/\*[\s\S]*?\*\/\s*/g, '');
        if (text.includes('window.GIFT_DATA')) {
          const idx = text.indexOf('=');
          text = text.slice(idx + 1).trim().replace(/;\s*$/, '');
        }
        const parsed = JSON.parse(text);
        if (parsed.content) {
          siteContent = { ...DEFAULT_CONTENT, ...parsed.content };
          await dbSet('content', siteContent);
        }
        if (Array.isArray(parsed.memories) && parsed.memories.length) {
          memories = parsed.memories;
          await dbSet('memories', memories);
        }
        if (Array.isArray(parsed.timeline) && parsed.timeline.length) {
          timeline = parsed.timeline;
          await dbSet('timeline', timeline);
        }
        applySiteContent();
        renderMemories();
        renderTimeline();
        fillEditorForm();
        showToast('Backup berhasil diimport ✨');
      } catch {
        showToast('Format file backup tidak valid.');
      }
      importGiftFileInput.value = '';
    });
  }

  /* ------------------------------------------------------------------------
     App Initialization
  ------------------------------------------------------------------------- */
  async function init() {
    const params = new URLSearchParams(window.location.search);
    isEditQueryParam = params.get('edit') === '1';

    updateDaysTogether();
    initStarfield();
    initFloatingHearts();
    initScrollTracking();
    initMusicPlayer();
    initMemories();
    initLoveLetter();
    initWishCards();
    initTimeline();
    initNewYearActions();
    initEditor();

    // Smooth CTA & section scroll buttons
    openSurpriseBtn.addEventListener('click', () => scrollToSection('memories'));
    document.querySelectorAll('[data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => scrollToSection(btn.dataset.scrollTo));
    });
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToSection(link.dataset.nav);
      });
    });

    // Confirm modal actions
    confirmCancelBtn.addEventListener('click', closeConfirm);
    document.querySelector('[data-close-confirm]').addEventListener('click', closeConfirm);
    confirmOkBtn.addEventListener('click', async () => {
      const fn = confirmCallback;
      closeConfirm();
      if (fn) await fn();
    });

    // Priority: IndexedDB (when Raffy edits live in browser) > window.GIFT_DATA > defaults
    const exported = window.GIFT_DATA && typeof window.GIFT_DATA === 'object' ? window.GIFT_DATA : null;

    const savedContent = await dbGet('content');
    if (savedContent && isEditQueryParam) {
      siteContent = { ...DEFAULT_CONTENT, ...savedContent };
    } else if (exported?.content) {
      siteContent = { ...DEFAULT_CONTENT, ...exported.content };
    } else if (savedContent) {
      siteContent = { ...DEFAULT_CONTENT, ...savedContent };
    }

    const savedMemories = await dbGet('memories');
    if (Array.isArray(savedMemories) && savedMemories.length >= CONFIG.MEMORY_SLOTS && (isEditQueryParam || !exported?.memories)) {
      memories = savedMemories;
    } else if (Array.isArray(exported?.memories) && exported.memories.length) {
      memories = exported.memories;
    } else {
      memories = buildInitialMemories();
    }

    const savedTimeline = await dbGet('timeline');
    if (Array.isArray(savedTimeline) && savedTimeline.length > 0 && (isEditQueryParam || !exported?.timeline)) {
      timeline = savedTimeline;
    } else if (Array.isArray(exported?.timeline) && exported.timeline.length) {
      timeline = exported.timeline;
    } else {
      timeline = DEFAULT_TIMELINE.map((t) => ({ ...t }));
    }

    applySiteContent();
    initLockScreen();
    renderMemories();
    renderTimeline();
    refreshIcons();

    // Hide loading screen smoothly
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 650);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
