/* Muhammad Asad portfolio v5. Plain JavaScript, no library.
   The page works without this file: every button is a real link. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia ? window.matchMedia('(max-width: 999px)') : { matches: false };

  var EMAIL = 'asadshahidch01@gmail.com';
  var WA = 'https://wa.me/923434335875';
  var HELLO = 'Hi Asad, I came across your portfolio and wanted to discuss a project.';
  var TIME = { check: 'List in 48 hours', page: '5 working days', funnel: '10 working days' };
  var SHIP = { check: 'the funnel check list in 48 hours', page: 'one page in 5 working days', funnel: 'a whole funnel in 10 working days' };

  function money(n) {
    var whole = Math.round(n) === n;
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rv.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- numbers count once ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-countup'));
    var pre = el.getAttribute('data-prefix') || '';
    var suf = el.getAttribute('data-suffix') || '';
    var t0 = null;
    var dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + Math.round(to * e).toLocaleString('en-US') + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !calm) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    $$('[data-countup]').forEach(function (el) { cio.observe(el); });
  }

  /* ---------- pointer light on cards ---------- */
  $$('.glow').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- product galleries ---------- */
  $$('[data-pdp]').forEach(function (pdp) {
    var stage = $('[data-stage]', pdp);
    var thumbs = $$('.pdp__thumbs a', pdp);
    if (!stage || !thumbs.length) return;
    var img = $('img', stage);
    thumbs.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (a.getAttribute('aria-current') === 'true') return;
        thumbs.forEach(function (t) { t.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
        var src = a.getAttribute('href');
        stage.classList.add('swap');
        var next = new Image();
        var done = false;
        var put = function () {
          if (done) return; done = true;
          img.removeAttribute('width'); img.removeAttribute('height');
          img.src = src; img.alt = a.getAttribute('data-alt') || '';
          stage.href = src;
          stage.classList.remove('swap');
        };
        next.onload = put; next.onerror = put;
        next.src = src;
        setTimeout(put, 600);
      });
    });
  });

  /* ---------- the cart ---------- */
  var offers = {};
  var order = [];
  $$('[data-offer]').forEach(function (el) {
    offers[el.getAttribute('data-offer')] = {
      id: el.getAttribute('data-offer'),
      name: el.getAttribute('data-name'),
      price: parseFloat(el.getAttribute('data-price')),
      el: el
    };
  });
  var picked = [];

  var obar = $('[data-obar]');
  var shade = $('[data-obar-shade]');
  var sheet = $('[data-obar-sheet]');
  var side = $('.sum--side');
  if (obar && sheet && side) {
    var copy = side.cloneNode(true);
    copy.className = 'sum';
    copy.removeAttribute('style');
    sheet.appendChild(copy);
    obar.hidden = false;
  }

  var emptyHtml = {};
  $$('[data-sum]').forEach(function (s, i) {
    s.setAttribute('data-sum', String(i));
    emptyHtml[i] = $('[data-items]', s).innerHTML;
  });
  var confEmpty = $('[data-conf-items]') ? $('[data-conf-items]').innerHTML : '';
  var deliveryEl = $('[data-delivery]');
  var deliveryEmpty = deliveryEl ? deliveryEl.textContent : '';
  var shownTotal = 0;

  function total() {
    return picked.reduce(function (s, id) { return s + offers[id].price; }, 0);
  }

  function message() {
    if (!picked.length) return { subject: 'Project inquiry', body: HELLO, wa: HELLO };
    var names = picked.map(function (id) { return offers[id].name; });
    var lines = picked.map(function (id) { return '- ' + offers[id].name + ', ' + money(offers[id].price); });
    var t = total();
    var body = 'Hi Asad,\n\nI would like to book:\n' + lines.join('\n') +
      '\n\nTotal: ' + money(t) + ' (half up front, half on handover).\n\nThe funnel or page it is for: ';
    return { subject: 'Order: ' + names.join(' + ') + ' (' + money(t) + ')', body: body, wa: body };
  }

  function animateTotal(to) {
    var from = shownTotal;
    shownTotal = to;
    var els = $$('[data-total]');
    if (calm || from === to) { els.forEach(function (el) { el.textContent = money(to); }); return; }
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 450);
      var e = 1 - Math.pow(1 - k, 3);
      var v = Math.round(from + (to - from) * e);
      els.forEach(function (el) { el.textContent = money(k < 1 ? v : to); });
      if (k < 1 && shownTotal === to) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function render(changedId) {
    var t = total();
    var n = picked.length;

    $$('[data-sum]').forEach(function (s) {
      var ul = $('[data-items]', s);
      if (!n) { ul.innerHTML = emptyHtml[s.getAttribute('data-sum')]; return; }
      ul.innerHTML = '';
      picked.forEach(function (id) {
        var o = offers[id];
        var li = document.createElement('li');
        li.className = 'sum__item';
        if (id !== changedId) li.style.animation = 'none';
        var b = document.createElement('b'); b.textContent = o.name;
        var em = document.createElement('em'); em.textContent = money(o.price);
        var sm = document.createElement('small'); sm.textContent = TIME[id] || '';
        var rm = document.createElement('button');
        rm.type = 'button'; rm.className = 'sum__rm'; rm.textContent = 'Remove';
        rm.setAttribute('data-remove', id);
        rm.setAttribute('aria-label', 'Remove ' + o.name);
        li.appendChild(b); li.appendChild(em); li.appendChild(sm); li.appendChild(rm);
        ul.appendChild(li);
      });
    });

    $$('[data-count]').forEach(function (el) { el.textContent = String(n); });
    $$('[data-half]').forEach(function (el) { el.textContent = money(t / 2); });
    animateTotal(t);

    var cb = $('[data-cartbtn]');
    if (cb) cb.classList.toggle('has', n > 0);

    Object.keys(offers).forEach(function (id) {
      var o = offers[id];
      var inIt = picked.indexOf(id) > -1;
      o.el.classList.toggle('is-in', inIt);
      var a = $('[data-add]', o.el);
      a.setAttribute('aria-pressed', inIt ? 'true' : 'false');
      $('[data-add-label]', a).textContent = inIt ? 'Added. Remove' : 'Add to order';
    });

    var m = message();
    var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(m.subject) + (n ? '&body=' + encodeURIComponent(m.body) : '');
    var wa = WA + '?text=' + encodeURIComponent(m.wa);
    $$('[data-mail]').forEach(function (a) { a.href = mail; });
    $$('[data-wa]').forEach(function (a) { a.href = wa; });
    var pre = $('[data-msg]');
    if (pre) pre.textContent = (n ? 'Subject: ' + m.subject + '\n\n' : '') + m.body;

    if (deliveryEl) {
      if (!n) deliveryEl.textContent = deliveryEmpty;
      else {
        var s = picked.map(function (id) { return SHIP[id]; }).join(', ');
        deliveryEl.textContent = s.charAt(0).toUpperCase() + s.slice(1) + '.';
      }
    }

    var conf = $('[data-conf-items]');
    if (conf) {
      if (!n) conf.innerHTML = confEmpty;
      else {
        conf.innerHTML = '';
        picked.forEach(function (id) {
          var li = document.createElement('li');
          var sp = document.createElement('span'); sp.textContent = offers[id].name;
          var em = document.createElement('em'); em.textContent = money(offers[id].price);
          li.appendChild(sp); li.appendChild(em); conf.appendChild(li);
        });
      }
    }
    var st = $('[data-status]');
    if (st && st.getAttribute('data-sent') !== '1') st.textContent = n ? 'Ready to send' : 'Not placed yet';

    if (changedId !== undefined && !calm) {
      $$('[data-sum]').forEach(function (s) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); });
      var box = $('.msg');
      if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
    }
    syncBar();
  }

  function fly(fromEl) {
    if (calm || !fromEl.animate) return;
    var target = small.matches && obar ? $('.obar__ico', obar) : $('[data-cartbtn]');
    if (!target) return;
    var a = fromEl.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    if (!b.width) b = $('[data-cartbtn]').getBoundingClientRect();
    var dot = document.createElement('span');
    dot.className = 'fly';
    dot.style.left = (a.left + a.width / 2) + 'px';
    dot.style.top = (a.top + a.height / 2) + 'px';
    document.body.appendChild(dot);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2);
    var dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var an = dot.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 60) + 'px) scale(1.4)', opacity: 1, offset: 0.5 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: 0.2 }
    ], { duration: 650, easing: 'cubic-bezier(.3,.6,.3,1)' });
    var end = function () {
      if (dot.parentNode) dot.parentNode.removeChild(dot);
      [$('[data-cartbtn]'), obar].forEach(function (el) {
        if (!el) return;
        el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
      });
    };
    an.onfinish = end; an.oncancel = end;
  }

  function toggle(id, fromEl) {
    var i = picked.indexOf(id);
    if (i > -1) picked.splice(i, 1);
    else {
      picked.push(id);
      // keep the order of the price list
      picked.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
      if (fromEl) fly(fromEl);
    }
    render(id);
  }

  order = Object.keys(offers);

  $$('[data-add]').forEach(function (a) {
    a.setAttribute('role', 'button');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toggle(a.getAttribute('data-add'), a);
    });
    a.addEventListener('keydown', function (e) {
      if (e.key === ' ') { e.preventDefault(); toggle(a.getAttribute('data-add'), a); }
    });
  });
  document.addEventListener('click', function (e) {
    var rm = e.target.closest ? e.target.closest('[data-remove]') : null;
    if (rm) toggle(rm.getAttribute('data-remove'));
    var sent = e.target.closest ? e.target.closest('[data-mail],[data-wa]') : null;
    if (sent) {
      var st = $('[data-status]');
      if (st) { st.setAttribute('data-sent', '1'); st.textContent = 'Message opened'; }
    }
  });

  /* ---------- phone order bar ---------- */
  var cur = 0;
  function setSheet(open) {
    if (!obar) return;
    obar.classList.toggle('open', open);
    $('[data-obar-toggle]', obar).setAttribute('aria-expanded', open ? 'true' : 'false');
    if (shade) shade.hidden = !open;
  }
  function syncBar() {
    if (!obar) return;
    var show = small.matches && (cur === 3 || (picked.length > 0 && cur > 0 && cur < 4));
    obar.classList.toggle('show', show);
    if (!show) setSheet(false);
  }
  if (obar) {
    $('[data-obar-toggle]', obar).addEventListener('click', function () { setSheet(!obar.classList.contains('open')); });
    if (shade) shade.addEventListener('click', function () { setSheet(false); });
    $('.obar__go', obar).addEventListener('click', function () { setSheet(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setSheet(false); });
  }

  /* ---------- funnel map: tracker, wires, lit step ---------- */
  var steps = $$('.step');
  var lis = $$('.track li');
  var wires = $$('[data-wire]');
  var rows = $$('.ad__hook .row');
  var nowNo = $('[data-now-no]');
  var nowName = $('[data-now-name]');
  var ticking = false;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    var mark = vh * 0.45;
    var c = 0;
    var rects = steps.map(function (s) { return s.getBoundingClientRect(); });
    rects.forEach(function (r, i) { if (r.top <= mark) c = i; });
    // at the very end of the page the last step is the current one
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) c = steps.length - 1;

    lis.forEach(function (li, i) {
      var f = 0;
      if (i < c) f = 1;
      else if (i === c && rects[i + 1]) {
        var span = rects[i + 1].top - rects[i].top;
        f = clamp((mark - rects[i].top) / span);
      }
      li.style.setProperty('--f', f.toFixed(3));
      li.classList.toggle('is-done', i < c);
      li.classList.toggle('is-cur', i === c);
      var a = li.firstElementChild;
      if (i === c) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    steps.forEach(function (s, i) { s.classList.toggle('is-cur', i === c); });

    if (c !== cur || !onScroll.ran) {
      cur = c;
      onScroll.ran = true;
      if (nowNo) nowNo.textContent = ('0' + (c + 1)).slice(-2);
      if (nowName) nowName.textContent = steps[c].getAttribute('data-name');
      syncBar();
    }

    wires.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var p = calm ? (r.top < vh * 0.7 ? 1 : 0) : clamp((vh * 0.72 - r.top) / r.height);
      w.style.setProperty('--p', p.toFixed(3));
      w.classList.toggle('half', p >= 0.5);
      w.classList.toggle('done', p >= 1);
    });

    if (!calm && rows.length && rects[0].bottom > 0) {
      var y = Math.min(window.scrollY, 900);
      var amt = small.matches ? 0.05 : 0.12;
      rows[0].style.setProperty('--k', (y * amt).toFixed(1) + 'px');
      if (rows[1]) rows[1].style.setProperty('--k', (-y * amt * 0.6).toFixed(1) + 'px');
    }
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  if (small.addEventListener) small.addEventListener('change', syncBar);

  render();
  onScroll();
})();

/* build details open on wide screens, fold on a phone; a host badge in the corner must not cover the order bar */
(function () {
  var wide = window.matchMedia('(min-width: 1000px)');
  var set = function () { [].forEach.call(document.querySelectorAll('[data-more]'), function (d) { if (wide.matches) d.open = true; }); };
  set(); if (wide.addEventListener) wide.addEventListener('change', set);
  var n = 0, look = function () {
    var hit = [].some.call(document.querySelectorAll('body > iframe, body > a, body > div'), function (e) {
      if (e.closest('.obar') || !/netlify|nl-badge/i.test((e.id || '') + ' ' + (e.title || '') + ' ' + e.className)) return false;
      var s = getComputedStyle(e); return s.position === 'fixed' && e.getBoundingClientRect().height > 0;
    });
    if (hit) document.documentElement.classList.add('has-badge'); else if (++n < 8) setTimeout(look, 700);
  };
  look();
})();
