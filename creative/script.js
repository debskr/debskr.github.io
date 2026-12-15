(() => {
  'use strict';

  /* =========================================================
     1. MOBILE NAV TOGGLE & ACTIVE SCROLL SPY
     ========================================================= */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navItems
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    navItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0]?.id || 'hero';
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    navItems.forEach((link) => {
      const matches = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', matches);
    });
  };
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* =========================================================
     2. MOTION DESIGN CATEGORY FILTERS
     ========================================================= */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const motionCards = Array.from(document.querySelectorAll('#motionGrid .video-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      motionCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.categoryGroup === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* =========================================================
     3. HOVER AUTOPLAY (MUTED) + CLICK LOOP MODAL (SOUND ON)
     ========================================================= */
  const videoModal = document.getElementById('videoModal');
  const videoBackdrop = document.getElementById('videoModalBackdrop');
  const vmClose = document.getElementById('vmClose');
  const vmCategory = document.getElementById('vmCategory');
  const vmTitle = document.getElementById('vmTitle');
  const vmDesc = document.getElementById('vmDesc');
  const vmPlayer = document.getElementById('vmPlayer');

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const videoTriggers = Array.from(document.querySelectorAll('.video-card'));

  const stopCardPreview = (card) => {
    const mediaBox = card.querySelector('.video-thumb');
    if (!mediaBox) return;
    mediaBox.classList.remove('is-playing-preview');
    const preview = mediaBox.querySelector('.card-preview-video');
    if (preview) {
      preview.pause();
      try {
        preview.currentTime = 0;
      } catch (_) {}
    }
  };

  const startCardPreview = (card) => {
    const src = card.dataset.video;
    if (!src) return;
    const mediaBox = card.querySelector('.video-thumb');
    if (!mediaBox) return;

    let preview = mediaBox.querySelector('.card-preview-video');
    if (!preview) {
      preview = document.createElement('video');
      preview.className = 'card-preview-video';
      preview.muted = true;
      preview.defaultMuted = true;
      preview.loop = true;
      preview.playsInline = true;
      preview.setAttribute('muted', '');
      preview.setAttribute('playsinline', '');
      preview.preload = 'auto';
      preview.src = src;
      mediaBox.appendChild(preview);
    }

    mediaBox.classList.add('is-playing-preview');
    preview.muted = true;
    preview.play().catch(() => {});
  };

  const openVideoModal = (card) => {
    stopCardPreview(card);
    vmCategory.textContent = card.dataset.category || 'Showcase';
    vmTitle.textContent = card.dataset.title || '';
    vmDesc.textContent = card.dataset.desc || '';
    vmPlayer.poster = card.dataset.poster || '';
    vmPlayer.src = card.dataset.video || '';
    vmPlayer.loop = true;
    vmPlayer.muted = false;
    vmPlayer.volume = 1;

    videoModal.classList.add('is-open');
    videoModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    vmPlayer.play().catch(() => {});
  };

  const closeVideoModal = () => {
    vmPlayer.pause();
    vmPlayer.loop = false;
    vmPlayer.removeAttribute('src');
    vmPlayer.load();
    videoModal.classList.remove('is-open');
    videoModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  videoTriggers.forEach((card) => {
    if (!isCoarsePointer) {
      card.addEventListener('mouseenter', () => {
        if (videoModal.classList.contains('is-open')) return;
        startCardPreview(card);
      });

      card.addEventListener('mouseleave', () => {
        stopCardPreview(card);
      });
    }

    card.addEventListener('click', () => openVideoModal(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideoModal(card);
      }
    });
  });

  vmClose.addEventListener('click', closeVideoModal);
  videoBackdrop.addEventListener('click', closeVideoModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal.classList.contains('is-open')) {
      closeVideoModal();
    }
  });
})();

