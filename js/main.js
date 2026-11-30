/*
  Al Huwaylat Electronics - main script
  Image injection from config, Lucide icons, curtain preloader with progress,
  Motion.dev micro-interactions (magnetic buttons, image zoom) and page transitions,
  cursor-follow tilt and glow on cards.
*/
(() => {
  'use strict';

  const root = document.documentElement;
  const config = window.SITE_CONFIG || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const Motion = window.Motion;
  const motionReady = Boolean(Motion && Motion.animate && !reduceMotion);
  const ease = [0.22, 1, 0.36, 1];

  /* Images: every <img data-img="key"> reads its URL from js/config.js */
  document.querySelectorAll('img[data-img]').forEach((img) => {
    const source = config.images && config.images[img.dataset.img];
    img.addEventListener('error', () => img.classList.add('img-fallback'), { once: true });
    if (source) img.src = source;
    else img.classList.add('img-fallback');
  });

  /* Icons */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* Preloader: logo fills with colour as the page loads, then the curtain opens.
     Shown once per browser session; never blocks longer than 3.5 seconds. */
  const preloader = document.querySelector('[data-preloader]');
  const skipLoader = root.classList.contains('skip-loader');
  let finished = false;

  const finishLoading = () => {
    if (finished) return;
    finished = true;
    try { window.sessionStorage.setItem('ahe-visited', '1'); } catch (error) { /* storage unavailable */ }
    window.__siteReady = true;
    root.classList.remove('is-loading');
    document.dispatchEvent(new CustomEvent('site:ready'));
    if (preloader) {
      preloader.classList.add('is-leaving');
      window.setTimeout(() => preloader.remove(), 1300);
    }
  };

  if (!preloader || skipLoader) {
    if (preloader) preloader.remove();
    let started = false;
    const go = () => { if (!started) { started = true; finishLoading(); } };
    if (document.readyState === 'complete') go();
    else {
      window.addEventListener('load', go, { once: true });
      window.setTimeout(go, 1200);
    }
  } else {
    root.classList.add('is-loading');
    const counter = preloader.querySelector('[data-pl-count]');
    const fill = preloader.querySelector('.pl-fill');
    const startedAt = performance.now();
    const minimum = reduceMotion ? 0 : 900;
    let progress = 0;
    let target = 0.88;

    const render = () => {
      if (counter) counter.textContent = Math.round(progress * 100) + '%';
      if (fill) {
        /* The visible logo spans x 97 to 752 of the 945px source image */
        const rightInset = 100 - ((97 + 655 * progress) / 945) * 100;
        fill.style.setProperty('--clip', rightInset.toFixed(2) + '%');
      }
    };

    const tick = () => {
      if (finished) return;
      progress = Math.min(1, progress + (target - progress) * 0.08 + 0.002);
      render();
      if (progress >= 1) {
        window.setTimeout(finishLoading, 280);
        return;
      }
      window.requestAnimationFrame(tick);
    };

    const onLoaded = () => {
      const wait = Math.max(0, minimum - (performance.now() - startedAt));
      window.setTimeout(() => { target = 1.1; }, wait);
    };
    if (document.readyState === 'complete') onLoaded();
    else window.addEventListener('load', onLoaded, { once: true });

    render();
    if (reduceMotion) {
      progress = 1;
      render();
      onLoaded();
      window.setTimeout(finishLoading, 200);
    } else {
      window.requestAnimationFrame(tick);
    }
    window.setTimeout(finishLoading, 3500);
  }

  /* Motion.dev: magnetic buttons and image zoom (pointer devices only) */
  if (motionReady && finePointer) {
    document.querySelectorAll('.btn').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        const dx = (event.clientX - (box.left + box.width / 2)) * 0.18;
        const dy = (event.clientY - (box.top + box.height / 2)) * 0.25;
        Motion.animate(button, { x: dx, y: dy }, { duration: 0.25, ease });
      });
      button.addEventListener('pointerleave', () => {
        Motion.animate(button, { x: 0, y: 0 }, { type: 'spring', stiffness: 260, damping: 16 });
      });
    });

    if (typeof Motion.hover === 'function') {
      Motion.hover('[data-hover-zoom]', (card) => {
        const image = card.querySelector('img');
        if (!image) return undefined;
        Motion.animate(image, { scale: 1.07 }, { duration: 0.7, ease });
        return () => Motion.animate(image, { scale: 1 }, { duration: 0.7, ease });
      });
    }
  }

  /* Cursor-follow tilt and glow on cards (pointer devices only) */
  if (finePointer && !reduceMotion) {
    const selector = '.trust-card, .trust-lead, .service-card, .cat-card, .expertise-card, .card-dark, .hm-card, .step, .contact-card';
    document.querySelectorAll(selector).forEach((card) => {
      card.classList.add('tilt');
      const glow = document.createElement('span');
      glow.className = 'glow';
      glow.setAttribute('aria-hidden', 'true');
      card.appendChild(glow);

      let frame = 0;
      card.addEventListener('pointerenter', () => {
        card.classList.remove('tilt-reset');
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width;
        const y = (event.clientY - box.top) / box.height;
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => {
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          card.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
        });
      });
      card.addEventListener('pointerleave', () => {
        window.cancelAnimationFrame(frame);
        card.classList.remove('is-tilting');
        card.classList.add('tilt-reset');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        window.setTimeout(() => card.classList.remove('tilt-reset'), 650);
      });
    });
  }

  /* Page transitions between site pages */
  const main = document.getElementById('main');
  if (motionReady && main) {
    const targets = [main, document.querySelector('.site-footer')].filter(Boolean);
    let leaving = false;

    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!/(\.html?|\/)$/.test(url.pathname)) return;
      if (url.pathname === window.location.pathname && url.hash) return;
      if (leaving) { event.preventDefault(); return; }

      event.preventDefault();
      leaving = true;
      const go = () => { window.location.href = link.href; };
      Motion.animate(targets, { opacity: [1, 0], y: [0, -8] }, { duration: 0.28, ease: 'easeIn' }).then(go);
      window.setTimeout(go, 700);
    });

    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      leaving = false;
      targets.forEach((el) => { el.style.opacity = '1'; el.style.transform = ''; });
    });
  }
})();
