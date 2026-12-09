/* قِدر — demo site behaviour
   cart -> WhatsApp order, booking -> WhatsApp, live open status */

(function () {
  'use strict';

  var CONFIG = {
    name: 'قِدر',
    whatsapp: '201000000000' // يتحوّل لرقم المطعم الحقيقي قبل النشر
  };

  var CURRENCY = 'ج.م';

  /* ---------- helpers ---------- */
  function money(n) {
    return n.toLocaleString('en-US') + ' ' + CURRENCY;
  }

  function waLink(text) {
    return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  }

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html != null) node.innerHTML = html;
    return node;
  }

  /* ---------- cart ---------- */
  var STORAGE_KEY = 'qedr-cart-v1';
  var cart = [];

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          cart = parsed.filter(function (i) {
            return i && i.id && i.name && typeof i.price === 'number' && i.qty > 0;
          });
        }
      }
    } catch (e) {
      cart = [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) { /* storage may be blocked; the cart still works for this visit */ }
  }

  function cartCount() {
    return cart.reduce(function (n, i) { return n + i.qty; }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (n, i) { return n + i.price * i.qty; }, 0);
  }

  function addItem(id, name, price) {
    var found = cart.filter(function (i) { return i.id === id; })[0];
    if (found) {
      found.qty += 1;
    } else {
      cart.push({ id: id, name: name, price: price, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function setQty(id, delta) {
    cart = cart.map(function (i) {
      if (i.id === id) i.qty += delta;
      return i;
    }).filter(function (i) { return i.qty > 0; });
    saveCart();
    renderCart();
  }

  var cartEl = document.getElementById('cart');
  var backdrop = document.getElementById('cartBackdrop');
  var itemsEl = document.getElementById('cartItems');
  var emptyEl = document.getElementById('cartEmpty');
  var totalEl = document.getElementById('cartTotal');
  var countEl = document.getElementById('cartCount');
  var sendEl = document.getElementById('cartSend');
  var nameEl = document.getElementById('cartName');
  var timeEl = document.getElementById('cartTime');
  var openBtn = document.getElementById('cartOpen');
  var closeBtn = document.getElementById('cartClose');

  function orderText() {
    var lines = ['طلب من ' + CONFIG.name];
    var who = (nameEl && nameEl.value || '').trim();
    if (who) lines.push('الاسم: ' + who);
    if (timeEl && timeEl.value) lines.push('وقت الطلب: ' + timeEl.value);
    lines.push('');
    cart.forEach(function (i) {
      lines.push(i.qty + ' × ' + i.name + ' = ' + money(i.price * i.qty));
    });
    lines.push('');
    lines.push('الإجمالي: ' + money(cartTotal()));
    lines.push('(التوصيل بيتحدد حسب المنطقة)');
    return lines.join('\n');
  }

  function renderCart() {
    var count = cartCount();

    if (countEl) {
      countEl.textContent = count;
      countEl.hidden = count === 0;
    }

    if (!itemsEl) return;

    itemsEl.innerHTML = '';
    emptyEl.hidden = count > 0;

    cart.forEach(function (i) {
      var li = el('li', 'ci');
      li.appendChild(el('div', '', '<span class="ci-name">' + i.name + '</span><span class="ci-price">' + money(i.price) + ' للطبق</span>'));

      var qty = el('div', 'qty');
      var minus = el('button', '', '<svg width="14" height="14" aria-hidden="true"><use href="#i-minus"/></svg>');
      minus.type = 'button';
      minus.setAttribute('aria-label', 'قلل ' + i.name);
      minus.addEventListener('click', function () { setQty(i.id, -1); });

      var num = el('span', '', String(i.qty));

      var plus = el('button', '', '<svg width="14" height="14" aria-hidden="true"><use href="#i-plus"/></svg>');
      plus.type = 'button';
      plus.setAttribute('aria-label', 'زود ' + i.name);
      plus.addEventListener('click', function () { setQty(i.id, 1); });

      qty.appendChild(minus);
      qty.appendChild(num);
      qty.appendChild(plus);

      li.appendChild(qty);
      li.appendChild(el('span', 'ci-total', money(i.price * i.qty)));
      itemsEl.appendChild(li);
    });

    totalEl.textContent = money(cartTotal());

    if (count === 0) {
      sendEl.setAttribute('aria-disabled', 'true');
      sendEl.href = '#menu';
    } else {
      sendEl.removeAttribute('aria-disabled');
      sendEl.href = waLink(orderText());
    }
  }

  function refreshOrderLink() {
    if (cartCount() > 0) sendEl.href = waLink(orderText());
  }

  var lastFocus = null;

  function openCart() {
    var t = document.getElementById('toast');
    if (t) t.classList.remove('is-on');
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
    cartEl.classList.add('is-open');
    cartEl.removeAttribute('inert');
    cartEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    backdrop.classList.remove('is-open');
    cartEl.classList.remove('is-open');
    cartEl.setAttribute('aria-hidden', 'true');
    cartEl.setAttribute('inert', '');
    document.body.style.overflow = '';
    window.setTimeout(function () { backdrop.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (openBtn) openBtn.addEventListener('click', openCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (backdrop) backdrop.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cartEl.classList.contains('is-open')) closeCart();
  });

  if (nameEl) nameEl.addEventListener('input', refreshOrderLink);
  if (timeEl) timeEl.addEventListener('change', refreshOrderLink);

  /* ---------- add buttons ---------- */
  var toastTimer = null;
  function toast(message) {
    var box = document.getElementById('toast');
    if (!box) {
      box = el('div', 'toast');
      box.id = 'toast';
      box.setAttribute('role', 'status');
      document.body.appendChild(box);
    }
    box.innerHTML = '<span>' + message + '</span><button type="button">شوف السلة</button>';
    box.querySelector('button').addEventListener('click', function () {
      box.classList.remove('is-on');
      openCart();
    });
    box.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { box.classList.remove('is-on'); }, 3200);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add]');
    if (!btn) return;
    addItem(btn.getAttribute('data-id'), btn.getAttribute('data-name'), Number(btn.getAttribute('data-price')));
    if (btn.classList.contains('add')) {
      var original = btn.innerHTML;
      btn.innerHTML = 'اتضاف ✓';
      window.setTimeout(function () { btn.innerHTML = original; }, 1300);
    }
    toast(btn.getAttribute('data-name') + ' اتضاف للسلة');
  });

  /* header order buttons point at the cart when it has something in it */
  document.querySelectorAll('[data-wa-order]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (cartCount() > 0) {
        e.preventDefault();
        openCart();
      }
    });
  });

  /* ---------- menu filter ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var blocks = Array.prototype.slice.call(document.querySelectorAll('.list-block'));

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var cat = chip.getAttribute('data-cat');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      blocks.forEach(function (b) {
        b.hidden = cat !== 'all' && b.getAttribute('data-cat') !== cat;
      });
    });
  });

  /* ---------- opening hours ---------- */
  var SCHEDULE = {
    0: [12 * 60, 25 * 60], // الأحد
    1: [12 * 60, 25 * 60],
    2: [12 * 60, 25 * 60],
    3: [12 * 60, 25 * 60],
    4: [12 * 60, 25 * 60],
    5: [14 * 60, 26 * 60], // الجمعة
    6: [12 * 60, 25 * 60]
  };

  function cairoNow() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Cairo',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date());
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var day = 0, hour = 0, minute = 0;
    parts.forEach(function (p) {
      if (p.type === 'weekday') day = map[p.value];
      if (p.type === 'hour') hour = parseInt(p.value, 10) % 24;
      if (p.type === 'minute') minute = parseInt(p.value, 10);
    });
    return { day: day, minutes: hour * 60 + minute };
  }

  function label12(minutes) {
    var m = minutes % 1440;
    var h = Math.floor(m / 60);
    var suffix;
    if (h < 5) suffix = 'بعد منتصف الليل';
    else if (h < 12) suffix = 'الصبح';
    else if (h === 12) suffix = 'الظهر';
    else if (h < 17) suffix = 'العصر';
    else if (h < 20) suffix = 'المغرب';
    else suffix = 'بالليل';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':00 ' + suffix;
  }

  function updateStatus() {
    var now = cairoNow();
    var today = SCHEDULE[now.day];
    var yesterday = SCHEDULE[(now.day + 6) % 7];
    var isOpen = false;
    var closesAt = null;

    if (now.minutes >= today[0] && now.minutes < today[1]) {
      isOpen = true;
      closesAt = today[1];
    } else if (yesterday[1] > 1440 && now.minutes + 1440 < yesterday[1]) {
      isOpen = true;
      closesAt = yesterday[1];
    }

    var statusEl = document.getElementById('openStatus');
    if (statusEl) {
      var span = statusEl.querySelector('span');
      var dotEl = statusEl.querySelector('.dot');
      if (isOpen) {
        span.textContent = 'مفتوح دلوقتي، بنقفل ' + label12(closesAt);
        if (dotEl) dotEl.style.background = '#7BC47F';
      } else {
        span.textContent = 'مقفول دلوقتي، بنفتح ' + label12(today[0]);
        if (dotEl) dotEl.style.background = '#E0A33A';
      }
    }

    var hours = document.querySelectorAll('#hours li');
    hours.forEach(function (li) {
      var days = (li.getAttribute('data-days') || '').split(',').map(Number);
      li.classList.toggle('is-today', days.indexOf(now.day) !== -1);
    });
  }

  /* ---------- booking ---------- */
  var form = document.getElementById('bookForm');
  var errorEl = document.getElementById('bookError');

  if (form) {
    // التاريخ: قائمة بأيام الأسبوع الجاية، اليوم الأول والشهر بالاسم
    var dateEl = document.getElementById('bDate');
    var dayFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    function isoOf(d) {
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }
    if (dateEl) {
      dateEl.innerHTML = '';
      var base = new Date();
      for (var i = 0; i < 21; i++) {
        var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
        var opt = document.createElement('option');
        opt.value = isoOf(d);
        var label = dayFmt.format(d).replace(/،/g, '');
        if (i === 0) label = 'النهاردة، ' + label;
        else if (i === 1) label = 'بكرة، ' + label;
        opt.textContent = label;
        dateEl.appendChild(opt);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('bName');
      var phone = document.getElementById('bPhone');
      var guests = document.getElementById('bGuests');
      var date = document.getElementById('bDate');
      var time = document.getElementById('bTime');
      var note = document.getElementById('bNote');

      var problems = [];
      [name, phone].forEach(function (f) { f.setAttribute('aria-invalid', 'false'); });

      if (!name.value.trim() || name.value.trim().length < 2) {
        problems.push('اكتب اسمك.');
        name.setAttribute('aria-invalid', 'true');
      }
      var digits = phone.value.replace(/[^0-9]/g, '');
      if (digits.length < 10) {
        problems.push('رقم الموبايل ناقص، اكتب 11 رقم.');
        phone.setAttribute('aria-invalid', 'true');
      }
      if (!date.value) {
        problems.push('اختار التاريخ.');
      }

      if (problems.length) {
        errorEl.hidden = false;
        errorEl.textContent = problems.join(' ');
        (name.getAttribute('aria-invalid') === 'true' ? name : phone).focus();
        return;
      }

      errorEl.hidden = true;

      var readable = date.value;
      try {
        readable = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
          weekday: 'long', day: 'numeric', month: 'long'
        }).format(new Date(date.value + 'T12:00:00')).replace(/،/g, '');
      } catch (err) { /* keep the raw value */ }

      var text = [
        'حجز طرابيزة في ' + CONFIG.name,
        'الاسم: ' + name.value.trim(),
        'الموبايل: ' + phone.value.trim(),
        'العدد: ' + guests.value,
        'التاريخ: ' + readable,
        'الوقت: ' + time.value
      ];
      if (note.value.trim()) text.push('ملاحظات: ' + note.value.trim());

      window.location.href = waLink(text.join('\n'));
    });
  }

  /* ---------- header shadow + reveal ---------- */
  var head = document.querySelector('.site-head');
  function onScroll() {
    if (!head) return;
    head.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.documentElement.classList.add('js');

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (node) { io.observe(node); });
  } else {
    reveals.forEach(function (node) { node.classList.add('is-in'); });
  }

  /* ---------- boot ---------- */
  loadCart();
  renderCart();
  updateStatus();
  window.setInterval(updateStatus, 60000);
})();
