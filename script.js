
const navToggleButton = document.querySelector('.nav-toggle');
const primaryNav = document.getElementById('primary-nav');
const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
const yearSpan = document.getElementById('year');
const contactForm = document.getElementById('contact-form');
// Optional endpoint: set to a real URL (e.g., Formspree endpoint) to send requests.
// Leave empty to simulate success locally.
const CONTACT_ENDPOINT = '';
const progressBar = document.querySelector('.scroll-progress span');

// Set year in footer
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// Mobile menu toggle
if (navToggleButton && primaryNav) {
  navToggleButton.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    navToggleButton.setAttribute('aria-expanded', String(isOpen));
  });
}

// Dropdown behavior for mobile and keyboard accessibility
dropdownToggles.forEach((button) => {
  const parent = button.closest('.has-dropdown');
  if (!parent) return;

  const dropdown = parent.querySelector('.dropdown');
  if (!dropdown) return;

  const toggle = (force) => {
    const willOpen = force ?? !parent.classList.contains('open');
    parent.classList.toggle('open', willOpen);
    button.setAttribute('aria-expanded', String(willOpen));
  };

  // Click for mobile / desktop
  button.addEventListener('click', (e) => {
    e.preventDefault();
    // Close other open dropdowns on small screens
    document.querySelectorAll('.has-dropdown.open').forEach((el) => {
      if (el !== parent) el.classList.remove('open');
    });
    toggle();
  });

  // Keyboard support
  button.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
    if (e.key === 'Escape') toggle(false);
  });

  // Close on outside click (mobile menu)
  document.addEventListener('click', (e) => {
    if (!parent.contains(e.target)) {
      parent.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    }
  });
});

// Contact form basic validation and faux submit
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('#name');
    const email = contactForm.querySelector('#email');
    const message = contactForm.querySelector('#message');
    const company = contactForm.querySelector('#company'); // honeypot
    const statusEl = contactForm.querySelector('.form-status');

    const setError = (id, msg) => {
      const err = contactForm.querySelector(`[data-error-for="${id}"]`);
      if (err) err.textContent = msg || '';
    };

    let valid = true;
    setError('name'); setError('email'); setError('message');

    if (!name.value.trim()) { setError('name', 'Please enter your name'); valid = false; }
    const emailVal = email.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setError('email', 'Enter a valid email address'); valid = false;
    }
    if (!message.value.trim()) { setError('message', 'Please add a short message'); valid = false; }
    // Honeypot: if filled, treat as spam and bail silently
    if (company && company.value.trim()) { valid = false; }

    if (!valid) return;

    const payload = { name: name.value.trim(), email: emailVal, message: message.value.trim() };

    const handleSuccess = () => {
      statusEl.textContent = 'Message sent! We will reply soon.';
      contactForm.reset();
      setTimeout(() => { statusEl.textContent = ''; }, 4000);
    };

    if (!CONTACT_ENDPOINT) {
      handleSuccess();
      return;
    }

    statusEl.textContent = 'Sending...';
    fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then((res) => {
      if (!res.ok) throw new Error('Request failed');
      return res.text();
    }).then(() => handleSuccess())
      .catch(() => { statusEl.textContent = 'Something went wrong. Try again later.'; });
  });
}

// Reveal-on-scroll animations
const revealables = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealables.forEach((el) => revealObserver.observe(el));

// Scroll progress bar
if (progressBar) {
  const updateProgress = () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = height ? (scrollTop / height) * 100 : 0;
    progressBar.style.width = progress + '%';
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
}

// Hero parallax on mouse move
const hero = document.querySelector('.hero');
if (hero) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0..1
    const y = (e.clientY - rect.top) / rect.height; // 0..1
    hero.style.backgroundPosition = `${70 + (x - 0.5) * 6}% ${10 + (y - 0.5) * 6}%`;
  });
}

// Modal popup
const modal = document.getElementById('bookModal');
const openModalBtns = document.querySelectorAll('.js-open-modal');
const closeModalBtn = modal ? modal.querySelector('.modal-close') : null;
const backdrop = modal ? modal.querySelector('.modal-backdrop') : null;

function openModal() {
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

// Cursor-following blob
const blob = document.querySelector('.cursor-blob');
if (blob) {
  let currentX = 0, currentY = 0; let targetX = 0, targetY = 0;
  const speed = 0.12;
  function animate() {
    currentX += (targetX - currentX) * speed;
    currentY += (targetY - currentY) * speed;
    blob.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(animate);
  }
  animate();
  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX - 120;
    targetY = e.clientY - 120;
  }, { passive: true });
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

openModalBtns.forEach((b) => b.addEventListener('click', openModal));
closeModalBtn && closeModalBtn.addEventListener('click', closeModal);
backdrop && backdrop.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// Toast utility
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
}

// Modal form submit demo
const modalForm = document.getElementById('modal-form');
if (modalForm) {
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal();
    showToast('Request received! We will email you shortly.');
  });
}

// Button ripple coordinates
document.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('.btn');
  if (!target) return;
  const rect = target.getBoundingClientRect();
  target.style.setProperty('--x', (e.clientX - rect.left) + 'px');
  target.style.setProperty('--y', (e.clientY - rect.top) + 'px');
}, { passive: true });

// Typewriter animation
const phrases = ['We craft brands', 'We launch campaigns', 'We scale acquisition'];
const twText = document.querySelector('.tw-text');
let phraseIndex = 0; let charIndex = 0; let deleting = false;
function tickType() {
  if (!twText) return;
  const current = phrases[phraseIndex];
  if (!deleting) {
    charIndex++;
    twText.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) { deleting = true; setTimeout(tickType, 900); return; }
  } else {
    charIndex--;
    twText.textContent = current.slice(0, charIndex);
    if (charIndex === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; }
  }
  const delay = deleting ? 40 : 80;
  setTimeout(tickType, delay);
}
tickType();

// Count-up stats when visible
const statNums = document.querySelectorAll('.stat .num');
if (statNums.length) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.getAttribute('data-target') || '0');
      const isFloat = String(el.getAttribute('data-target')).includes('.');
      let start = 0; const duration = 1200; const startTs = performance.now();
      function step(ts) {
        const p = Math.min(1, (ts - startTs) / duration);
        const value = start + (target - start) * p;
        el.textContent = isFloat ? value.toFixed(1) : Math.round(value);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });
  statNums.forEach((n) => obs.observe(n));
}


