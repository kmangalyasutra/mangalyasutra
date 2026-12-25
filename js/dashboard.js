/* mangalyasutra.com: member dashboard (DEMO, data from member.js + profiles-data.js). */
(function () {
  'use strict';
  if (!window.MSM || !MSM.isIn()) return;
  var $ = function (id) { return document.getElementById(id); };
  var M = window.MS, e = M.esc, me = MSM.me();
  var other = me.g === 'M' ? 'brides' : 'grooms', otherG = me.g === 'M' ? 'F' : 'M';

  $('hello').innerHTML = 'Welcome, <em>' + e(me.first) + '</em>';

  /* Profile completeness and what is missing */
  var c = MSM.completeness(me);
  $('prog-pct').textContent = c.pct + '%'; $('ring-n').textContent = c.pct + '%';
  $('ring').style.setProperty('--p', c.pct);
  $('prog-sub').textContent = c.missing.length ? 'Profiles with more details get more replies. Still missing:' : 'Your profile is complete. Well done.';
  $('miss').innerHTML = c.missing.map(function (m) {
    return '<li>' + (m.step != null ? '<a href="/register-full?edit=1&amp;step=' + m.step + '">' + e(m.t) + '</a>' : '<span>' + e(m.t) + '</span>') + '</li>';
  }).join('');
  $('miss').hidden = !c.missing.length;

  /* Quick links with counts */
  var ns = MSM.shortlist().length, ni = MSM.interests().length;
  $('ql-short').textContent = ns + (ns === 1 ? ' profile' : ' profiles');
  $('ql-int').textContent = ni + ' sent';
  $('ql-me').textContent = me.id;
  var pool = MSM.others();
  $('ql-browse').textContent = pool.length + ' ' + other;

  /* Matches for you: scored against MY partner preferences, best first */
  var list = pool.map(function (p) { var s = MSM.score(me, p); return { p: p, s: s }; })
    .sort(function (a, b) { return b.s.pct - a.s.pct || ((b.p.photo && b.p.photoVis === 'all') ? 1 : 0) - ((a.p.photo && a.p.photoVis === 'all') ? 1 : 0) || (a.p.joined < b.p.joined ? 1 : -1); })
    .slice(0, 6);
  var pr = me.pref || {};
  $('m-sub').textContent = 'Best matches first, scored on what you are looking for: age ' + (pr.age || 'any') + ', ' + (pr.place || 'any place') + ', ' + (pr.edu || 'any education') + '.';
  $('m-all').href = '/profiles';
  $('matches').innerHTML = list.map(function (x) {
    var b = '';
    if (MSM.hasInterest(x.p.id)) b += '<span class="badge ok">Interest sent</span>';
    if (MSM.isShort(x.p.id)) b += '<span class="badge new">Shortlisted</span>';
    return M.card(x.p, {
      top: '<span class="mpct" aria-hidden="true">' + x.s.pct + '% match</span>',
      sr: ', ' + x.s.pct + ' percent match',
      why: x.s.why, badges: b
    });
  }).join('');
  try { sessionStorage.setItem('ms-list', JSON.stringify(list.map(function (x) { return x.p.id; }))); sessionStorage.removeItem('ms-list-url'); } catch (x) {}
})();
