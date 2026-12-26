/* ==========================================================================
   Жизнь — интерактивность сайта
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Текущий год в подвале
     ------------------------------------------------------------------------ */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Шапка: тень и линия при прокрутке
     ------------------------------------------------------------------------ */
  var header = document.getElementById('header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------------ */
  var nav = document.getElementById('nav');
  var navToggle = document.getElementById('navToggle');

  if (nav && navToggle) {
    var closeMenu = function () {
      nav.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Открыть меню');
    };

    var openMenu = function () {
      nav.classList.add('open');
      navToggle.classList.add('active');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Закрыть меню');
    };

    navToggle.addEventListener('click', function () {
      if (nav.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Появление блоков при прокрутке
     ------------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('visible');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Мысли: карточки и фильтр по темам
     ------------------------------------------------------------------------ */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var thoughtCards = Array.prototype.slice.call(document.querySelectorAll('.thought-card'));
  var thoughtsEmpty = document.getElementById('thoughtsEmpty');

  function applyFilter(filter) {
    var visibleCount = 0;

    thoughtCards.forEach(function (card) {
      var show = filter === 'all' || card.dataset.category === filter;

      card.classList.toggle('is-hidden', !show);
      card.classList.remove('card-in');

      if (show) {
        visibleCount += 1;
        card.classList.add('visible');
        /* перезапуск анимации появления карточки */
        void card.offsetWidth;
        card.classList.add('card-in');
      }
    });

    if (thoughtsEmpty) {
      thoughtsEmpty.hidden = visibleCount !== 0;
    }
  }

  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        applyFilter(btn.dataset.filter || 'all');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Мысль дня: случайная мысль из сборника
     ------------------------------------------------------------------------ */
  var dailyQuote = document.getElementById('dailyQuote');
  var dailyTag = document.getElementById('dailyTag');
  var dailyBtn = document.getElementById('dailyBtn');

  if (dailyQuote && dailyTag && dailyBtn && thoughtCards.length) {
    var pool = thoughtCards.map(function (card) {
      return {
        text: card.querySelector('blockquote').textContent.trim(),
        tag: card.querySelector('.tag').textContent.trim()
      };
    });

    var current = 0;
    pool.forEach(function (item, index) {
      if (item.text === dailyQuote.textContent.trim()) current = index;
    });

    dailyBtn.addEventListener('click', function () {
      if (pool.length < 2) return;

      var next = current;
      while (next === current) {
        next = Math.floor(Math.random() * pool.length);
      }
      current = next;

      dailyQuote.classList.add('is-changing');
      window.setTimeout(function () {
        dailyQuote.textContent = pool[current].text;
        dailyTag.textContent = pool[current].tag;
        dailyQuote.classList.remove('is-changing');
      }, 260);
    });
  }

  /* ------------------------------------------------------------------------
     Галерея: лайтбокс
     ------------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));

  if (lightbox && galleryItems.length) {
    var lbImg = document.getElementById('lbImg');
    var lbTitle = document.getElementById('lbTitle');
    var lbText = document.getElementById('lbText');
    var lbClose = document.getElementById('lbClose');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');

    var activeIndex = 0;
    var lastFocused = null;
    var hideTimer = null;

    var slides = galleryItems.map(function (btn) {
      return {
        src: btn.dataset.src,
        title: btn.dataset.title || '',
        alt: btn.dataset.alt || btn.dataset.title || '',
        text: btn.dataset.text || ''
      };
    });

    function renderSlide(index) {
      activeIndex = ((index % slides.length) + slides.length) % slides.length;
      var slide = slides[activeIndex];

      lbImg.src = slide.src;
      lbImg.alt = slide.alt;
      lbTitle.textContent = slide.title;
      lbText.textContent = slide.text;
    }

    function openLightbox(index) {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }

      lastFocused = document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('no-scroll');

      window.requestAnimationFrame(function () {
        lightbox.classList.add('open');
      });

      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.classList.remove('no-scroll');

      hideTimer = window.setTimeout(function () {
        if (!lightbox.classList.contains('open')) {
          lightbox.hidden = true;
        }
        hideTimer = null;
      }, 320);

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    galleryItems.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        openLightbox(index);
      });
    });

    lbClose.addEventListener('click', closeLightbox);

    lbPrev.addEventListener('click', function () {
      renderSlide(activeIndex - 1);
    });

    lbNext.addEventListener('click', function () {
      renderSlide(activeIndex + 1);
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;

      if (e.key === 'Escape' || e.key === 'Esc') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        renderSlide(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        renderSlide(activeIndex + 1);
      }
    });
  }
})();
