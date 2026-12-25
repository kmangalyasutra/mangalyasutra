/* mangalyasutra.com: DEMO log in. No password, no code: one button logs in as the sample groom MS1004. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var next = window.MSM && MSM.safeNext(new URLSearchParams(location.search).get('next'));
  if (next) $('next-note').hidden = false;
  if (MSM.isIn()) {
    $('login-out').hidden = true; $('login-in').hidden = false;
    $('who').textContent = window.MS.shortName(MSM.me()) + ' (' + MSM.me().id + ')';
    return;
  }
  $('demo-login').addEventListener('click', function () {
    var p = MSM.demoProfile();
    if (!p || !MSM.login(p, true)) { this.textContent = 'This browser blocked saving. Please allow site storage.'; return; }
    location.href = next || '/member';
  });
})();
