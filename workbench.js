/*
  The interactive part of the site:
  - NAVIGATOR: a short questionnaire (uses engine.js) that ranks the pathways that may fit.
  - WORKBENCH: for each pathway, tabs to check yourself, collect documents, and see the forms and steps in order.
  Progress is saved in this browser only (localStorage). Nothing is sent anywhere.
*/
(function () {
  'use strict';

  var E = window.ENGINE, P = window.PATHWAYS || {}, NODES = window.NODES || [], G = window.GROUPS || {};
  var byId = {};
  NODES.forEach(function (n) { byId[n.id] = n; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }

  var NODE_TO_PATH = { greencard: 'greencard-common' };
  function pathOf(id) { return P[NODE_TO_PATH[id] || id] || null; }
  function nodeOf(id) { return byId[id] || null; }
  function labelOf(id) { var n = nodeOf(id); return n ? n.name : id; }

  /* =================================================================
     NAVIGATOR
     ================================================================= */
  var profile = E.load();
  var step = 'where';
  var root = $('#navigator');

  function stepIsDone() { return profile.where && profile.goal; }

  function visibleGroups() {
    var g = profile.goal;
    if (g === 'temp') return ['Work and skills', 'A few things that matter'];
    if (g === 'gc') return ['Work and skills', 'Family', 'A few things that matter'];
    if (g === 'citizen') return ['Green card for 3 to 5 years', 'A few things that matter'];
    if (g === 'safety') return ['Safety', 'Family', 'A few things that matter'];
    return E.FACTS.map(function (x) { return x.g; });
  }

  function dots() {
    var order = profile.where === 'us_status' ? ['where', 'status', 'goal', 'facts', 'results'] : ['where', 'goal', 'facts', 'results'];
    var i = order.indexOf(step);
    return '<ol class="dots" aria-label="Progress">' + order.map(function (s, k) {
      return '<li class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></li>';
    }).join('') + '</ol>';
  }

  function optionButtons(list, current, name, withDesc) {
    return '<div class="opts">' + list.map(function (o) {
      return '<button type="button" class="opt' + (current === o[0] ? ' on' : '') + '" data-' + name + '="' + o[0] + '">' +
        '<span class="oi" aria-hidden="true">' + o[1] + '</span><span class="ot"><strong>' + esc(o[2]) + '</strong>' +
        (withDesc && o[3] ? '<small>' + esc(o[3]) + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
  }

  function render() {
    if (!root) return;
    var h = '';
    if (step === 'where') {
      h = dots() + '<h3 class="q">Where are you today?</h3>' + optionButtons(E.WHERE, profile.where, 'where', true);
    } else if (step === 'status') {
      h = dots() + '<h3 class="q">What is your status?</h3>' + optionButtons(E.STATUS, profile.status, 'status', false) +
        '<p class="navrow"><button type="button" class="linkbtn" data-back>← Back</button></p>';
    } else if (step === 'goal') {
      h = dots() + '<h3 class="q">What do you want?</h3>' + optionButtons(E.GOAL, profile.goal, 'goal', true) +
        '<p class="navrow"><button type="button" class="linkbtn" data-back>← Back</button></p>';
    } else if (step === 'facts') {
      var vis = visibleGroups();
      h = dots() + '<h3 class="q">Which of these are true for you?</h3><p class="qhelp">Tick everything that applies. Leave the rest. There are no wrong answers, and you can change them later.</p>';
      E.FACTS.forEach(function (grp) {
        var show = vis.indexOf(grp.g) > -1;
        h += '<fieldset class="facts' + (show ? '' : ' more') + '"' + (show ? '' : ' hidden') + '><legend>' + esc(grp.g) + '</legend>' +
          grp.items.map(function (it) {
            return '<label class="fact"><input type="checkbox" value="' + it[0] + '"' + (profile.facts.indexOf(it[0]) > -1 ? ' checked' : '') + '><span>' + esc(it[1]) + '</span></label>';
          }).join('') + '</fieldset>';
      });
      h += '<p class="navrow"><button type="button" class="linkbtn" data-back>← Back</button> ' +
           '<button type="button" class="linkbtn" data-showall>Show all questions</button> ' +
           '<button type="button" class="btn" data-see>See my options</button></p>';
    } else {
      h = renderResults();
    }
    root.innerHTML = h;
    wire();
  }

  function wire() {
    $$('[data-where]', root).forEach(function (b) { b.addEventListener('click', function () {
      profile.where = b.dataset.where; if (profile.where !== 'us_status') profile.status = null;
      E.save(profile); step = profile.where === 'us_status' ? 'status' : 'goal'; render();
    }); });
    $$('[data-status]', root).forEach(function (b) { b.addEventListener('click', function () {
      profile.status = b.dataset.status;
      if (profile.status === 'lpr') profile.goal = 'citizen';
      E.save(profile); step = profile.status === 'lpr' ? 'facts' : 'goal'; render();
    }); });
    $$('[data-goal]', root).forEach(function (b) { b.addEventListener('click', function () {
      profile.goal = b.dataset.goal; E.save(profile); step = 'facts'; render();
    }); });
    $$('.fact input', root).forEach(function (c) { c.addEventListener('change', function () {
      var i = profile.facts.indexOf(c.value);
      if (c.checked && i < 0) profile.facts.push(c.value);
      if (!c.checked && i > -1) profile.facts.splice(i, 1);
      E.save(profile);
    }); });
    var back = $('[data-back]', root);
    if (back) back.addEventListener('click', function () {
      if (step === 'status') step = 'where';
      else if (step === 'goal') step = profile.where === 'us_status' ? 'status' : 'where';
      else if (step === 'facts') step = profile.status === 'lpr' ? 'status' : 'goal';
      render();
    });
    var all = $('[data-showall]', root);
    if (all) all.addEventListener('click', function () { $$('.facts.more', root).forEach(function (f) { f.hidden = false; }); all.remove(); });
    var see = $('[data-see]', root);
    if (see) see.addEventListener('click', function () { step = 'results'; render(); highlightMap(); scrollToNav(); });
    $$('[data-open]', root).forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.open); }); });
    var again = $('[data-edit]', root); if (again) again.addEventListener('click', function () { step = 'facts'; render(); });
    var reset = $('[data-reset]', root); if (reset) reset.addEventListener('click', function () {
      E.clear(); profile = { where: null, status: null, goal: null, facts: [] }; step = 'where'; clearMap(); render();
    });
    var pr = $('[data-print-plan]', root); if (pr) pr.addEventListener('click', printPlan);
  }

  function scrollToNav() { var s = $('#find'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  var LEVELS = { 3: ['Strong fit', 'Likely worth your time first'], 2: ['Worth checking', 'Could fit. A few things need confirming'], 1: ['May matter later', 'Not now, but good to know'] };

  function renderResults() {
    var r = E.run(profile), h = dots();
    h += '<div class="resulthead"><h3 class="q">Your options</h3><p class="qhelp">Based on your answers. This is a starting point for learning, not a legal opinion. Open any card to check yourself, collect documents and see the forms.</p></div>';
    r.warnings.forEach(function (w) {
      h += '<aside class="warn ' + w.tone + '" role="note"><strong>' + esc(w.title) + '</strong><p>' + esc(w.text) + '</p></aside>';
    });
    if (!r.results.length) h += '<p class="empty">Nothing matched your answers yet. Go back and tick any facts that apply, or choose “I am not sure yet” to see everything.</p>';
    [3, 2, 1].forEach(function (lvl) {
      var items = r.results.filter(function (x) { return x.level === lvl; });
      if (!items.length) return;
      h += '<h4 class="lvl l' + lvl + '">' + LEVELS[lvl][0] + ' <span>' + LEVELS[lvl][1] + '</span></h4><div class="rcards">';
      items.forEach(function (x) {
        var n = nodeOf(x.id) || { emoji: '✨', name: x.id, tag: '', group: 'work' };
        var prog = progressOf(x.id);
        h += '<article class="rcard g-' + n.group + '"><header><span class="sticker a-' + n.anim + '" aria-hidden="true">' + n.emoji + '</span>' +
          '<div><h5>' + esc(n.name) + '</h5><p>' + esc(n.tag) + '</p></div></header>' +
          (x.why.length ? '<ul class="why">' + x.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
          (x.missing.length ? '<p class="miss-h">To check</p><ul class="miss">' + x.missing.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
          (x.note ? '<p class="rnote">' + esc(x.note) + '</p>' : '') +
          (prog ? '<p class="rprog">' + esc(prog) + '</p>' : '') +
          '<button type="button" class="btn small" data-open="' + x.id + '">Open my checklist</button></article>';
      });
      h += '</div>';
    });
    h += '<div class="after"><p><strong>Every green card route ends the same way.</strong> <button type="button" class="linkbtn" data-open="greencard">See the final steps</button></p></div>' +
      '<p class="navrow"><button type="button" class="linkbtn" data-edit>← Change my answers</button> ' +
      '<button type="button" class="linkbtn" data-print-plan>Print or save my plan</button> ' +
      '<button type="button" class="linkbtn" data-reset>Start over and clear my answers</button></p>' +
      '<p class="note priv">🔒 Your answers stay in this browser. Nothing is sent to me or to anyone else.</p>';
    return h;
  }

  function progressOf(id) {
    var p = pathOf(id); if (!p) return '';
    var d = store('imm.docs.' + id) || {}, total = (p.documents || []).length, done = Object.keys(d).filter(function (k) { return d[k]; }).length;
    return total && done ? 'Documents: ' + done + ' of ' + total + ' collected' : '';
  }

  function highlightMap() {
    var r = E.run(profile).results.filter(function (x) { return x.level >= 2; });
    var tree = $('#tree'); if (!tree) return;
    $$('.node.match').forEach(function (n) { n.classList.remove('match'); });
    if (!r.length) { tree.classList.remove('filtering'); return; }
    tree.classList.add('filtering');
    r.forEach(function (x) { var n = $('.node[data-id="' + x.id + '"]'); if (n) n.classList.add('match'); });
  }
  function clearMap() { var t = $('#tree'); if (t) t.classList.remove('filtering'); $$('.node.match').forEach(function (n) { n.classList.remove('match'); }); }

  /* =================================================================
     WORKBENCH
     ================================================================= */
  var dlg = $('#dlg'), body = $('#dlg-body');
  var curId = null, curTab = 'overview';

  var TABS = [['overview', 'Overview'], ['check', 'Check yourself'], ['docs', 'Documents'], ['steps', 'Steps and forms'], ['watch', 'Watch out']];

  function open(id, tab) {
    curId = id; curTab = tab || 'overview'; paint(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }

  function paint() {
    var n = nodeOf(curId) || { emoji: '✨', name: curId, tag: '', group: 'core', anim: 'pop' };
    var p = pathOf(curId);
    var tabs = TABS.filter(function (t) { return t[0] === 'overview' || p; });
    var h = '<div class="dhead g-' + n.group + '"><span class="sticker big a-' + n.anim + '" aria-hidden="true">' + n.emoji + '</span>' +
      '<div><p class="kicker">' + esc((G[n.group] || {}).label || '') + '</p><h3 id="dlg-title">' + esc(n.name) + '</h3><p class="lede">' + esc(n.tag) + '</p></div></div>';
    h += '<div class="tabs" role="tablist">' + tabs.map(function (t) {
      return '<button role="tab" type="button" class="tab' + (t[0] === curTab ? ' on' : '') + '" aria-selected="' + (t[0] === curTab) + '" data-tab="' + t[0] + '">' + t[1] + tabBadge(t[0]) + '</button>';
    }).join('') + '</div>';
    h += '<div class="pane g-' + n.group + '">' + pane(curTab, n, p) + '</div>';
    h += '<div class="dcta"><div class="dactions">' +
      (p ? '<button type="button" class="btn small ghost" data-act="print">Print my checklist</button>' +
           '<button type="button" class="btn small ghost" data-act="copy">Copy as text</button>' : '') +
      '<a class="btn small" href="' + mailHref(n.name) + '">' + (SITE.consultationsOpen ? 'Book a consultation' : 'Ask a question') + '</a></div>' +
      '<p class="note">' + esc(SITE.admittedInUS ? SITE.statusNotePractice : SITE.statusNote) + '</p></div>';
    body.innerHTML = h;
    $$('.tab', body).forEach(function (b) { b.addEventListener('click', function () { curTab = b.dataset.tab; paint(); }); });
    $$('.jump', body).forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.go); dlg.scrollTop = 0; }); });
    $$('[data-act]', body).forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.act === 'print') printOne(curId); else copyOne(curId, b); }); });
    wirePane();
  }

  function mailHref(name) {
    return 'mailto:' + SITE.email + '?subject=' + encodeURIComponent((SITE.consultationsOpen ? 'Consultation: ' : 'Question about ') + name);
  }

  function tabBadge(t) {
    var p = pathOf(curId); if (!p) return '';
    if (t === 'docs') { var d = store('imm.docs.' + curId) || {}, n = (p.documents || []).length, k = Object.keys(d).filter(function (x) { return d[x]; }).length; return n ? ' <span class="cnt">' + k + '/' + n + '</span>' : ''; }
    return '';
  }

  function pane(t, n, p) {
    if (t === 'overview') return paneOverview(n, p);
    if (t === 'check') return paneCheck(p);
    if (t === 'docs') return paneDocs(p);
    if (t === 'steps') return paneSteps(p);
    return paneWatch(p);
  }

  /* ----- overview ----- */
  function paneOverview(n, p) {
    var from = [], goes = n.leadsTo || [];
    NODES.forEach(function (x) { if ((x.leadsTo || []).indexOf(n.id) > -1) from.push(x.id); });
    var chips = function (ids) { return ids.map(function (i) { return '<button type="button" class="jump" data-go="' + i + '">' + byId[i].emoji + ' ' + esc(byId[i].name) + '</button>'; }).join(''); };
    var h = '';
    if (p && p.plain_summary) h += '<p class="summary">' + esc(p.plain_summary) + '</p>';
    h += '<div class="dgrid">' +
      '<section><h4>Who it is for</h4><p>' + esc(n.forWho) + '</p></section>' +
      '<section><h4>How it usually works</h4><ol>' + (n.how || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="example"><h4>Picture it</h4><p>' + esc(n.example) + '</p></section>' +
      '<section><h4>Watch out for</h4><ul>' + (n.watch || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section></div>';
    if (goes.length) h += '<p class="rel"><strong>Often leads to:</strong> ' + chips(goes) + '</p>';
    if (from.length) h += '<p class="rel"><strong>Often starts from:</strong> ' + chips(from) + '</p>';
    if (p) h += '<p class="tabhint">Next: <button type="button" class="linkbtn" data-tabgo="check">check yourself against the requirements →</button></p>';
    else h += '<p class="forms"><strong>Key forms:</strong> ' + esc(n.forms) + '</p>';
    return h;
  }

  /* ----- check yourself ----- */
  function chk(id) { return store('imm.chk.' + id) || {}; }
  function setChk(id, k, v) { var c = chk(id); if (v === null || v === false) delete c[k]; else c[k] = v; store('imm.chk.' + id, c); }

  function evaluate(p, c) {
    var el = p.eligibility || [], reqs = el.filter(function (e) { return e.kind === 'required'; });
    var groups = {};
    el.filter(function (e) { return e.kind === 'count_group'; }).forEach(function (e) { (groups[e.group] = groups[e.group] || { th: e.threshold || 1, items: [] }).items.push(e); });
    var no = reqs.filter(function (e) { return c[e.id] === 'n'; });
    var yes = reqs.filter(function (e) { return c[e.id] === 'y'; });
    var unk = reqs.length - yes.length - no.length;
    var gs = Object.keys(groups).map(function (g) {
      var k = groups[g].items.filter(function (e) { return c[e.id]; }).length;
      return { name: g, have: k, need: groups[g].th, total: groups[g].items.length, ok: k >= groups[g].th };
    });
    var gOk = gs.every(function (g) { return g.ok; });
    var state, text;
    if (no.length) { state = 'stop'; text = 'Not on this path right now. ' + (no.length === 1 ? 'One requirement is not met.' : no.length + ' requirements are not met.') + ' See what is missing below. Often the fix is time, a degree, an employer, or a different pathway.'; }
    else if (!reqs.length && !gs.length) { state = 'info'; text = 'This pathway has no yes-or-no self-check. Use the documents and steps tabs.'; }
    else if (unk === 0 && gOk) { state = 'ready'; text = 'You appear to meet the basic requirements. Next, collect your documents. Meeting the checklist does not guarantee approval, because officers weigh the whole record.'; }
    else { state = 'progress'; text = 'Keep going: ' + (unk ? unk + ' requirement' + (unk > 1 ? 's' : '') + ' to confirm' : '') + (unk && !gOk ? ' and ' : '') + (!gOk ? 'more evidence needed in ' + gs.filter(function (g) { return !g.ok; }).map(function (g) { return g.name.replace(/_/g, ' '); }).join(', ') : '') + '.'; }
    return { state: state, text: text, gs: gs, no: no };
  }

  function paneCheck(p) {
    var c = chk(curId), el = p.eligibility || [];
    var h = '<p class="qhelp">Answer for yourself. Your answers are saved on this device only.</p>';
    var reqs = el.filter(function (e) { return e.kind === 'required'; });
    if (reqs.length) {
      h += '<h4 class="sh">Basic requirements</h4><div class="qlist">';
      reqs.forEach(function (e) {
        var v = c[e.id];
        h += '<div class="qitem"><div class="qtext"><strong>' + esc(e.label) + '</strong>' + (e.detail ? '<small>' + esc(e.detail) + '</small>' : '') + '</div>' +
          '<div class="seg" role="group" aria-label="' + esc(e.label) + '">' +
          [['y', 'Yes'], ['n', 'No'], ['u', 'Not sure']].map(function (o) {
            return '<button type="button" class="' + (v === o[0] ? 'on ' + o[0] : '') + '" data-q="' + esc(e.id) + '" data-v="' + o[0] + '">' + o[1] + '</button>';
          }).join('') + '</div></div>';
      });
      h += '</div>';
    }
    var groups = {};
    el.filter(function (e) { return e.kind === 'count_group'; }).forEach(function (e) { (groups[e.group] = groups[e.group] || []).push(e); });
    Object.keys(groups).forEach(function (g) {
      var items = groups[g], th = items[0].threshold || 1, k = items.filter(function (e) { return c[e.id]; }).length;
      h += '<h4 class="sh">' + esc(g.replace(/_/g, ' ')) + '</h4><p class="qhelp">Tick each one you can <strong>prove with documents</strong>. You need at least <strong>' + th + '</strong>.</p>' +
        '<div class="meter" role="img" aria-label="' + k + ' of ' + th + ' needed"><div class="bar" style="width:' + Math.min(100, Math.round(100 * k / th)) + '%"></div><span>' + k + ' of ' + th + ' needed</span></div><div class="clist">';
      items.forEach(function (e) {
        h += '<label class="citem"><input type="checkbox" data-c="' + esc(e.id) + '"' + (c[e.id] ? ' checked' : '') + '><span><strong>' + esc(e.label) + '</strong>' + (e.detail ? '<small>' + esc(e.detail) + '</small>' : '') + '</span></label>';
      });
      h += '</div>';
    });
    var infos = el.filter(function (e) { return e.kind === 'info'; });
    if (infos.length) h += '<h4 class="sh">Good to know</h4><ul class="info">' + infos.map(function (e) { return '<li><strong>' + esc(e.label) + '</strong>' + (e.detail ? ' ' + esc(e.detail) : '') + '</li>'; }).join('') + '</ul>';
    var v = evaluate(p, c);
    h += '<div class="verdict ' + v.state + '" role="status" aria-live="polite"><strong>' + { stop: 'Not yet', ready: 'Looks promising', progress: 'In progress', info: 'Info' }[v.state] + '</strong><p>' + esc(v.text) + '</p>' +
      (v.state === 'stop' ? '<ul>' + v.no.map(function (e) { return '<li>' + esc(e.label) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    h += '<details class="how"><summary>How this check works</summary><p>Each “required” question must be a yes. Criteria lists need the minimum number shown. This is a rough screening based on the published rules, not a prediction. Officers look at quality and context, not only counts.</p></details>';
    return h;
  }

  /* ----- documents ----- */
  function paneDocs(p) {
    var docs = p.documents || [], d = store('imm.docs.' + curId) || {};
    if (!docs.length) return '<p class="empty">No document list for this pathway yet.</p>';
    var done = docs.filter(function (x, i) { return d['d' + i]; }).length;
    var h = '<p class="qhelp">Start collecting now. Copies are fine for practice. Keep originals safe, and never send originals unless an instruction says so.</p>' +
      '<div class="meter" role="img" aria-label="' + done + ' of ' + docs.length + ' collected"><div class="bar" style="width:' + Math.round(100 * done / docs.length) + '%"></div><span>' + done + ' of ' + docs.length + ' collected</span></div>';
    var groups = [];
    docs.forEach(function (x, i) { var g = x.group || 'Other'; if (groups.indexOf(g) < 0) groups.push(g); });
    groups.forEach(function (g) {
      h += '<h4 class="sh">' + esc(g) + '</h4><div class="clist">';
      docs.forEach(function (x, i) {
        if ((x.group || 'Other') !== g) return;
        h += '<label class="citem"><input type="checkbox" data-d="d' + i + '"' + (d['d' + i] ? ' checked' : '') + '><span><strong>' + esc(x.item) + '</strong>' +
          (x.why ? '<small>Why: ' + esc(x.why) + '</small>' : '') + (x.tip ? '<small class="tip">Tip: ' + esc(x.tip) + '</small>' : '') + '</span></label>';
      });
      h += '</div>';
    });
    return h;
  }

  /* ----- steps and forms ----- */
  function filingPill(t) {
    t = String(t || '').toLowerCase();
    if (!t) return '';
    var cls = /online|myuscis|account|portal|flag|sevis/.test(t) ? 'online' : /paper|mail|lockbox|consulate|embassy|court/.test(t) ? 'paper' : 'other';
    return '<span class="pill2 ' + cls + '">' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '</span>';
  }

  function paneSteps(p) {
    var steps = p.steps || [], forms = p.forms || [];
    var h = '<p class="qhelp">The usual order. Who does each step is shown, and how it is filed. Check the official page for each form before you file, because forms and fees change.</p>';
    if (steps.length) {
      h += '<ol class="timeline">';
      steps.forEach(function (s) {
        h += '<li><div class="tn">' + esc(s.n) + '</div><div class="tb"><strong>' + esc(s.title) + '</strong><p>' + esc(s.detail) + '</p><div class="tags2">' +
          (s.who ? '<span class="pill2 who">' + esc(s.who) + '</span>' : '') + (s.form ? '<span class="pill2 form">' + esc(s.form) + '</span>' : '') + filingPill(s.filing) + '</div></div></li>';
      });
      h += '</ol>';
    }
    if (forms.length) {
      h += '<h4 class="sh">Forms on this path</h4><div class="forms2">';
      forms.forEach(function (f) {
        h += '<article class="form2"><header><strong>' + esc(f.number) + '</strong><span>' + esc(f.name) + '</span></header>' +
          '<dl><dt>Filed by</dt><dd>' + esc(f.filed_by) + '</dd><dt>How to file</dt><dd>' + esc(f.filing_options) + '</dd>' +
          (f.fee_note ? '<dt>Fee</dt><dd>' + esc(f.fee_note) + '</dd>' : '') + '</dl>' +
          (f.official_url ? '<a class="btn small ghost" href="' + esc(f.official_url) + '" target="_blank" rel="noopener">Official USCIS page ↗</a>' : '') + '</article>';
      });
      h += '</div><p class="note">Fees change. Always use the <a href="https://www.uscis.gov/feecalculator" target="_blank" rel="noopener">USCIS fee calculator</a> and the form’s own instructions.</p>';
    }
    return h;
  }

  /* ----- watch out ----- */
  function paneWatch(p) {
    var h = '';
    var cau = p.disqualifiers_or_cautions || [], dl = p.deadlines_and_timing || [], rc = p.recent_changes_2025_2026 || [], cm = p.common_mistakes || [];
    if (dl.length) h += '<h4 class="sh">Deadlines and timing</h4><ul class="info">' + dl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (cau.length) h += '<h4 class="sh">Cautions</h4><ul class="info">' + cau.map(function (x) { return '<li>' + esc(x.text || x) + '</li>'; }).join('') + '</ul>';
    if (cm.length) h += '<h4 class="sh">Common mistakes</h4><ul class="info">' + cm.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (rc.length) h += '<h4 class="sh">Recent changes <small>(rules move fast: confirm on the official page)</small></h4><ul class="info">' +
      rc.map(function (x) { return '<li>' + esc(x.text) + (x.cite ? ' <a href="' + esc(x.cite) + '" target="_blank" rel="noopener">source ↗</a>' : '') + '</li>'; }).join('') + '</ul>';
    var nv = p.needs_verification || [];
    if (nv.length) h += '<h4 class="sh">Not fully confirmed yet <small>(checked ' + esc(window.PATHWAYS_CHECKED || '') + ')</small></h4><ul class="info">' + nv.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    return h || '<p class="empty">Nothing extra to flag.</p>';
  }

  function wirePane() {
    $$('[data-tabgo]', body).forEach(function (b) { b.addEventListener('click', function () { curTab = b.dataset.tabgo; paint(); }); });
    $$('[data-q]', body).forEach(function (b) { b.addEventListener('click', function () {
      var cur = chk(curId)[b.dataset.q]; setChk(curId, b.dataset.q, cur === b.dataset.v ? null : b.dataset.v); keepScroll(paint);
    }); });
    $$('[data-c]', body).forEach(function (b) { b.addEventListener('change', function () { setChk(curId, b.dataset.c, b.checked ? true : null); keepScroll(paint); }); });
    $$('[data-d]', body).forEach(function (b) { b.addEventListener('change', function () {
      var d = store('imm.docs.' + curId) || {}; if (b.checked) d[b.dataset.d] = true; else delete d[b.dataset.d]; store('imm.docs.' + curId, d); keepScroll(paint);
    }); });
  }
  function keepScroll(fn) { var y = dlg.scrollTop; fn(); dlg.scrollTop = y; }

  /* ----- print and copy ----- */
  function planText(id) {
    var n = nodeOf(id) || { name: id }, p = pathOf(id); if (!p) return n.name;
    var d = store('imm.docs.' + id) || {}, c = chk(id), L = [];
    L.push(n.name + ' checklist', 'General education, not legal advice. Check official sources before you file.', '');
    var v = evaluate(p, c); L.push('Self-check: ' + v.text, '');
    L.push('DOCUMENTS');
    (p.documents || []).forEach(function (x, i) { L.push((d['d' + i] ? '[x] ' : '[ ] ') + x.item + (x.tip ? ' (' + x.tip + ')' : '')); });
    L.push('', 'STEPS');
    (p.steps || []).forEach(function (s) { L.push(s.n + '. ' + s.title + (s.form ? ' [' + s.form + ']' : '') + (s.who ? ' by ' + s.who : '') + (s.filing ? ' (' + s.filing + ')' : '')); });
    L.push('', 'FORMS');
    (p.forms || []).forEach(function (f) { L.push(f.number + ' ' + f.name + ': ' + f.filing_options + ' ' + (f.official_url || '')); });
    return L.join('\n');
  }
  function copyOne(id, btn) {
    var t = planText(id);
    var done = function () { var o = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t); done(); });
    else { fallbackCopy(t); done(); }
  }
  function fallbackCopy(t) { var a = el('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }

  function sheetFor(id) {
    var n = nodeOf(id) || { name: id, emoji: '' }, p = pathOf(id); if (!p) return '';
    var d = store('imm.docs.' + id) || {}, c = chk(id), v = evaluate(p, c);
    var h = '<section class="ps"><h2>' + esc(n.emoji + ' ' + n.name) + '</h2><p><em>' + esc(v.text) + '</em></p><h3>Documents</h3><ul class="pl">';
    (p.documents || []).forEach(function (x, i) { h += '<li>' + (d['d' + i] ? '☑ ' : '☐ ') + '<strong>' + esc(x.item) + '</strong>' + (x.tip ? ' <span>' + esc(x.tip) + '</span>' : '') + '</li>'; });
    h += '</ul><h3>Steps</h3><ol>';
    (p.steps || []).forEach(function (s) { h += '<li><strong>' + esc(s.title) + '</strong>' + (s.form ? ' [' + esc(s.form) + ']' : '') + (s.who ? ' — ' + esc(s.who) : '') + (s.filing ? ', ' + esc(s.filing) : '') + '</li>'; });
    h += '</ol><h3>Forms</h3><ul>';
    (p.forms || []).forEach(function (f) { h += '<li><strong>' + esc(f.number) + '</strong> ' + esc(f.name) + '. ' + esc(f.filing_options) + (f.official_url ? ' ' + esc(f.official_url) : '') + '</li>'; });
    return h + '</ul></section>';
  }
  function printSheet(html, title) {
    var s = $('#printsheet'); if (!s) return;
    s.innerHTML = '<header><h1>' + esc(title) + '</h1><p>' + esc(SITE.name) + ' · ' + new Date().toLocaleDateString() + '</p><p>General education, not legal advice. Rules and fees change. Check uscis.gov before you file.</p></header>' + html;
    window.print();
  }
  function printOne(id) { printSheet(sheetFor(id), (nodeOf(id) || {}).name + ' checklist'); }
  function printPlan() {
    var r = E.run(profile), html = '';
    r.warnings.forEach(function (w) { html += '<p class="pw"><strong>' + esc(w.title) + '</strong> ' + esc(w.text) + '</p>'; });
    r.results.filter(function (x) { return x.level >= 2; }).forEach(function (x) { html += sheetFor(x.id); });
    printSheet(html || '<p>No results yet.</p>', 'My immigration plan');
  }

  /* ----- public ----- */
  window.WORKBENCH = { open: open };

  if (stepIsDone()) { step = 'results'; }
  render();
  if (step === 'results') highlightMap();
})();
