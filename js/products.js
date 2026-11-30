/*
  Al Huwaylat Electronics - products page
  Category filter chips and live search. Works on the product cards already in the HTML.
*/
(() => {
  'use strict';

  const root = document.querySelector('[data-products]');
  if (!root) return;

  const chips = Array.from(root.querySelectorAll('[data-filter]'));
  const search = root.querySelector('[data-search]');
  const cards = Array.from(root.querySelectorAll('.pcard'));
  const categories = Array.from(root.querySelectorAll('.pcat'));
  const status = root.querySelector('[data-status]');
  const empty = root.querySelector('[data-empty]');
  const emptyLink = root.querySelector('[data-empty-link]');
  const whatsapp = (window.SITE_CONFIG && window.SITE_CONFIG.contact && window.SITE_CONFIG.contact.whatsappNumber) || '971504880120';

  let filter = 'all';

  const apply = () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;

    cards.forEach((card) => {
      const inCategory = filter === 'all' || card.dataset.category === filter;
      const matches = !query || card.dataset.name.indexOf(query) !== -1 || card.dataset.label.indexOf(query) !== -1;
      const visible = inCategory && matches;
      card.hidden = !visible;
      if (visible) shown += 1;
    });

    categories.forEach((category) => {
      category.hidden = !category.querySelector('.pcard:not([hidden])');
    });

    empty.hidden = shown !== 0;
    status.textContent = shown === 1 ? 'Showing 1 product type' : 'Showing ' + shown + ' product types';

    if (emptyLink) {
      const text = query
        ? 'Hello Al Huwaylat Electronics, I am looking for: ' + search.value.trim()
        : 'Hello Al Huwaylat Electronics, I would like to enquire about a product.';
      emptyLink.href = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(text);
    }
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filter = chip.dataset.filter;
      chips.forEach((other) => other.setAttribute('aria-pressed', other === chip ? 'true' : 'false'));
      apply();
    });
  });

  search.addEventListener('input', apply);
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && search.value) {
      search.value = '';
      apply();
    }
  });

  apply();
})();
