/* Shoals Insight Group site script (external file, no inline JavaScript needed). */
(function () {
  'use strict';

  /* Old single-page links (/#services etc.) go to the real pages. */
  var OLD = { '#home': '/', '#services': '/services/', '#work': '/services/', '#pricing': '/packages/', '#packages': '/packages/', '#about': '/about/', '#contact': '/contact/', '#privacy': '/privacy/' };
  if (location.pathname === '/' && OLD[location.hash] && OLD[location.hash] !== '/') {
    location.replace(OLD[location.hash]);
    return;
  }

  /* Drifting data points behind the first dark section. */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fields = Array.prototype.map.call(document.querySelectorAll('canvas.dots'), function (c) {
    return { c: c, ctx: c.getContext('2d'), pts: [], w: 0, h: 0 };
  });
  function sizeField(f) {
    var r = f.c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width) return;
    f.w = r.width; f.h = r.height; f.c.width = r.width * d; f.c.height = r.height * d;
    f.ctx.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.max(18, Math.min(70, Math.round(r.width * r.height / 14000)));
    f.pts = [];
    for (var i = 0; i < n; i++) f.pts.push({ x: Math.random() * f.w, y: Math.random() * f.h, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: Math.random() * 1.4 + .8 });
  }
  function drawField(f) {
    var g = f.ctx, L = 130, i, j, a, b, dx, dy, dd;
    g.clearRect(0, 0, f.w, f.h);
    for (i = 0; i < f.pts.length; i++) {
      a = f.pts[i];
      for (j = i + 1; j < f.pts.length; j++) {
        b = f.pts[j]; dx = a.x - b.x; dy = a.y - b.y; dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < L) { g.strokeStyle = 'rgba(58,142,207,' + (0.16 * (1 - dd / L)).toFixed(3) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
    }
    g.fillStyle = 'rgba(58,142,207,0.55)';
    for (i = 0; i < f.pts.length; i++) { a = f.pts[i]; g.beginPath(); g.arc(a.x, a.y, a.r, 0, Math.PI * 2); g.fill(); }
  }
  function stepField(f) {
    f.pts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = f.w + 10; if (p.x > f.w + 10) p.x = -10;
      if (p.y < -10) p.y = f.h + 10; if (p.y > f.h + 10) p.y = -10;
    });
  }
  var visible = true;
  if (fields.length) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es.some(function (e) { return e.isIntersecting; }); }).observe(fields[0].c);
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { fields.forEach(function (f) { sizeField(f); drawField(f); }); }).observe(fields[0].c);
    }
    var loop = function () {
      if (!document.hidden && visible) fields.forEach(function (f) { if (!f.pts.length) sizeField(f); stepField(f); drawField(f); });
      requestAnimationFrame(loop);
    };
    var start = function () { fields.forEach(function (f) { sizeField(f); drawField(f); }); if (!reduce) requestAnimationFrame(loop); };
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 }); else setTimeout(start, 200);
  }

  /* Contact form */
  var form = document.getElementById('cform');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var svc = $('c-svc'), pkg = $('c-pkg'), sent = $('sent'), ferr = $('ferr');
  var btn = form.querySelector('button[type=submit]');
  var PKG_SVC = { starter: 'website', standard: 'website', ecommerce: 'ecommerce', 'basic-care': 'care', 'full-care': 'care' };

  function toggle() {
    form.querySelectorAll('[data-show]').forEach(function (w) {
      var on = w.getAttribute('data-show').split(' ').indexOf(svc.value) > -1;
      w.hidden = !on;
      w.querySelectorAll('select,input').forEach(function (el) { el.disabled = !on; });
    });
  }
  /* Preselect from links like /contact/?service=inventory or ?package=standard */
  var q = new URLSearchParams(location.search);
  var qp = q.get('package'), qs = q.get('service');
  if (qp && PKG_SVC[qp]) { svc.value = PKG_SVC[qp]; pkg.value = qp; }
  else if (qs && svc.querySelector('option[value="' + qs.replace(/[^a-z-]/g, '') + '"]')) { svc.value = qs; }
  svc.addEventListener('change', function () {
    if (pkg.value && PKG_SVC[pkg.value] !== svc.value) pkg.value = '';
    toggle();
  });
  pkg.addEventListener('change', function () { if (PKG_SVC[pkg.value]) { svc.value = PKG_SVC[pkg.value]; toggle(); } });
  toggle();

  function setErr(el, msg) {
    var m = $('e-' + el.id.slice(2));
    if (msg) { el.setAttribute('aria-invalid', 'true'); if (m) m.textContent = msg; }
    else { el.removeAttribute('aria-invalid'); if (m) m.textContent = ''; }
  }
  function validate() {
    var ok = true, first = null, name = $('c-name'), email = $('c-email');
    if (!name.value.trim()) { setErr(name, 'Please enter your name.'); ok = false; first = first || name; } else setErr(name);
    var ev = email.value.trim();
    if (!ev) { setErr(email, 'Please enter your email address.'); ok = false; first = first || email; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ev)) { setErr(email, 'Please enter a valid email address, like name@business.com.'); ok = false; first = first || email; }
    else setErr(email);
    if (first) first.focus();
    return ok;
  }
  ['c-name', 'c-email'].forEach(function (id) { $(id).addEventListener('input', function () { if (this.getAttribute('aria-invalid')) setErr(this); }); });

  function label(sel) { return sel && !sel.disabled && sel.selectedIndex > -1 ? sel.options[sel.selectedIndex].text : ''; }
  var W3K = 'ed1694f7-430d-4e03-a6ad-c83f397e2b77';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sent.hidden = true; ferr.hidden = true;
    if ($('c-hp').value) return;
    if (!validate()) return;
    var data = {
      name: $('c-name').value.trim(), email: $('c-email').value.trim(), business: $('c-biz').value.trim(), phone: $('c-phone').value.trim(),
      service: label(svc), package: label(pkg), payment_preference: label($('c-pay')), timeline: label($('c-time')), details: $('c-details').value.trim()
    };
    Object.keys(data).forEach(function (k) { if (!data[k]) delete data[k]; });
    var subject = 'New website lead: ' + data.name + (data.service ? ' (' + data.service + ')' : '');
    var text = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
    var why = '';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({ access_key: W3K, subject: subject, from_name: 'Shoals Insight Group website', replyto: data.email, botcheck: '' }, data))
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { why = j.message || ('Status ' + r.status); return r.ok && j.success === true; });
    }).catch(function (err) { why = String(err && err.message || err); return false; })
      .then(function (ok) {
        btn.disabled = false; btn.textContent = text;
        if (ok) { form.reset(); toggle(); sent.hidden = false; sent.focus(); return; }
        var body = Object.keys(data).map(function (k) { return k.replace('_', ' ') + ': ' + data[k]; }).join('\n');
        var a = document.createElement('a');
        a.href = 'mailto:info@shoalsinsightgroup.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        a.textContent = 'Send it by email instead';
        a.style.cssText = 'color: #8A1C1C; text-decoration: underline';
        var d = document.createElement('span');
        d.style.cssText = 'display: block; margin-top: 6px; font-weight: 400; font-size: 12px';
        d.textContent = 'Details: ' + why;
        ferr.textContent = 'Sorry, your message didn\u2019t send. ';
        ferr.appendChild(a);
        ferr.appendChild(document.createTextNode(' (your details are filled in), or email info@shoalsinsightgroup.com.'));
        ferr.appendChild(d);
        ferr.hidden = false; ferr.focus();
      });
  });
})();
