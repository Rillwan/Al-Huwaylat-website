/*
  Al Huwaylat Electronics - animation system (GSAP + ScrollTrigger)
  - One orchestrated hero entrance after the preloader
  - Word-by-word heading reveals (accessible custom split)
  - Scroll reveals, staggered groups, image reveals, subtle parallax, counters, timeline progress
  Disabled automatically when prefers-reduced-motion is set or the libraries fail to load.
*/
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger || reduceMotion) {
    root.classList.add('no-anim');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  const RADIUS = '32px';
  const clipHidden = 'inset(100% 0% 0% 0% round ' + RADIUS + ')';
  const clipShown = 'inset(0% 0% 0% 0% round ' + RADIUS + ')';
  const q = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  /* Accessible word split: screen readers get the full text once, split words are aria-hidden */
  const splitWords = (el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    const words = [];

    const walk = (source, target) => {
      source.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              target.appendChild(document.createTextNode(' '));
              return;
            }
            const outer = document.createElement('span');
            outer.className = 'split-word';
            const inner = document.createElement('span');
            inner.className = 'split-inner';
            inner.textContent = part;
            outer.appendChild(inner);
            target.appendChild(outer);
            words.push(inner);
          });
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const clone = child.cloneNode(false);
          target.appendChild(clone);
          walk(child, clone);
        }
      });
    };

    walk(el, visual);
    const readable = document.createElement('span');
    readable.className = 'sr-only';
    readable.textContent = label;
    el.textContent = '';
    el.append(readable, visual);
    return words;
  };

  /* Headings */
  let heroWords = [];
  q('[data-split]').forEach((heading) => {
    const words = splitWords(heading);
    gsap.set(words, { yPercent: 110, rotate: 4, transformOrigin: '0% 100%' });
    if (heading.dataset.split === 'hero') {
      heroWords = words;
      return;
    }
    ScrollTrigger.create({
      trigger: heading,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: 0.04 })
    });
  });

  /* Hero entrance, played once when the preloader starts leaving */
  const heroIntro = () => {
    const frame = document.querySelector('[data-hero-frame]');
    const heroImage = frame ? frame.querySelector('img') : null;
    const eyebrow = document.querySelector('.hero .eyebrow');
    const textItems = q('.hero .lead, .hero .body-copy, .hero .btn-row');
    const floatCards = q('.hero .float-card');

    const tl = gsap.timeline({ delay: 0.2 });
    tl.from('.header-pill', { y: -44, opacity: 0, duration: 0.9 }, 0.15);
    if (eyebrow) tl.fromTo(eyebrow, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.2);
    if (heroWords.length) tl.to(heroWords, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'power4.out', stagger: 0.055 }, 0.35);
    if (textItems.length) tl.fromTo(textItems, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 }, 0.85);
    if (frame) tl.fromTo(frame, { clipPath: clipHidden }, { clipPath: clipShown, duration: 1.3, ease: 'power4.inOut' }, 0.25);
    if (heroImage) tl.fromTo(heroImage, { scale: 1.18 }, { scale: 1, duration: 1.7 }, 0.25);
    if (floatCards.length) tl.fromTo(floatCards, { autoAlpha: 0, y: 20, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.15, ease: 'back.out(1.4)' }, 1.2);
  };

  let heroPlayed = false;
  const startHero = () => {
    if (heroPlayed) return;
    heroPlayed = true;
    heroIntro();
  };
  if (window.__siteReady) startHero();
  else document.addEventListener('site:ready', startHero, { once: true });

  /* Generic scroll reveals */
  /* data-reveal accepts "left", "right" or "scale" for a different direction */
  const revealFrom = (el) => {
    const kind = el.dataset.reveal;
    if (kind === 'left') return { x: -48, y: 0 };
    if (kind === 'right') return { x: 48, y: 0 };
    if (kind === 'scale') return { scale: 0.94, y: 24 };
    return { y: 32 };
  };
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => batch.forEach((el, index) => {
      gsap.fromTo(el, Object.assign({ autoAlpha: 0 }, revealFrom(el)), { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.95, delay: index * 0.08, overwrite: true });
    })
  });

  /* Staggered groups (bento cards, chips, lists) */
  q('[data-stagger]').forEach((group) => {
    const items = Array.from(group.children);
    const scaleIn = group.dataset.stagger === 'scale';
    ScrollTrigger.create({
      trigger: group,
      start: 'top 86%',
      once: true,
      onEnter: () => gsap.fromTo(
        items,
        { autoAlpha: 0, y: 36, scale: scaleIn ? 0.94 : 1 },
        {
          autoAlpha: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.1,
          onComplete: () => gsap.set(items, { clearProps: 'transform' })
        }
      )
    });
  });

  /* Image mask reveals */
  q('[data-img-reveal]').forEach((frame) => {
    const image = frame.querySelector('img');
    ScrollTrigger.create({
      trigger: frame,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(frame, { clipPath: clipHidden }, { clipPath: clipShown, duration: 1.3, ease: 'power4.inOut' });
        if (image) gsap.fromTo(image, { scale: 1.16 }, { scale: 1, duration: 1.7 });
      }
    });
  });

  /* Subtle parallax (speed is a fraction of the image height, kept inside the frame overhang) */
  q('[data-parallax]').forEach((image) => {
    const speed = Math.min(parseFloat(image.dataset.parallax) || 0.05, 0.06) * 100;
    gsap.fromTo(image, { yPercent: -speed }, {
      yPercent: speed,
      ease: 'none',
      scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* Depth layers: elements with data-speed drift at a different rate than the page */
  q('[data-speed]').forEach((el) => {
    const speed = parseFloat(el.dataset.speed) || 0;
    const inHero = Boolean(el.closest('.hero'));
    gsap.to(el, {
      yPercent: -speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el.parentElement, start: inHero ? 'top top' : 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* Decorative rings and the hero grid move with scroll through CSS variables */
  q('.hemaya, .cta-card').forEach((section) => {
    gsap.fromTo(section, { '--ring-y': '-70px' }, {
      '--ring-y': '70px',
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  q('.hero').forEach((hero) => {
    gsap.to(hero, {
      '--grid-y': '120px',
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
  });

  /* Counters */
  q('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (Number.isNaN(target)) return;
    const state = { value: 0 };
    const render = () => { el.textContent = Math.round(state.value).toLocaleString('en-US') + suffix; };
    render();
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(state, { value: target, duration: 1.8, ease: 'power2.out', onUpdate: render })
    });
  });

  /* Timeline progress line and entries */
  q('[data-timeline]').forEach((timeline) => {
    gsap.set(timeline, { '--tl': 0 });
    gsap.to(timeline, {
      '--tl': 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 60%', scrub: true }
    });
    gsap.from(timeline.children, {
      opacity: 0,
      x: -14,
      duration: 0.7,
      stagger: 0.18,
      scrollTrigger: { trigger: timeline, start: 'top 85%', once: true }
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
