/* ============================================================
   KOLO ŠTĚSTÍ – logika ukázky
   Kolo má 8 segmentů po 45°. Výsledky jsou záměrně zmanipulované:
   1. pokus: těsně vedle iPhonu
   2. pokus: těsně vedle auta
   3. pokus: „výhra“ ve formě slevy 3 % s okamžitou expirací
   ============================================================ */
(function () {
  'use strict';

  var wheel = document.getElementById('wheel');
  var form = document.getElementById('lucky-form');
  var emailInput = document.getElementById('lucky-email');
  var consent = document.getElementById('lucky-consent');
  var spinBtn = document.getElementById('spin-btn');
  var errorEl = document.getElementById('lucky-error');
  var resultBox = document.getElementById('lucky-result');
  var resultTitle = document.getElementById('result-title');
  var resultText = document.getElementById('result-text');
  var couponEl = document.getElementById('coupon');
  var couponTimerEl = document.getElementById('coupon-timer');
  var resetBtn = document.getElementById('lucky-reset');
  var countEl = document.getElementById('spin-count');
  var winnersEl = document.getElementById('winners');

  var MAX_SPINS = 3;
  var SPIN_MS = 5000;
  var EXTRA_TURNS = 6;

  /* „angle“ = úhel kola (ve stupních od horního středu po směru hodin),
     který se po zastavení ocitne pod ukazatelem. */
  var outcomes = [
    {
      angle: 357,
      title: 'SKORO! 😱',
      text: 'Chybělo pár stupňů k iPhonu 17! To je ohromná smůla. Zkuste to ještě jednou, štěstí se přece musí vrátit.'
    },
    {
      angle: 137,
      title: 'Ach, zase těsně!',
      text: 'Auto bylo na dosah ruky. Třetí pokus máte zdarma, protože v nás věříte a my věříme vám.'
    },
    {
      angle: 247,
      title: 'Vyhráli jste slevu 3 %! 🎉',
      text: 'Gratulujeme! Výhra je vaše, ale rychle: kód platí jen minutu a uplatníte ho při nákupu nad 5 000 Kč.'
    }
  ];

  var spins = 0;
  var rotation = 0;
  var spinning = false;
  var couponId = null;

  /* ---------- Pomocné funkce ---------- */

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function setBusy(busy) {
    spinning = busy;
    spinBtn.disabled = busy || spins >= MAX_SPINS;
    emailInput.disabled = busy;
    spinBtn.textContent = busy ? 'Točí se… 🎡' : (spins === 0 ? 'Zatočit kolem! 🎡' : 'Zkusit štěstí znovu! 🎡');
  }

  function updateCount() {
    countEl.textContent = 'Využité pokusy: ' + spins + ' ze ' + MAX_SPINS;
  }

  /* ---------- Točení ---------- */

  function spin() {
    var outcome = outcomes[spins];
    var needed = (((-outcome.angle - rotation) % 360) + 360) % 360;

    resultBox.hidden = true;
    errorEl.textContent = '';
    setBusy(true);

    rotation += 360 * EXTRA_TURNS + needed;
    wheel.style.transform = 'rotate(' + rotation + 'deg)';

    var done = false;
    function finish() {
      if (done) return;
      done = true;
      wheel.removeEventListener('transitionend', onEnd);
      spins += 1;
      updateCount();
      showResult(outcome);
    }
    function onEnd(e) {
      if (e.target === wheel && e.propertyName === 'transform') finish();
    }
    wheel.addEventListener('transitionend', onEnd);
    setTimeout(finish, SPIN_MS + 300); // pojistka, kdyby událost nepřišla
  }

  function showResult(outcome) {
    resultTitle.textContent = outcome.title;
    resultText.textContent = outcome.text;

    var last = spins >= MAX_SPINS;
    couponEl.hidden = !last;
    resetBtn.hidden = !last;
    resultBox.hidden = false;
    setBusy(false);

    if (last) startCouponTimer();
  }

  function startCouponTimer() {
    var left = 60;
    couponEl.classList.remove('is-expired');
    couponTimerEl.textContent = '01:00';
    clearInterval(couponId);
    couponId = setInterval(function () {
      left -= 1;
      couponTimerEl.textContent = '00:' + String(Math.max(left, 0)).padStart(2, '0');
      if (left <= 0) {
        clearInterval(couponId);
        couponEl.classList.add('is-expired');
        couponTimerEl.textContent = 'vypršelo';
      }
    }, 1000);
  }

  /* ---------- Události ---------- */

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (spinning || spins >= MAX_SPINS) return;

    if (!isEmail(emailInput.value.trim())) {
      errorEl.textContent = 'Tohle nevypadá jako e-mail. Bez e-mailu se kolo netočí, jinak by to přece nebylo fér.';
      emailInput.focus();
      return;
    }
    if (!consent.checked) {
      errorEl.textContent = 'Bez souhlasu s 214 partnery vyhrát nelze. Je to jen pro vaše dobro.';
      return;
    }
    spin();
  });

  resetBtn.addEventListener('click', function () {
    clearInterval(couponId);
    spins = 0;
    resultBox.hidden = true;
    updateCount();
    setBusy(false);
    emailInput.focus();
  });

  /* ---------- Falešné počítadlo „výherců“ ---------- */

  var winners = 4812;
  var nf = new Intl.NumberFormat('cs-CZ');
  setInterval(function () {
    winners += 1 + Math.floor(Math.random() * 3);
    winnersEl.textContent = nf.format(winners);
  }, 3000);

  updateCount();
})();
