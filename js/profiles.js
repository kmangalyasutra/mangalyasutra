/* mangalyasutra.com: Browse profiles (the opposite gender of the logged-in member only).
   Runs on the SAMPLE data in profiles-data.js until the search API is back.
   Filter choices (not personal data) are kept in the page address so Back and sharing work. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var M = window.MS, L = window.MS_LISTS;
  if (!window.MSM || !MSM.isIn()) return;                 // members only (member.js sends guests to /login)
  var ME = MSM.me(), ALL = MSM.others();
  var WHO = ME.g === 'M' ? 'F' : 'M';                     // a groom sees brides only, a bride sees grooms only
  var PAGE = 8, shown = PAGE;
  var form = $('fform'), panel = $('filters'), openBtn = $('open-filters');
  var multi = ['marital', 'comm', 'district', 'diet'];
  var single = ['amin', 'amax', 'hmin', 'hmax', 'religion', 'tongue', 'edu', 'prof'];
  var labels = { marital: '', comm: '', district: '', diet: '', religion: '', tongue: '', edu: '', prof: '' };

  /* ---------- build filter controls ---------- */
  function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t == null ? v : t; return o; }
  var ages = [], heights = [];
  for (var a = 18; a <= 60; a++) ages.push(a);
  for (var h = 140; h <= 195; h += 5) heights.push(h);
  $('f-amin').appendChild(opt('', 'Any')); $('f-amax').appendChild(opt('', 'Any'));
  ages.forEach(function (a) { $('f-amin').appendChild(opt(a, a + ' yrs')); $('f-amax').appendChild(opt(a, a + ' yrs')); });
  $('f-hmin').appendChild(opt('', 'Any')); $('f-hmax').appendChild(opt('', 'Any'));
  heights.forEach(function (h) { var t = M.height(h); $('f-hmin').appendChild(opt(h, t)); $('f-hmax').appendChild(opt(h, t)); });
  [['f-religion', 'religions'], ['f-tongue', 'tongues'], ['f-edu', 'education'], ['f-prof', 'professions']].forEach(function (p) {
    L[p[1]].forEach(function (v) { $(p[0]).appendChild(opt(v)); });
  });
  [].forEach.call(form.querySelectorAll('.cklist'), function (box) {
    var name = box.getAttribute('data-name');
    box.innerHTML = L[box.getAttribute('data-list')].map(function (v) {
      return '<label><input type="checkbox" name="' + name + '" value="' + M.esc(v) + '"> ' + M.esc(v) + '</label>';
    }).join('');
  });

  /* ---------- state <-> address bar ---------- */
  function readState() {
    var f = {}, fd = form;
    single.forEach(function (k) { f[k] = fd.elements[k].value; });
    multi.forEach(function (k) {
      f[k] = [].filter.call(form.querySelectorAll('input[name="' + k + '"]'), function (i) { return i.checked; }).map(function (i) { return i.value; });
    });
    f.photo = form.elements.photo.checked; f.verified = form.elements.verified.checked;
    f.q = $('q').value.trim(); f.sort = $('sort').value;
    return f;
  }
  function writeUrl(f) {
    var u = new URLSearchParams();
    if (f.q) u.set('q', f.q);
    if (f.sort !== 'photo') u.set('sort', f.sort);
    single.forEach(function (k) { if (f[k]) u.set(k, f[k]); });
    multi.forEach(function (k) { if (f[k].length) u.set(k, f[k].join('|')); });
    if (f.photo) u.set('photo', '1');
    if (f.verified) u.set('verified', '1');
    var s = u.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    try { sessionStorage.setItem('ms-list-url', location.pathname + (s ? '?' + s : '')); } catch (e) {}
  }
  function loadUrl() {
    var u = new URLSearchParams(location.search);
    if (u.get('q')) $('q').value = u.get('q');
    if (u.get('sort') && $('sort').querySelector('option[value="' + u.get('sort') + '"]')) $('sort').value = u.get('sort');
    single.forEach(function (k) { var v = u.get(k); if (v && form.elements[k].querySelector('option[value="' + CSS.escape(v) + '"]')) form.elements[k].value = v; });
    multi.forEach(function (k) {
      var v = u.get(k); if (!v) return;
      v.split('|').forEach(function (x) { var i = form.querySelector('input[name="' + k + '"][value="' + CSS.escape(x) + '"]'); if (i) i.checked = true; });
    });
    form.elements.photo.checked = u.get('photo') === '1';
    form.elements.verified.checked = u.get('verified') === '1';
  }

  /* ---------- filtering ---------- */
  function match(p, f) {
    if (f.q) {
      var q = f.q.toLowerCase();
      if ((p.first + ' ' + p.last).toLowerCase().indexOf(q) < 0 && p.id.toLowerCase().indexOf(q) < 0) return false;
    }
    if (f.amin && p.age < +f.amin) return false;
    if (f.amax && p.age > +f.amax) return false;
    if (f.hmin && p.h < +f.hmin) return false;
    if (f.hmax && p.h > +f.hmax) return false;
    if (f.religion && p.religion !== f.religion) return false;
    if (f.tongue && p.tongue !== f.tongue) return false;
    if (f.edu && p.edu !== f.edu) return false;
    if (f.prof && p.prof !== f.prof) return false;
    if (f.marital.length && f.marital.indexOf(p.marital) < 0) return false;
    if (f.comm.length && f.comm.indexOf(p.comm) < 0) return false;
    if (f.district.length && f.district.indexOf(p.district) < 0) return false;
    if (f.diet.length && f.diet.indexOf(p.diet) < 0) return false;
    if (f.photo && !(p.photo && p.photoVis === 'all')) return false;
    if (f.verified && !p.verified) return false;
    return true;
  }
  function sortList(list, how) {
    var by = {
      new: function (a, b) { return a.joined < b.joined ? 1 : a.joined > b.joined ? -1 : 0; },
      ageup: function (a, b) { return a.age - b.age; },
      agedown: function (a, b) { return b.age - a.age; },
      photo: function (a, b) { return (b.photo && b.photoVis === 'all' ? 1 : 0) - (a.photo && a.photoVis === 'all' ? 1 : 0) || by.new(a, b); }
    };
    return list.slice().sort(by[how] || by.new);
  }

  /* ---------- rendering (card markup is shared: MS.card in profiles-data.js) ---------- */
  function card(p) {
    var b = '';
    if (window.MSM && MSM.hasInterest(p.id)) b += '<span class="badge ok">Interest sent</span>';
    if (window.MSM && MSM.isShort(p.id)) b += '<span class="badge new">Shortlisted</span>';
    return M.card(p, { badges: b });
  }

  function chipList(f) {
    var c = [];
    function add(k, v, text) { c.push({ k: k, v: v, t: text }); }
    if (f.amin || f.amax) add('age', '', 'Age ' + (f.amin || '18') + ' to ' + (f.amax || '60'));
    if (f.hmin || f.hmax) add('height', '', 'Height ' + (f.hmin ? M.height(+f.hmin) : 'any') + ' to ' + (f.hmax ? M.height(+f.hmax) : 'any'));
    ['religion', 'tongue', 'edu', 'prof'].forEach(function (k) { if (f[k]) add(k, '', f[k]); });
    multi.forEach(function (k) { f[k].forEach(function (v) { add(k, v, v); }); });
    if (f.photo) add('photo', '', 'With photo');
    if (f.verified) add('verified', '', 'Mobile verified');
    return c;
  }
  function clearOne(k, v) {
    if (k === 'age') { form.elements.amin.value = ''; form.elements.amax.value = ''; }
    else if (k === 'height') { form.elements.hmin.value = ''; form.elements.hmax.value = ''; }
    else if (k === 'photo' || k === 'verified') form.elements[k].checked = false;
    else if (multi.indexOf(k) >= 0) { var i = form.querySelector('input[name="' + k + '"][value="' + CSS.escape(v) + '"]'); if (i) i.checked = false; }
    else form.elements[k].value = '';
  }

  var lastList = [];
  function render(keepShown) {
    var f = readState();
    if (f.amin && f.amax && +f.amin > +f.amax) { var t = f.amin; form.elements.amin.value = f.amax; form.elements.amax.value = t; f = readState(); }
    if (f.hmin && f.hmax && +f.hmin > +f.hmax) { var t2 = f.hmin; form.elements.hmin.value = f.hmax; form.elements.hmax.value = t2; f = readState(); }
    if (!keepShown) shown = PAGE;
    var list = sortList(ALL.filter(function (p) { return match(p, f); }), f.sort);
    lastList = list;
    var noun = (WHO === 'F' ? 'bride' : 'groom') + (list.length === 1 ? '' : 's');
    $('rcount').textContent = list.length + ' ' + noun;
    $('results').innerHTML = list.slice(0, shown).map(card).join('');
    $('empty').hidden = list.length > 0;
    $('more-wrap').hidden = list.length <= shown;
    $('shown').textContent = 'Showing ' + Math.min(shown, list.length) + ' of ' + list.length;
    var chips = chipList(f);
    $('chips').innerHTML = chips.map(function (c) {
      return '<button type="button" class="fchip" data-k="' + c.k + '" data-v="' + M.esc(c.v) + '">' + M.esc(c.t) + '<svg aria-hidden="true"><use href="#i-close"/></svg><span class="sr-only">Remove filter</span></button>';
    }).join('') + (chips.length > 1 ? '<button type="button" class="fchip fchip-clear" data-k="all">Clear all</button>' : '');
    $('fcount').hidden = !chips.length; $('fcount').textContent = chips.length;
    $('apply-filters').textContent = 'Show ' + list.length + ' ' + noun;
    writeUrl(f);
    try { sessionStorage.setItem('ms-list', JSON.stringify(list.map(function (p) { return p.id; }))); } catch (e) {}
  }

  /* ---------- events ---------- */
  form.addEventListener('change', function () { render(); });
  $('sort').addEventListener('change', function () { render(true); });
  var qt; $('q').addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { render(); }, 200); });
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('.fchip'); if (!b) return;
    if (b.getAttribute('data-k') === 'all') resetAll(); else clearOne(b.getAttribute('data-k'), b.getAttribute('data-v'));
    render();
    var next = $('chips').querySelector('.fchip');
    if (next) next.focus(); else $('q').focus();
  });
  function resetAll() {
    form.reset();
    [].forEach.call(form.querySelectorAll('input[type=checkbox]'), function (i) { i.checked = false; });
  }
  $('reset-filters').addEventListener('click', function () { resetAll(); render(); });
  $('empty-reset').addEventListener('click', function () { resetAll(); $('q').value = ''; render(); $('q').focus(); });
  $('more').addEventListener('click', function () {
    var first = shown; shown += PAGE; render(true);
    var link = $('results').children[first] && $('results').children[first].querySelector('a');
    if (link) link.focus();
  });

  /* Filter sheet on phones and tablets (a side column from 1024px) */
  var wide = window.matchMedia('(min-width:1024px)');
  function openPanel() {
    panel.classList.add('open'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('no-scroll');
    $('close-filters').focus();
  }
  function closePanel(focusBack) {
    if (wide.matches) return;
    panel.classList.remove('open'); panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
    openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('no-scroll');
    if (focusBack !== false) openBtn.focus();
  }
  openBtn.addEventListener('click', openPanel);
  $('close-filters').addEventListener('click', function () { closePanel(); });
  $('apply-filters').addEventListener('click', function () { closePanel(false); $('rcount').scrollIntoView({ block: 'center' }); openBtn.focus(); });
  panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
  panel.addEventListener('keydown', function (e) {
    if (!panel.classList.contains('open') || wide.matches) return;
    if (e.key === 'Escape') { e.stopPropagation(); closePanel(); return; }
    if (e.key !== 'Tab') return;                       // keep focus inside the sheet
    var f = panel.querySelectorAll('button,select,input'), vis = [].filter.call(f, function (x) { return x.offsetParent !== null; });
    var first = vis[0], last = vis[vis.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  wide.addEventListener('change', function () {
    if (wide.matches) { panel.classList.remove('open'); panel.removeAttribute('role'); panel.removeAttribute('aria-modal'); document.documentElement.classList.remove('no-scroll'); }
  });

  /* "You" strip at the top */
  var you = $('you');
  if (you) {
    you.innerHTML = '<span class="you-av" aria-hidden="true">' + (ME.photo ? '<img src="' + M.esc(ME.photo) + '" alt="">' : M.esc(ME.first.charAt(0))) + '</span>' +
      '<p>Logged in as <strong>' + M.esc(M.shortName(ME)) + '</strong> (' + M.esc(ME.id) + '). Showing ' + (WHO === 'F' ? 'brides' : 'grooms') + ' only.</p>' +
      '<a class="linklike" href="/my-profile">My profile</a>';
    you.hidden = false;
  }

  var noun2 = WHO === 'F' ? 'Brides' : 'Grooms';
  $('list-lede').textContent = noun2 + ' who may suit you. Use the filters to narrow the list, then open a profile to see the full details.';
  loadUrl();
  render();
})();
