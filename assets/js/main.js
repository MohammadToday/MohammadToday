/* ==========================================================================
   mohammad.today — main script
   Vanilla JavaScript, no dependencies. Loaded with defer.
   Sections: theme, reveal, secrets, greeting, badge, sticky note, copy email,
   pixel hunt, forbidden button, Konami, copy egg, terminal, source nudge,
   tab title, online status, dock, custom cursor.
   ========================================================================== */

(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var finePointer = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches);

  /* ---------- storage helpers ---------- */
  function readStore(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function writeStore(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* ============================================================
     THEME
     ============================================================ */
  var themeMeta = $('meta[name="theme-color"]');
  var themeBtn = $('#themeToggle');
  var currentTheme = root.dataset.theme === 'dark' ? 'dark' : 'light';

  function applyTheme(t) {
    root.dataset.theme = t;
    if (themeMeta) {
      var bg = (window.getComputedStyle(root).getPropertyValue('--bg') || '').trim();
      themeMeta.setAttribute('content', bg || (t === 'dark' ? '#000000' : '#F5F5F7'));
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
  }
  function setTheme(t, persist) {
    currentTheme = t === 'dark' ? 'dark' : 'light';
    if (persist) writeStore('mt.theme', currentTheme);
    root.classList.add('theme-fade');
    applyTheme(currentTheme);
    window.setTimeout(function () { root.classList.remove('theme-fade'); }, 420);
  }
  applyTheme(currentTheme);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
    });
  }
  if (window.matchMedia) {
    var mql = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function (e) { if (readStore('mt.theme') === null) setTheme(e.matches ? 'dark' : 'light', false); };
    if (mql.addEventListener) mql.addEventListener('change', onScheme); else if (mql.addListener) mql.addListener(onScheme);
  }

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  var revealEls = $$('[data-reveal]');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { revealIO.observe(el); });
    }
  }

  /* ============================================================
     SECRETS ENGINE
     ============================================================ */
  var SECRETS = {
    terminal: { name: 'The terminal', line: 'Secret 1 of 6 — the terminal answers. Type help.' },
    konami:   { name: 'The old cheat code', line: 'Secret 2 of 6 — ↑↑↓↓←→←→BA still works.' },
    button:   { name: 'The forbidden button', line: 'Secret 3 of 6 — you really couldn\'t help yourself.' },
    flip:     { name: 'The flip side', line: 'Secret 4 of 6 — flipped the badge.' },
    pixel:    { name: 'The sleeping pixel', line: 'Secret 5 of 6 — the pixel was only napping.' },
    copy:     { name: 'The copycat', line: 'Secret 6 of 6 — something tagged along in your clipboard.' }
  };
  var SECRET_ORDER = ['terminal', 'konami', 'button', 'flip', 'pixel', 'copy'];
  var SECRET_TOTAL = SECRET_ORDER.length;
  var SECRET_KEY = 'mt.secrets.v1';
  var found = {};
  try {
    var rawFound = JSON.parse(readStore(SECRET_KEY) || '[]');
    if (Array.isArray(rawFound)) rawFound.forEach(function (id) { if (SECRETS[id]) found[id] = true; });
  } catch (e) {}

  var toastWrap = $('#toasts');
  function toast(msg) {
    if (!toastWrap) return;
    var t = document.createElement('div');
    t.className = 'toast';
    var dot = document.createElement('span'); dot.className = 'toast__dot'; dot.setAttribute('aria-hidden', 'true');
    var span = document.createElement('span'); span.textContent = msg;
    t.appendChild(dot); t.appendChild(span);
    toastWrap.appendChild(t);
    while (toastWrap.children.length > 4) toastWrap.removeChild(toastWrap.firstElementChild);
    window.setTimeout(function () {
      t.classList.add('is-out');
      window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 340);
    }, 4300);
  }

  function confetti() {
    if (reduceMotion) return;
    var css = window.getComputedStyle(root);
    var ink = (css.getPropertyValue('--ink') || '#1D1D1F').trim();
    var ink2 = (css.getPropertyValue('--ink-2') || '#6E6E73').trim();
    var ink3 = (css.getPropertyValue('--ink-3') || '#86868B').trim();
    var colors = [ink, ink2, ink3, '#C7C7CC', '#8E8E93', '#D1D1D6', '#48484A'];
    for (var i = 0; i < 70; i++) {
      var s = document.createElement('i');
      s.className = 'confetti';
      var size = 6 + Math.floor(Math.random() * 9);
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.background = colors[i % colors.length];
      s.style.borderRadius = Math.random() < 0.3 ? '50%' : '2px';
      document.body.appendChild(s);
      var drift = (Math.random() - 0.5) * 260;
      var anim = s.animate([
        { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate3d(' + drift + 'px,' + (window.innerHeight + 90) + 'px,0) rotate(' + ((Math.random() - 0.5) * 900) + 'deg)', opacity: 1 }
      ], { duration: 2200 + Math.random() * 1500, delay: Math.random() * 350, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
      anim.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(s);
    }
  }

  function foundCount() { return SECRET_ORDER.filter(function (id) { return found[id]; }).length; }

  function renderSecrets() {
    var n = foundCount();
    $$('[data-secrets-count]').forEach(function (el) { el.textContent = String(n); });
    $$('.secrets__dots i').forEach(function (dot, i) { dot.classList.toggle('is-found', !!found[SECRET_ORDER[i]]); });
    $$('.secret').forEach(function (el) {
      var id = el.getAttribute('data-secret');
      var on = !!found[id];
      el.classList.toggle('is-found', on);
      var nameEl = $('.secret__name', el);
      var stateEl = $('.secret__state', el);
      if (nameEl) nameEl.textContent = on ? (el.getAttribute('data-name') || SECRETS[id].name) : 'Locked';
      if (stateEl) stateEl.textContent = on ? 'found ✓' : '???';
    });
    var all = $('[data-secrets-all]');
    if (all) all.hidden = n < SECRET_TOTAL;
  }

  function unlock(id) {
    if (!SECRETS[id] || found[id]) return false;
    found[id] = true;
    writeStore(SECRET_KEY, JSON.stringify(Object.keys(found)));
    renderSecrets();
    toast(SECRETS[id].line);
    if (foundCount() === SECRET_TOTAL) {
      window.setTimeout(function () {
        toast('6 of 6 — you found them all. You are officially curious. 👋');
        confetti();
      }, 1000);
    }
    return true;
  }
  renderSecrets();

  /* ============================================================
     HERO: greeting rotator
     ============================================================ */
  var greetWord = $('#greetWord');
  var GREETS = ['Hello', 'Hey', 'Hi', 'Hola', 'Ciao', { text: 'سلام', lang: 'fa' }];
  if (greetWord && !reduceMotion) {
    var gi = 0;
    var greetBusy = false;
    var setGreet = function (i) {
      var w = GREETS[i];
      if (typeof w === 'string') { greetWord.textContent = w; greetWord.setAttribute('lang', 'en'); }
      else { greetWord.textContent = w.text; greetWord.setAttribute('lang', w.lang); }
    };
    window.setInterval(function () {
      if (document.hidden || greetBusy) return;
      greetBusy = true;
      gi = (gi + 1) % GREETS.length;
      var out = greetWord.animate([
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-92%)', opacity: 0 }
      ], { duration: 230, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      out.onfinish = function () {
        setGreet(gi);
        var inn = greetWord.animate([
          { transform: 'translateY(92%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
        inn.onfinish = function () { greetBusy = false; };
      };
    }, 2600);
  }

  /* ============================================================
     HERO: badge flip + tilt
     ============================================================ */
  var badge = $('#badge');
  var heroArt = $('.hero__art');
  if (badge) {
    badge.addEventListener('click', function () {
      var flipped = badge.classList.toggle('is-flipped');
      badge.setAttribute('aria-pressed', String(flipped));
      badge.setAttribute('aria-label', flipped ? 'ID badge — flip back to the front' : 'ID badge — flip to see the back');
      if (flipped) unlock('flip');
    });
    if (heroArt && finePointer && !reduceMotion) {
      var tiltRaf = 0, tiltX = 0, tiltY = 0;
      var applyTilt = function () {
        tiltRaf = 0;
        badge.style.setProperty('--ry', tiltX.toFixed(2) + 'deg');
        badge.style.setProperty('--rx', tiltY.toFixed(2) + 'deg');
      };
      heroArt.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = heroArt.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        tiltX = nx * 12; tiltY = -ny * 9;
        if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt);
      });
      heroArt.addEventListener('pointerleave', function () { tiltX = 0; tiltY = 0; if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt); });
    }
  }

  /* ============================================================
     STICKY NOTE
     ============================================================ */
  var noteBtn = $('#noteBtn');
  var noteText = $('#noteText');
  var NOTES = [
    'Hi there. Yes, you — the curious one.',
    'My whole life runs on electricity, apparently.',
    'Ctrl + Z has saved me more times than I can count.',
    'Psst… try pressing the ~ key.',
    'Reading the page source is a perfectly good hobby.',
    'If you\'re reading this, say hi: hello@mohammad.today'
  ];
  var noteIdx = 0;
  if (noteBtn && noteText) {
    noteBtn.addEventListener('click', function () {
      noteIdx = (noteIdx + 1) % NOTES.length;
      noteText.textContent = NOTES[noteIdx];
      noteBtn.classList.remove('pop');
      void noteBtn.offsetWidth;
      noteBtn.classList.add('pop');
    });
  }

  /* ============================================================
     COPY EMAIL
     ============================================================ */
  var copyBtn = $('#copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var val = copyBtn.getAttribute('data-copy') || '';
      var label = $('.copy-btn__label', copyBtn);
      var done = function (ok) {
        if (!label) return;
        if (ok) {
          copyBtn.classList.add('is-copied');
          label.textContent = 'Copied!';
          window.setTimeout(function () { copyBtn.classList.remove('is-copied'); label.textContent = 'Copy'; }, 1800);
        } else {
          label.textContent = 'Select & copy';
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = val; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done(ok);
      }
    });
  }

  /* ============================================================
     DEAD PIXEL HUNT
     ============================================================ */
  var pixelGrid = $('#pixelgrid');
  var pixelMsg = $('#pixelMsg');
  if (pixelGrid) {
    var COLS = 13, ROWS = 5, SPECIAL = 2 * COLS + 6;
    for (var pi = 0; pi < COLS * ROWS; pi++) {
      var cell;
      if (pi === SPECIAL) {
        cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'pixel pixel--sleepy';
        cell.setAttribute('aria-label', 'A pixel that is not twinkling');
        cell.style.setProperty('--i', String(pi));
        cell.addEventListener('click', function () {
          if (this.classList.contains('is-awake')) return;
          this.classList.add('is-awake');
          this.setAttribute('aria-label', 'A pixel that woke up');
          if (pixelMsg) pixelMsg.textContent = 'Ha — it was only napping. Secret found.';
          unlock('pixel');
        });
      } else {
        cell = document.createElement('span');
        cell.className = 'pixel';
        cell.setAttribute('aria-hidden', 'true');
        cell.style.setProperty('--i', String(pi));
      }
      pixelGrid.appendChild(cell);
    }
  }

  /* ============================================================
     THE FORBIDDEN BUTTON
     ============================================================ */
  var pressBtn = $('#pressBtn');
  var pressMsg = $('#pressMsg');
  var PRESS_LINES = [
    'Nothing happened. Suspicious, right?',
    'You pressed it again.',
    'The button is getting nervous.',
    'Almost there. Probably.'
  ];
  var presses = 0;
  if (pressBtn && pressMsg) {
    pressBtn.addEventListener('click', function () {
      if (pressBtn.disabled) return;
      presses++;
      pressBtn.classList.remove('jiggle');
      void pressBtn.offsetWidth;
      pressBtn.classList.add('jiggle');
      if (presses <= PRESS_LINES.length) {
        pressMsg.textContent = PRESS_LINES[presses - 1];
      } else {
        pressMsg.textContent = 'Okay, okay — you win. You really couldn\'t help yourself, could you?';
        pressBtn.textContent = 'Told you.';
        pressBtn.disabled = true;
        unlock('button');
      }
    });
  }

  /* ============================================================
     KONAMI CODE
     ============================================================ */
  var KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var kBuf = [];
  function party() {
    unlock('konami');
    if (reduceMotion) return;
    root.classList.remove('party');
    void root.offsetWidth;
    root.classList.add('party');
    window.setTimeout(function () { root.classList.remove('party'); }, 3000);
    confetti();
  }
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var tgt = e.target;
    if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.isContentEditable)) return;
    kBuf.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (kBuf.length > KONAMI.length) kBuf.shift();
    if (kBuf.length === KONAMI.length && kBuf.every(function (k, i) { return k === KONAMI[i]; })) {
      kBuf = [];
      party();
    }
  });

  /* ============================================================
     COPY EASTER EGG
     ============================================================ */
  document.addEventListener('copy', function (e) {
    if (!e.clipboardData) return;
    var sel = window.getSelection ? window.getSelection() : null;
    if (!sel) return;
    var text = sel.toString();
    if (!text || text.trim().length < 80) return;
    var node = sel.anchorNode;
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (el && el.closest && el.closest('.terminal')) return;
    if (el && el.closest && el.closest('input, textarea')) return;
    var note = '\n\n— psst: you copied something, so you are officially curious. That was secret 6 of 6. (mohammad.today)';
    e.clipboardData.setData('text/plain', text + note);
    e.preventDefault();
    unlock('copy');
  });

  /* ============================================================
     TERMINAL
     ============================================================ */
  var term = $('#terminal');
  var termBody = $('#termBody');
  var termForm = $('#termForm');
  var termInput = $('#termInput');
  var termClose = $('#termClose');
  var dockTerminal = $('#dockTerminal');
  var termBooted = false;
  var termHistory = [];
  var histIdx = 0;

  function termLine(text, cls) {
    var p = document.createElement('p');
    p.className = 'terminal__line' + (cls ? ' ' + cls : '');
    p.textContent = text;
    termBody.appendChild(p);
    termBody.scrollTop = termBody.scrollHeight;
    return p;
  }
  function printLines(lines) {
    (Array.isArray(lines) ? lines : [lines]).forEach(function (l) {
      if (l == null) return;
      if (typeof l === 'string') termLine(l);
      else termLine(l.t, l.c);
    });
  }
  function termOpen() {
    if (!term || term.open) return;
    if (typeof term.showModal === 'function') { term.showModal(); } else { term.setAttribute('open', ''); }
    if (!termBooted) {
      termBooted = true;
      printLines([
        { t: 'mohammad@today — terminal. Welcome, curious human.', c: 'terminal__line--sys' },
        { t: 'Type help to see what this thing can do. Type exit to close.', c: 'terminal__line--sys' },
        ''
      ]);
    }
    unlock('terminal');
    window.setTimeout(function () { try { termInput.focus(); } catch (e) {} }, 30);
  }
  function termCloseNow() {
    if (!term) return;
    if (typeof term.close === 'function') { if (term.open) term.close(); } else { term.removeAttribute('open'); }
  }
  function secretLines() {
    var out = [];
    SECRET_ORDER.forEach(function (id, i) {
      out.push('  ' + (found[id] ? '[x]' : '[ ]') + ' #' + (i + 1) + '  ' + (found[id] ? SECRETS[id].name : '???'));
    });
    out.push('  (' + foundCount() + ' of ' + SECRET_TOTAL + ' found — hints live in the Secret hunt on the page)');
    return out;
  }
  function printHumans() {
    if (!window.fetch) { printLines(['humans.txt is a short read — try /humans.txt in your browser.']); return; }
    fetch('/humans.txt').then(function (r) {
      if (!r.ok) throw new Error('bad status');
      return r.text();
    }).then(function (txt) {
      var lines = txt.replace(/\r/g, '').split('\n');
      lines.forEach(function (l) { termLine(l.length ? l : ' '); });
    }).catch(function () {
      printLines(['Could not read humans.txt right now. It is short, honest and lives at /humans.txt.']);
    });
  }
  var SECTION_MAP = { about: '#about', services: '#services', work: '#services', learn: '#learn', teach: '#learn', curiosity: '#curiosity', secrets: '#curiosity', fun: '#curiosity', contact: '#contact', hi: '#contact', hello: '#contact', home: '#top', top: '#top' };

  function runCommand(raw) {
    var input = raw.trim();
    if (!input) return;
    termLine('mohammad@today:~$ ' + input, 'terminal__line--cmd');
    var parts = input.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var arg = parts.slice(1).join(' ');
    var lower = arg.toLowerCase();

    switch (cmd) {
      case 'help':
        printLines([
          'Available commands:',
          '  help              this list',
          '  whoami            who is behind this page',
          '  ls                list what is here',
          '  cat <file>        read a file  (secrets.txt, humans.txt, about.txt)',
          '  secrets           how the secret hunt is going',
          '  open <section>    about | services | learn | curiosity | contact',
          '  theme [dark|light]',
          '  hello             say hi  (salam works too)',
          '  contact           the direct line',
          '  konami            you know you want to',
          '  coffee            ☕',
          '  sudo              try it',
          '  clear             clear the screen',
          '  exit              close the terminal'
        ]);
        break;
      case 'whoami':
        printLines([
          'mohammad — a human whose life is tied to computers and the internet.',
          'Occupation: curious generalist. Web design, graphics, print, everyday computer help.',
          'Currently: learning something new, probably.'
        ]);
        break;
      case 'ls':
        printLines(['about/   services/   learn/   curiosity/   contact/   secrets.txt   humans.txt   about.txt']);
        break;
      case 'cat': {
        var f = lower.replace(/^\.\//, '');
        if (!f) { printLines(['usage: cat <file> — try secrets.txt or humans.txt']); break; }
        if (f === 'secrets.txt' || f === 'secrets') { printLines(secretLines()); break; }
        if (f === 'humans.txt' || f === 'humans') { printHumans(); break; }
        if (f === 'about.txt' || f === 'about') {
          printLines([
            'My life is knotted with computers and the internet. I do not really know how to do anything else.',
            'I design websites, make graphics, print things and fix computers. I like to learn and I like to teach.',
            'Not world-class at any of it — just a reliable generalist who tells you the truth.'
          ]);
          break;
        }
        printLines(['cat: ' + arg + ': No such file. Try ls.']);
        break;
      }
      case 'secrets':
        printLines(secretLines());
        break;
      case 'open':
      case 'goto':
      case 'cd': {
        var target = SECTION_MAP[lower];
        if (!target) { printLines(['open what? Try: about | services | learn | curiosity | contact']); break; }
        printLines([{ t: 'Opening ' + target + ' …', c: 'terminal__line--ok' }]);
        window.setTimeout(function () {
          termCloseNow();
          var dest = $(target);
          if (dest) dest.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }, 260);
        break;
      }
      case 'theme': {
        if (lower === 'dark' || lower === 'light') { setTheme(lower, true); printLines([{ t: 'Theme set to ' + lower + '.', c: 'terminal__line--ok' }]); }
        else { var nt = currentTheme === 'dark' ? 'light' : 'dark'; setTheme(nt, true); printLines([{ t: 'Theme toggled to ' + nt + '. (theme dark | light also works)', c: 'terminal__line--ok' }]); }
        break;
      }
      case 'hello': case 'hi': case 'hey': case 'yo': case 'salam': case 'سلام':
        printLines([cmd === 'salam' || cmd === 'سلام' ? 'سلام! 👋 — hello from the other side of the screen.' : 'Hi! 👋 You found the terminal. That is secret 1, by the way. Say hi for real: hello@mohammad.today']);
        break;
      case 'contact':
        printLines(['email     hello@mohammad.today', 'telegram  t.me/MohammadToday', 'instagram instagram.com/mohammadtodays', 'youtube   youtube.com/@MohammadToday', 'x         x.com/mohammadtodays']);
        break;
      case 'konami':
        printLines([{ t: 'Cheat code accepted. ↑↑↓↓←→←→BA', c: 'terminal__line--ok' }]);
        party();
        break;
      case 'coffee':
        printLines(['☕ brewing… error 418: I am a website, not a barista.', 'Have you tried turning it off and on again?']);
        break;
      case 'sudo':
        printLines(['Nice try. You already have permission to say hi: hello@mohammad.today']);
        break;
      case 'echo':
        printLines([arg || '']);
        break;
      case 'date':
        printLines([new Date().toString()]);
        break;
      case 'uptime':
        printLines(['up since forever, 1 curious human online, load average: 0.01 — it is a static page, after all.']);
        break;
      case 'matrix':
        printLines(['Wake up, Neo… the web is just text — and you can write it too. View source (Ctrl+U) is a great place to start.']);
        break;
      case 'clear':
        termBody.textContent = '';
        break;
      case 'exit': case 'quit': case 'logout':
        termCloseNow();
        break;
      default:
        printLines(['command not found: ' + parts[0] + ' — type help, or try saying hello.']);
    }
  }

  if (term) {
    if (termForm) {
      termForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = termInput.value;
        if (v.trim()) {
          termHistory.push(v);
          histIdx = termHistory.length;
          runCommand(v);
        } else {
          termLine('mohammad@today:~$ ', 'terminal__line--cmd');
        }
        termInput.value = '';
        termBody.scrollTop = termBody.scrollHeight;
      });
    }
    if (termInput) {
      termInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp') {
          if (histIdx > 0) { histIdx--; termInput.value = termHistory[histIdx] || ''; }
          e.preventDefault();
        } else if (e.key === 'ArrowDown') {
          if (histIdx < termHistory.length - 1) { histIdx++; termInput.value = termHistory[histIdx] || ''; }
          else { histIdx = termHistory.length; termInput.value = ''; }
          e.preventDefault();
        }
      });
    }
    if (termClose) termClose.addEventListener('click', termCloseNow);
    term.addEventListener('click', function (e) { if (e.target === term) termCloseNow(); });
    term.addEventListener('close', function () { if (termInput) termInput.blur(); });
    if (dockTerminal) dockTerminal.addEventListener('click', termOpen);
    window.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== '~' && e.key !== '`') return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (term.open) return;
      e.preventDefault();
      termOpen();
    });
  }

  /* ============================================================
     UNDER THE HOOD: view source nudge
     ============================================================ */
  var srcBtn = $('#srcBtn');
  if (srcBtn) {
    srcBtn.addEventListener('click', function () {
      toast('Press Ctrl+U (⌘+Option+U on a Mac) and read the source. There is a tiny note in it for you.');
    });
  }

  /* ============================================================
     TAB TITLE
     ============================================================ */
  var ORIGINAL_TITLE = document.title;
  document.addEventListener('visibilitychange', function () {
    document.title = document.hidden ? '👀 come back — there are still secrets' : ORIGINAL_TITLE;
  });

  /* ============================================================
     ONLINE / OFFLINE STATUS
     ============================================================ */
  var netstatus = $('#netstatus');
  var netdot = $('#netdot');
  function updateNet() {
    var on = navigator.onLine !== false;
    if (netstatus) netstatus.textContent = on ? "You're online — obviously" : "You're offline… how are you reading this?";
    if (netdot) netdot.classList.toggle('is-off', !on);
  }
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);
  updateNet();

  /* ============================================================
     DOCK: active section
     ============================================================ */
  var dockLinks = $$('.dock__link');
  var dockSections = dockLinks.map(function (a) { return document.getElementById(a.getAttribute('data-section')); }).filter(Boolean);
  function updateActiveDock() {
    var cur = null;
    var doc = document.documentElement;
    if ((window.innerHeight + window.scrollY) >= (doc.scrollHeight - 4)) {
      cur = dockSections.length ? dockSections[dockSections.length - 1].id : null;
    } else {
      var mid = window.innerHeight * 0.45;
      for (var i = 0; i < dockSections.length; i++) {
        var r = dockSections[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { cur = dockSections[i].id; break; }
      }
    }
    dockLinks.forEach(function (a) {
      if (cur && a.getAttribute('data-section') === cur) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  if (dockLinks.length) {
    var dockRaf = 0;
    window.addEventListener('scroll', function () {
      if (dockRaf) return;
      dockRaf = window.requestAnimationFrame(function () { dockRaf = 0; updateActiveDock(); });
    }, { passive: true });
    window.addEventListener('resize', updateActiveDock);
    updateActiveDock();
  }

  /* ============================================================
     CUSTOM CURSOR (fine pointers only)
     ============================================================ */
  var cursorEl = $('#cursor');
  if (cursorEl && finePointer && !reduceMotion) {
    root.classList.add('has-cursor');
    var INTERACTIVE = 'a, button, summary, [role="button"], input, textarea, select, label';
    var curVisible = false;
    var setCursor = function (x, y, target) {
      cursorEl.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      if (!curVisible) { curVisible = true; cursorEl.classList.add('is-visible'); }
      var t = target && target.closest ? target : null;
      var text = !!(t && t.closest('input, textarea, [contenteditable="true"]'));
      var link = !!(t && t.closest(INTERACTIVE));
      cursorEl.classList.toggle('is-hidden', text);
      cursorEl.classList.toggle('is-link', link && !text);
    };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      setCursor(e.clientX, e.clientY, e.target);
    }, { passive: true });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') cursorEl.classList.add('is-down');
    }, { passive: true });
    document.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'touch') cursorEl.classList.remove('is-down');
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () {
      curVisible = false;
      cursorEl.classList.remove('is-visible');
    });
  }
})();
