/*
  Al Huwaylat Electronics - services page
  Sticky image stage: as each service scrolls past the middle of the screen,
  its image fades in on the left (large screens) and its text is highlighted.
*/
(() => {
  'use strict';

  const section = document.querySelector('[data-svc-sticky]');
  if (!section) return;

  const articles = Array.from(section.querySelectorAll('.svc-detail'));
  const images = Array.from(section.querySelectorAll('.svc-stage img'));

  const setActive = (index) => {
    articles.forEach((article, i) => article.classList.toggle('is-active', i === index));
    images.forEach((image, i) => image.classList.toggle('is-active', i === index));
  };

  setActive(0);
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(articles.indexOf(entry.target));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  articles.forEach((article) => observer.observe(article));
})();
