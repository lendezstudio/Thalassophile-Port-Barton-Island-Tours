/* Thalassophile Port Barton Island Tours */
(() => {
  'use strict';

  /* ---------- Booking config ----------
     The rezio.shop store was showing "CLOSED" in Dec 2026, so every Book button
     opens WhatsApp with a pre-filled message. When a working online booking page
     exists, put its URL in BOOKING_URL and the tour Book Now buttons will use it. */
  const CONFIG = {
    WHATSAPP: '639665962926',
    EMAIL: 'thalassophileislandtour@gmail.com',
    BOOKING_URL: '' // e.g. 'https://thalassophile-island-tour.rezio.shop'
  };

  const wa = (text) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(text)}`;
  const messages = {
    general: 'Hi Thalassophile! I’d like to book an island tour in Port Barton. Could you share availability?',
    question: 'Hi Thalassophile! I have a question about your Port Barton tours:'
  };

  document.querySelectorAll('[data-book]').forEach((el) => {
    const key = el.dataset.book;
    const isTour = !(key in messages);
    if (isTour && CONFIG.BOOKING_URL) {
      el.href = CONFIG.BOOKING_URL;
    } else {
      el.href = wa(isTour ? `Hi Thalassophile! I’d like to book the ${key}. Date: \nNumber of guests: ` : messages[key]);
    }
    el.target = '_blank';
    el.rel = 'noopener';
  });

  /* ---------- Header ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
  requestAnimationFrame(onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });

  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Active nav link */
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${en.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- Hero video ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const video = document.getElementById('heroVideo');
  if (video && !reduceMotion && !saveData) {
    const mobile = window.matchMedia('(max-width: 760px)').matches;
    const k = mobile ? 'mobile' : 'desktop';
    // H.264 first: phones decode it in hardware, which keeps the page responsive.
    video.innerHTML = `<source src="${video.dataset[k + 'Mp4']}" type="video/mp4"><source src="${video.dataset[k + 'Webm']}" type="video/webm">`;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      video.preload = 'auto';
      video.load();
      const p = video.play();
      if (p) p.catch(() => {});
    };
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    // The poster is the first paint. The video fades in on the first scroll or touch,
    // or once the page has settled, whichever comes first.
    ['scroll', 'pointerdown', 'touchstart', 'keydown', 'mousemove'].forEach((ev) =>
      window.addEventListener(ev, start, { once: true, passive: true }));
    const later = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(start, { timeout: 2000 }), mobile ? 5000 : 600);
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Reviews carousel ---------- */
  const track = document.getElementById('reviewTrack');
  document.querySelectorAll('.rv-btn').forEach((b) => b.addEventListener('click', () => {
    const card = track.querySelector('.review');
    const step = card ? card.getBoundingClientRect().width + 22 : 400;
    track.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduceMotion ? 'auto' : 'smooth' });
  }));

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbMedia = document.getElementById('lbMedia');
  const lbCap = document.getElementById('lbCap');
  const items = [...document.querySelectorAll('#galleryGrid .gal')];
  let idx = 0;
  let lastFocus = null;

  const render = () => {
    const it = items[idx];
    const cap = it.dataset.cap || '';
    const alt = it.querySelector('img').alt;
    if (it.dataset.type === 'video') {
      lbMedia.innerHTML = `<video controls autoplay muted loop playsinline aria-label="${alt}"><source src="${it.dataset.src}.webm" type="video/webm"><source src="${it.dataset.src}.mp4" type="video/mp4"></video>`;
    } else {
      lbMedia.innerHTML = `<img src="${it.dataset.src}" alt="${alt}">`;
    }
    lbCap.textContent = `${cap}  ·  ${idx + 1} / ${items.length}`;
  };
  const open = (i) => {
    idx = i; lastFocus = document.activeElement;
    render(); lb.hidden = false; lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  };
  const close = () => {
    lb.classList.remove('is-open'); lb.hidden = true; lbMedia.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  const go = (d) => { idx = (idx + d + items.length) % items.length; render(); };

  items.forEach((it, i) => it.addEventListener('click', () => open(i)));
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => go(-1));
  lb.querySelector('.lb-next').addEventListener('click', () => go(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'Tab') {
      const f = [...lb.querySelectorAll('button, video[controls]')];
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = null;
  lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    tx = null;
  });

  /* ---------- Map (load on demand) ---------- */
  const mapBtn = document.querySelector('.map__load');
  if (mapBtn) mapBtn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = mapBtn.dataset.map;
    f.title = 'Map showing Thalassophile Port Barton Island Tours on Lapu-lapu Street, Port Barton';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.allowFullscreen = true;
    mapBtn.replaceWith(f);
  });

  /* ---------- Inquiry form ---------- */
  const form = document.getElementById('inquiryForm');
  const note = document.getElementById('formNote');
  const dateInput = document.getElementById('f-date');
  const today = new Date();
  dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const prettyDate = (v) => {
    if (!v) return '';
    const d = new Date(`${v}T00:00:00`);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  };
  const buildMessage = () => {
    const f = new FormData(form);
    const lines = [
      'Hi Thalassophile! I’d like to book a tour.',
      '',
      `Tour: ${f.get('tour')}`,
      `Date: ${prettyDate(f.get('date'))}`,
      `Guests: ${f.get('guests')}`,
      `Name: ${f.get('name')}`
    ];
    const msg = String(f.get('message') || '').trim();
    if (msg) lines.push('', msg);
    return lines.join('\n');
  };
  const valid = () => {
    const bad = [...form.querySelectorAll('[required]')].find((el) => !el.checkValidity());
    if (bad) {
      note.textContent = `Please add your ${bad.previousElementSibling.textContent.toLowerCase()}.`;
      bad.focus();
      return false;
    }
    return true;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valid()) return;
    window.open(wa(buildMessage()), '_blank', 'noopener');
    note.textContent = 'WhatsApp is opening with your message. Just press send. Seaaaa yah!';
  });
  document.getElementById('emailBtn').addEventListener('click', () => {
    if (!valid()) return;
    const subject = `Tour inquiry: ${form.elements.tour.value}`;
    window.location.href = `mailto:${CONFIG.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    note.textContent = 'Your email app is opening with the details filled in.';
  });

  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
