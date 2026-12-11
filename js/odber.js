/* ============================================================
   ZRUŠIT ODBĚR – logika ukázky
   1. utíkající tlačítko „Zrušit odběr“
   2. povinná anketa (min. 80 znaků)
   3. confirmshaming
   4. ověření „nejste robot“ (posuvník přesně na 73)
   5. výsledek se statistikou
   ============================================================ */
(function () {
  'use strict';

  var stepsEls = document.querySelectorAll('.unsub-step');
  var arena = document.getElementById('arena');
  var runaway = document.getElementById('runaway');
  var arenaNote = document.getElementById('arena-note');
  var stayBtn = document.getElementById('stay-btn');

  var reason = document.getElementById('reason');
  var reasonCount = document.getElementById('reason-count');
  var reasonNext = document.getElementById('reason-next');

  var shameStay = document.getElementById('shame-stay');
  var shameLeave = document.getElementById('shame-leave');

  var range = document.getElementById('robot-range');
  var rangeValue = document.getElementById('robot-value');
  var robotMsg = document.getElementById('robot-msg');
  var robotNext = document.getElementById('robot-next');

  var MAX_DODGES = 7;         // tolikrát tlačítko uteče, potom se „vzdá“
  var MIN_CHARS = 80;
  var TARGET = 73;
  var DODGE_COOLDOWN = 220;   // ms mezi dvěma úhyby
  var NOTE_SPACE = 24;        // místo dole v hřišti pro popisek

  // Uživatelé s „omezit animace“ dostanou tlačítko, které neutíká
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var dodges = 0;       // úhyby v aktuálním kole
  var totalDodges = 0;  // úhyby celkem (do statistiky)
  var lastDodge = 0;
  var startTime = Date.now();

  var dodgeNotes = [
    'Ups, uklouzlo mi to.',
    'Hej, to bolí!',
    'Já jsem plaché tlačítko.',
    'Vedle! Zkuste to znovu.',
    'Dnes mám trému.',
    'Ještě kousek, drží se vám to.',
    'Tak dobře… už se nebudu bránit.'
  ];

  /* ---------- Kroky ---------- */

  function showStep(n) {
    var active = null;
    stepsEls.forEach(function (s) {
      var on = s.getAttribute('data-unsub-step') === String(n);
      s.classList.toggle('is-active', on);
      if (on) active = s;
    });

    // Čtečky obrazovky: fokus na nadpis nového kroku
    var h = active && active.querySelector('h2');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }

  /* ---------- Krok 1: utíkající tlačítko ---------- */

  function resetRunaway() {
    dodges = 0;
    runaway.classList.remove('is-tired');
    runaway.textContent = 'Zrušit odběr';
    runaway.style.left = '';
    runaway.style.top = '';
    arenaNote.textContent = '';
    if (reduceMotion) {
      arenaNote.textContent = 'Máte zapnuté omezení animací, takže tlačítko zůstává stát. Tentokrát vám dark pattern vychází vstříc.';
    }
  }

  /* Přesun tlačítka na místo co nejdál od kurzoru */
  function dodge(px, py) {
    var now = Date.now();
    if (now - lastDodge < DODGE_COOLDOWN) return;
    lastDodge = now;

    // Poslední úhyb: nejdřív se změní text (a šířka), teprve potom se měří
    if (dodges + 1 >= MAX_DODGES) {
      runaway.classList.add('is-tired');
      runaway.textContent = 'Dobře, klikni na mě…';
    }

    var a = arena.getBoundingClientRect();
    var halfW = runaway.offsetWidth / 2;
    var halfH = runaway.offsetHeight / 2;
    var best = null;
    var bestDist = -1;

    for (var i = 0; i < 14; i++) {
      // Okraj 8 px (kvůli naklonění tlačítka) a dole místo pro popisek
      var cx = halfW + 8 + Math.random() * (a.width - halfW * 2 - 16);
      var cy = halfH + 8 + Math.random() * (a.height - halfH * 2 - 16 - NOTE_SPACE);
      var dist = Math.hypot(a.left + cx - px, a.top + cy - py);
      if (dist > bestDist) {
        bestDist = dist;
        best = { x: cx, y: cy };
      }
    }

    runaway.style.left = best.x + 'px';
    runaway.style.top = best.y + 'px';

    dodges += 1;
    totalDodges += 1;

    if (dodges >= MAX_DODGES) {
      runaway.classList.add('is-tired');
      runaway.textContent = 'Dobře, klikni na mě…';
      arenaNote.textContent = dodgeNotes[dodgeNotes.length - 1];
    } else {
      arenaNote.textContent = dodgeNotes[Math.min(dodges - 1, dodgeNotes.length - 2)] + ' (úhyb ' + dodges + ' z ' + MAX_DODGES + ')';
    }
  }

  function isCaught() {
    return reduceMotion || dodges >= MAX_DODGES;
  }

  // Myš: tlačítko uhne dřív, než na něj kurzor dosáhne
  arena.addEventListener('pointermove', function (e) {
    if (isCaught()) return;
    var r = runaway.getBoundingClientRect();
    var dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
    var dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
    if (Math.hypot(dx, dy) < 70) dodge(e.clientX, e.clientY);
  });

  // Dotyk: tlačítko uhne v okamžiku, kdy se ho prst dotkne
  runaway.addEventListener('pointerdown', function (e) {
    if (isCaught()) return;
    e.preventDefault();
    dodge(e.clientX, e.clientY);
  });

  runaway.addEventListener('click', function (e) {
    // e.detail === 0 znamená aktivaci klávesnicí, ta projde vždy
    if (!isCaught() && e.detail !== 0) {
      e.preventDefault();
      var r = runaway.getBoundingClientRect();
      dodge(r.left + r.width / 2, r.top + r.height / 2);
      return;
    }
    showStep(2);
    reason.focus();
  });

  stayBtn.addEventListener('click', function () {
    arenaNote.textContent = 'Díky, že zůstáváte! Právě jsme vám zdvojnásobili počet e-mailů. 🎁';
  });

  window.addEventListener('resize', function () {
    // Po změně velikosti se tlačítko vrátí doprostřed hřiště
    runaway.style.left = '';
    runaway.style.top = '';
  });

  /* ---------- Krok 2: povinná anketa ---------- */

  reason.addEventListener('input', function () {
    var len = reason.value.trim().length;
    reasonCount.textContent = len + ' / ' + MIN_CHARS + ' znaků';
    reasonNext.disabled = len < MIN_CHARS;
  });

  reasonNext.addEventListener('click', function () {
    showStep(3);
  });

  /* ---------- Krok 3: confirmshaming ---------- */

  shameStay.addEventListener('click', function () {
    // „Zůstat“ vás pošle zpátky na začátek, protože roach motel
    resetRunaway();
    arenaNote.textContent = 'Skvělé rozhodnutí! 🎁 Pro jistotu vás vracíme na začátek.';
    showStep(1);
  });

  shameLeave.addEventListener('click', function () {
    showStep(4);
  });

  /* ---------- Krok 4: ověření „nejste robot“ ---------- */

  range.addEventListener('input', function () {
    var v = Number(range.value);
    rangeValue.textContent = v;
    robotNext.disabled = v !== TARGET;

    if (v === TARGET) robotMsg.textContent = 'Přesně! Jste (nejspíš) člověk.';
    else if (Math.abs(v - TARGET) <= 5) robotMsg.textContent = 'Blízko, ale roboti umí blízko taky.';
    else robotMsg.textContent = 'Ne. Tohle by udělal robot.';
  });

  robotNext.addEventListener('click', function () {
    document.getElementById('stat-dodges').textContent = totalDodges;
    document.getElementById('stat-chars').textContent = reason.value.trim().length;
    document.getElementById('stat-time').textContent = Math.round((Date.now() - startTime) / 1000);
    showStep(5);
  });

  /* ---------- Krok 5: restart ---------- */

  document.getElementById('unsub-restart').addEventListener('click', function () {
    totalDodges = 0;
    startTime = Date.now();
    reason.value = '';
    reasonCount.textContent = '0 / ' + MIN_CHARS + ' znaků';
    reasonNext.disabled = true;
    range.value = 50;
    rangeValue.textContent = '50';
    robotMsg.textContent = '';
    robotNext.disabled = true;
    resetRunaway();
    showStep(1);
  });

  resetRunaway();
})();
