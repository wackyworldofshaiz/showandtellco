(function () {
  var params = new URLSearchParams(location.search), token = params.get('token') || '';
  var form = document.getElementById('lb-form'), loadError = document.getElementById('lb-load-error');
  var intro = document.getElementById('lb-intro'), done = document.getElementById('lb-done');
  var error = document.getElementById('lb-error'), submit = form.querySelector('.lb-submit');
  function fail(message) { loadError.textContent = message; loadError.hidden = false; form.hidden = true; }
  if (!/^[A-Za-z0-9]{40}$/.test(token)) { fail('This form link is not valid. Please ask the person who sent it for a new link.'); return; }
  fetch('/api/logo-brief?token=' + encodeURIComponent(token), { cache: 'no-store' }).then(function (r) {
    return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'This form could not be opened.'); return d; });
  }).then(function (d) {
    if (d.submitted) { intro.hidden = true; done.hidden = false; done.querySelector('p').textContent = 'This form has already been sent. If you need to update your answers, please contact Show and Tell Co.'; return; }
    form.elements.contactName.value = d.clientName || '';
    form.elements.company.value = d.company || '';
    form.elements.email.value = d.email || '';
    form.hidden = false;
  }).catch(function (e) { fail(e.message || 'This form could not be opened. Please try the link again.'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); error.textContent = '';
    if (!form.reportValidity()) return;
    var data = Object.fromEntries(new FormData(form).entries());
    data.token = token; submit.disabled = true; submit.textContent = 'Sending…';
    fetch('/api/logo-brief', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
      return r.json().then(function (d) { if (!r.ok) { var err = new Error(d.error || 'Your answers could not be sent.'); err.field = d.field; throw err; } return d; });
    }).then(function () {
      form.hidden = true; intro.hidden = true; done.hidden = false;
    }).catch(function (e) {
      error.textContent = e.message || 'Your answers could not be sent. Please try again.';
      if (e.field && form.elements[e.field]) form.elements[e.field].focus();
    }).finally(function () { submit.disabled = false; submit.textContent = 'Send my answers'; });
  });
})();
