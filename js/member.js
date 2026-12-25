/* mangalyasutra.com: DEMO member session (front end only, no backend, no real login).
   Loaded in <head> on every page. Everything is kept in this browser's localStorage:
     ms-demo-session-v1    { v, loggedIn, at, profile }   the logged-in member (no mobile, no email)
     ms-demo-shortlist-v1  [ 'MS1001', ... ]               profiles the member shortlisted
     ms-demo-interests-v1  [ { id, at }, ... ]             interests the member sent
   The default demo member is the sample groom MS1004 (Vishnu P.) from profiles-data.js.
   Replace this file with real OTP login + member API calls when the backend is back. */
(function () {
  'use strict';
  var KEY = 'ms-demo-session-v1', SL = 'ms-demo-shortlist-v1', IN = 'ms-demo-interests-v1';
  var DEMO_ID = 'MS1004';
  var NO_SAVE = ['mobile', 'email', 'birthTime', 'birthPlace', 'famContact', 'health', 'company'];
  var root = document.documentElement;

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (x) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (x) { return false; } }
  function del(k) { try { localStorage.removeItem(k); } catch (x) {} }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  var session = get(KEY, null);
  if (!session || !session.loggedIn || !session.profile) session = null;

  /* ---------- page guard (runs before the page is drawn) ---------- */
  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  var leaving = false;
  if (path === '/' && location.hash === '#register') { leaving = true; location.replace('/register-full'); }
  else if (root.getAttribute('data-auth') === 'member' && !session) {
    leaving = true;
    location.replace('/login?next=' + encodeURIComponent(location.pathname.replace(/\.html$/, '') + location.search));
  }
  root.classList.add(session ? 'ms-in' : 'ms-out');

  /* ---------- helpers that read the sample data (profiles-data.js) ---------- */
  function MS() { return window.MS; }
  function ageFrom(dob) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob || '')) return null;
    var b = new Date(dob + 'T00:00:00'), n = new Date(), a = n.getFullYear() - b.getFullYear();
    if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
    return a;
  }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function split(s) { return String(s || '').split(/\s*,\s*|\s+or\s+/).filter(Boolean); }
  function countOf(s) { var m = /^(\d+)/.exec(s || ''); return m ? m[1] : (s ? '0' : ''); }
  function marriedOf(s) {
    var m = /\((\d+) married\)/.exec(s || ''); if (m) return m[1];
    return /\(married\)/.test(s || '') ? countOf(s) : (countOf(s) && countOf(s) !== '0' ? '0' : '');
  }
  function countText(n, m) {
    if (!n) return '';
    if (n === '0') return 'None';
    if (!m || m === '0') return n;
    return n + (m === n ? ' (married)' : ' (' + m + ' married)');
  }

  /* Sample profile -> answers of the registration form (used by "Fill with demo details" and Edit). */
  function formFromProfile(p, withContact) {
    if (p.form) { var f0 = copy(p.form); if (!f0.photoVis) f0.photoVis = p.photoVis === 'interest' ? 'Only people whose interest I accept' : 'All members'; return f0; }
    var she = p.g === 'F', f = p.family || {}, pr = p.pref || {};
    var by = { Self: 'Myself', Parent: she ? 'My daughter' : 'My son', Sibling: she ? 'My sister' : 'My brother', Relative: 'A relative', Friend: 'A friend' };
    var t = new Date(), dob = iso(new Date(t.getFullYear() - p.age, t.getMonth(), t.getDate() - 100));
    var age = /(\d+)\s*to\s*(\d+)/.exec(pr.age || ''), hr = /(\d+)\s*to\s*(\d+)/.exec(pr.height || ''), hmin = /(\d+)\s*cm and above/.exec(pr.height || '');
    var diet = /^any/i.test(pr.diet || 'Any') ? 'Any' : (['Non-vegetarian', 'Eggetarian', 'Vegetarian'].filter(function (d) { return (pr.diet || '').indexOf(d) === 0; })[0] || pr.diet);
    var d = {
      createdFor: by[p.createdBy] || 'Myself', name: (p.first + ' ' + (p.last || '')).trim(), gender: she ? 'Female' : 'Male', dob: dob,
      marital: p.marital, tongue: p.tongue,
      religion: p.religion || 'Hindu', comm: p.comm, sub: p.sub || '', star: p.star || '', rasi: p.rasi || '', dosham: p.dosham || '',
      edu: p.edu, eduDetail: p.eduDetail || '', prof: p.prof, job: p.job || '', employer: p.employer || '', workAt: p.workAt || '',
      famType: f.type || '', famValues: f.values || '', father: f.father || '', mother: f.mother || '',
      bro: countOf(f.bro), broM: marriedOf(f.bro), sis: countOf(f.sis), sisM: marriedOf(f.sis), native: f.native || '',
      height: String(p.h), body: p.body || '', diet: p.diet || '', smoke: p.smoke || '', drink: p.drink || '',
      hobbies: (p.hobbies || []).slice(), langs: (p.langs || []).slice(),
      country: p.country === 'UAE' ? 'United Arab Emirates' : p.country === 'UK' ? 'United Kingdom' : (p.country || 'India'),
      city: p.city || '', residence: p.residence || '',
      pAgeMin: age ? age[1] : '', pAgeMax: age ? age[2] : '', pHMin: hr ? hr[1] : (hmin ? hmin[1] : ''), pHMax: hr ? hr[2] : '',
      pMarital: /^any/i.test(pr.marital || 'Any') ? [] : split(pr.marital),
      pComm: /any/i.test(pr.comm || 'Any') ? ['Any community'] : split(pr.comm),
      pEdu: pr.edu || 'Any', pProf: pr.prof || 'Any',
      pDistrict: /^any/i.test(pr.place || 'Any') ? ['Anywhere'] : split(pr.place),
      pDiet: diet, pNote: '',
      photoVis: p.photoVis === 'interest' ? 'Only people whose interest I accept' : 'All members', photoOk: !!(p.photos && p.photos.length),
      about: p.about || ''
    };
    if (d.country === 'India') { d.state = 'Kerala'; d.district = p.district; } else d.homeDistrict = p.district;
    if (withContact) { d.mobile = '9000000000'; d.email = 'demo.member@example.com'; }   // FAKE demo values, never saved
    return d;
  }

  /* Registration answers -> profile object in the same shape as profiles-data.js */
  function profileFromForm(d, photos, base) {
    var parts = String(d.name || '').trim().split(/\s+/), pics = (photos || []).filter(Boolean);
    var by = { 'Myself': 'Self', 'My son': 'Parent', 'My daughter': 'Parent', 'My brother': 'Sibling', 'My sister': 'Sibling', 'A relative': 'Relative', 'A friend': 'Friend' };
    var range = function (a, b, unit) { return a && b ? a + ' to ' + b + unit : a ? a + unit + ' and above' : b ? 'Up to ' + b + unit : 'Any'; };
    var anyOr = function (list, anyWord, anyText) { list = list || []; return !list.length || list.indexOf(anyWord) >= 0 ? anyText : list.join(', '); };
    var form = {};
    Object.keys(d).forEach(function (k) { if (NO_SAVE.indexOf(k) < 0) form[k] = d[k]; });
    var p = {
      id: base ? base.id : 'MS9001', g: d.gender === 'Female' ? 'F' : 'M', first: parts[0] || '', last: parts.slice(1).join(' '),
      age: ageFrom(d.dob), h: +d.height, tongue: d.tongue, religion: d.religion, comm: d.comm, sub: d.sub || '',
      star: d.star || '', rasi: d.rasi || '', dosham: d.dosham || '',
      district: d.district || d.homeDistrict || '', city: d.city || '', country: d.country === 'United Arab Emirates' ? 'UAE' : d.country === 'United Kingdom' ? 'UK' : d.country,
      residence: d.residence || '', edu: d.edu, eduDetail: d.eduDetail || '', prof: d.prof, job: d.job || '', employer: d.employer || '', workAt: d.workAt || '',
      marital: d.marital, diet: d.diet || '', smoke: d.smoke || '', drink: d.drink || '', body: d.body || '',
      createdBy: by[d.createdFor] || 'Self', joined: base && base.joined ? base.joined : iso(new Date()), verified: base ? !!base.verified : false,
      photos: pics, photo: pics[0] || null, photoVis: d.photoVis === 'Only people whose interest I accept' ? 'interest' : 'all',
      family: { type: d.famType || '', values: d.famValues || '', father: d.father || '', mother: d.mother || '', bro: countText(d.bro, d.broM), sis: countText(d.sis, d.sisM), native: d.native || '' },
      hobbies: d.hobbies || [], langs: d.langs || [], about: d.about || '',
      pref: {
        age: range(d.pAgeMin, d.pAgeMax, ''), height: range(d.pHMin, d.pHMax, ' cm'),
        marital: anyOr(d.pMarital, '', 'Any'), comm: anyOr(d.pComm, 'Any community', 'Any Hindu community'),
        edu: d.pEdu || 'Any', prof: d.pProf || 'Any', place: anyOr(d.pDistrict, 'Anywhere', 'Any'), diet: d.pDiet || 'Any'
      },
      form: form, demo: true
    };
    return p;
  }

  /* ---------- match score: the other person against MY partner preferences ---------- */
  var SOUTH = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki'];
  var CENTRAL = ['Ernakulam', 'Thrissur', 'Palakkad'];
  var NORTH = ['Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];
  var EDU_RANK = { '10th or below': 0, '12th / Pre-degree': 1, 'Diploma / ITI': 2, "Bachelor's degree": 3, 'Engineering degree': 3, 'Medical degree': 4, "Master's degree": 4, 'Professional (CA, CS, Law)': 4, 'Doctorate (PhD)': 5 };
  function isAny(s) { return !s || /^any\b|^anywhere/i.test(s); }
  function ageOk(pref, age) {
    if (isAny(pref)) return null;
    var m = /(\d+)\s*to\s*(\d+)/.exec(pref); if (m) return age >= +m[1] && age <= +m[2];
    m = /(\d+)\s*and above/.exec(pref); if (m) return age >= +m[1];
    return null;
  }
  function placeOk(pref, p) {
    if (isAny(pref)) return null;
    var s = pref.toLowerCase(), inIndia = p.country === 'India';
    if (/south kerala/.test(s) && inIndia && SOUTH.indexOf(p.district) >= 0) return true;
    if (/central kerala/.test(s) && inIndia && CENTRAL.indexOf(p.district) >= 0) return true;
    if (/(malabar|north kerala)/.test(s) && inIndia && NORTH.indexOf(p.district) >= 0) return true;
    var hit = [p.district, p.city, p.workAt, p.country].some(function (x) { return x && s.indexOf(String(x).toLowerCase()) >= 0; });
    if (hit) return true;
    return /(^|,\s*|\bor\s+)kerala\b/.test(s) && !/(south|central|north) kerala/.test(s) && inIndia ? true : false;
  }
  function eduOk(pref, p) {
    if (isAny(pref)) return null;
    var r = EDU_RANK[p.edu]; if (r == null) return false;
    if (/doctor or professional/i.test(pref)) return p.edu === 'Medical degree' || p.edu === 'Professional (CA, CS, Law)';
    if (/postgraduate/i.test(pref)) return r >= 4;
    if (/graduate/i.test(pref)) return r >= 3;
    if (EDU_RANK[pref] != null) return r >= EDU_RANK[pref];
    return pref.indexOf(p.edu) >= 0;
  }
  function listOk(pref, val) {
    if (isAny(pref) || /any hindu/i.test(pref)) return null;
    return split(pref.replace(/ preferred$/i, '')).some(function (x) { return x.toLowerCase() === String(val || '').toLowerCase(); });
  }
  function score(me, p) {
    var pr = me.pref || {}, her = p.g === 'F' ? 'her' : 'his', items = [];
    function add(w, ok, chip) { items.push({ w: w, ok: ok !== false, chip: ok === true ? chip : null }); }
    add(25, ageOk(pr.age, p.age), 'Age ' + p.age + ', in your range');
    var c = listOk(pr.comm, p.comm); if (c === false && p.sub) c = listOk(pr.comm, p.sub);
    add(15, c, (p.comm === 'Other' && p.sub ? p.sub : p.comm) + ' community');
    add(15, placeOk(pr.place, p), 'Lives in ' + p.district);
    add(15, eduOk(pr.edu, p), (p.eduDetail || p.edu).split(',')[0]);
    add(10, listOk(pr.diet, p.diet), p.diet);
    add(10, listOk(pr.marital, p.marital), p.marital);
    add(10, ageOk((p.pref || {}).age, me.age), 'You fit ' + her + ' age wish');
    var total = 0, got = 0;
    items.forEach(function (i) { total += i.w; if (i.ok) got += i.w; });
    return { pct: Math.round(got / total * 100), why: items.filter(function (i) { return i.chip; }).map(function (i) { return i.chip; }).slice(0, 3) };
  }

  /* ---------- profile completeness ---------- */
  function completeness(p) {
    var f = p.family || {}, pr = p.pref || {};
    var items = [
      { ok: !!(p.photos && p.photos.length), t: 'Add a photo', step: 7 },
      { ok: (p.about || '').length >= 60, t: 'Write a few lines about yourself', step: 7 },
      { ok: !!p.star, t: 'Add your star (nakshatra)', step: 1 },
      { ok: !!(f.father || f.mother), t: 'Add family details', step: 3 },
      { ok: !isAny(pr.age) || !isAny(pr.comm) || !isAny(pr.place), t: 'Add partner preferences', step: 6 },
      { ok: !!(p.hobbies && p.hobbies.length), t: 'Add hobbies and interests', step: 4 },
      { ok: !!p.eduDetail, t: 'Add your course or college', step: 2 },
      { ok: !!p.job, t: 'Add your job title', step: 2 },
      { ok: !!p.verified, t: 'Verify your mobile number (comes with the live site)', step: null }
    ];
    var done = items.filter(function (i) { return i.ok; }).length;
    return { pct: Math.round(done / items.length * 100), missing: items.filter(function (i) { return !i.ok; }) };
  }

  function visible(id) { return !MS() || api.canSee(MS().byId(id)); }

  /* ---------- public API ---------- */
  var api = window.MSM = {
    DEMO_ID: DEMO_ID,
    me: function () { return session ? session.profile : null; },
    isIn: function () { return !!session; },
    login: function (profile, fresh) {
      var s = { v: 1, loggedIn: true, at: Date.now(), profile: profile };
      if (!put(KEY, s)) {                               // storage full: keep the profile without uploaded photos
        profile.photos = (profile.photos || []).filter(function (x) { return !/^data:/.test(x); });
        profile.photo = profile.photos[0] || null;
        if (!put(KEY, s)) return false;
      }
      if (fresh) { del(SL); del(IN); }
      session = s; return true;
    },
    logout: function () { del(KEY); del(SL); del(IN); session = null; },
    demoProfile: function () { var p = MS() && MS().byId(DEMO_ID); return p ? copy(p) : null; },
    formFromProfile: formFromProfile,
    profileFromForm: profileFromForm,
    ageFrom: ageFrom,
    score: score,
    completeness: completeness,
    /* who I may see: the opposite gender only (a groom sees brides, a bride sees grooms) */
    canSee: function (p) { var me = api.me(); return !!(me && p && p.g !== me.g); },
    others: function () { return (window.MS_PROFILES || []).filter(api.canSee); },
    shortlist: function () { return get(SL, []).filter(visible); },
    isShort: function (id) { return api.shortlist().indexOf(id) >= 0; },
    setShortList: function (l) { put(SL, l); },
    setShort: function (id, on) { var l = api.shortlist().filter(function (x) { return x !== id; }); if (on) l.unshift(id); put(SL, l); },
    interests: function () { return get(IN, []).filter(function (x) { return visible(x.id); }); },
    hasInterest: function (id) { return api.interests().some(function (x) { return x.id === id; }); },
    setInterest: function (id, on, at) { var l = api.interests().filter(function (x) { return x.id !== id; }); if (on) l.unshift({ id: id, at: at || Date.now() }); put(IN, l); },
    safeNext: function (s) { return s && /^\/[^\/\\]/.test(s) && !/^\/(login|register-full)/.test(s) ? s : null; }
  };

  /* ---------- header, menu and links (after the page is parsed) ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ready() {
    var nav = document.getElementById('site-nav'), act = document.querySelector('.hdr-act'), reg = document.getElementById('header-register');
    var tab = new URLSearchParams(location.search).get('tab') || 'shortlist';
    var me = api.me();

    if (!me) {
      /* Logged out: Browse profiles is for members only */
      [].forEach.call(document.querySelectorAll('a[href^="/profiles"]'), function (a) { var li = a.closest('li'); a.hidden = true; if (li) li.hidden = true; });
      if (act && !document.querySelector('.hdr-login') && path !== '/login') {
        var lg = document.createElement('a'); lg.className = 'btn btn-sm btn-line hdr-login'; lg.href = '/login'; lg.textContent = 'Log in';
        act.insertBefore(lg, reg || act.firstChild);
      }
      if (nav && path !== '/login') nav.insertAdjacentHTML('beforeend', '<a class="nav-m" href="/login">Log in</a>');
      return;
    }

    /* Logged in: member menu */
    var links = [['/member', 'Dashboard'], ['/profiles', 'Browse profiles'], ['/activity?tab=shortlist', 'Shortlist'], ['/activity?tab=interests', 'Interests'], ['/my-profile', 'My profile']];
    if (nav) {
      nav.setAttribute('aria-label', 'Member');
      nav.innerHTML = links.map(function (l) {
        var lp = l[0].split('?')[0], cur = lp === path && (lp !== '/activity' || l[0].indexOf('tab=' + tab) > 0);
        if (path === '/profile' && lp === '/profiles') cur = true;
        return '<a href="' + l[0] + '"' + (cur ? ' aria-current="page"' : '') + '>' + l[1] + '</a>';
      }).join('') + '<button type="button" class="nav-m" data-logout>Log out</button>';
    }
    if (act) {
      var first = esc(me.first), av = me.photo ? '<img src="' + esc(me.photo) + '" alt="">' : esc((me.first || '?').charAt(0));
      var html = '<div class="acct"><button type="button" class="acct-btn" id="acct-btn" aria-expanded="false" aria-controls="acct-menu">' +
        '<span class="acct-av" aria-hidden="true">' + av + '</span><span class="acct-name">' + first + '</span>' +
        '<svg class="acct-chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span class="sr-only">Account menu for ' + first + '</span></button>' +
        '<div class="acct-menu" id="acct-menu" hidden><p class="acct-who">' + esc(MS() ? MS().shortName(me) : me.first) + '<small>' + esc(me.id) + ' &middot; demo member</small></p>' +
        '<a href="/member">Dashboard</a><a href="/my-profile">My profile</a><a href="/register-full?edit=1">Edit profile</a>' +
        '<button type="button" data-logout>Log out</button></div></div>';
      if (reg) reg.outerHTML = html; else act.insertAdjacentHTML('afterbegin', html);
      var btn = document.getElementById('acct-btn'), menu = document.getElementById('acct-menu');
      var close = function (focus) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
      btn.addEventListener('click', function () { var open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var t = document.getElementById('site-nav'); if (t) t.classList.remove('open'); } });
      document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.acct')) close(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) close(true); });
    }
    /* Register Free buttons become member links */
    [].forEach.call(document.querySelectorAll('[data-reg]'), function (a) {
      var chips = a.closest('.chips'), card = a.closest('.pcard');
      if (chips) {
        var row = [].indexOf.call(document.querySelectorAll('.browse-row'), a.closest('.browse-row'));
        a.href = '/profiles?' + (row === 0 ? 'district' : 'tongue') + '=' + encodeURIComponent(a.textContent.trim());
      } else if (card) {
        var i = [].indexOf.call(document.querySelectorAll('.pcard'), card);
        a.href = '/profiles';
      } else if (a.closest('.ftr')) { a.href = '/member'; a.textContent = 'Dashboard'; }
      else {
        a.href = '/member';
        for (var n = a.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /Register Free/.test(n.nodeValue)) { n.nodeValue = 'Go to dashboard '; break; }
      }
    });
    [].forEach.call(document.querySelectorAll('.ftr a[href="/register-full"]:not([data-reg])'), function (a) { a.href = '/register-full?edit=1'; a.textContent = 'Edit profile'; });
  }
  /* used after registering on the same page: swap the public header for the member one */
  api.refreshHeader = function () {
    if (document.querySelector('.acct')) return;
    [].forEach.call(document.querySelectorAll('.hdr-login, #site-nav .nav-m'), function (el) { el.remove(); });
    [].forEach.call(document.querySelectorAll('a[href^="/profiles"]'), function (a) { a.hidden = false; var li = a.closest('li'); if (li) li.hidden = false; });
    root.classList.remove('ms-out'); root.classList.add('ms-in');
    ready();
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-logout]'); if (!b) return;
    api.logout(); location.href = '/';
  });
  if (leaving) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
