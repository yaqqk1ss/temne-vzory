/* ============================================================
   COOKIE PEKLO – logika ukázky
   - krok 1: banner s odpočtem „souhlasu mlčením“
   - krok 2: kategorie, odmítnutí je zahanbováno
   - krok 3: partneři, někteří se po vypnutí zapnou zpět
   - krok 4: potvrzení s výčitkami svědomí
   - krok 5: výsledek se statistikou
   ============================================================ */
(function () {
  'use strict';

  var overlay = document.getElementById('cookie-overlay');
  var progress = document.getElementById('cookie-progress');
  var steps = overlay.querySelectorAll('.cookie-step');
  var countdownEl = document.getElementById('cookie-countdown');
  var shameEl = document.getElementById('cookie-shame');
  var partnerList = document.getElementById('partner-list');
  var partnerMsg = document.getElementById('partner-msg');

  var COUNTDOWN_START = 15;
  var timerId = null;
  var startTime = 0;
  var clicks = 0;
  var flips = 0;
  var accepted = false; // přijal uživatel vše (true), nebo odmítl (false)?

  /* Partneři. liAttempts = kolik pokusů je potřeba, aby se „oprávněný zájem“ vzdal. */
  var partners = [
    { name: 'Klikací Data s.r.o.', li: 0 },
    { name: 'ShadowTrack Ltd.', li: 0 },
    { name: 'Reklamex Global', li: 3 },
    { name: 'Cookiemonster Analytics', li: 0 },
    { name: 'Vaše sousedka Marie (síť)', li: 0 },
    { name: 'BigBrother Metrics', li: 3 },
    { name: 'Stalker.io', li: 0 },
    { name: 'Pixelový špión', li: 0 },
    { name: 'AdPúdlo', li: 3 },
    { name: 'Datový trhovec', li: 0 },
    { name: 'KdoJsteVy.cz', li: 3 },
    { name: 'Bratři Sledovatelé', li: 0 }
  ];

  var liMessages = [
    'Partner tvrdí, že má oprávněný zájem. Zapnuto zpět.',
    'Ještě jednou? Opravdu? Oprávněný zájem je oprávněný.',
    'Dobrá, dobrá. Ale pamatujte, že nám tím ubližujete.'
  ];

  var shameMessages = {
    'analytické': 'Bez analytiky nevíme, kde web zlepšit. Bude to bolet i vás.',
    'marketingové': 'Skvělé. Příště vám nezobrazíme jedinou relevantní reklamu. Smutné.',
    'sledování myši': 'Sledování myši vypnuto. Vaše myš se cítí opuštěná.'
  };

  /* ---------- Pomocné funkce ---------- */

  // Zbytek stránky se při otevřené liště „vypne“ (nelze na něj tabovat ani klikat)
  var behind = document.querySelectorAll('.skip-link, .site-header, main, .site-footer');

  function setBehindInert(on) {
    behind.forEach(function (el) {
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  function showStep(n) {
    var active = null;
    steps.forEach(function (s) {
      var isActive = s.getAttribute('data-step') === String(n);
      s.classList.toggle('is-active', isActive);
      if (isActive) active = s;
    });
    if (n <= 4) {
      progress.textContent = 'Krok ' + n + ' z 4';
      progress.hidden = false;
    } else {
      progress.hidden = true;
    }
    // Odpočet běží jen na úvodním banneru
    if (n !== 1) stopCountdown();
    overlay.querySelector('.cookie-box').scrollTop = 0;

    // Fokus na první ovládací prvek nového kroku
    var first = active && active.querySelector('button:not([disabled]), input:not([disabled])');
    if (first) first.focus({ preventScroll: true });
  }

  function openOverlay() {
    clicks = 0;
    flips = 0;
    accepted = false;
    startTime = Date.now();
    shameEl.textContent = '';
    partnerMsg.textContent = '';
    overlay.querySelectorAll('input[data-category]').forEach(function (i) { i.checked = true; });
    buildPartners();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setBehindInert(true);
    showStep(1);
    startCountdown();
  }

  function closeOverlay() {
    stopCountdown();
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    setBehindInert(false);
  }

  function startCountdown() {
    var left = COUNTDOWN_START;
    countdownEl.textContent = left;
    stopCountdown();
    timerId = setInterval(function () {
      left -= 1;
      countdownEl.textContent = left;
      if (left <= 0) {
        stopCountdown();
        finish(true, true);
      }
    }, 1000);
  }

  function stopCountdown() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  /* ---------- Výsledek ---------- */

  function finish(didAccept, silent) {
    stopCountdown();
    accepted = didAccept;
    var seconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));

    document.getElementById('stat-clicks').textContent = clicks;
    document.getElementById('stat-time').textContent = seconds;
    document.getElementById('stat-flips').textContent = flips;

    var title = document.getElementById('result-title');
    var text = document.getElementById('result-text');
    var compare = document.getElementById('result-compare');

    if (silent) {
      title.textContent = 'Souhlas udělen vaším mlčením';
      text.textContent = 'Neudělali jste nic, a tak jsme usoudili, že souhlasíte se vším. Právně je to sporné, prakticky nás to nezajímá.';
      compare.textContent = 'Pohodlné pro nás, nepohodlné pro vás. Přesně tak to funguje.';
    } else if (didAccept) {
      title.textContent = 'Děkujeme za důvěru! 🍪';
      text.textContent = 'Přijali jste všechno. Jedno kliknutí, žádné otázky. Přesně tohle chtěl autor lišty.';
      compare.textContent = 'Přijetí trvá 1 kliknutí. Zkuste si teď cestu odmítnutí, uvidíte rozdíl.';
    } else {
      title.textContent = 'Odmítli jste. Gratulujeme!';
      text.textContent = 'Prošli jste celým peklem a vyšli z něj s čistým svědomím. Většina lidí by to vzdala dřív.';
      compare.textContent = 'Přijetí by stálo 1 kliknutí. Odmítnutí vás stálo ' + clicks + '. Takhle vypadá asymetrie voleb.';
    }
    showStep(5);
  }

  /* ---------- Partneři ---------- */

  function buildPartners() {
    partnerList.innerHTML = '';
    partners.forEach(function (p, index) {
      p.attempts = 0;
      var li = document.createElement('li');
      li.className = 'switch-row';
      li.innerHTML =
        '<div><strong></strong><span>' +
        (p.li ? 'Právní základ: oprávněný zájem' : 'Právní základ: souhlas (zatím)') +
        '</span></div>' +
        '<label class="switch">' +
        '<input type="checkbox" checked data-partner="' + index + '">' +
        '<span class="switch__slider"></span>' +
        '</label>';
      li.querySelector('strong').textContent = p.name;
      li.querySelector('input').setAttribute('aria-label', p.name);
      partnerList.appendChild(li);
    });
  }

  partnerList.addEventListener('change', function (e) {
    var input = e.target;
    if (!input.matches('input[data-partner]')) return;
    var p = partners[Number(input.getAttribute('data-partner'))];

    // Zapnutí zpět je vždy v pořádku
    if (input.checked) return;

    // „Oprávněný zájem“: partner se po vypnutí zapne zpět
    if (p.li && p.attempts < p.li - 1) {
      var msg = liMessages[Math.min(p.attempts, liMessages.length - 2)];
      p.attempts += 1;
      flips += 1;
      setTimeout(function () {
        input.checked = true;
        partnerMsg.textContent = p.name + ': ' + msg;
      }, 700);
      return;
    }

    if (p.li) partnerMsg.textContent = p.name + ': ' + liMessages[2];
    else partnerMsg.textContent = '';
  });

  /* ---------- Kategorie (confirmshaming) ---------- */

  overlay.addEventListener('change', function (e) {
    var input = e.target;
    if (!input.matches('input[data-category]')) return;
    var key = input.getAttribute('data-category');
    shameEl.textContent = input.checked ? '' : shameMessages[key];
  });

  /* ---------- Počítání kliknutí a navigace mezi kroky ---------- */

  overlay.addEventListener('click', function (e) {
    // Počítáme tlačítka a přepínače (label vyvolá klik na input, počítá se jednou)
    // Tlačítka „Zkusit znovu“ a „Zavřít“ do statistiky nepatří
    var counted = e.target.closest('button, input');
    var isControl = counted && (counted.id === 'cookie-retry' || counted.id === 'cookie-close');
    if (counted && !counted.disabled && !isControl && accepted === false) clicks += 1;

    var accept = e.target.closest('[data-accept]');
    if (accept) {
      finish(true, false);
      return;
    }

    var go = e.target.closest('[data-go]');
    if (go) {
      var n = Number(go.getAttribute('data-go'));
      if (n === 5) finish(false, false);
      else showStep(n);
    }
  });

  document.getElementById('cookie-close').addEventListener('click', function () {
    closeOverlay();
    document.getElementById('poucenie').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('cookie-retry').addEventListener('click', openOverlay);
  document.getElementById('znovu-lista').addEventListener('click', openOverlay);

  // Lišta naskočí po krátké pauze, aby působila „nečekaně“
  setTimeout(openOverlay, 1200);
})();
