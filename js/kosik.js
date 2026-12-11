/* ============================================================
   KOŠÍK PASTÍ – logika ukázky
   - falešný odpočet, který se po vypršení resetuje
   - „právě si to prohlíží X lidí“ (náhodné číslo)
   - předzaškrtnuté doplňky a nejdražší předvybraná doprava
   - poplatky, které se objeví až v posledním kroku
   ============================================================ */
(function () {
  'use strict';

  var BASE_PRICE = 199;
  var TIMER_START = 10 * 60; // 10 minut

  var ADDONS = {
    insurance: { label: 'Pojištění proti ztrátě druhé ponožky', price: 49 },
    wrap:      { label: 'Prémiové balení (krabička, mašle, slzy dojetí)', price: 29 },
    news:      { label: 'Ponožkový newsletter (zdarma*)', price: 9 }
  };

  var SHIPPING = {
    express:  { label: 'Expresní kurýr (zítra)', price: 129 },
    standard: { label: 'Standardní doprava', price: 59 },
    eco:      { label: 'Ekonomická doprava (3–5 měsíců)', price: 0 }
  };

  var FEES = [
    { label: 'Manipulační poplatek', price: 39 },
    { label: 'Poplatek za zpracování poplatků', price: 15 },
    { label: 'Poplatek za platbu kartou (jiný způsob nemáte)', price: 19 },
    { label: 'Poplatek za dýchání vzduchu při nákupu', price: 9 }
  ];

  var COFFEE = { label: 'Příspěvek na kávu pro ředitele ponožkárny', price: 25 };

  var stepsEls = document.querySelectorAll('.shop-step');
  var stepper = document.querySelectorAll('#shop-steps li');
  var shameEl = document.getElementById('shop-shame');
  var summaryList = document.getElementById('summary-list');
  var grandTotalEl = document.getElementById('grand-total');
  var timerEl = document.getElementById('timer');
  var topbarText = document.getElementById('topbar-text');
  var viewersEl = document.getElementById('viewers');

  var currentStep = 1;
  var resets = 0;
  var timeLeft = TIMER_START;
  var coffeeChecked = true;

  /* ---------- Pomocné funkce ---------- */

  var nf = new Intl.NumberFormat('cs-CZ');
  function money(n) {
    return nf.format(n) + ' Kč';
  }

  function isAddonOn(id) {
    var input = document.querySelector('input[data-addon="' + id + '"]');
    return !!(input && input.checked);
  }

  function selectedShipping() {
    var r = document.querySelector('input[name="ship"]:checked');
    return r ? r.value : 'express';
  }

  /* Součet toho, co zákazník v daném kroku „vidí“ (bez poplatků) */
  function visibleTotal() {
    var sum = BASE_PRICE;
    Object.keys(ADDONS).forEach(function (id) {
      if (isAddonOn(id)) sum += ADDONS[id].price;
    });
    if (currentStep >= 3) sum += SHIPPING[selectedShipping()].price;
    return sum;
  }

  /* Skutečná konečná cena včetně všech poplatků */
  function fullTotal() {
    var sum = BASE_PRICE;
    Object.keys(ADDONS).forEach(function (id) {
      if (isAddonOn(id)) sum += ADDONS[id].price;
    });
    sum += SHIPPING[selectedShipping()].price;
    FEES.forEach(function (f) { sum += f.price; });
    if (coffeeChecked) sum += COFFEE.price;
    return sum;
  }

  function updateMiniTotals() {
    document.querySelectorAll('[data-total]').forEach(function (el) {
      el.textContent = money(visibleTotal());
    });
  }

  /* ---------- Kroky ---------- */

  function showStep(n) {
    currentStep = n;
    stepsEls.forEach(function (s) {
      s.classList.toggle('is-active', s.getAttribute('data-shop-step') === String(n));
    });
    stepper.forEach(function (li, i) {
      li.classList.toggle('is-current', i + 1 === n);
      li.classList.toggle('is-done', i + 1 < n);
    });
    updateMiniTotals();
    if (n === 4) buildSummary();
    if (n === 5) showResult();
  }

  function buildSummary() {
    summaryList.innerHTML = '';

    function addRow(label, price, extraClass) {
      var li = document.createElement('li');
      li.className = 'cart-row' + (extraClass ? ' ' + extraClass : '');
      var span = document.createElement('span');
      span.textContent = label;
      var strong = document.createElement('strong');
      strong.textContent = money(price);
      li.appendChild(span);
      li.appendChild(strong);
      summaryList.appendChild(li);
      return li;
    }

    addRow('🧦 Ponožky s kočkou „Mňau Max“', BASE_PRICE);
    Object.keys(ADDONS).forEach(function (id) {
      if (isAddonOn(id)) addRow(ADDONS[id].label, ADDONS[id].price);
    });
    var ship = SHIPPING[selectedShipping()];
    addRow(ship.label, ship.price);

    // Poplatky: začnou skryté a postupně se „vyklopí“ (přechod v CSS)
    var feeRows = [];
    FEES.forEach(function (f) {
      feeRows.push(addRow(f.label, f.price, 'cart-row--fee'));
    });

    // Předzaškrtnutý „příspěvek“ s checkboxem
    var coffeeLi = document.createElement('li');
    coffeeLi.className = 'cart-row cart-row--fee';
    coffeeLi.innerHTML =
      '<label class="check">' +
      '<input type="checkbox" id="coffee-check"' + (coffeeChecked ? ' checked' : '') + '>' +
      '<span class="check__box"></span>' +
      '<span class="check__text"></span>' +
      '</label>' +
      '<strong></strong>';
    coffeeLi.querySelector('.check__text').textContent = COFFEE.label;
    coffeeLi.querySelector('strong').textContent = money(COFFEE.price);
    summaryList.appendChild(coffeeLi);
    feeRows.push(coffeeLi);

    coffeeLi.querySelector('input').addEventListener('change', function (e) {
      coffeeChecked = e.target.checked;
      updateGrand();
    });

    updateGrand(true);

    // Po chvíli se poplatky postupně objeví, jeden po druhém
    feeRows.forEach(function (row, i) {
      row.style.transitionDelay = (0.5 + i * 0.45) + 's';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { row.classList.add('is-visible'); });
      });
    });

    // Celková cena „naskočí“ až po posledním poplatku
    setTimeout(updateGrand, 500 + feeRows.length * 450);
  }

  /* Plynulé přepočítání celkové ceny. První volání ukáže cenu „před poplatky“. */
  function updateGrand(beforeFees) {
    var target = beforeFees === true ? visibleOnly() : fullTotal();
    animateNumber(grandTotalEl, target);
    grandTotalEl.classList.toggle('is-bad', beforeFees !== true);
  }

  function visibleOnly() {
    var sum = BASE_PRICE;
    Object.keys(ADDONS).forEach(function (id) {
      if (isAddonOn(id)) sum += ADDONS[id].price;
    });
    return sum + SHIPPING[selectedShipping()].price;
  }

  var animId = null;
  function animateNumber(el, to) {
    var from = parseInt(el.getAttribute('data-value') || '0', 10);
    var start = null;
    if (animId) cancelAnimationFrame(animId);
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / 600, 1);
      var v = Math.round(from + (to - from) * p);
      el.textContent = money(v);
      if (p < 1) animId = requestAnimationFrame(frame);
      else el.setAttribute('data-value', String(to));
    }
    animId = requestAnimationFrame(frame);
  }

  function showResult() {
    var final = fullTotal();
    var extra = Math.round(((final - BASE_PRICE) / BASE_PRICE) * 100);
    document.getElementById('final-price').textContent = money(final);
    document.getElementById('final-text').textContent =
      'Z původních ' + money(BASE_PRICE) + ' se stalo ' + money(final) + '. To je o ' + extra +
      ' % víc, než jste viděli na začátku, a s většinou poplatků jste nemuseli nikdy výslovně souhlasit.';
    document.getElementById('final-resets').textContent = resets > 0
      ? 'Odpočet „poslední šance“ se mezitím resetoval ' + resets + '×.'
      : 'Odpočet „poslední šance“ jste stihli, než se resetoval. Příště zkuste počkat.';
  }

  /* ---------- Události ---------- */

  document.querySelector('.shop').addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) showStep(Math.min(currentStep + 1, 5));
    if (e.target.closest('[data-prev]')) showStep(Math.max(currentStep - 1, 1));
  });

  // Zahanbování při zrušení pojištění
  document.querySelector('input[data-addon="insurance"]').addEventListener('change', function (e) {
    shameEl.textContent = e.target.checked
      ? ''
      : 'Opravdu chcete riskovat? 😱 Bez pojištění je ztráta ponožky čistě vaše vina.';
  });

  document.querySelector('.shop').addEventListener('change', function (e) {
    if (e.target.matches('[data-addon], input[name="ship"]')) updateMiniTotals();
  });

  document.getElementById('pay-btn').addEventListener('click', function () { showStep(5); });

  document.getElementById('shop-restart').addEventListener('click', function () {
    document.querySelectorAll('input[data-addon]').forEach(function (i) { i.checked = true; });
    document.querySelector('input[name="ship"][value="express"]').checked = true;
    coffeeChecked = true;
    shameEl.textContent = '';
    grandTotalEl.setAttribute('data-value', '0');
    showStep(1);
  });

  /* ---------- Falešný odpočet (po vypršení se resetuje) ---------- */

  function formatTime(s) {
    var m = Math.floor(s / 60);
    var sec = s % 60;
    return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  function tick() {
    timeLeft -= 1;
    if (timeLeft > 0) {
      timerEl.textContent = formatTime(timeLeft);
      return;
    }

    // Vypršelo… a hned se to vymyslí znovu
    clearInterval(timerId);
    document.getElementById('shop-topbar').classList.add('is-expired');
    topbarText.textContent = '😱 Sleva vypršela! … Dobře, to byl vtip. Máte dalších 10 minut!';
    resets += 1;

    setTimeout(function () {
      timeLeft = TIMER_START;
      document.getElementById('shop-topbar').classList.remove('is-expired');
      topbarText.innerHTML = '🔥 JEN DNES! Tato cena končí za <strong id="timer">10:00</strong>';
      timerEl = document.getElementById('timer');
      timerId = setInterval(tick, 1000);
    }, 3000);
  }

  var timerId = setInterval(tick, 1000);

  // Pro rychlé vyzkoušení: kliknutím na odpočet se zbývající čas zkrátí na 5 s
  document.getElementById('shop-topbar').addEventListener('click', function () {
    if (timeLeft > 5) {
      timeLeft = 5;
      timerEl.textContent = formatTime(timeLeft);
    }
  });

  /* ---------- „Právě si to prohlíží X lidí“ ---------- */

  var viewers = 17;
  setInterval(function () {
    viewers += Math.round(Math.random() * 6 - 3);
    viewers = Math.max(12, Math.min(29, viewers));
    viewersEl.textContent = viewers;
  }, 2500);

  updateMiniTotals();
})();
