/* ============================================================
   TEMNÉ VZORY – společný skript pro všechny stránky
   1. Hamburger menu
   2. Akordeon (katalog vzorů)
   3. Falešné „podmínky použití“ v patičce
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. HAMBURGER MENU
     ---------------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('hlavni-nav');
  var desktopQuery = window.matchMedia('(min-width: 820px)');

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    // Po kliknutí na odkaz se menu zavře
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    // Klávesa Escape menu zavře a vrátí fokus na tlačítko
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Kliknutí mimo menu ho zavře
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (!e.target.closest('.site-header')) setMenu(false);
    });

    // Při přechodu na desktop se stav menu srovná
    desktopQuery.addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ----------------------------------------------------------
     2. AKORDEON
     ---------------------------------------------------------- */
  document.querySelectorAll('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ----------------------------------------------------------
     3. FALEŠNÉ PODMÍNKY POUŽITÍ
     ---------------------------------------------------------- */
  var termsOpeners = document.querySelectorAll('[data-open-terms]');
  if (!termsOpeners.length) return;

  var clauses = [
    'Používáním tohoto webu souhlasíte s tím, že nic z něj nemusíte číst. My to stejně nečteme taky.',
    'Vaši duši si nenárokujeme. Jen její zálohu. A občas na ni mrkneme.',
    'Tlačítko „Souhlasím“ je velké, protože na něj chceme, abyste klikli. Tlačítko „Nesouhlasím“ je malé z přesně stejného důvodu.',
    'Pokud tyto podmínky změníme, neuvědomíme vás o tom. Je to pro vaše dobro.',
    'Cokoli, co si v těchto podmínkách přečtete, bylo napsáno pro zábavu. Cokoli, co jste přehlédli, bylo napsáno vážně.',
    'Slibujeme, že nic neukládáme, nikam neodesíláme a nikomu neprodáváme. To je jediná věta v podmínkách, která je opravdu pravdivá: jde o školní projekt.',
    'Odstavec 7 byl odstraněn. Odstavec 8 odkazuje na odstavec 7.',
    'Pokud s něčím nesouhlasíte, zavřete okno. Tím vyjadřujete souhlas se vším.'
  ];

  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'terms-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'terms-title');
  modal.innerHTML =
    '<div class="modal__box">' +
      '<div class="modal__head">' +
        '<h2 id="terms-title">Podmínky použití (zkrácená verze)</h2>' +
      '</div>' +
      '<div class="modal__text" tabindex="0">' +
        '<ol>' + clauses.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ol>' +
      '</div>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn btn--primary" data-terms-accept>Souhlasím se vším</button>' +
        '<button type="button" class="link-btn" data-terms-close>Nesouhlasím (a odejít)</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  var lastFocus = null;
  var acceptBtn = modal.querySelector('[data-terms-accept]');
  var closeBtn = modal.querySelector('[data-terms-close]');

  function openTerms(trigger) {
    lastFocus = trigger;
    modal.classList.add('is-open');
    acceptBtn.focus();
  }

  function closeTerms() {
    modal.classList.remove('is-open');
    if (lastFocus) lastFocus.focus();
  }

  termsOpeners.forEach(function (btn) {
    btn.addEventListener('click', function () { openTerms(btn); });
  });

  acceptBtn.addEventListener('click', closeTerms);
  closeBtn.addEventListener('click', closeTerms);

  // Kliknutí na tmavé pozadí okno zavře
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeTerms();
  });

  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeTerms();

    // Jednoduchá past na fokus uvnitř okna
    if (e.key === 'Tab') {
      var focusable = [acceptBtn, closeBtn];
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
