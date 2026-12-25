/* mangalyasutra.com: full registration form in 9 short steps.
   Built from the STEPS list below (one place to add or change a question).
   Draft: answers are kept on this device (localStorage) so a visitor can come back later.
   Private answers (mobile, email, birth time and place, family contact, health note, photos)
   are NOT saved in the draft. Nothing is sent: the backend is not connected yet. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var L = window.MS_LISTS, M = window.MS;
  var form = $('reg'), body = $('step-body');
  var DRAFT_KEY = 'ms-reg-draft-v1';
  var NO_DRAFT = ['mobile', 'email', 'birthTime', 'birthPlace', 'famContact', 'health', 'company'];
  var MSM = window.MSM, ME = MSM && MSM.me();
  var QS = new URLSearchParams(location.search);
  var EDIT = !!(ME && QS.get('edit') === '1');          // "Edit profile": prefilled from the saved demo member

  /* ---------- option lists ---------- */
  var heights = [];
  for (var h = 137; h <= 200; h++) heights.push({ v: String(h), t: M.height(h) + ' (' + h + ' cm)' });
  var ages = []; for (var a = 18; a <= 70; a++) ages.push(String(a));
  var count = ['0', '1', '2', '3', '4', '5 or more'];
  var countries = ['India', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'United Kingdom', 'United States', 'Canada', 'Australia', 'Singapore', 'Other country'];
  var states = ['Kerala', 'Tamil Nadu', 'Karnataka', 'Other state'];
  var hobbies = ['Reading', 'Music', 'Dance', 'Cooking', 'Travel', 'Sports', 'Fitness', 'Gardening', 'Art and craft', 'Photography', 'Films', 'Temple visits', 'Yoga', 'Social work'];
  var langs = ['Malayalam', 'English', 'Hindi', 'Tamil', 'Kannada', 'Telugu', 'Arabic', 'Other'];
  var income = ['Below 3 lakh', '3 to 5 lakh', '5 to 10 lakh', '10 to 20 lakh', '20 to 50 lakh', 'Above 50 lakh', 'Prefer not to say'];

  /* vis: 'private' = never shown, 'interest' = shared only after you accept an interest */
  var STEPS = [
    { id: 'basic', title: 'Basic details', sub: 'Tell us who this profile is for.', fields: [
      { n: 'createdFor', t: 'pills', l: 'This profile is for', req: true, msg: 'Please choose who this profile is for.', opts: ['Myself', 'My son', 'My daughter', 'My brother', 'My sister', 'A relative', 'A friend'] },
      { n: 'name', t: 'text', l: 'Full name of the bride or groom', req: true, msg: 'Please enter the full name.', ac: 'name', max: 60, hint: 'Other members see only the first name and the first letter of the surname.' },
      { n: 'gender', t: 'pills', cards: true, l: 'Bride or groom?', req: true, msg: 'Please choose Bride or Groom.', hint: EDIT ? 'This cannot be changed after registration.' : '', opts: [{ v: 'Female', t: 'Bride', pic: 'i-female' }, { v: 'Male', t: 'Groom', pic: 'i-male' }] },
      { n: 'dob', t: 'dob', l: 'Date of birth', req: true, hint: 'Members see only the age. Indian law: grooms 21 or older, brides 18 or older.' },
      { n: 'marital', t: 'select', l: 'Marital status', req: true, opts: L.marital },
      { n: 'children', t: 'select', l: 'Children', opts: ['No children', '1, living with me', '1, not living with me', '2 or more, living with me', '2 or more, not living with me'], show: function (d) { return d.marital && d.marital !== 'Never married'; } },
      { n: 'tongue', t: 'select', l: 'Mother tongue', req: true, opts: L.tongues },
      { n: 'mobile', t: 'tel', l: 'Mobile number', req: true, vis: 'private', hint: 'We send a one-time code to this number. It is never shown to other members.', show: function () { return !EDIT; } },
      { n: 'email', t: 'email', l: 'Email', vis: 'private', ac: 'email', max: 120, show: function () { return !EDIT; } }
    ] },
    { id: 'religion', title: 'Religion and community', sub: 'Horoscope details are optional. Many families on mangalyasutra.com look for a wavelength match first.', fields: [
      { n: 'religion', t: 'select', l: 'Religion', req: true, opts: L.religions, def: 'Hindu' },
      { n: 'comm', t: 'select', l: 'Community', req: true, opts: L.communities },
      { n: 'sub', t: 'text', l: 'Sub-community', max: 60 },
      { n: 'gotra', t: 'text', l: 'Gotra', max: 60 },
      { n: 'star', t: 'select', l: 'Star (nakshatra)', opts: L.stars.concat(["Don't know"]) },
      { n: 'rasi', t: 'select', l: 'Rasi (moon sign)', opts: L.rasis.concat(["Don't know"]) },
      { n: 'dosham', t: 'pills', l: 'Chovva dosham', opts: ['No', 'Yes', "Don't know"] },
      { n: 'horoMatch', t: 'pills', l: 'Is horoscope matching important to you?', opts: ['Yes', 'No', 'Not sure'] },
      { n: 'birthTime', t: 'time', l: 'Time of birth', vis: 'interest', half: true },
      { n: 'birthPlace', t: 'text', l: 'Place of birth', vis: 'interest', max: 60, half: true },
      { n: 'otherComm', t: 'pills', l: 'Open to a partner from another community?', opts: ['Yes', 'No', 'Maybe'] }
    ] },
    { id: 'career', title: 'Education and career', sub: 'Plain answers are best. You do not need to name your company.', fields: [
      { n: 'edu', t: 'select', l: 'Highest education', req: true, opts: L.education },
      { n: 'eduDetail', t: 'text', l: 'Course or college', max: 80, hint: 'For example: B.Tech Computer Science, or M.A. English.' },
      { n: 'prof', t: 'select', l: 'Profession', req: true, opts: L.professions },
      { n: 'job', t: 'text', l: 'Job title', max: 60 },
      { n: 'employer', t: 'text', l: 'Works with', max: 60, hint: 'For example: private IT company, government department, own business.' },
      { n: 'workAt', t: 'text', l: 'Works in (town or city)', max: 60 },
      { n: 'income', t: 'select', l: 'Annual income', opts: income, vis: 'interest' }
    ] },
    { id: 'family', title: 'Family', sub: 'A few words about the family helps both families feel at ease.', fields: [
      { n: 'famType', t: 'pills', l: 'Family type', opts: ['Nuclear', 'Joint'] },
      { n: 'famValues', t: 'pills', l: 'Family values', opts: ['Traditional', 'Moderate', 'Liberal'] },
      { n: 'father', t: 'text', l: "Father's job", max: 60, half: true, hint: 'Write "Late" if he has passed away.' },
      { n: 'mother', t: 'text', l: "Mother's job", max: 60, half: true },
      { n: 'bro', t: 'select', l: 'Brothers', opts: count, half: true },
      { n: 'broM', t: 'select', l: 'Brothers married', opts: count, half: true, show: function (d) { return d.bro && d.bro !== '0'; } },
      { n: 'sis', t: 'select', l: 'Sisters', opts: count, half: true },
      { n: 'sisM', t: 'select', l: 'Sisters married', opts: count, half: true, show: function (d) { return d.sis && d.sis !== '0'; } },
      { n: 'native', t: 'text', l: 'Native place', max: 60 },
      { n: 'famContact', t: 'text', l: 'Family contact person (name and relation)', max: 80, vis: 'interest' }
    ] },
    { id: 'lifestyle', title: 'Lifestyle and appearance', sub: 'Only height is required.', fields: [
      { n: 'height', t: 'select', l: 'Height', req: true, opts: heights },
      { n: 'weight', t: 'number', l: 'Weight in kg', min: 30, max: 200 },
      { n: 'body', t: 'pills', l: 'Body type', opts: ['Slim', 'Average', 'Athletic', 'Heavy'] },
      { n: 'diet', t: 'pills', l: 'Food habit', opts: L.diets },
      { n: 'smoke', t: 'pills', l: 'Smoking', opts: ['No', 'Occasionally', 'Yes'] },
      { n: 'drink', t: 'pills', l: 'Drinking', opts: ['No', 'Occasionally', 'Yes'] },
      { n: 'hobbies', t: 'checks', l: 'Hobbies and interests', opts: hobbies },
      { n: 'langs', t: 'checks', l: 'Languages known', opts: langs },
      { n: 'health', t: 'textarea', l: 'Health or disability note', max: 300, vis: 'interest', hint: 'Only if you want to share it, for example a physical disability.' }
    ] },
    { id: 'location', title: 'Where you live', sub: 'We never ask for your home address.', fields: [
      { n: 'country', t: 'select', l: 'Country you live in', req: true, opts: countries, def: 'India' },
      { n: 'state', t: 'select', l: 'State', req: true, opts: states, def: 'Kerala', show: function (d) { return d.country === 'India'; } },
      { n: 'district', t: 'select', l: 'District', req: true, opts: L.districts, show: function (d) { return d.country === 'India' && d.state === 'Kerala'; } },
      { n: 'homeDistrict', t: 'select', l: 'Home district in Kerala', opts: L.districts, show: function (d) { return d.country && (d.country !== 'India' || (d.state && d.state !== 'Kerala')); } },
      { n: 'city', t: 'text', l: 'Town or city', max: 60 },
      { n: 'residence', t: 'select', l: 'Residence status', opts: ['Citizen', 'Permanent resident', 'Work visa', 'Student visa', 'Other'], show: function (d) { return d.country && d.country !== 'India'; } }
    ] },
    { id: 'partner', title: 'Partner preferences', sub: 'All optional. We use these to suggest matches, not to hide anyone from you.', fields: [
      { n: 'pAgeMin', t: 'select', l: 'Age from', opts: ages, half: true },
      { n: 'pAgeMax', t: 'select', l: 'Age to', opts: ages, half: true },
      { n: 'pHMin', t: 'select', l: 'Height from', opts: heights, half: true },
      { n: 'pHMax', t: 'select', l: 'Height to', opts: heights, half: true },
      { n: 'pMarital', t: 'checks', l: 'Marital status', opts: L.marital },
      { n: 'pComm', t: 'checks', l: 'Community', opts: ['Any community'].concat(L.communities.slice(0, -1)) },
      { n: 'pEdu', t: 'select', l: 'Education', opts: ['Any'].concat(L.education) },
      { n: 'pProf', t: 'select', l: 'Profession', opts: ['Any'].concat(L.professions) },
      { n: 'pDistrict', t: 'checks', l: 'Preferred districts', opts: ['Anywhere'].concat(L.districts) },
      { n: 'pDiet', t: 'pills', l: 'Food habit', opts: ['Any', 'Vegetarian', 'Non-vegetarian', 'Eggetarian'] },
      { n: 'pNote', t: 'textarea', l: 'Anything else you are looking for', max: 300 }
    ] },
    { id: 'photos', title: 'Photos and about', sub: 'Profiles with a photo and a short introduction get more replies.', fields: [
      { n: 'photos', t: 'photos', l: 'Photos (up to 3)' },
      { n: 'photoVis', t: 'pills', l: 'Who can see your photos?', opts: ['All members', 'Only people whose interest I accept'], def: 'All members', show: function (d, s) { return s.photos.some(Boolean); } },
      { n: 'photoOk', t: 'consent', l: 'I confirm these are recent photos of the bride or groom, and I have their permission to upload them.', req: true, show: function (d, s) { return s.photos.some(Boolean); } },
      { n: 'about', t: 'textarea', l: 'About me', max: 500, hint: 'A few lines about personality, work, family and what you value. Please do not add phone numbers or links.' }
    ] },
    { id: 'review', title: 'Check and submit', sub: 'Read through your answers. Use Edit to change anything.', fields: [] }
  ];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var VIS = { 'private': 'Private', 'interest': 'After interest' };

  /* ---------- state ---------- */
  var state = { step: 0, max: 0, data: {}, photos: [null, null, null], demoId: null, dob: null };   // dob: { d, m, y } as typed; data.dob holds YYYY-MM-DD or ''
  var byName = {};
  STEPS.forEach(function (s, i) { s.fields.forEach(function (f) { f.step = i; byName[f.n] = f; if (f.def && state.data[f.n] == null) state.data[f.n] = f.def; }); });

  /* ---------- rendering ---------- */
  var e = M.esc;
  function o(v) { return typeof v === 'string' ? { v: v, t: v } : v; }
  function label(f, forId) {
    var tag = f.vis ? '<span class="vis"><svg aria-hidden="true"><use href="#i-lock"/></svg>' + VIS[f.vis] + '</span>' : '';
    return e(f.l) + (f.req ? '' : ' <span class="opt">(optional)</span>') + tag;
  }
  function fieldHtml(f) {
    var id = 'f-' + f.n, v = state.data[f.n], err = '<p class="err" id="' + id + '-err" aria-live="polite"></p>';
    var hint = f.hint ? '<p class="hint" id="' + id + '-hint">' + e(f.hint) + '</p>' : '';
    var desc = ' aria-describedby="' + id + '-err' + (f.hint ? ' ' + id + '-hint' : '') + '"';
    var req = f.req ? ' required aria-required="true"' : '';
    var cls = 'field' + (f.half ? ' half' : '');
    if (f.cards) {
      return '<fieldset class="' + cls + '" data-f="' + f.n + '"' + desc + '><legend>' + label(f) + '</legend><div class="bg-cards' + (EDIT ? ' is-locked' : '') + '">' +
        f.opts.map(function (x, i) { return '<label><input type="radio" name="' + f.n + '" value="' + e(x.v) + '" id="' + id + '-' + i + '"' + (v === x.v ? ' checked' : '') + (f.req && i === 0 ? ' required' : '') + '><span class="bg-card"><svg class="pic" aria-hidden="true"><use href="#' + x.pic + '"/></svg>' + e(x.t) + '<span class="tick"><svg aria-hidden="true"><use href="#i-check"/></svg></span></span></label>'; }).join('') +
        '</div>' + hint + err + '</fieldset>';
    }
    if (f.t === 'dob') {
      var p = dobParts(), box = function (k, l, ph) {
        return '<div><label for="' + id + '-' + k + '">' + l + '</label><input id="' + id + '-' + k + '" data-dob="' + k + '" type="text" inputmode="numeric" autocomplete="off" placeholder="' + ph + '" value="' + e(p[k]) + '" aria-describedby="' + (k === 'd' ? id + '-tip ' : '') + id + '-err"' + req + '></div>';
      };
      return '<fieldset class="' + cls + '" data-f="' + f.n + '"' + desc + '><legend>' + label(f) + '</legend><div class="dob">' + box('d', 'Day', 'DD') +
        '<div><label for="' + id + '-m">Month</label><select id="' + id + '-m" data-dob="m" autocomplete="off" aria-describedby="' + id + '-err"' + req + '><option value="">Month</option>' +
        MONTHS.map(function (x, i) { var mm = two(i + 1); return '<option value="' + mm + '"' + (p.m === mm ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
        box('y', 'Year', 'YYYY') + '</div><p class="sr-only" id="' + id + '-tip">After the day is typed, you move to Month.</p><p class="agebox" id="f-dob-age" aria-live="polite"></p>' + hint + err + '</fieldset>';
    }
    if (f.t === 'pills' || f.t === 'checks') {
      var type = f.t === 'pills' ? 'radio' : 'checkbox', vals = Array.isArray(v) ? v : [v];
      return '<fieldset class="' + cls + '" data-f="' + f.n + '"' + desc + '><legend>' + label(f) + '</legend><div class="opts">' +
        f.opts.map(function (x, i) { x = o(x); return '<label><input type="' + type + '" name="' + f.n + '" value="' + e(x.v) + '" id="' + id + '-' + i + '"' + (vals.indexOf(x.v) >= 0 ? ' checked' : '') + (f.req && type === 'radio' && i === 0 ? ' required' : '') + '><span>' + e(x.t) + '</span></label>'; }).join('') +
        '</div>' + hint + err + '</fieldset>';
    }
    if (f.t === 'consent') {
      return '<div class="' + cls + '" data-f="' + f.n + '"><label class="consent" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + f.n + '"' + (v ? ' checked' : '') + desc + req + '><span>' + e(f.l) + '</span></label>' + err + '</div>';
    }
    if (f.t === 'photos') {
      return '<fieldset class="' + cls + '" data-f="photos"><legend>' + label(f) + '</legend><div class="photos">' +
        [0, 1, 2].map(function (i) {
          var src = state.photos[i];
          return '<div class="pslot' + (src ? ' filled' : '') + '">' + (src
            ? '<img src="' + src + '" alt="Photo ' + (i + 1) + ' preview"><button type="button" class="rm" data-rm="' + i + '" aria-label="Remove photo ' + (i + 1) + '"><svg aria-hidden="true"><use href="#i-close"/></svg></button>'
            : '<input type="file" accept="image/jpeg,image/png,image/webp" id="ph-' + i + '" data-ph="' + i + '"><label for="ph-' + i + '"><svg aria-hidden="true"><use href="#i-plus"/></svg>Add photo<span class="sr-only"> ' + (i + 1) + '</span></label>') + '</div>';
        }).join('') + '</div><p class="hint">JPG or PNG, up to 5 MB each. A clear face photo works best. Photos are not kept if you leave this page.</p>' + err + '</fieldset>';
    }
    var input;
    if (f.t === 'select') {
      input = '<select id="' + id + '" name="' + f.n + '"' + desc + req + '><option value="">Select</option>' +
        f.opts.map(function (x) { x = o(x); return '<option value="' + e(x.v) + '"' + (v === x.v ? ' selected' : '') + '>' + e(x.t) + '</option>'; }).join('') + '</select>';
    } else if (f.t === 'textarea') {
      input = '<textarea id="' + id + '" name="' + f.n + '" rows="4" maxlength="' + f.max + '"' + desc + req + '>' + e(v || '') + '</textarea><div class="cf-meta"><span></span><span class="cf-count" id="' + id + '-count">' + (v || '').length + ' / ' + f.max + '</span></div>';
    } else if (f.t === 'tel') {
      input = '<div class="phone"><span class="cc" aria-hidden="true">+91</span><input id="' + id + '" name="' + f.n + '" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="10-digit number" value="' + e(v || '') + '"' + desc + req + '></div>';
    } else {
      var t = f.t === 'number' ? 'number' : f.t;
      var extra = (f.max && t !== 'number' ? ' maxlength="' + f.max + '"' : '') + (t === 'number' ? ' inputmode="numeric" min="' + f.min + '" max="' + f.max + '"' : '') + (f.ac ? ' autocomplete="' + f.ac + '"' : '');
      input = '<input id="' + id + '" name="' + f.n + '" type="' + t + '" value="' + e(v || '') + '"' + extra + desc + req + '>';
    }
    return '<div class="' + cls + '" data-f="' + f.n + '"><label for="' + id + '">' + label(f) + '</label>' + input + hint + err + '</div>';
  }

  function renderStep(focus) {
    var s = STEPS[state.step], n = STEPS.length;
    $('step-h').textContent = s.title;
    $('step-sub').textContent = s.sub;
    $('err-sum').textContent = '';
    if (s.id === 'review') body.innerHTML = reviewHtml();
    else {
      // group consecutive half-width fields into two-column rows
      var html = '', buf = [];
      s.fields.forEach(function (f) {
        if (f.show && !f.show(state.data, state)) return;
        if (f.half) { buf.push(fieldHtml(f)); if (buf.length === 2) { html += '<div class="grid2">' + buf.join('') + '</div>'; buf = []; } }
        else { if (buf.length) { html += '<div class="grid2">' + buf.join('') + '</div>'; buf = []; } html += fieldHtml(f); }
      });
      if (buf.length) html += '<div class="grid2">' + buf.join('') + '</div>';
      body.innerHTML = html;
      if (s.id === 'basic') showAge();
      if (s.id === 'basic' && EDIT) [].forEach.call(body.querySelectorAll('input[name="gender"]'), function (i) { i.disabled = !i.checked; });   // bride or groom is set once
    }
    if (s.id === 'review' && (EDIT || state.demoId)) $('f-terms').checked = true;   // demo / already agreed
    $('back').hidden = state.step === 0;
    var dn = $('demo-next'); if (dn) dn.hidden = EDIT || s.id === 'review';   // DEMO ONLY
    $('next').textContent = s.id === 'review' ? (EDIT ? 'Save changes' : 'Create my profile') : (state.step === n - 2 ? 'Continue to review' : 'Continue');
    $('prog-label').textContent = s.title;
    $('prog-count').textContent = 'Step ' + (state.step + 1) + ' of ' + n;
    $('prog-fill').style.width = Math.round((state.step + 1) / n * 100) + '%';
    $('step-count').textContent = 'Step ' + (state.step + 1) + ' of ' + n + ': ' + s.title;
    renderRail();
    if (focus) {
      var top = form.getBoundingClientRect().top + window.scrollY - 140;
      if (window.scrollY > top) window.scrollTo(0, Math.max(0, top));
      $('step-h').focus({ preventScroll: true });
    }
  }
  function renderRail() {
    $('stepper').innerHTML = STEPS.map(function (s, i) {
      var cur = i === state.step, done = i < state.max || (i < state.step);
      return '<li><button type="button" data-go="' + i + '"' + (cur ? ' aria-current="step"' : '') + (i > state.max ? ' disabled' : '') + ' class="' + (done && !cur ? 'is-done' : '') + '">' +
        '<span class="n" aria-hidden="true">' + (done && !cur ? '&#10003;' : i + 1) + '</span>' + e(s.title) + (done && !cur ? '<span class="sr-only"> (done)</span>' : '') + '</button></li>';
    }).join('');
  }

  /* ---------- read answers ---------- */
  function collect() {
    var s = STEPS[state.step];
    s.fields.forEach(function (f) {
      if (f.t === 'photos') return;
      if (f.t === 'dob') {
        if ($('f-dob-d')) { state.dob = { d: $('f-dob-d').value, m: $('f-dob-m').value, y: $('f-dob-y').value }; state.data.dob = dobIso(state.dob); }
        return;
      }
      var els = form.querySelectorAll('[name="' + f.n + '"]');
      if (!els.length) return;
      if (f.t === 'checks') state.data[f.n] = [].filter.call(els, function (x) { return x.checked; }).map(function (x) { return x.value; });
      else if (f.t === 'pills') { var c = [].filter.call(els, function (x) { return x.checked; })[0]; state.data[f.n] = c ? c.value : ''; }
      else if (f.t === 'consent') state.data[f.n] = els[0].checked;
      else state.data[f.n] = els[0].value.trim();
    });
  }

  /* ---------- date of birth: typed as day, month, year ---------- */
  function two(n) { return ('0' + n).slice(-2); }
  function dobParts() {                          // what is in the boxes, or the saved date split into three
    if (state.dob) return state.dob;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(state.data.dob || '');
    return m ? { d: m[3], m: m[2], y: m[1] } : { d: '', m: '', y: '' };
  }
  function dobIso(p) {                           // 'YYYY-MM-DD' only for a full date that really exists, else ''
    if (!p.d || !p.m || p.y.length !== 4) return '';
    var t = new Date(+p.y, +p.m - 1, +p.d);
    return t.getFullYear() === +p.y && t.getMonth() === +p.m - 1 && t.getDate() === +p.d ? p.y + '-' + p.m + '-' + two(p.d) : '';
  }
  function dobProblem(d) {                       // { msg, bad: boxes to mark, first one gets the focus }
    var p = dobParts(), none = ['d', 'm', 'y'].filter(function (k) { return !p[k]; });
    if (none.length === 3) return { msg: 'Please enter the date of birth.', bad: none };
    if (none.length) return { msg: 'Enter the day, month and year.', bad: none };
    if (p.y.length !== 4) return { msg: 'Enter the year with four digits.', bad: ['y'] };
    var iso = dobIso(p);
    if (!iso) return { msg: 'This date does not exist. Check the day and month.', bad: ['d', 'm'] };
    var a = ageFrom(iso), msg = '';
    if (a == null || a < 0 || a > 80) msg = 'Enter a valid date of birth.';
    else if (d.gender === 'Male' && a < 21) msg = 'Grooms must be 21 or older to register (Indian law).';
    else if (a < 18) msg = 'Brides must be 18 or older to register (Indian law).';
    return { msg: msg, bad: msg ? ['y'] : [] };
  }
  function readDate(text) {                      // pasted date, day first: 12/05/1995, 12-5-95, 12051995, 12 May 1995, 1995-05-12
    var s = String(text).trim().toLowerCase(), m, d, mo, y;
    if ((m = /^(\d{4})[-\/. ](\d{1,2})[-\/. ](\d{1,2})$/.exec(s))) { y = m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})\s*[-\/. ]\s*(\d{1,2})\s*[-\/. ]\s*(\d{4}|\d{2})$/.exec(s)) || (m = /^(\d{2})(\d{2})(\d{4})$/.exec(s))) { d = +m[1]; mo = +m[2]; y = m[3]; }
    else if ((m = /^(\d{1,2})(?:st|nd|rd|th)?[\s\-\/.]*([a-z]{3,9})[\s\-\/.,]*(\d{4})$/.exec(s))) {
      d = +m[1]; y = m[3]; mo = 0;
      MONTHS.forEach(function (x, i) { if (x.toLowerCase().indexOf(m[2]) === 0) mo = i + 1; });
    } else return null;
    if (y.length === 2) y = String(+y + (+y > new Date().getFullYear() % 100 ? 1900 : 2000));
    return d >= 1 && d <= 31 && mo >= 1 && mo <= 12 ? { d: two(d), m: two(mo), y: y } : null;
  }
  function putDate(p) {
    $('f-dob-d').value = p.d; $('f-dob-m').value = p.m; $('f-dob-y').value = p.y;
    collect(); showAge(); showErr(byName.dob, check(byName.dob, state.data)); $('f-dob-y').focus(); later();
  }

  /* ---------- validation ---------- */
  function ageFrom(dob) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob || '')) return null;
    var b = new Date(dob + 'T00:00:00'), n = new Date();
    if (isNaN(b)) return null;
    var a = n.getFullYear() - b.getFullYear();
    if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
    return a;
  }
  function showAge() {
    var box = $('f-dob-age'); if (!box) return;
    var a = ageFrom(state.data.dob);
    box.textContent = a != null && a >= 0 && a < 100 ? 'Age: ' + a + ' years' : '';
  }
  function isEmpty(v) { return v == null || v === '' || v === false || (Array.isArray(v) && !v.length); }
  function check(f, d) {
    if (f.show && !f.show(d, state)) return '';
    if (f.n === 'dob') return dobProblem(d).msg;
    var v = d[f.n], empty = isEmpty(v);
    if (f.req && empty) {
      if (f.msg) return f.msg;
      if (f.t === 'consent') return 'Please tick this box to continue.';
      return (f.t === 'select' || f.t === 'pills' ? 'Please choose the ' : 'Please enter the ') + f.l.toLowerCase() + '.';
    }
    if (empty) return '';
    switch (f.n) {
      case 'name': return v.length >= 2 && /^[\p{L}\p{M} .'\-]+$/u.test(v) ? '' : 'Enter the name in letters only.';
      case 'mobile': return /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit Indian mobile number.';
      case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address, or leave it empty.';
      case 'weight': return +v >= 30 && +v <= 200 ? '' : 'Enter a weight between 30 and 200 kg.';
      case 'pAgeMax': return d.pAgeMin && +v < +d.pAgeMin ? '"Age to" must be the same as or more than "Age from".' : '';
      case 'pHMax': return d.pHMin && +v < +d.pHMin ? '"Height to" must be the same as or more than "Height from".' : '';
      case 'about': return /(\d[\s-]?){10}|https?:\/\/|www\./i.test(v) ? 'Please remove phone numbers and links from "About me".' : '';
    }
    return '';
  }
  function showErr(f, msg) {
    var w = form.querySelector('[data-f="' + f.n + '"]'); if (!w) return;
    w.classList.toggle('has-error', !!msg);
    var p = $('f-' + f.n + '-err'); if (p) p.textContent = msg || '';
    var bad = f.n === 'dob' && msg ? dobProblem(state.data).bad : [];
    [].forEach.call(w.querySelectorAll('input,select,textarea'), function (el) { var k = el.getAttribute('data-dob'); if (msg && (!k || bad.indexOf(k) >= 0)) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
  }
  function validateStep(i, show) {
    var bad = [];
    STEPS[i].fields.forEach(function (f) { var m = check(f, state.data); if (show) showErr(f, m); if (m) bad.push(f); });
    if (STEPS[i].id === 'review' && show) {
      var c = $('f-terms'); var m2 = c && !c.checked ? 'Please agree to the Terms of Use and Privacy Policy.' : '';
      var w = form.querySelector('[data-f="terms"]'); if (w) { w.classList.toggle('has-error', !!m2); $('f-terms-err').textContent = m2; }
      if (m2) bad.push({ n: 'terms' });
    }
    return bad;
  }
  function focusFirst(f) {
    var el = f.n === 'dob' ? $('f-dob-' + (dobProblem(state.data).bad[0] || 'd')) : form.querySelector('[name="' + f.n + '"]') || form.querySelector('[data-f="' + f.n + '"] input');
    if (el) el.focus();
  }

  /* ---------- review ---------- */
  function show(v) {
    if (Array.isArray(v)) return v.join(', ');
    var f = heights.filter(function (x) { return x.v === v; })[0];
    return f ? f.t : v;
  }
  function reviewHtml() {
    var html = '<div class="rv">' + STEPS.slice(0, -1).map(function (s, i) {
      var rows = s.fields.filter(function (f) {
        if (f.show && !f.show(state.data, state)) return false;
        if (f.t === 'photos') return true;
        var v = state.data[f.n]; return !(v == null || v === '' || v === false || (Array.isArray(v) && !v.length));
      }).map(function (f) {
        var v;
        if (f.t === 'photos') { var n = state.photos.filter(Boolean).length; v = n ? n + ' photo' + (n > 1 ? 's' : '') : 'No photos yet'; }
        else if (f.t === 'consent') v = 'Confirmed';
        else if (f.n === 'mobile') v = '+91 ' + state.data.mobile;
        else if (f.n === 'dob') { var dp = dobParts(); v = +dp.d + ' ' + MONTHS[+dp.m - 1] + ' ' + dp.y + ' (age ' + ageFrom(state.data.dob) + ')'; }
        else if (f.cards) v = f.opts.filter(function (x) { return x.v === state.data[f.n]; })[0].t;
        else v = show(state.data[f.n]);
        return '<div><dt>' + e(f.l) + '</dt><dd>' + e(v) + (f.vis ? ' <span class="vis"><svg aria-hidden="true"><use href="#i-lock"/></svg>' + VIS[f.vis] + '</span>' : '') + '</dd></div>';
      }).join('');
      return '<section class="rv-sec" aria-labelledby="rv-' + s.id + '"><div class="rv-head"><h3 id="rv-' + s.id + '">' + e(s.title) + '</h3><button type="button" class="linklike" data-go="' + i + '">Edit<span class="sr-only"> ' + e(s.title) + '</span></button></div>' +
        (rows ? '<dl class="rows">' + rows + '</dl>' : '<p class="rv-empty">Nothing added yet.</p>') + '</section>';
    }).join('') + '</div>';
    html += '<div class="field" data-f="terms"><label class="consent" for="f-terms"><input type="checkbox" id="f-terms" name="terms" aria-describedby="f-terms-err" required><span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>, and I confirm the details are true.</span></label><p class="err" id="f-terms-err" aria-live="polite"></p></div>';
    return html;
  }

  /* ---------- draft on this device ---------- */
  function saveDraft() {
    if (EDIT) return;
    var d = {};
    Object.keys(state.data).forEach(function (k) { if (NO_DRAFT.indexOf(k) < 0) d[k] = state.data[k]; });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, step: state.step, max: state.max, data: d, dob: state.dob, demoId: state.demoId, at: Date.now() })); $('draft-msg').textContent = 'Progress saved on this device (except mobile, email and private notes).'; } catch (x) {}
  }
  function loadDraft() {
    try {
      var j = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (!j || j.v !== 1) return false;
      Object.keys(j.data).forEach(function (k) { if (byName[k]) state.data[k] = j.data[k]; });
      if (j.dob && !state.data.dob) state.dob = { d: String(j.dob.d || ''), m: String(j.dob.m || ''), y: String(j.dob.y || '') };   // half-typed date
      state.step = Math.min(j.step || 0, STEPS.length - 2); state.max = Math.min(j.max || 0, STEPS.length - 1);
      state.demoId = j.demoId || null;
      if (state.demoId) { var dp = window.MS.byId(state.demoId); if (dp && dp.photos) state.photos = [0, 1, 2].map(function (k) { return dp.photos[k] || null; }); }
      return true;
    } catch (x) { return false; }
  }
  var saveT;
  function later() { clearTimeout(saveT); saveT = setTimeout(saveDraft, 400); }

  /* ---------- navigation ---------- */
  function go(i) {
    collect();
    state.step = i; state.max = Math.max(state.max, i);
    renderStep(true); saveDraft();
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    collect();
    var bad = validateStep(state.step, true);
    if (bad.length) {
      $('err-sum').textContent = bad.length === 1 ? 'Please fix 1 answer below.' : 'Please fix ' + bad.length + ' answers below.';
      focusFirst(bad[0]); return;
    }
    if (STEPS[state.step].id !== 'review') { go(state.step + 1); return; }
    // final check across every step
    for (var i = 0; i < STEPS.length - 1; i++) {
      if (validateStep(i, false).length) { state.step = i; renderStep(true); validateStep(i, true); $('err-sum').textContent = 'Please complete this step first.'; return; }
    }
    if (form.elements.company.value) return;          // spam trap
    // Backend not connected: nothing is sent. Here the data would be POSTed to the profile API.
    // DEMO: the answers become the logged-in member on this device (mobile and email are left out).
    var base = EDIT ? ME : (state.demoId ? window.MS.byId(state.demoId) : null);
    var prof = MSM.profileFromForm(state.data, state.photos, base);
    if (!MSM.login(prof, !EDIT)) { $('err-sum').textContent = 'This browser could not save the profile (storage is full or blocked). Please remove a photo and try again.'; return; }
    try { localStorage.removeItem(DRAFT_KEY); } catch (x) {}
    if (EDIT) { $('done-title').textContent = 'Your profile is updated, '; $('done-text').textContent = 'Your changes are saved.'; }
    $('done-name').textContent = (state.data.name || '').split(/\s+/)[0];
    var df = $('demo-fill'); if (df) df.hidden = true;
    form.hidden = true; $('prog').hidden = true;
    document.querySelector('.rail').hidden = true;
    document.querySelector('.reg-grid').classList.add('is-done');
    if (MSM.refreshHeader) MSM.refreshHeader();
    $('done').hidden = false; $('done').focus();
    window.scrollTo(0, 0);
  });
  $('back').addEventListener('click', function () { if (state.step > 0) go(state.step - 1); });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-go]'); if (!b || b.disabled) return;
    go(+b.getAttribute('data-go'));
  });
  $('restart').addEventListener('click', function () {
    if (!window.confirm('Clear all answers and start again?')) return;
    try { localStorage.removeItem(DRAFT_KEY); } catch (x) {}
    state = { step: 0, max: 0, data: {}, photos: [null, null, null], demoId: null, dob: null };
    STEPS.forEach(function (s) { s.fields.forEach(function (f) { if (f.def) state.data[f.n] = f.def; }); });
    clearTimeout(saveT);
    $('draft-msg').textContent = ''; $('demo-msg').textContent = 'Answers cleared.';
    renderStep(true);
  });

  /* Live updates: show/hide dependent questions, auto gender, age, counters, inline checks */
  var AUTO_G = { 'My son': 'Male', 'My brother': 'Male', 'My daughter': 'Female', 'My sister': 'Female' };
  form.addEventListener('change', function (ev) {
    var n = ev.target.name; if (!n || n === 'terms') return;
    if (ev.target.hasAttribute('data-ph')) return;
    collect();
    if (n === 'createdFor' && !EDIT && AUTO_G[state.data.createdFor]) {
      state.data.gender = AUTO_G[state.data.createdFor];
      var r = form.querySelector('input[name="gender"][value="' + state.data.gender + '"]'); if (r) r.checked = true;
      showErr(byName.gender, '');
      if (state.data.dob) showErr(byName.dob, check(byName.dob, state.data));
    }
    var f = byName[n];
    var deps = STEPS[state.step].fields.some(function (x) { return x.show; });
    if (deps && ['marital', 'country', 'state', 'bro', 'sis'].indexOf(n) >= 0) {
      var keep = ev.target.id; renderStep(false); var el = $(keep) || form.querySelector('[name="' + n + '"]'); if (el) el.focus();
    }
    if (f) showErr(f, check(f, state.data));
    if (n === 'gender' && state.data.dob) showErr(byName.dob, check(byName.dob, state.data));
    later();
  });
  form.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.hasAttribute('data-dob')) { typeDob(t, ev.inputType || ''); return; }
    if (t.name === 'mobile') t.value = t.value.replace(/\D/g, '').slice(0, 10);
    if (t.tagName === 'TEXTAREA') { var c = $(t.id + '-count'); if (c) c.textContent = t.value.length + ' / ' + t.maxLength; }
    if (t.closest('.has-error')) { collect(); var f = byName[t.name]; if (f) showErr(f, check(f, state.data)); }
    later();
  });
  /* Date of birth boxes: digits only; Day moves on to Month; errors wait until the year is complete or the group is left */
  function typeDob(t, how) {
    var k = t.getAttribute('data-dob'), max = k === 'y' ? 4 : 2;
    if (k !== 'm') {
      var whole = t.value.length > max && readDate(t.value);          // a full date arrived without a paste event (some phone keyboards)
      if (whole) { putDate(whole); return; }
      var clean = t.value.replace(/\D/g, '').slice(0, max);
      if (clean !== t.value) t.value = clean;
    }
    collect(); showAge();
    var msg = check(byName.dob, state.data);
    if (!msg || (k === 'y' && t.value.length === 4)) showErr(byName.dob, msg);
    if (k === 'd' && !$('f-dob-m').value && how.indexOf('delete') < 0 && (t.value.length === 2 || /^[4-9]$/.test(t.value))) $('f-dob-m').focus();
    later();
  }
  form.addEventListener('paste', function (ev) {
    var t = ev.target; if (!t.hasAttribute || !t.hasAttribute('data-dob') || !ev.clipboardData) return;
    var text = ev.clipboardData.getData('text'), p = readDate(text);
    if (!p && /^\s*\d{1,4}\s*$/.test(text)) return;                  // just a day or a year: normal paste
    ev.preventDefault();
    if (p) putDate(p); else showErr(byName.dob, 'We could not read that date. Enter the day, month and year.');
  });
  form.addEventListener('focusout', function (ev) {
    if (!ev.target.hasAttribute('data-dob')) return;
    var g = ev.target.closest('.dob');
    setTimeout(function () {
      if (!g.isConnected || g.contains(document.activeElement)) return;
      collect();
      var p = state.dob; if (p.d || p.m || p.y) showErr(byName.dob, check(byName.dob, state.data));
    }, 0);
  });
  form.addEventListener('focusout', function (ev) {
    var t = ev.target, f = byName[t.name];
    if (!f || !t.value || ['text', 'email', 'tel', 'number'].indexOf(t.type) < 0) return;
    collect(); showErr(f, check(f, state.data));
  });

  /* Photos: preview in the browser only */
  form.addEventListener('change', function (ev) {
    var i = ev.target.getAttribute && ev.target.getAttribute('data-ph'); if (i == null) return;
    var file = ev.target.files && ev.target.files[0]; if (!file) return;
    var err = $('f-photos-err');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { if (err) err.textContent = 'Please choose a JPG, PNG or WebP image.'; return; }
    if (file.size > 5 * 1024 * 1024) { if (err) err.textContent = 'This photo is larger than 5 MB. Please choose a smaller one.'; return; }
    collect();
    shrink(file, function (url) {
      state.photos[+i] = url;
      renderStep(false);
      var rm = form.querySelector('[data-rm="' + i + '"]'); if (rm) rm.focus();
    });
  });
  body.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-rm]'); if (!b) return;
    var i = +b.getAttribute('data-rm');
    collect();
    state.photos[i] = null;
    renderStep(false);
    var inp = $('ph-' + i); if (inp) inp.focus();
  });

  /* Photos are made small (max 600 px, JPEG) so the demo member fits in this browser's storage */
  function shrink(file, done) {
    var img = new Image(), src = URL.createObjectURL(file);
    img.onload = function () {
      var k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src); done(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = function () { URL.revokeObjectURL(src); var er = $('f-photos-err'); if (er) er.textContent = 'This photo could not be read. Please try another one.'; };
    img.src = src;
  }

  /* ---------- demo: fill every step from the sample groom MS1004 (single source: profiles-data.js) ---------- */
  function ensureOpts(d) {                       // add sample values the option lists do not have yet (for example "South Kerala")
    Object.keys(d).forEach(function (k) {
      var f = byName[k]; if (!f || !f.opts) return;
      var vals = Array.isArray(d[k]) ? d[k] : [d[k]];
      vals.forEach(function (v) { if (v && !f.opts.some(function (x) { return (typeof x === 'string' ? x : x.v) === v; })) f.opts.push(v); });
    });
  }
  function fillDemo() {
    var p = MSM.demoProfile(); if (!p) return;
    var d = MSM.formFromProfile(p, true);
    ensureOpts(d);
    state.data = d; state.dob = null; state.demoId = p.id;
    state.photos = [0, 1, 2].map(function (k) { return (p.photos || [])[k] || null; });
    state.max = STEPS.length - 1;
    if (STEPS[state.step].id === 'review') state.step = 0;
    renderStep(true); saveDraft();
    $('demo-msg').textContent = 'Done. Every step now has ' + window.MS.shortName(p) + '\'s details and 3 photos. Press Continue to check each step, then Create my profile.';
  }
  /* DEMO ONLY, remove before launch: "Continue demo" fills this step's empty or invalid answers and moves on without validation.
     Groom sample MS1004; Bride sample MS1001 once Bride is chosen. Valid answers the visitor typed are kept. */
  function continueDemo() {
    collect();
    var p = state.data.gender === 'Female' ? window.MS.byId('MS1001') : MSM.demoProfile(); if (!p) return;
    var d = MSM.formFromProfile(p, true), D = state.data, fields = STEPS[state.step].fields, pics = p.photos || [];
    var last = state.demoId && state.demoId !== p.id ? window.MS.byId(state.demoId) : null;   // Bride / Groom was switched: the other sample's answers and photos may go
    var lastD = last ? MSM.formFromProfile(last, true) : {};
    if (last) state.photos = state.photos.map(function (x) { return (last.photos || []).indexOf(x) >= 0 ? null : x; });
    ensureOpts(d);
    var good = function (f) { return !isEmpty(D[f.n]) && !check(f, D); };
    fields.forEach(function (f) {
      if (f.t === 'photos') { state.photos = [0, 1, 2].map(function (k) { return state.photos[k] || pics[k] || null; }); return; }
      if (f.show && !f.show(D, state)) return;
      var old = D[f.n], fromLast = last && f.n !== 'gender' && !isEmpty(old) && JSON.stringify(old) === JSON.stringify(lastD[f.n]);
      if (good(f) && !fromLast) return;
      var kept = fields.filter(function (x) { return x !== f && good(x); });
      D[f.n] = isEmpty(d[f.n]) ? '' : d[f.n];
      if (f.n === 'dob') state.dob = null;                             // the boxes are filled again from the sample date
      if (!f.req && (check(f, D) || kept.some(function (x) { return check(x, D); }))) D[f.n] = '';   // the sample clashes with a typed answer: leave this optional one empty
    });
    state.demoId = p.id;
    renderStep(false);                                                 // go() reads the boxes, so show the filled answers first
    go(state.step + 1);
  }
  var demoNext = $('demo-next');
  if (demoNext) demoNext.addEventListener('click', continueDemo);
  var demoBtn = $('demo-btn');
  if (demoBtn) demoBtn.addEventListener('click', fillDemo);

  /* ---------- start ---------- */
  if (EDIT) {
    var fd = MSM.formFromProfile(ME, false);
    ensureOpts(fd);
    Object.keys(fd).forEach(function (k) { state.data[k] = fd[k]; });
    state.photos = [0, 1, 2].map(function (k) { return (ME.photos || [])[k] || null; });
    state.max = STEPS.length - 1;
    var st = +QS.get('step'); if (st >= 0 && st < STEPS.length) state.step = st;
    $('pg-kicker').textContent = 'My profile'; $('pg-title').innerHTML = 'Edit your <em>profile</em>';
    $('pg-lede').textContent = 'Change any answer, then save on the last step. Your mobile number and email are not shown here.';
    var df = $('demo-fill'); if (df) df.hidden = true;
    document.title = 'Edit your profile | mangalyasutra.com';
  } else {
    if (ME) { var lo = $('logged-note'); if (lo) { lo.hidden = false; lo.querySelector('strong').textContent = window.MS.shortName(ME); } }
    if (loadDraft()) $('draft-msg').textContent = 'Welcome back. We restored your saved answers.';
    if (state.demoId) ensureOpts(state.data);
  }
  renderStep(false);
})();
