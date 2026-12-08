(function () {
  'use strict';

  var S = window.SITE, NODES = window.NODES, G = window.GROUPS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  var byId = {};
  NODES.forEach(function (n) { byId[n.id] = n; });

  var BRANCHES = ['work', 'family', 'protect', 'lottery'];
  var wide = window.matchMedia('(min-width: 1280px)');

  /* ---------- edges ---------- */
  var edges = [];
  NODES.forEach(function (n) {
    if (BRANCHES.indexOf(n.group) > -1) edges.push([n.id, 'greencard', 'up']);
    // Only draw arrows from the roots up to the branches. Same-row steps (F-1 to H-1B, for example) are listed in the dialog.
    if (n.group === 'temp') (n.leadsTo || []).forEach(function (t) {
      if (byId[t].group !== 'temp') edges.push([n.id, t, 'temp']);
    });
  });
  edges.push(['greencard', 'citizen', 'up']);

  function cameFrom(id) {
    return edges.filter(function (e) { return e[1] === id && byId[e[0]].group === 'temp'; })
                .map(function (e) { return e[0]; });
  }

  /* ---------- tree ---------- */
  function nodeEl(n) {
    var b = el('button', 'node g-' + n.group);
    b.type = 'button';
    b.dataset.id = n.id;
    b.innerHTML =
      '<span class="sticker a-' + n.anim + '" aria-hidden="true">' + n.emoji + '</span>' +
      '<span class="nname">' + n.name + '</span>' +
      '<span class="ntag">' + n.tag + '</span>';
    b.addEventListener('click', function () { openDetail(n.id); });
    b.addEventListener('mouseenter', function () { hot(n.id); });
    b.addEventListener('focus', function () { hot(n.id); });
    b.addEventListener('mouseleave', function () { hot(null); });
    b.addEventListener('blur', function () { hot(null); });
    return b;
  }

  function hot(id) {
    document.querySelectorAll('#edges path').forEach(function (p) {
      p.classList.toggle('hot', !!id && (p.dataset.from === id || p.dataset.to === id));
    });
  }

  function buildTree() {
    $('#row-citizen').append(nodeEl(byId.citizen));
    $('#row-core').append(nodeEl(byId.greencard));
    var paths = $('#row-paths');
    BRANCHES.forEach(function (g) {
      var box = el('div', 'pgroup g-' + g);
      box.append(el('p', 'plabel', G[g].label));
      var list = el('div', 'plist');
      NODES.filter(function (n) { return n.group === g; })
           .forEach(function (n) { list.append(nodeEl(n)); });
      box.append(list);
      paths.append(box);
    });
    var roots = $('#row-roots');
    NODES.filter(function (n) { return n.group === 'temp'; })
         .forEach(function (n) { roots.append(nodeEl(n)); });
  }

  function drawEdges() {
    var svg = $('#edges'), tree = $('#tree');
    if (!wide.matches) { svg.innerHTML = ''; return; }
    var tr = tree.getBoundingClientRect();
    svg.setAttribute('width', tr.width);
    svg.setAttribute('height', tr.height);
    svg.setAttribute('viewBox', '0 0 ' + tr.width + ' ' + tr.height);
    var html = '<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
               '<path d="M0 0L10 5L0 10z" fill="#7c9e8a"/></marker></defs>';
    edges.forEach(function (e) {
      var a = document.querySelector('.node[data-id="' + e[0] + '"]');
      var b = document.querySelector('.node[data-id="' + e[1] + '"]');
      if (!a || !b) return;
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var x1 = ra.left + ra.width / 2 - tr.left, y1 = ra.top - tr.top;
      var x2 = rb.left + rb.width / 2 - tr.left, y2 = rb.bottom - tr.top + 7;
      var my = (y1 + y2) / 2;
      html += '<path class="edge e-' + e[2] + '" data-from="' + e[0] + '" data-to="' + e[1] + '" d="M' +
              x1 + ' ' + y1 + ' C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + y2 +
              '" marker-end="url(#ah)"/>';
    });
    svg.innerHTML = html;
  }

  /* ---------- "which sounds like me" chooser ---------- */
  var PICKS = [
    ["📚 I'm studying in the U.S.", ['f1', 'h1b', 'o1', 'niw']],
    ["💼 I have a job offer", ['h1b', 'eb2', 'eb3']],
    ["🌟 I'm very strong in my field", ['o1', 'eb1', 'niw']],
    ["🏢 My company is transferring me", ['l1', 'eb1']],
    ["💍 My spouse, parent or child is a U.S. citizen", ['family-ir']],
    ["👨‍👩‍👧 I have other family here", ['family-pref']],
    ["🕊️ I'm afraid to go home", ['asylum']],
    ["🛡️ A family member is abusing me", ['vawa']],
    ["🤝 I was a victim of a crime or trafficking", ['utvisa']],
    ["🎟️ I want to enter the lottery", ['lottery']],
    ["💡 I want to invest", ['eb5']]
  ];

  function buildChooser() {
    var box = $('#chips'); if (!box) return;
    PICKS.forEach(function (p) {
      var c = el('button', 'chip', p[0]);
      c.type = 'button';
      c.addEventListener('click', function () { pick(c, p[1]); });
      box.append(c);
    });
  }

  function pick(chip, ids) {
    var already = chip.classList.contains('on');
    clearPick();
    if (already) return;
    chip.classList.add('on');
    $('#tree').classList.add('filtering');
    ids.forEach(function (id) {
      var n = document.querySelector('.node[data-id="' + id + '"]');
      if (n) n.classList.add('match');
    });
    var m = $('#chooser-msg');
    m.hidden = false;
    m.textContent = 'These are worth reading about. Whether one fits depends on facts only a lawyer who reviews your case can check.';
    var first = document.querySelector('.node.match');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearPick() {
    document.querySelectorAll('.chip.on').forEach(function (c) { c.classList.remove('on'); });
    document.querySelectorAll('.node.match').forEach(function (n) { n.classList.remove('match'); });
    $('#tree').classList.remove('filtering');
    $('#chooser-msg').hidden = true;
  }

  /* ---------- detail dialog ---------- */
  var dlg = $('#dlg'), body = $('#dlg-body');

  function mailHref(subject) {
    return 'mailto:' + S.email + '?subject=' + encodeURIComponent(subject);
  }

  function openDetail(id) {
    if (window.WORKBENCH) { window.WORKBENCH.open(id); return; }
    var n = byId[id];
    var from = cameFrom(id);
    var goes = (n.leadsTo || []);
    var chips = function (ids) {
      return ids.map(function (i) {
        return '<button type="button" class="jump" data-go="' + i + '">' + byId[i].emoji + ' ' + byId[i].name + '</button>';
      }).join('');
    };
    var links = '';
    if (goes.length) links += '<p class="rel"><strong>Often leads to:</strong> ' + chips(goes) + '</p>';
    // "Often starts from" only lists roots whose arrow leads here, plus same-row steps
    from = from.concat(NODES.filter(function (x) {
      return x.group === 'temp' && (x.leadsTo || []).indexOf(id) > -1 && from.indexOf(x.id) < 0;
    }).map(function (x) { return x.id; }));
    if (from.length) links += '<p class="rel"><strong>Often starts from:</strong> ' + chips(from) + '</p>';

    var cta = S.consultationsOpen
      ? '<a class="btn" href="' + mailHref('Consultation: ' + n.name) + '">Book a consultation</a>'
      : '<a class="btn" href="' + mailHref('Question about ' + n.name) + '">Ask a question</a>';

    body.innerHTML =
      '<div class="dhead g-' + n.group + '">' +
        '<span class="sticker big a-' + n.anim + '" aria-hidden="true">' + n.emoji + '</span>' +
        '<div><p class="kicker">' + G[n.group].label + '</p>' +
        '<h3 id="dlg-title">' + n.name + '</h3><p class="lede">' + n.tag + '</p></div>' +
      '</div>' +
      '<div class="dgrid">' +
        '<section><h4>Who it is for</h4><p>' + n.forWho + '</p></section>' +
        '<section><h4>How it usually works</h4><ol>' + n.how.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></section>' +
        '<section class="example"><h4>Picture it</h4><p>' + n.example + '</p></section>' +
        '<section><h4>Watch out for</h4><ul>' + n.watch.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></section>' +
      '</div>' +
      links +
      '<p class="forms"><strong>Key forms:</strong> ' + n.forms + '</p>' +
      '<div class="dcta">' + cta + '<p class="note">' + S.statusNote + '</p></div>';

    body.querySelectorAll('.jump').forEach(function (b) {
      b.addEventListener('click', function () { openDetail(b.dataset.go); dlg.scrollTop = 0; });
    });
    if (!dlg.open) dlg.showModal();
  }

  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- page copy driven by config ---------- */
  function applyConfig() {
    var w = S.admittedInUS ? S.welcome.practice : S.welcome.education;
    $('#w-en').textContent = w.en;
    $('#w-ru').textContent = w.ru;
    $('#w-kk').textContent = w.kk;
    $('#w-tr').textContent = w.tr;
    document.title = w.en.replace('!', '') + ' | ' + S.name;

    if (S.demoBanner) { var d = $('#demo-bar'); d.textContent = S.demoText; d.hidden = false; }

    $('#year').textContent = new Date().getFullYear();
    var note = S.admittedInUS ? S.statusNotePractice : S.statusNote;
    $('#status-note').textContent = note;
    $('#mail-btn').href = mailHref('Hello from the website');

    var langs = $('#langs');
    langs.innerHTML = '<strong>I work in:</strong> ' + S.languages.join(', ') + '.<br>' +
                      '<strong>I want to be useful to:</strong> ' + S.communities.join(', ') + '.';

    if (S.admittedInUS) {
      $('#how-title').textContent = 'How my practice works';
      var r = $('#badge-rep'); r.textContent = 'Available'; r.classList.add('ok');
      if (S.consultationsOpen) { var g = $('#badge-guided'); g.textContent = 'Fixed fee'; g.classList.add('ok'); }
    }

    var fb = $('#feedback');
    if (S.feedback && S.feedback.length) {
      var list = $('#feedback-list');
      S.feedback.forEach(function (f) {
        var c = el('article', 'card');
        var q = el('p', 'quote'); q.textContent = '\u201C' + f.quote + '\u201D';
        var who = el('p', 'who'); who.textContent = f.name + (f.note ? ', ' + f.note : '');
        c.append(q, who); list.append(c);
      });
    } else {
      fb.remove();
    }
  }

  /* ---------- gentle reveal on scroll ---------- */
  function reveals() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ---------- go ---------- */
  buildTree();
  buildChooser();
  applyConfig();
  reveals();
  drawEdges();
  window.addEventListener('resize', drawEdges);
  window.addEventListener('load', drawEdges);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawEdges);
  if (wide.addEventListener) wide.addEventListener('change', drawEdges);
})();


/* ================= v3: theme toggle, scroll spy, glance strip, glow ================= */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = window.SITE || {}, NODES = window.NODES || [];

  var tb = document.getElementById('themebtn');
  if (tb) tb.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* nav: highlight the section being read */
  var links = [].slice.call(document.querySelectorAll('.nav nav a[href^="#"]'));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var tick = false;
  function spy() {
    tick = false;
    var line = window.innerHeight * 0.35, cur = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  /* glance strip, driven by config.js and data.js */
  var paths = NODES.filter(function (n) { return n.group !== 'core'; }).length;
  var comms = (S.communities || []).filter(function (c) { return !/^and /i.test(c); });
  var np = document.getElementById('n-paths'), nc = document.getElementById('n-comm');
  if (np && paths) { np.setAttribute('data-to', paths); np.textContent = paths; }
  if (nc && comms.length) { nc.setAttribute('data-to', comms.length); nc.textContent = comms.length; }
  var tags = document.getElementById('dash-tags');
  if (tags) comms.forEach(function (c) { var li = document.createElement('li'); li.textContent = c; tags.appendChild(li); });
  var cs = document.getElementById('dash-consult');
  if (cs) cs.textContent = S.consultationsOpen ? 'Personal consultations are open.' : 'Personal consultations: opening soon.';

  /* count-up */
  function run(el) {
    var to = +el.getAttribute('data-to'); if (!to) return;
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1300;
    function f(t) { if (t0 === null) t0 = t; var x = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(f); }
    el.textContent = '0'; requestAnimationFrame(f);
  }
  var nums = [].slice.call(document.querySelectorAll('.num[data-to]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }); }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* cursor glow and tilt: mouse only */
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].slice.call(document.querySelectorAll('.status, .stat, .card')).forEach(function (el) {
      var tilt = !reduce && (el.classList.contains('stat') || el.classList.contains('card'));
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
        if (tilt) el.style.transform = 'perspective(700px) rotateX(' + ((0.5 - y / r.height) * 5).toFixed(2) + 'deg) rotateY(' + ((x / r.width - 0.5) * 7).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { if (tilt) el.style.transform = ''; });
    });
  }
})();
