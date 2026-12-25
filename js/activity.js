/* mangalyasutra.com: Shortlisted / Interests sent (DEMO, saved in localStorage by member.js). */
(function () {
  'use strict';
  if (!window.MSM || !MSM.isIn()) return;
  var $ = function (id) { return document.getElementById(id); };
  var M = window.MS, e = M.esc, status = $('act-status');
  var TABS = ['shortlist', 'interests'];
  var cur = new URLSearchParams(location.search).get('tab') === 'interests' ? 'interests' : 'shortlist';
  var undo = null;

  function when(t) { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function empty(kind) {
    var t = kind === 'shortlist' ? ['No one in your shortlist yet', 'Tap Shortlist on a profile to keep it here.'] : ['No interests sent yet', 'Open a profile and tap Send interest to say hello.'];
    return '<div class="empty"><svg aria-hidden="true"><use href="#' + (kind === 'shortlist' ? 'i-star' : 'i-heart') + '"/></svg><h2>' + t[0] + '</h2><p>' + t[1] + '</p><a class="btn" href="/profiles">Browse profiles</a></div>';
  }
  function render() {
    var sl = MSM.shortlist().map(M.byId).filter(MSM.canSee);
    var ins = MSM.interests().map(function (x) { var p = M.byId(x.id); return MSM.canSee(p) ? { p: p, at: x.at } : null; }).filter(Boolean);
    $('n-shortlist').textContent = sl.length; $('n-interests').textContent = ins.length;
    $('panel-shortlist').innerHTML = sl.length ? '<ul class="rgrid">' + sl.map(function (p) {
      return M.card(p, { badges: MSM.hasInterest(p.id) ? '<span class="badge ok">Interest sent</span>' : '', action: '<button type="button" class="linklike mc-act" data-rm-short="' + e(p.id) + '">Remove<span class="sr-only"> ' + e(M.shortName(p)) + ' from shortlist</span></button>' });
    }).join('') + '</ul>' : empty('shortlist');
    $('panel-interests').innerHTML = ins.length ? '<ul class="rgrid">' + ins.map(function (x) {
      return M.card(x.p, { badges: '<span class="badge ok">Sent ' + e(when(x.at)) + '</span><span class="badge">Waiting for reply</span>', action: '<button type="button" class="linklike mc-act" data-rm-int="' + e(x.p.id) + '">Withdraw<span class="sr-only"> interest to ' + e(M.shortName(x.p)) + '</span></button>' });
    }).join('') + '</ul>' : empty('interests');
    try { sessionStorage.setItem('ms-list', JSON.stringify((cur === 'shortlist' ? sl : ins.map(function (x) { return x.p; })).map(function (p) { return p.id; }))); } catch (x) {}
  }
  function show(tab, focus) {
    cur = tab;
    TABS.forEach(function (t) {
      var on = t === tab, b = $('tab-' + t);
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      $('panel-' + t).hidden = !on;
    });
    history.replaceState(null, '', '/activity?tab=' + tab);
    [].forEach.call(document.querySelectorAll('#site-nav a'), function (a) {
      if (a.getAttribute('href').indexOf('/activity') === 0) { if (a.getAttribute('href') === '/activity?tab=' + tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    });
    status.textContent = '';
    render();
    if (focus) $('tab-' + tab).focus();
  }
  TABS.forEach(function (t, i) {
    var b = $('tab-' + t);
    b.addEventListener('click', function () { show(t); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); show(TABS[(i + 1) % 2], true); }
    });
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-rm-short],[data-rm-int],[data-undo]'); if (!b) return;
    if (b.hasAttribute('data-undo')) { if (undo) undo(); undo = null; status.textContent = 'Restored.'; render(); return; }
    var id = b.getAttribute('data-rm-short') || b.getAttribute('data-rm-int'), p = M.byId(id), name = M.shortName(p);
    if (b.hasAttribute('data-rm-short')) {
      var before = MSM.shortlist(); MSM.setShort(id, false);
      undo = function () { MSM.setShortList(before); };
      status.innerHTML = e(name) + ' was removed from your shortlist. <button type="button" class="linklike" data-undo>Undo</button>';
    } else {
      var old = MSM.interests().filter(function (x) { return x.id === id; })[0];
      MSM.setInterest(id, false);
      undo = function () { MSM.setInterest(id, true, old && old.at); };
      status.innerHTML = 'Interest to ' + e(name) + ' was withdrawn. <button type="button" class="linklike" data-undo>Undo</button>';
    }
    render();
    var u = status.querySelector('[data-undo]'); if (u) u.focus();
  });
  show(cur);
})();
