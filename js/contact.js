/*
  Al Huwaylat Electronics - contact page
  There is no server behind this site, so the form validates in the browser and then
  hands the enquiry to WhatsApp (message pre-filled) or to the visitor's email app.
*/
(() => {
  'use strict';

  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const settings = (window.SITE_CONFIG && window.SITE_CONFIG.contact) || {};
  const whatsapp = settings.whatsappNumber || '971504880120';
  const email = settings.email || 'services@huwaylat.com';

  const fields = {
    name: form.elements.name,
    phone: form.elements.phone,
    email: form.elements.email,
    service: form.elements.service,
    message: form.elements.message
  };
  const status = form.querySelector('[data-form-status]');

  const rules = {
    name: (value) => (value.trim().length >= 2 ? '' : 'Please enter your name.'),
    phone: (value) => {
      const digits = value.replace(/\D/g, '');
      return /^[+()\d\s-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 15
        ? ''
        : 'Please enter a valid phone number, for example +971 50 000 0000.';
    },
    email: (value) => (!value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Please enter a valid email address or leave this empty.'),
    service: (value) => (value ? '' : 'Please choose what you need help with.'),
    message: (value) => (value.trim().length >= 10 ? '' : 'Please add a few details (at least 10 characters).')
  };

  const showError = (key, message) => {
    const field = fields[key];
    const output = form.querySelector('#' + field.id + '-error');
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (output) output.textContent = message;
  };

  const validateField = (key) => {
    const message = rules[key](fields[key].value);
    showError(key, message);
    return !message;
  };

  const validateAll = () => {
    let firstInvalid = null;
    Object.keys(fields).forEach((key) => {
      if (!validateField(key) && !firstInvalid) firstInvalid = fields[key];
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener('blur', () => validateField(key));
    fields[key].addEventListener('input', () => {
      if (fields[key].getAttribute('aria-invalid') === 'true') validateField(key);
    });
  });

  /* Pre-fill from links such as contact.html?service=hemaya or ?product=Subwoofers&category=car-audio */
  const params = new URLSearchParams(window.location.search);
  const categoryToService = {
    'hemaya-security': 'hemaya',
    'smart-cameras': 'smart-cameras',
    'audio-tv-satellite': 'home-audio',
    'car-audio': 'car-audio',
    'networking-power': 'sales'
  };
  const requestedService = params.get('service') || categoryToService[params.get('category')];
  if (requestedService && Array.from(fields.service.options).some((option) => option.value === requestedService)) {
    fields.service.value = requestedService;
  }
  const requestedProduct = params.get('product');
  if (requestedProduct && !fields.message.value) {
    fields.message.value = 'I would like to enquire about: ' + requestedProduct.slice(0, 120) + '.';
  }

  const buildMessage = () => {
    const serviceLabel = fields.service.options[fields.service.selectedIndex].text;
    const lines = [
      'Hello Al Huwaylat Electronics,',
      '',
      'Name: ' + fields.name.value.trim(),
      'Phone: ' + fields.phone.value.trim()
    ];
    if (fields.email.value.trim()) lines.push('Email: ' + fields.email.value.trim());
    lines.push('Service: ' + serviceLabel, '', fields.message.value.trim());
    return lines.join('\n');
  };

  const announce = (text) => {
    if (!status) return;
    status.textContent = text;
    status.hidden = false;
  };

  const sendWhatsApp = () => {
    const url = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(buildMessage());
    window.open(url, '_blank', 'noopener');
    announce('Your enquiry is ready in WhatsApp. Press send there to complete it.');
  };

  const sendEmail = () => {
    const subject = 'Enquiry: ' + fields.service.options[fields.service.selectedIndex].text;
    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildMessage());
    announce('Your email app should open with the enquiry ready to send. If it does not, write to ' + email + '.');
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (validateAll()) sendWhatsApp();
  });

  const emailButton = form.querySelector('[data-send-email]');
  if (emailButton) {
    emailButton.addEventListener('click', () => {
      if (validateAll()) sendEmail();
    });
  }
})();
