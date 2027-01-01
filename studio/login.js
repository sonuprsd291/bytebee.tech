/* ByteBee Studio: the password form. Google sign-in is a plain link (go.php). */
(function () {
'use strict';
var f = document.getElementById('login'), b = f.querySelector('button'), err = f.querySelector('.err[role]');
f.addEventListener('submit', async function (e) {
  e.preventDefault(); b.disabled = true; b.textContent = 'Signing in…'; err.hidden = true;
  var msg = 'No internet connection. Try again.';
  try {
    var r = await fetch('api.php?do=login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: f.user.value, pass: f.pass.value }) });
    var j = await r.json(); if (r.ok) { location.replace('./'); return; } msg = j.error;
  } catch (x) { }
  err.textContent = msg; err.hidden = false; b.disabled = false; b.textContent = 'Sign in';
});
})();
