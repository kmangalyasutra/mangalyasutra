/* mangalyasutra.com: full profile of one bride or groom (profile?id=MS1001).
   One template for both. Private details are never in the data: they show as locked rows
   that say when they are shared. SAMPLE data only until the backend is back. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var M = window.MS, e = M.esc;
  if (!window.MSM || !MSM.isIn()) return;                  // members only (member.js sends guests to /login)
  var OWN = document.documentElement.getAttribute('data-page') === 'my-profile';
  var me = MSM.me();
  var id = (new URLSearchParams(location.search).get('id') || '').toUpperCase();
  if (!OWN && id === me.id) { location.replace('/my-profile'); return; }
  var p = OWN ? me : M.byId(id), root = $('pf');
  if (!OWN && p && !MSM.canSee(p)) p = null;              // same gender: treated as not available

  /* Back to the same filtered list, if the visitor came from it */
  var listUrl = null, order = null;
  try { listUrl = sessionStorage.getItem('ms-list-url'); order = JSON.parse(sessionStorage.getItem('ms-list') || 'null'); } catch (x) {}
  if (!OWN && listUrl && /^\/profiles/.test(listUrl)) $('back').href = listUrl;

  if (!p) {
    document.title = 'Profile not found | mangalyasutra.com';
    document.querySelector('.demo-note').hidden = true; $('pnav').hidden = true;
    root.innerHTML = '<div class="empty notfound"><svg aria-hidden="true"><use href="#i-search"/></svg><h1 class="step-h">We could not find this profile</h1><p>It may have been hidden or removed by its owner.</p><a class="btn" href="/profiles">Browse all profiles</a></div>';
    return;
  }

  var she = p.g === 'F', who = she ? 'Bride' : 'Groom', her = she ? 'her' : 'his', sheW = she ? 'she' : 'he';
  var name = M.shortName(p);
  document.title = (OWN ? 'My profile: ' : '') + name + ' (' + p.id + ') | mangalyasutra.com';
  var lockTxt = 'Shared after ' + sheW + ' accepts your interest';
  var LOCK = { lock: true };

  function joined(d) { var t = new Date(d + 'T00:00:00'); return t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function row(label, val) {
    if (val === LOCK) return '<div><dt>' + label + '</dt><dd class="locked"><svg aria-hidden="true"><use href="#i-lock"/></svg>' + lockTxt + '</dd></div>';
    if (val && val.never) return '<div><dt>' + label + '</dt><dd class="locked"><svg aria-hidden="true"><use href="#i-eyeoff"/></svg>' + val.never + '</dd></div>';
    if (val == null || val === '') return '';
    return '<div><dt>' + label + '</dt><dd>' + e(val) + '</dd></div>';
  }
  function sec(icon, title, inner, extra) {
    return '<section class="sec' + (extra || '') + '" aria-labelledby="s-' + icon + '"><h2 id="s-' + icon + '"><svg aria-hidden="true"><use href="#' + icon + '"/></svg>' + title + '</h2>' + inner + '</section>';
  }
  function tags(list) { return list && list.length ? '<ul class="tags">' + list.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>' : ''; }

  /* ---------- photos: slider with dots (up to 3 or more photos per profile) ---------- */
  var pics = p.photos && p.photos.length ? p.photos : (p.photo ? [p.photo] : []);
  var shared = p.photoVis === 'all', n = pics.length, gal;
  if (n) {
    gal = '<div class="gal' + (shared ? '' : ' blur') + '" id="gal" role="group" aria-roledescription="carousel" aria-label="Photos of ' + e(name) + '">' +
      '<div class="gal-track" id="gal-track" tabindex="0">' +
      pics.map(function (src, k) {
        return '<div class="gal-slide" role="group" aria-roledescription="slide" aria-label="Photo ' + (k + 1) + ' of ' + n + '"><img src="' + src + '" alt="' + (shared ? 'Photo ' + (k + 1) + ' of ' + e(name) : '') + '" width="720" height="900"' + (k ? ' loading="lazy"' : '') + ' decoding="async"></div>';
      }).join('') + '</div>' +
      (shared ? '' : '<p class="lock"><svg aria-hidden="true"><use href="#i-lock"/></svg>' + (she ? 'She' : 'He') + ' shares photos after accepting your interest.</p>') +
      (n > 1 ? '<span class="gal-count" id="gal-count" aria-hidden="true">1 / ' + n + '</span>' +
        '<button type="button" class="gal-arrow prev" id="gal-prev" aria-label="Previous photo"><svg aria-hidden="true"><use href="#i-arrow"/></svg></button>' +
        '<button type="button" class="gal-arrow next" id="gal-next" aria-label="Next photo"><svg aria-hidden="true"><use href="#i-arrow"/></svg></button>' : '') +
      '</div>' +
      (n > 1 ? '<div class="gal-dots" id="gal-dots" role="group" aria-label="Choose a photo">' + pics.map(function (_, k) { return '<button type="button" aria-label="Show photo ' + (k + 1) + ' of ' + n + '"' + (k ? '' : ' aria-current="true"') + '></button>'; }).join('') + '</div>' : '');
  } else {
    gal = '<div class="gal"><div class="gal-track"><div class="gal-slide"><svg class="av" aria-hidden="true" viewBox="0 0 80 100"><use href="#' + (she ? 'i-female' : 'i-male') + '"/></svg></div></div></div>';
  }

  var badges = (p.verified ? '<span class="badge ok"><svg aria-hidden="true"><use href="#i-check"/></svg>Mobile verified</span>' : '<span class="badge">Mobile not verified yet</span>');
  var comm = p.comm === 'Other' && p.sub ? p.sub : p.comm;
  var lives = p.country !== 'India' ? p.workAt + ', ' + p.country : (p.city ? p.city + ', ' : '') + p.district;

  var facts = [['Age', p.age + ' yrs'], ['Height', M.height(p.h)]];

  var summary =
    '<aside class="pcard-main" aria-label="Summary">' + gal +
      '<div class="pf-name"><h1>' + e(name) + '</h1>' + badges + '</div>' +
      '<p class="pf-sub">' + who + ' &middot; ' + e(p.id) + ' &middot; Profile created by ' + e(p.createdBy.toLowerCase() === 'self' ? 'self' : her + ' ' + p.createdBy.toLowerCase()) + '</p>' +
      (OWN
        ? '<div class="pf-acts"><a class="btn" href="/register-full?edit=1">Edit profile</a><a class="btn btn-line" href="/member">Dashboard</a></div>'
        : '<div class="pf-acts"><button type="button" class="btn" data-interest><svg aria-hidden="true"><use href="#i-heart"/></svg>Send interest</button>' +
          '<button type="button" class="btn btn-line" id="shortlist" aria-pressed="false"><svg aria-hidden="true"><use href="#i-star"/></svg>Shortlist</button></div>') +
      '<p class="pf-status" id="pf-status" role="status" aria-live="polite"></p>' +
      '<dl class="kf">' + facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + e(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
    '</aside>';

  var f = p.family || {}, pr = p.pref || {};
  var sections =
    sec('i-user', 'About ' + e(p.first), '<p class="about">' + e(p.about) + '</p>') +
    sec('i-info', 'Basic details', '<dl class="rows">' +
      row('Profile created by', p.createdBy) + row('Age', p.age + ' yrs') + row('Date of birth', { never: 'Only the age is shown' }) +
      row('Height', M.height(p.h) + ' (' + p.h + ' cm)') + row('Body type', p.body) + row('Marital status', p.marital) +
      row('Mother tongue', p.tongue) + row('Languages known', (p.langs || []).join(', ')) + '</dl>') +
    sec('i-star', 'Religion and horoscope', '<dl class="rows">' +
      row('Religion', p.religion) + row('Community', p.comm === 'Other' ? 'Other' : p.comm) + row('Sub-community', p.sub) +
      row('Star (nakshatra)', p.star) + row('Rasi', p.rasi) + row('Dosham', p.dosham) +
      row('Time and place of birth', LOCK) + row('Horoscope', LOCK) + '</dl>') +
    sec('i-brief', 'Education and career', '<dl class="rows">' +
      row('Highest education', p.edu) + row('Course / college', p.eduDetail) + row('Profession', p.prof) + row('Job', p.job) +
      row('Works with', p.employer) + row('Works in', p.workAt) + row('Annual income', LOCK) + '</dl>') +
    sec('i-home', 'Family', '<dl class="rows">' +
      row('Family type', f.type) + row('Family values', f.values) + row("Father's job", f.father) + row("Mother's job", f.mother) +
      row('Brothers', f.bro) + row('Sisters', f.sis) + row('Native place', f.native) + row('Family contact', LOCK) + '</dl>') +
    sec('i-leaf', 'Lifestyle and interests', '<dl class="rows">' +
      row('Food habit', p.diet) + row('Smoking', p.smoke) + row('Drinking', p.drink) + '</dl>' +
      (p.hobbies && p.hobbies.length ? '<h3 class="subhead">Hobbies and interests</h3>' + tags(p.hobbies) : '')) +
    sec('i-pin', 'Location', '<dl class="rows">' +
      row('District', p.district) + row('Town', p.city) + row('Country', p.country) + row('Residence status', p.residence) +
      row('Home address', { never: 'Never shown on mangalyasutra.com' }) + '</dl>') +
    sec('i-target', 'What ' + sheW + ' is looking for', '<dl class="rows">' +
      row('Age', pr.age) + row('Height', pr.height) + row('Marital status', pr.marital) + row('Community', pr.comm) +
      row('Education', pr.edu) + row('Profession', pr.prof) + row('Location', pr.place) + row('Food habit', pr.diet) + '</dl>') +
    sec('i-phone', 'Contact details', '<dl class="rows">' + row('Mobile number', LOCK) + row('Email', LOCK) + '</dl>' +
      '<p style="margin-top:12px">Send an interest first. When ' + p.first + ' accepts, you can message each other and see the contact details ' + sheW + ' chooses to share.</p>', ' sec-contact');

  root.innerHTML = '<div class="pf-grid">' + summary + '<div class="secs">' + sections +
    (OWN ? '' : '<p class="pf-end"><button type="button" class="linklike pf-report" id="report"><svg aria-hidden="true"><use href="#i-flag"/></svg>Report this profile</button></p>') + '</div></div>';

  /* ---------- slider behaviour ---------- */
  var track = $('gal-track');
  if (track && n > 1) {
    var dots = [].slice.call($('gal-dots').children), cur = 0, count = $('gal-count'), prevB = $('gal-prev'), nextB = $('gal-next');
    function mark(k) {
      cur = k; count.textContent = (k + 1) + ' / ' + n;
      dots.forEach(function (d, j) { if (j === k) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      prevB.disabled = k === 0; nextB.disabled = k === n - 1;
    }
    function go(k) { k = Math.max(0, Math.min(n - 1, k)); track.scrollTo({ left: k * track.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); mark(k); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    prevB.addEventListener('click', function () { go(cur - 1); });
    nextB.addEventListener('click', function () { go(cur + 1); });
    track.addEventListener('scroll', function () { var k = Math.round(track.scrollLeft / track.clientWidth); if (k !== cur) mark(k); });
    track.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight') { ev.preventDefault(); go(cur + 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(cur - 1); } });
    mark(0);
  }

  if (OWN) return;                                         // my own profile: no interest, shortlist, report or prev/next

  /* ---------- phone action bar ---------- */
  var bar = $('actbar');
  bar.innerHTML = '<p class="actbar-name">' + e(name) + '<small>' + p.age + ' yrs &middot; ' + e(p.district) + '</small></p><button type="button" class="btn" data-interest><svg aria-hidden="true"><use href="#i-heart"/></svg>Send interest</button>';
  bar.hidden = false;
  document.body.classList.add('has-actbar');

  /* ---------- actions: saved on this device (demo), nothing is sent ---------- */
  var status = $('pf-status'), sl = $('shortlist');
  function say(text, undo) {
    status.innerHTML = e(text) + (undo ? ' <button type="button" class="linklike" id="undo">' + undo + '</button>' : '');
    var u = $('undo'); if (u) u.addEventListener('click', function () { undoFn(); });
  }
  var undoFn = function () {};
  function paintInterest() {
    var on = MSM.hasInterest(p.id);
    [].forEach.call(document.querySelectorAll('[data-interest]'), function (b) {
      b.disabled = on;
      b.innerHTML = on ? '<svg aria-hidden="true"><use href="#i-check"/></svg>Interest sent' : '<svg aria-hidden="true"><use href="#i-heart"/></svg>Send interest';
    });
  }
  function paintShort() {
    var on = MSM.isShort(p.id);
    sl.setAttribute('aria-pressed', on ? 'true' : 'false');
    sl.lastChild.textContent = on ? 'Shortlisted' : 'Shortlist';
  }
  [].forEach.call(document.querySelectorAll('[data-interest]'), function (b) {
    b.addEventListener('click', function () {
      MSM.setInterest(p.id, true); paintInterest();
      undoFn = function () { MSM.setInterest(p.id, false); paintInterest(); say('Interest withdrawn.'); var b2 = document.querySelector('.pf-acts [data-interest]'); if (b2) b2.focus(); };
      say('Interest sent to ' + p.first + '. (Demo: saved on this device only, nothing was sent.)', 'Undo');
    });
  });
  sl.addEventListener('click', function () {
    var on = !MSM.isShort(p.id);
    MSM.setShort(p.id, on); paintShort();
    say(on ? p.first + ' is in your shortlist.' : p.first + ' was removed from your shortlist.');
  });
  if (MSM.hasInterest(p.id)) { paintInterest(); say('You sent an interest to ' + p.first + '.', 'Withdraw interest'); undoFn = function () { MSM.setInterest(p.id, false); paintInterest(); say('Interest withdrawn.'); }; }
  paintShort();
  $('report').addEventListener('click', function () {
    status.textContent = 'Thank you. To report a profile, please use the Contact page and quote ' + p.id + '. (Report form coming with the member area.)';
  });

  /* ---------- previous / next in the current list (never includes me) ---------- */
  var ids = (order && order.indexOf(p.id) >= 0) ? order : MSM.others().map(function (x) { return x.id; });
  ids = ids.filter(function (x) { return x !== me.id; });
  var i = ids.indexOf(p.id), prev = ids[i - 1], next = ids[i + 1];
  function nav(pid, cls, label) {
    if (!pid) return '<span class="' + cls + '" aria-disabled="true"><svg aria-hidden="true"><use href="#i-arrow"/></svg>' + label + '</span>';
    var q = M.byId(pid);
    return '<a class="' + cls + '" href="/profile?id=' + pid + '" aria-label="' + label + ' profile: ' + e(M.shortName(q)) + '"><svg aria-hidden="true"><use href="#i-arrow"/></svg>' + label + '</a>';
  }
  $('pnav').innerHTML = nav(prev, 'prev', 'Previous') + nav(next, 'next', 'Next');
})();
