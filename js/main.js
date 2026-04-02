/* ============================================================
   Shalom Tabernacle – main.js
   ============================================================ */

(function () {
  'use strict';

  /* ── Selectors ────────────────────────────────────────────── */
  const header      = document.getElementById('header');
  const hamburger   = document.getElementById('hamburger');
  const navMenu     = document.getElementById('navMenu');
  const navLinks    = document.querySelectorAll('.nav__link');
  const backToTop   = document.getElementById('backToTop');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const reveals     = document.querySelectorAll('.reveal');
  const sections    = document.querySelectorAll('section[id]');
  const galItems    = document.querySelectorAll('.galerie__item');
  const lightbox    = document.getElementById('lightbox');
  const lbClose     = document.getElementById('lightboxClose');
  const lbPrev      = document.getElementById('lightboxPrev');
  const lbNext      = document.getElementById('lightboxNext');
  const lbContent   = document.getElementById('lightboxContent');

  let currentGalleryIndex = 0;

  /* ── Sticky header ───────────────────────────────────────── */
  function onScroll () {
    const scrollY = window.scrollY;

    /* Header scroll style */
    if (scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    /* Back-to-top visibility */
    if (scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }

    /* Active nav link (spy) */
    let currentId = '';
    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - 120;
      if (scrollY >= sectionTop) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.dataset.section === currentId) {
        link.classList.add('active');
      }
    });

    /* Reveal on scroll */
    reveals.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 80) {
        el.classList.add('visible');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run immediately

  /* ── Mobile menu ─────────────────────────────────────────── */
  function openMenu () {
    navMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu () {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (navMenu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  /* Close menu when a nav link is clicked */
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeMenu();
    });
  });

  /* Close menu when clicking outside */
  document.addEventListener('click', function (e) {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  /* ── Smooth scroll for anchor links ──────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.offsetTop - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 76);
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ── Back to top ─────────────────────────────────────────── */
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── Contact form ────────────────────────────────────────── */
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Basic validation */
      let valid = true;
      const required = contactForm.querySelectorAll('[required]');
      required.forEach(function (field) {
        field.classList.remove('error');
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        }
      });

      /* Email validation */
      const emailField = contactForm.querySelector('#email');
      if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
        emailField.classList.add('error');
        valid = false;
      }

      if (!valid) return;

      /* Simulate submission */
      const submitBtn = contactForm.querySelector('[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Envoi en cours…';
      submitBtn.disabled = true;

      setTimeout(function () {
        contactForm.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        formSuccess.classList.add('show');
        setTimeout(function () {
          formSuccess.classList.remove('show');
        }, 5000);
      }, 1400);
    });

    /* Remove error state on input */
    contactForm.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        field.classList.remove('error');
      });
    });
  }

  /* ── Lightbox ────────────────────────────────────────────── */
  var galleryData = [
    { icon: 'fa-church',         label: 'Culte du Dimanche',   gradient: 'linear-gradient(135deg, #0f2347 0%, #1a3a6e 100%)' },
    { icon: 'fa-music',          label: 'Louange & Adoration',  gradient: 'linear-gradient(135deg, #922b21 0%, #c0392b 100%)' },
    { icon: 'fa-users',          label: 'Fraternité',            gradient: 'linear-gradient(135deg, #1a4a6e 0%, #2980b9 100%)' },
    { icon: 'fa-book-open',      label: 'Étude Biblique',        gradient: 'linear-gradient(135deg, #4a1050 0%, #8e44ad 100%)' },
    { icon: 'fa-child-reaching', label: 'École du Dimanche',     gradient: 'linear-gradient(135deg, #0e4d3a 0%, #1abc9c 100%)' },
    { icon: 'fa-star',           label: 'Événement Spécial',     gradient: 'linear-gradient(135deg, #5d3a00 0%, #d4851a 100%)' }
  ];

  function renderLightboxItem (index) {
    var item = galleryData[index];
    lbContent.innerHTML =
      '<div class="galerie__placeholder" style="background:' + item.gradient + ';width:100%;height:100%;">' +
      '<i class="fa-solid ' + item.icon + '" style="font-size:3.5rem;color:rgba(255,255,255,.5)"></i>' +
      '<span style="color:rgba(255,255,255,.7);font-size:1rem;font-weight:600;">' + item.label + '</span>' +
      '</div>';
    currentGalleryIndex = index;
  }

  galItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var idx = parseInt(item.dataset.index, 10) || 0;
      renderLightboxItem(idx);
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox () {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  lbPrev.addEventListener('click', function () {
    var idx = (currentGalleryIndex - 1 + galleryData.length) % galleryData.length;
    renderLightboxItem(idx);
  });

  lbNext.addEventListener('click', function () {
    var idx = (currentGalleryIndex + 1) % galleryData.length;
    renderLightboxItem(idx);
  });

  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')      { closeLightbox(); }
    if (e.key === 'ArrowLeft')   { lbPrev.click(); }
    if (e.key === 'ArrowRight')  { lbNext.click(); }
  });

  /* ── Staggered reveal delays for cards ───────────────────── */
  document.querySelectorAll('.horaires__grid .horaire-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.1) + 's';
  });
  document.querySelectorAll('.equipe__grid .pastor-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.1) + 's';
  });
  document.querySelectorAll('.sermons__grid .sermon-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.1) + 's';
  });
  document.querySelectorAll('.apropos__values .value-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.1) + 's';
  });
  document.querySelectorAll('.galerie__grid .galerie__item').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.08) + 's';
  });

})();
