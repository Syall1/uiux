(() => {
  const calm = false; // animasi selalu aktif
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const COLORS = ['#f2c13f', '#2b50d6', '#1fa863', '#f0498c', '#ee6a3c'];
  const mk = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });

  /* 1. Progress bar scroll */
  const bar = mk('div', 'progress'); document.body.append(bar);
  const onScroll = () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* 2. Shapes melayang + parallax */
  if (!calm) {
    const wrap = mk('div', 'floaties'); document.body.append(wrap);
    const kinds = ['circle', 'square', 'tri', 'star'];
    const items = Array.from({ length: 10 }, (_, i) => {
      const e = mk('i', 'fl ' + kinds[i % 4]), size = 18 + Math.random() * 34;
      if (kinds[i % 4] === 'star') e.textContent = '✦';
      Object.assign(e.style, {
        left: Math.random() * 100 + '%', top: Math.random() * 100 + '%',
        width: size + 'px', height: size + 'px', fontSize: size + 'px',
        color: COLORS[i % 5], background: COLORS[i % 5],
        animationDuration: 10 + Math.random() * 14 + 's', animationDelay: -Math.random() * 10 + 's'
      });
      e.dataset.depth = (0.3 + Math.random() * 1.2).toFixed(2);
      wrap.append(e); return e;
    });
    addEventListener('mousemove', e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      items.forEach(el => { const d = el.dataset.depth * 40; el.style.translate = `${-x * d}px ${-y * d}px`; });
    });
  }

  /* 3. Confetti */
  const burst = (x, y, n = 36) => {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const p = mk('i', 'conf');
      Object.assign(p.style, { background: COLORS[i % 5], left: x + 'px', top: y + 'px' });
      document.body.append(p);
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 180;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 120;
      p.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.7}px,${dy}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px,${dy + 320}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 1200 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove();
    }
  };
  document.addEventListener('click', e => {
    if (e.target.closest('.cta,.title,.avatar')) burst(e.clientX, e.clientY);
  });
  document.addEventListener('dblclick', e => burst(e.clientX, e.clientY, 60));

  /* 4. Kursor pixel art + jejak pixel */
  if (fine && !calm) {
    document.body.classList.add('has-cursor');
    let last = 0;
    addEventListener('mousemove', e => {
      const t = performance.now();
      if (t - last > 45) {
        last = t;
        const s = mk('i', 'trail');
        Object.assign(s.style, { left: e.clientX + 'px', top: e.clientY + 'px', background: COLORS[(Math.random() * 5) | 0] });
        document.body.append(s);
        s.animate([{ opacity: 1, transform: 'scale(1) rotate(0)' }, { opacity: 0, transform: 'scale(0) rotate(180deg) translateY(20px)' }],
          { duration: 700 }).onfinish = () => s.remove();
      }
    });
  }

  /* 5. Tilt 3D kartu */
  if (fine && !calm) {
    $$('.member,.teaser,.o,.card').forEach(c => {
      c.classList.add('tilt');
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
      });
      c.addEventListener('mouseleave', () => (c.style.transform = ''));
    });
  }

  /* 6. Judul huruf per huruf */
  const h1 = $('.title h1');
  if (h1) {
    const txt = h1.textContent;
    h1.setAttribute('aria-label', txt);
    h1.innerHTML = [...txt].map((ch, i) => `<span aria-hidden="true" style="--i:${i}">${ch}</span>`).join('');
  }
  $$('.hero>*').forEach((e, i) => (e.style.animationDelay = i * 0.12 + 's'));

  /* 7. Typewriter */
  const typed = $('#typed');
  if (typed) {
    const words = ['antarmuka', 'pengalaman', 'prototype', 'solusi', 'interaksi'];
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 45 : 90);
    };
    calm ? (typed.textContent = words[0]) : tick();
  }

  /* 8. Scroll reveal */
  if (!calm) {
    const targets = $$('.phead>*,.about>*,.stat,.teaser,.member,.marquee,.rv,footer');
    targets.forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--d', i % 4); });
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add('in'); io.unobserve(el);
      setTimeout(() => el.classList.remove('reveal', 'in'), 1300);
    }), { threshold: 0.15 });
    targets.forEach(el => io.observe(el));
  }

  /* 9. Counter angka */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    if (calm) return (el.textContent = end);
    const o = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; o.disconnect();
      let t0; const step = t => {
        t0 ??= t; const p = Math.min((t - t0) / 1200, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    o.observe(el);
  });

  /* 10. Transisi antar halaman + fallback 404 */
  const knownPages = new Set([
    'index.html','anggota.html','karya.html',
    'pendidikan.html','avenra.html','aventra.html',
    'proposal-industri.html','404.html'
  ]);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    const page = u.pathname.split('/').pop() || 'index.html';
    const dest = knownPages.has(page) ? a.href : new URL('404.html', location.href).href;
    setTimeout(() => (location.href = dest), 300);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));

  /* 11. Tab tema (halaman karya) */
  const themes = ['industri', 'pendidikan'];
  if ($('#t-industri')) {
    const show = (name, anim) => themes.forEach(t => {
      const on = t === name, p = $('#p-' + t);
      $('#t-' + t).setAttribute('aria-selected', on);
      p.hidden = !on;
      p.classList.remove('pop');
      if (on && anim) { void p.offsetWidth; p.classList.add('pop'); }
    });
    themes.forEach(t => $('#t-' + t).addEventListener('click', () => {
      show(t, true); history.replaceState(null, '', '#' + t);
    }));
    const start = location.hash.slice(1);
    show(themes.includes(start) ? start : 'industri', true);
  }

  /* 12. Easter egg: Konami code ↑↑↓↓←→←→ B A */
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;
  addEventListener('keydown', e => {
    pos = e.key === code[pos] ? pos + 1 : 0;
    if (pos === code.length) {
      pos = 0;
      document.documentElement.classList.add('rainbow');
      [0.2, 0.5, 0.8].forEach(f => burst(innerWidth * f, innerHeight * 0.5, 80));
      setTimeout(() => document.documentElement.classList.remove('rainbow'), 5000);
    }
  });
})();
