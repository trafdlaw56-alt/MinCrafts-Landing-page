/**
 * MainCrafts — Adobe Express Inspired Portfolio & Studio Controller
 * Modular ES6+ (Zero external libraries)
 */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const header = document.querySelector('.site-nav');
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = themeToggle ? themeToggle.querySelector('.theme-label') : null;
  const navBurger = document.getElementById('nav-burger');
  const primaryNav = document.getElementById('primary-navigation');
  const dropdownParent = document.querySelector('.has-dropdown');
  const dropdownTrigger = document.querySelector('.menu__trigger');
  const navLinks = document.querySelectorAll('.nav-link');
  const dropdownLinks = document.querySelectorAll('.dropdown-link');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Light / Dark Mode Toggle
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', mode);

    if (themeToggle) {
      const isDark = mode === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      if (themeLabel) themeLabel.textContent = isDark ? 'Light' : 'Dark';
    }

    try {
      localStorage.setItem('maincrafts-adobe-theme', mode);
    } catch (e) {
      /* Ignore storage failures */
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal (Intersection Observer)
     ------------------------------------------------------------------------ */
  const revealBlocks = document.querySelectorAll('.reveal-block');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealBlocks.length) {
    root.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    revealBlocks.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Sticky Nav Shrink & Scroll Spy
     ------------------------------------------------------------------------ */
  const trackedSections = document.querySelectorAll('main > section[id]');

  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    const pos = window.scrollY + 120;
    trackedSections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (!id) return;

      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link && pos >= top && pos < top + height) {
        navLinks.forEach((n) => n.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. Mobile Navigation & Services Dropdown
     ------------------------------------------------------------------------ */
  function closeMobileNav() {
    if (!navBurger || !primaryNav) return;
    navBurger.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
  }

  function setDropdownOpen(isOpen, dismissed = false) {
    if (!dropdownParent || !dropdownTrigger) return;
    dropdownParent.classList.toggle('is-open', isOpen);
    dropdownParent.classList.toggle('is-dismissed', dismissed);
    dropdownTrigger.setAttribute('aria-expanded', String(isOpen));
  }

  if (navBurger && primaryNav) {
    navBurger.addEventListener('click', () => {
      const open = navBurger.getAttribute('aria-expanded') === 'true';
      navBurger.setAttribute('aria-expanded', String(!open));
      primaryNav.classList.toggle('is-open', !open);
    });
  }

  if (dropdownTrigger && dropdownParent) {
    dropdownParent.addEventListener('mouseenter', () => {
      if (window.matchMedia('(min-width: 861px)').matches) setDropdownOpen(true, false);
    });
    dropdownParent.addEventListener('mouseleave', () => {
      if (window.matchMedia('(min-width: 861px)').matches) setDropdownOpen(false, false);
    });
    dropdownParent.addEventListener('focusin', () => {
      if (window.matchMedia('(min-width: 861px)').matches && !dropdownParent.classList.contains('is-dismissed')) {
        setDropdownOpen(true, false);
      }
    });
    dropdownParent.addEventListener('focusout', (e) => {
      if (window.matchMedia('(min-width: 861px)').matches && !dropdownParent.contains(e.relatedTarget)) {
        setDropdownOpen(false, false);
      }
    });

    dropdownTrigger.addEventListener('click', (e) => {
      const open = dropdownParent.classList.contains('is-open');
      e.stopPropagation();
      setDropdownOpen(!open, false);
    });
  }

  document.addEventListener('click', (e) => {
    if (dropdownParent && !dropdownParent.contains(e.target)) {
      setDropdownOpen(false, false);
    }
    if (
      primaryNav &&
      navBurger &&
      primaryNav.classList.contains('is-open') &&
      !primaryNav.contains(e.target) &&
      !navBurger.contains(e.target) &&
      !(themeToggle && themeToggle.contains(e.target))
    ) {
      closeMobileNav();
    }
  });

  document.querySelectorAll('.primary-nav a').forEach((link) => {
    link.addEventListener('click', () => {
      setDropdownOpen(false, false);
      closeMobileNav();
    });
  });

  /* ------------------------------------------------------------------------
     5. Portfolio Discipline Filters & Case Study Modal
     ------------------------------------------------------------------------ */
  const filterChips = document.querySelectorAll('.filter-chip');
  const projectCards = document.querySelectorAll('.project-card');

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  });

  const caseData = {
    finpulse: {
      title: 'FinPulse Merchant Portal',
      category: 'Custom Software · 2026',
      problem: 'Merchants struggled with a slow 5-step checkout and fragmented settlement reporting across mobile and desktop.',
      solution: 'Engineered a unified single-page merchant ledger with real-time payout status, strict input validation, and responsive mobile controls.',
      result: '48% lower checkout drop-off and 99.99% API availability across 40,000+ active merchant accounts.'
    },
    flowpilot: {
      title: 'FlowPilot Support Workspace',
      category: 'AI & Automation · 2026',
      problem: 'Support teams spent 14+ minutes per ticket manually searching documentation and routing escalations.',
      solution: 'Built a clean AI-assisted triage dashboard that surfaces verified answers in real time and automates priority routing.',
      result: '3.1x faster ticket resolution and a +32 point CSAT gain within 60 days of rollout.'
    },
    eduscale: {
      title: 'EduScale Cohort Platform',
      category: 'Cloud & DevOps · 2026',
      problem: 'Live cohort launches repeatedly overloaded legacy servers when thousands of students logged in simultaneously.',
      solution: 'Re-architected static delivery onto global edge CDNs with automated CI/CD preview environments and health telemetry.',
      result: '140ms global page load and zero downtime across 12,000 concurrent students.'
    }
  };

  /* ------------------------------------------------------------------------
     6. Services Tabs (with Keyboard Roving Tabindex & Dropdown Sync)
     ------------------------------------------------------------------------ */
  const serviceTabs = Array.from(document.querySelectorAll('[data-service-tab]'));
  const servicePanels = document.querySelectorAll('[data-service-panel]');

  function activateService(key) {
    serviceTabs.forEach((tab) => {
      const active = tab.dataset.serviceTab === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    servicePanels.forEach((panel) => {
      const match = panel.dataset.servicePanel === key;
      panel.classList.toggle('is-active', match);
      panel.hidden = !match;
    });
  }

  serviceTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateService(tab.dataset.serviceTab));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % serviceTabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + serviceTabs.length) % serviceTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = serviceTabs.length - 1;

      if (next !== null) {
        e.preventDefault();
        activateService(serviceTabs[next].dataset.serviceTab);
        serviceTabs[next].focus();
      }
    });
  });

  dropdownLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.service) activateService(link.dataset.service);
    });
  });

  /* ------------------------------------------------------------------------
     7. Interactive 4-Step Plain-English Walkthrough
     ------------------------------------------------------------------------ */
  const stepDetails = {
    1: {
      badge: 'Step 01 · Days 1–3',
      title: 'Discover: Understanding Your Goals',
      desc: 'You share your idea or problem in plain language. We map out the pages, user flow, and a clear timeline before writing any code.',
      output: 'Clear Sitemap & Project Blueprint'
    },
    2: {
      badge: 'Step 02 · Days 4–6',
      title: 'Design: Simple & Visual Prototype',
      desc: 'We craft clean layouts, colors, and typography for desktop and mobile so you can review and approve the exact look early.',
      output: 'Interactive UI Prototype & Style Guide'
    },
    3: {
      badge: 'Step 03 · Days 7–11',
      title: 'Build: Fast & Secure Engineering',
      desc: 'Our engineers write clean semantic HTML5, responsive CSS3, and modular JavaScript/APIs tested across real devices.',
      output: 'Tested Staging Site & Clean Codebase'
    },
    4: {
      badge: 'Step 04 · Days 12–14',
      title: 'Launch & Support: Live With Confidence',
      desc: 'We deploy to production with continuous uptime monitoring, speed checks, and clear handoff documentation.',
      output: 'Live Website & 24/7 Monitoring'
    }
  };

  const stepCards = document.querySelectorAll('.step-card');
  const stepBadge = document.getElementById('step-detail-badge');
  const stepTitle = document.getElementById('step-detail-title');
  const stepDesc = document.getElementById('step-detail-desc');
  const stepOutput = document.getElementById('step-detail-output');

  stepCards.forEach((card) => {
    card.addEventListener('click', () => {
      const info = stepDetails[card.dataset.step];
      if (!info) return;

      stepCards.forEach((c) => {
        const active = c === card;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });

      if (stepBadge) stepBadge.textContent = info.badge;
      if (stepTitle) stepTitle.textContent = info.title;
      if (stepDesc) stepDesc.textContent = info.desc;
      if (stepOutput) stepOutput.textContent = info.output;
    });
  });

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Submission State
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.btn-label') : null;
  const nameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('work-email');
  const serviceSelect = document.getElementById('service-select');
  const msgInput = document.getElementById('project-message');
  const nameErr = document.getElementById('name-error');
  const emailErr = document.getElementById('email-error');
  const msgErr = document.getElementById('message-error');

  function setError(input, errEl, text) {
    if (input) {
      input.classList.toggle('has-error', Boolean(text));
      input.setAttribute('aria-invalid', String(Boolean(text)));
    }
    if (errEl) errEl.textContent = text || '';
  }

  [
    [nameInput, nameErr],
    [emailInput, emailErr],
    [msgInput, msgErr]
  ].forEach(([inp, err]) => {
    if (!inp) return;
    inp.addEventListener('input', () => {
      if (inp.classList.contains('has-error')) setError(inp, err, '');
    });
  });

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;

      setError(nameInput, nameErr, '');
      setError(emailInput, emailErr, '');
      setError(msgInput, msgErr, '');
      formStatus.className = 'form-status';
      formStatus.textContent = '';

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const service = serviceSelect ? serviceSelect.value : 'Inquiry';
      const msg = msgInput ? msgInput.value.trim() : '';

      let bad = false;
      let firstBad = null;

      if (name.length < 2) {
        setError(nameInput, nameErr, 'Please enter your full name.');
        bad = true;
        firstBad = firstBad || nameInput;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError(emailInput, emailErr, 'Please enter a valid work email address.');
        bad = true;
        firstBad = firstBad || emailInput;
      }

      if (msg.length < 10) {
        setError(msgInput, msgErr, 'Please share at least 10 characters about your project.');
        bad = true;
        firstBad = firstBad || msgInput;
      }

      if (bad) {
        formStatus.textContent = 'Please fix the highlighted fields before sending.';
        formStatus.classList.add('is-error');
        if (firstBad) firstBad.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Sending...';
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = 'Send Message';
        }
        formStatus.textContent = `Thanks, ${name}! Your "${service}" message has been received for 2026 review.`;
        formStatus.classList.add('is-success');
        contactForm.reset();
      }, 650);
    });
  }

  /* ------------------------------------------------------------------------
     9. Accessible Modals (Case Studies, Privacy Policy, Terms)
     ------------------------------------------------------------------------ */
  const modals = document.querySelectorAll('.modal-backdrop');
  let activeTrigger = null;

  function openModal(modalId, trigger) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    activeTrigger = trigger || null;
    if (activeTrigger) activeTrigger.setAttribute('aria-expanded', 'true');

    modal.hidden = false;
    void modal.offsetWidth;
    modal.classList.add('is-open');
    const closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');

    const done = () => {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    };

    if (prefersReducedMotion) done();
    else setTimeout(done, 250);

    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger.focus();
      activeTrigger = null;
    }
  }

  document.querySelectorAll('[data-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const info = caseData[btn.dataset.case];
      if (!info) return;
      document.getElementById('case-title').textContent = info.title;
      document.getElementById('case-category').textContent = info.category;
      document.getElementById('case-problem').textContent = info.problem;
      document.getElementById('case-solution').textContent = info.solution;
      document.getElementById('case-result').textContent = info.result;
      openModal('case-modal', btn);
    });
  });

  document.querySelectorAll('[data-modal-target]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.modalTarget, btn));
  });

  modals.forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-modal-close]')) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    setDropdownOpen(false, true);
    if (dropdownParent && dropdownParent.contains(document.activeElement) && dropdownTrigger) {
      dropdownTrigger.focus();
    }
    closeMobileNav();
    modals.forEach((m) => {
      if (!m.hidden) closeModal(m);
    });
  });
});
