/*
  The "Find my path" engine.
  1. QUESTIONS and FACTS describe what we ask.
  2. RULES turn the answers into a ranked list of pathways, with the reasons for each.
  3. WARNINGS are checked separately and shown before the results.

  Nothing here leaves the browser. Answers are saved in localStorage only so a returning visitor
  does not start over, and can be cleared with one click.
  Levels: 3 = strong fit, 2 = worth checking, 1 = may matter later.
*/
(function () {
  'use strict';

  var WHERE = [
    ['abroad',    '🌍', 'Outside the U.S.',                'I am not in the United States right now.'],
    ['us_status', '🛂', 'In the U.S. with a visa or status', 'For example a student, work or visitor visa.'],
    ['us_none',   '🧭', 'In the U.S. without a valid status, or not sure', 'My visa ended, I entered without inspection, or I do not know.']
  ];

  var STATUS = [
    ['f1',       '📚', 'F-1 student'],
    ['h1b',      '💻', 'H-1B worker'],
    ['l1',       '🏢', 'L-1 transferee'],
    ['o1',       '🎤', 'O-1 talent visa'],
    ['visitor',  '🧳', 'Visitor (B-1 / B-2)'],
    ['lpr',      '🪪', 'Green card holder'],
    ['other',    '❔', 'Something else']
  ];

  var GOAL = [
    ['temp',    '📚', 'Study or work here for a while', 'A student, work or talent visa.'],
    ['gc',      '🪪', 'Live here permanently',          'A green card.'],
    ['citizen', '🗽', 'Become a U.S. citizen',          'I already have a green card.'],
    ['safety',  '🕊️', 'Be safe',                        'I am afraid to go home, or I am being harmed.'],
    ['unsure',  '🔎', 'I am not sure yet',              'Show me everything that could fit.']
  ];

  var FACTS = [
    { g: 'Work and skills', items: [
      ['accepted_school', 'I have been accepted by a U.S. school or program'],
      ['degree_bach',     'I have a bachelor’s degree or the foreign equivalent'],
      ['degree_adv',      'I have a master’s degree or higher (or a bachelor’s plus 5 years of progressive work experience)'],
      ['job_offer',       'A U.S. employer has offered me a job, or says it will sponsor me'],
      ['achievements',    'I have strong achievements: awards, published work others cite, judging others’ work, press coverage, a high salary, a leading role'],
      ['acclaim',         'People outside my own employer know my work nationally or internationally'],
      ['important_work',  'My work benefits the U.S. broadly (research, technology, health, education, entrepreneurship)'],
      ['professor',       'I am a professor or researcher with 3+ years of experience and an offer for a permanent or long-term research job'],
      ['manager_abroad',  'In the last 3 years I worked at least 1 year abroad as a manager, executive or specialist for a company that has a U.S. office or affiliate'],
      ['investor',        'I can invest about $800,000 or more in a U.S. business and can document where the money came from']
    ]},
    { g: 'Family', items: [
      ['spouse_usc',   'My spouse is a U.S. citizen'],
      ['parent_usc',   'My mother or father is a U.S. citizen'],
      ['u21_single',   'I am under 21 and unmarried'],
      ['child_usc21',  'My son or daughter is a U.S. citizen aged 21 or older'],
      ['sibling_usc',  'My brother or sister is a U.S. citizen aged 21 or older'],
      ['lpr_relative', 'My spouse or parent is a green card holder']
    ]},
    { g: 'Safety', items: [
      ['fear_home',     'I fear serious harm in my home country because of my race, religion, nationality, political opinion, or membership in a particular group'],
      ['arrived_lt1y',  'I last entered the U.S. less than a year ago'],
      ['abused',        'A U.S. citizen or green card holder spouse, parent or adult child has abused me'],
      ['crime_victim',  'I was the victim of a serious crime in the U.S. and I helped, or can help, the police'],
      ['trafficked',    'I was forced to work or into commercial sex (trafficking)']
    ]},
    { g: 'Green card for 3 to 5 years', items: [
      ['lpr_5y',        'I have been a green card holder for 5 years or more'],
      ['lpr_3y_marr',   'I have been a green card holder for 3 years or more and married to a U.S. citizen for those 3 years']
    ]},
    { g: 'A few things that matter', items: [
      ['dv_eligible',   'I was born in a country that is eligible for the Diversity Visa lottery (check the official list)'],
      ['hs_diploma',    'I finished high school, or I have 2 years of recent work in a qualifying job'],
      ['overstay',      'I stayed past the date on my I-94, or worked without permission'],
      ['arrest',        'I have ever been arrested, charged or convicted anywhere, even long ago or in another country'],
      ['removal',       'I have an immigration court date, or I was ever ordered removed or deported']
    ]}
  ];

  function has(p, f) { return p.facts.indexOf(f) > -1; }
  function any(p, arr) { return arr.some(function (f) { return has(p, f); }); }
  function out(level, why, missing, note) { return { level: level, why: why || [], missing: missing || [], note: note || '' }; }
  var inUS = function (p) { return p.where !== 'abroad'; };

  /* ---------- rules, one per pathway ---------- */
  var RULES = {

    f1: function (p) {
      if (p.status === 'f1') return out(3, ['You are already an F-1 student.'], [],
        'Your tasks are practical: keep status, and plan CPT, OPT and STEM OPT with your school’s international office.');
      if (p.goal !== 'temp' && p.goal !== 'unsure') return null;
      if (p.where === 'us_none') return out(1, [], ['Changing to student status from inside the U.S. is not possible for everyone. Talk to a lawyer first.']);
      if (has(p, 'accepted_school')) return out(3, ['You have been accepted by a U.S. school.'], ['The school must be SEVP-certified so it can issue an I-20.']);
      return out(2, ['Studying here is the most common first step.'], ['You need an acceptance from an SEVP-certified school.']);
    },

    h1b: function (p) {
      if (p.status === 'h1b') return out(3, ['You are already in H-1B status.'], [], 'Your tasks: keep status, extend or transfer, and plan the green card early.');
      if (p.goal === 'citizen' || p.goal === 'safety') return null;
      if (!any(p, ['degree_bach', 'degree_adv'])) return null;
      if (has(p, 'job_offer')) return out(3, ['You have a degree and a U.S. job offer.'], ['The job must need a bachelor’s degree or higher in a related field, and most H-1Bs go through a yearly lottery.']);
      if (p.status === 'f1') return out(2, ['Many F-1 students move to H-1B after OPT.'], ['You need an employer willing to register you in the lottery.']);
      return out(2, ['You have a degree.'], ['You need an employer to sponsor you.']);
    },

    o1: function (p) {
      if (p.status === 'o1') return out(3, ['You are already in O-1 status.'], [], 'Your tasks: extensions, and using your record to plan a green card (EB-1A or NIW).');
      if (!has(p, 'achievements')) return null;
      if (p.goal === 'citizen' || p.goal === 'safety') return null;
      return out(has(p, 'acclaim') ? 3 : 2, ['You describe strong achievements.'].concat(has(p, 'acclaim') ? ['Your work is known beyond your employer.'] : []),
        ['You need a U.S. employer or agent to file, plus an advisory opinion from a peer group or union.']);
    },

    l1: function (p) {
      if (p.status === 'l1') return out(3, ['You are already in L-1 status.'], [], 'Your tasks: extensions, and the multinational manager green card (EB-1C) if you qualify.');
      if (!has(p, 'manager_abroad')) return null;
      return out(3, ['You worked abroad for a company with a U.S. office or affiliate.'], ['The foreign and U.S. companies must be related as parent, branch, subsidiary or affiliate.']);
    },

    eb1: function (p) {
      if (p.goal === 'citizen' || p.goal === 'safety' || p.status === 'lpr') return null;
      var why = [], lvl = 0, miss = [];
      if (has(p, 'achievements') && has(p, 'acclaim')) { lvl = 3; why.push('Strong achievements and recognition, which is what extraordinary-ability cases rely on.'); miss.push('You must meet at least 3 of the 10 criteria with evidence, and USCIS then judges the whole record.'); }
      else if (has(p, 'achievements')) { lvl = 2; why.push('You describe strong achievements.'); miss.push('Recognition beyond your own employer usually decides this category.'); }
      if (has(p, 'manager_abroad')) { lvl = Math.max(lvl, 3); why.push('Multinational managers can qualify for EB-1C.'); miss.push('Your employer files EB-1C and must be related to the company abroad.'); }
      if (has(p, 'professor') ) { lvl = Math.max(lvl, 3); why.push('Outstanding professors and researchers can qualify for EB-1B.'); }
      return lvl ? out(lvl, why, miss) : null;
    },

    niw: function (p) {
      if (p.goal === 'citizen' || p.goal === 'safety' || p.status === 'lpr') return null;
      if (!has(p, 'degree_adv')) return null;
      if (has(p, 'important_work')) return out(has(p, 'achievements') ? 3 : 2,
        ['You have an advanced degree and work that benefits the U.S. broadly.'].concat(has(p, 'achievements') ? ['Your record of achievements helps.'] : []),
        ['You must show your proposed work has national importance, that you are well positioned to advance it, and that waiving the job offer benefits the U.S. You can file for yourself.']);
      return out(1, ['You have an advanced degree.'], ['National importance is the hard part to prove.']);
    },

    eb2: function (p) {
      if (p.goal === 'citizen' || p.goal === 'safety' || p.status === 'lpr') return null;
      if (has(p, 'job_offer') && has(p, 'degree_adv')) return out(3, ['An employer is willing to sponsor you and you have an advanced degree.'],
        ['Your employer must first run a labor certification (PERM) to test the U.S. job market, which takes time.']);
      if (has(p, 'degree_adv')) return out(2, ['You have an advanced degree.'], ['Without a job offer, EB-2 needs the National Interest Waiver instead.']);
      return null;
    },

    eb3: function (p) {
      if (p.goal === 'citizen' || p.goal === 'safety' || p.status === 'lpr') return null;
      if (has(p, 'job_offer') && has(p, 'degree_bach')) return out(2, ['An employer is willing to sponsor you and you have a bachelor’s degree.'],
        ['Your employer must complete a labor certification (PERM). Waiting lines can be long.']);
      return null;
    },

    eb5: function (p) {
      if (!has(p, 'investor')) return null;
      return out(2, ['You may be able to invest enough.'], ['Investment must create or preserve U.S. jobs and the source of every dollar must be documented. Consult a lawyer before you invest anything.']);
    },

    'family-ir': function (p) {
      var why = [];
      if (has(p, 'spouse_usc')) why.push('Spouses of U.S. citizens are “immediate relatives” and there is no waiting line.');
      if (has(p, 'child_usc21')) why.push('Parents of adult U.S. citizens are immediate relatives.');
      if (has(p, 'parent_usc') && has(p, 'u21_single')) why.push('Unmarried children under 21 of U.S. citizens are immediate relatives.');
      if (!why.length) return null;
      var miss = [];
      if (inUS(p) && (p.where === 'us_none' || has(p, 'overstay'))) miss.push('How you entered and any past violations decide whether you can apply inside the U.S. Get legal advice before filing.');
      return out(3, why, miss);
    },

    'family-pref': function (p) {
      var why = [];
      if (has(p, 'parent_usc') && !has(p, 'u21_single')) why.push('The adult child of a U.S. citizen is in a preference category with a waiting line.');
      if (has(p, 'sibling_usc')) why.push('Siblings of U.S. citizens are in a category with a long waiting line.');
      if (has(p, 'lpr_relative')) why.push('Spouses and children of green card holders are in a preference category.');
      return why.length ? out(2, why, ['Waiting lines depend on your category and country, so check the Visa Bulletin.']) : null;
    },

    asylum: function (p) {
      if (!has(p, 'fear_home')) return null;
      if (p.where === 'abroad') return out(1, ['You fear harm at home.'], ['Asylum is requested from inside the U.S. or at the border. Refugee resettlement is different and goes through the UN or an embassy.']);
      var miss = ['You must show harm in the past or a well-founded fear, connected to one of five protected grounds.'];
      if (has(p, 'arrived_lt1y')) return out(3, ['You fear harm at home and arrived less than a year ago.'], miss.concat(['The one-year deadline is close. Count it from your last arrival.']));
      return out(2, ['You fear harm at home.'], miss.concat(['The filing deadline is one year after arrival unless an exception applies, so get advice quickly.']));
    },

    vawa: function (p) {
      if (!has(p, 'abused')) return null;
      return out(3, ['You describe abuse by a qualifying relative.'], ['You can self-petition without the abuser knowing. Your information is protected by law.']);
    },

    utvisa: function (p) {
      if (!any(p, ['crime_victim', 'trafficked'])) return null;
      var why = [];
      if (has(p, 'crime_victim')) why.push('Victims of certain serious crimes who help police can apply for a U visa.');
      if (has(p, 'trafficked')) why.push('Trafficking victims can apply for a T visa.');
      return out(3, why, ['Police certification (for U) and a detailed personal statement are central. Work with a victim advocate or a lawyer.']);
    },

    lottery: function (p) {
      if (p.goal === 'citizen') return null;
      if (has(p, 'dv_eligible') && has(p, 'hs_diploma')) return out(2, ['The lottery is free to enter and you may be eligible.'], ['Enter only at the official State Department website, during the entry window.']);
      return null;
    },

    citizen: function (p) {
      if (p.status !== 'lpr' && p.goal !== 'citizen') return null;
      if (has(p, 'lpr_5y') || has(p, 'lpr_3y_marr')) return out(3, ['You have held a green card long enough.'], ['You still need continuous residence, physical presence, good moral character, and to pass the English and civics tests.']);
      return out(1, ['You hold a green card.'], ['Wait until you reach 5 years (or 3 years if married to a U.S. citizen). You can file up to 90 days early.']);
    }
  };

  var ORDER = ['f1', 'h1b', 'o1', 'l1', 'eb1', 'niw', 'eb2', 'eb3', 'eb5', 'family-ir', 'family-pref', 'asylum', 'vawa', 'utvisa', 'lottery', 'citizen'];

  /* ---------- warnings ---------- */
  function warnings(p) {
    var w = [];
    if (p.where === 'us_none' || has(p, 'overstay')) w.push({ tone: 'red', title: 'Talk to a licensed lawyer before filing anything or leaving the U.S.',
      text: 'Time spent without status can create 3-year or 10-year bars to returning. A lawyer or a DOJ-accredited representative can check this in one conversation. Many nonprofits do it free.' });
    if (has(p, 'removal')) w.push({ tone: 'red', title: 'You have an immigration court matter. Get a lawyer now.',
      text: 'Missing a court date can lead to a removal order. Check your hearing date with the EOIR automated line or website, and never ignore a notice.' });
    if (has(p, 'arrest')) w.push({ tone: 'amber', title: 'Get your records reviewed first.',
      text: 'Arrests, charges and convictions can affect almost every application. Collect certified court records before you file, and have a lawyer read them.' });
    if (has(p, 'fear_home') && p.where !== 'abroad' && !has(p, 'arrived_lt1y')) w.push({ tone: 'red', title: 'Asylum has a one-year filing deadline.',
      text: 'It runs from your last arrival. There are exceptions, but they are narrow. Do not wait.' });
    if (p.status === 'f1' && p.goal === 'gc') w.push({ tone: 'amber', title: 'F-1 and a green card need planning.',
      text: 'Students must show they do not plan to stay when they apply for the visa, so the green card usually comes through a later step, such as a work visa. Talk to your school’s international office before you change course.' });
    return w;
  }

  /* ---------- run ---------- */
  function run(p) {
    var res = [];
    ORDER.forEach(function (id, i) {
      var r = RULES[id] && RULES[id](p);
      if (r && r.level > 0) { r.id = id; r.order = i; res.push(r); }
    });
    res.sort(function (a, b) { return b.level - a.level || a.order - b.order; });
    return { results: res, warnings: warnings(p) };
  }

  /* ---------- profile storage ---------- */
  var KEY = 'imm.profile.v1';
  function load() {
    try { var s = localStorage.getItem(KEY); if (s) { var p = JSON.parse(s); if (p && p.facts) return p; } } catch (e) {}
    return { where: null, status: null, goal: null, facts: [] };
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }

  window.ENGINE = { WHERE: WHERE, STATUS: STATUS, GOAL: GOAL, FACTS: FACTS, run: run, load: load, save: save, clear: clear };
})();
