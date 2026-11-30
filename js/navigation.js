/*
  Al Huwaylat Electronics - navigation
  Header scroll state, active link, accessible mobile menu (Motion.dev transitions).
*/
(() => {
  'use strict';

  const header = document.querySelector('[data-header]');
  if (!header) return;

  const toggle = header.querySelector('[data-menu-toggle]');
  const panel = header.querySelector('[data-menu-panel]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktopQuery = window.matchMedia('(min-width: 1184px)');
  const ease = [0.22, 1, 0.36, 1];

  /* Active link */
  const currentPage = document.body.dataset.page;
  header.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === currentPage) link.setAttribute('aria-current', 'page');
  });

  /* Scrolled state, reading progress bar, back-to-top button */
  const progressBar = document.querySelector('.scroll-progress span');
  const toTop = document.querySelector('[data-to-top]');
  let ticking = false;
  const updateScrolled = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
    }
    if (toTop) toTop.classList.toggle('is-visible', y > 800);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrolled);
    }
  }, { passive: true });
  updateScrolled();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* Sliding highlight behind desktop navigation links */
  const nav = header.querySelector('.primary-nav');
  if (nav) {
    const pill = document.createElement('span');
    pill.className = 'nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
    const links = Array.from(nav.querySelectorAll('a'));
    const activeLink = () => links.find((link) => link.getAttribute('aria-current') === 'page');
    const place = (link) => {
      if (!link || !link.offsetWidth) {
        pill.style.opacity = '0';
        return;
      }
      pill.style.setProperty('--px', link.offsetLeft + 'px');
      pill.style.setProperty('--pw', link.offsetWidth + 'px');
      pill.style.opacity = '1';
    };
    const settle = () => {
      pill.classList.remove('is-ready');
      place(activeLink());
      window.requestAnimationFrame(() => pill.classList.add('is-ready'));
    };
    links.forEach((link) => {
      link.addEventListener('pointerenter', () => place(link));
      link.addEventListener('focus', () => place(link));
      link.addEventListener('blur', () => place(activeLink()));
    });
    nav.addEventListener('pointerleave', () => place(activeLink()));
    window.addEventListener('resize', settle);
    settle();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  }

  if (!toggle || !panel) return;

  const motion = () => (!reduceMotion && window.Motion && window.Motion.animate ? window.Motion : null);
  const panelLinks = () => Array.from(panel.querySelectorAll('a'));
  let isOpen = false;

  const openMenu = () => {
    isOpen = true;
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';

    const M = motion();
    if (M) {
      M.animate(panel, { opacity: [0, 1], y: [-10, 0], scale: [0.98, 1] }, { duration: 0.35, ease });
      M.animate(panelLinks(), { opacity: [0, 1], y: [14, 0] }, { duration: 0.4, ease, delay: M.stagger(0.05, { startDelay: 0.08 }) });
    }
    const first = panelLinks()[0];
    if (first) first.focus({ preventScroll: true });
  };

  const closeMenu = (returnFocus) => {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';

    const hide = () => {
      if (!isOpen) panel.hidden = true;
    };
    const M = motion();
    if (M) {
      M.animate(panel, { opacity: [1, 0], y: [0, -8] }, { duration: 0.2, ease: 'easeIn' }).then(hide);
    } else {
      hide();
    }
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => (isOpen ? closeMenu(false) : openMenu()));

  panelLinks().forEach((link) => link.addEventListener('click', () => closeMenu(false)));

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      closeMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = [toggle].concat(panelLinks());
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.addEventListener('click', (event) => {
    if (isOpen && !header.contains(event.target)) closeMenu(false);
  });

  const onViewportChange = () => {
    if (desktopQuery.matches && isOpen) closeMenu(false);
  };
  if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onViewportChange);
  else desktopQuery.addListener(onViewportChange);
})();
