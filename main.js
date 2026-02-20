/* ═══════════════════════════════════════
   PAF-IAST Clone — main.js
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── HERO SLIDER ────────────────── */
  const slides   = document.querySelectorAll('.slide');
  const dots     = document.querySelectorAll('.dot');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  let current    = 0;
  let autoTimer  = null;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  }

  prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); startAuto(); }));

  // Touch/swipe support
  let touchStartX = 0;
  const heroEl = document.querySelector('.hero');
  heroEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  heroEl.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
  }, { passive: true });

  startAuto();


  /* ── STICKY HEADER ──────────────── */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });


  /* ── MOBILE NAV ─────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mainNav   = document.getElementById('mainNav');

  hamburger.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    const spans = hamburger.querySelectorAll('span');
    if (open) {
      spans[0].style.cssText = 'transform:rotate(45deg) translateY(8px)';
      spans[1].style.cssText = 'opacity:0; transform:scaleX(0)';
      spans[2].style.cssText = 'transform:rotate(-45deg) translateY(-8px)';
    } else {
      spans.forEach(s => s.style.cssText = '');
    }
  });

  // Close nav on link click
  mainNav.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
    });
  });

  // Close nav on outside click
  document.addEventListener('click', e => {
    if (!header.contains(e.target)) {
      mainNav.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
    }
  });


  /* ── ACTIVE NAV ON SCROLL ──────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-item');

  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-item[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => navObserver.observe(s));


  /* ── PROGRAM TABS ────────────────── */
  const ptabs   = document.querySelectorAll('.ptab');
  const panels  = document.querySelectorAll('.program-panel');

  ptabs.forEach(btn => {
    btn.addEventListener('click', () => {
      ptabs.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });


  /* ── COUNTER ANIMATION ───────────── */
  function countUp(el, target, duration = 2000) {
    let start = null;
    const isText = isNaN(target);
    if (isText) { el.textContent = target; return; }
    const step = ts => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + (target > 999 ? '+' : '+');
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const statsBar = document.querySelector('.stats-bar');
  let counted = false;

  const counterObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      countUp(document.getElementById('cnt-students'), 5000, 2000);
      countUp(document.getElementById('cnt-faculty'),   250,  1800);
      countUp(document.getElementById('cnt-programs'),   48,  1600);
      countUp(document.getElementById('cnt-partners'),   30,  1400);
    }
  }, { threshold: 0.4 });

  if (statsBar) counterObserver.observe(statsBar);


  /* ── SCROLL REVEAL ───────────────── */
  const revealEls = document.querySelectorAll(
    '.prog-card, .fac-card, .research-card, .adm-card, .process-step'
  );

  revealEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(32px)';
    el.style.transition = `opacity .55s ease ${(i % 6) * 0.07}s, transform .55s ease ${(i % 6) * 0.07}s`;
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ── BACK TO TOP ─────────────────── */
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


  /* ═══════════════════════════════════
     CONTACT FORM VALIDATION + SUBMIT
  ═══════════════════════════════════ */
  const form        = document.getElementById('contactForm');
  const submitBtn   = document.getElementById('submitBtn');
  const btnText     = document.getElementById('btnText');
  const formSuccess = document.getElementById('formSuccess');

  // Field refs
  const fFirstName = document.getElementById('firstName');
  const fLastName  = document.getElementById('lastName');
  const fEmail     = document.getElementById('email');
  const fPhone     = document.getElementById('phone');
  const fSubject   = document.getElementById('subject');
  const fMessage   = document.getElementById('message');

  // Validators
  const rules = {
    firstName: v => v.trim().length >= 2,
    lastName:  v => v.trim().length >= 2,
    email:     v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    phone:     v => v.trim() === '' || /^[\d\s\+\-\(\)]{10,}$/.test(v.trim()),
    subject:   v => v !== '',
    message:   v => v.trim().length >= 10,
  };

  function getGroup(id) { return document.getElementById('fg-' + id); }

  function validateField(id, value) {
    const valid = rules[id](value);
    const grp   = getGroup(id);
    if (grp) grp.classList.toggle('has-error', !valid);
    return valid;
  }

  function clearError(id) {
    const grp = getGroup(id);
    if (grp) grp.classList.remove('has-error');
  }

  // Real-time feedback
  const fields = [
    { el: fFirstName, id: 'firstName' },
    { el: fLastName,  id: 'lastName'  },
    { el: fEmail,     id: 'email'     },
    { el: fPhone,     id: 'phone'     },
    { el: fSubject,   id: 'subject'   },
    { el: fMessage,   id: 'message'   },
  ];

  fields.forEach(({ el, id }) => {
    el.addEventListener('blur',   () => validateField(id, el.value));
    el.addEventListener('input',  () => { if (getGroup(id)?.classList.contains('has-error')) validateField(id, el.value); });
    el.addEventListener('change', () => validateField(id, el.value));
  });

  // Submit
  form.addEventListener('submit', e => {
    e.preventDefault();
    formSuccess.classList.remove('show');

    const valid =
      validateField('firstName', fFirstName.value) &
      validateField('lastName',  fLastName.value)  &
      validateField('email',     fEmail.value)      &
      validateField('phone',     fPhone.value)      &
      validateField('subject',   fSubject.value)    &
      validateField('message',   fMessage.value);

    if (!valid) {
      const firstErr = form.querySelector('.has-error');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Disable button
    submitBtn.disabled = true;
    btnText.textContent = 'Sending…';

    // Build FormData for FormSubmit
    const fd = new FormData();
    fd.append('name',     `${fFirstName.value.trim()} ${fLastName.value.trim()}`);
    fd.append('email',    fEmail.value.trim());
    fd.append('phone',    fPhone.value.trim() || 'Not provided');
    fd.append('_subject', `${fSubject.value} — PAF-IAST Website Inquiry`);
    fd.append('message',  fMessage.value.trim());
    fd.append('_captcha', 'false');
    fd.append('_template','table');

    // Send via FormSubmit.co
    // ⚠️  Replace the email below with your friend's email address
    fetch('https://formsubmit.co/haadipay@gmail.com', {
      method: 'POST',
      body: fd,
      headers: { Accept: 'application/json' }
    })
    .then(res => {
      if (res.ok) {
        showSuccess();
        form.reset();
        fields.forEach(({ id }) => clearError(id));
      } else throw new Error('not ok');
    })
    .catch(() => {
      // Fallback: open mailto
      const body = `Name: ${fFirstName.value} ${fLastName.value}\n`
                 + `Email: ${fEmail.value}\n`
                 + `Phone: ${fPhone.value || 'Not provided'}\n`
                 + `Subject: ${fSubject.value}\n\n${fMessage.value}`;
      window.location.href =
        `mailto:haadipay@gmail.com?subject=${encodeURIComponent('PAF-IAST Website Inquiry: ' + fSubject.value)}&body=${encodeURIComponent(body)}`;
      setTimeout(() => { showSuccess(); form.reset(); }, 1000);
    })
    .finally(() => {
      submitBtn.disabled = true;
      btnText.textContent = 'Send Message';
    });
  });

  function showSuccess() {
    formSuccess.classList.add('show');
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  }

}); // end DOMContentLoaded