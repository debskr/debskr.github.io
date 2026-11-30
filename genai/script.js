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
     2. WORKFLOW CATEGORY FILTERS
     ========================================================= */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const wfRows = Array.from(document.querySelectorAll('.wf-row'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      wfRows.forEach((row) => {
        const show = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* =========================================================
     3. MULTI-SCREENSHOT CARD SUBTABS (FluxGen Node & Prompt Gallery)
     ========================================================= */
  document.querySelectorAll('.wf-subtab').forEach((tab) => {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      const group = tab.parentElement;
      const container = group.parentElement;
      const media = container.querySelector('.wf-media');
      if (!media) return;

      group.querySelectorAll('.wf-subtab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      const img = media.querySelector('img');
      if (img) img.src = tab.dataset.src;
      media.dataset.wfSrc = tab.dataset.src;
      media.dataset.wfTitle = tab.dataset.title || '';
      media.dataset.wfCaption = tab.dataset.caption || '';
    });
  });

  /* =========================================================
     4. CLICK-TO-FULLSCREEN WORKFLOW ZOOM & TOUCH/DRAG PAN LIGHTBOX
     ========================================================= */
  const lightbox = document.getElementById('workflowLightbox');
  const lbStage = document.getElementById('lbStage');
  const lbImage = document.getElementById('lbImage');
  const lbTitle = document.getElementById('lbTitle');
  const lbCaption = document.getElementById('lbCaption');
  const lbZoomVal = document.getElementById('lbZoomVal');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbZoomIn = document.getElementById('lbZoomIn');
  const lbZoomOut = document.getElementById('lbZoomOut');
  const lbZoomReset = document.getElementById('lbZoomReset');
  const lbClose = document.getElementById('lbClose');

  const wfTriggers = Array.from(document.querySelectorAll('.wf-media'));

  let activeIndex = -1;
  let isOpen = false;

  // Zoom & Pan state
  let scale = 1;
  let translateX = 0;
  let translateY = 0;

  // Mouse drag state
  let isMouseDragging = false;
  let mouseStartX = 0;
  let mouseStartY = 0;
  let didDrag = false;

  // Touch pan & pinch state
  let isTouchPanning = false;
  let isPinching = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let pinchMidStartX = 0;
  let pinchMidStartY = 0;
  let pinchStartTx = 0;
  let pinchStartTy = 0;
  let lastTapTime = 0;

  const getVisibleTriggers = () =>
    wfTriggers.filter((el) => !el.closest('.is-hidden'));

  const clampPan = () => {
    if (scale <= 1.01) {
      translateX = 0;
      translateY = 0;
      return;
    }
    const stageRect = lbStage.getBoundingClientRect();
    const maxX = Math.max(stageRect.width * 0.5 * (scale - 1) + 120, 200);
    const maxY = Math.max(stageRect.height * 0.5 * (scale - 1) + 120, 200);
    translateX = Math.min(maxX, Math.max(-maxX, translateX));
    translateY = Math.min(maxY, Math.max(-maxY, translateY));
  };

  const applyTransform = () => {
    clampPan();
    lbImage.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
    lbZoomVal.textContent = `${Math.round(scale * 100)}%`;
    lightbox.classList.toggle('is-zoomed', scale > 1.01);
  };

  const resetZoom = () => {
    scale = 1;
    translateX = 0;
    translateY = 0;
    applyTransform();
  };

  const setZoom = (nextScale) => {
    scale = Math.min(4, Math.max(1, nextScale));
    if (scale <= 1.01) {
      scale = 1;
      translateX = 0;
      translateY = 0;
    }
    applyTransform();
  };

  const loadTriggerIntoLightbox = (trigger) => {
    const visible = getVisibleTriggers();
    activeIndex = visible.indexOf(trigger);
    lbImage.src = trigger.dataset.wfSrc || trigger.querySelector('img')?.src || '';
    lbImage.alt = trigger.dataset.wfTitle || 'Workflow screenshot';
    lbTitle.textContent = trigger.dataset.wfTitle || '';
    lbCaption.textContent = trigger.dataset.wfCaption || '';
    resetZoom();
  };

  const openLightbox = (trigger) => {
    loadTriggerIntoLightbox(trigger);
    isOpen = true;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeLightbox = () => {
    isOpen = false;
    isMouseDragging = false;
    isTouchPanning = false;
    isPinching = false;
    lightbox.classList.remove('is-open', 'is-dragging', 'is-zoomed');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    resetZoom();
  };

  const stepLightbox = (delta) => {
    const visible = getVisibleTriggers();
    if (!visible.length) return;
    const nextIdx = (activeIndex + delta + visible.length) % visible.length;
    loadTriggerIntoLightbox(visible[nextIdx]);
  };

  // Click-only trigger (hover-to-fullscreen removed)
  wfTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(trigger);
      }
    });
  });

  // Close when clicking outside the screenshot (on backdrop stage)
  lbStage.addEventListener('click', (e) => {
    if (!isOpen) return;
    if (didDrag) {
      didDrag = false;
      return;
    }
    if (e.target === lbStage) {
      closeLightbox();
    }
  });

  // Double-click image on desktop toggles quick 2x zoom <-> fit
  lbImage.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    setZoom(scale > 1.05 ? 1 : 2.2);
  });

  // Instant wheel zoom (no extra lock click required)
  lbStage.addEventListener(
    'wheel',
    (e) => {
      if (!isOpen) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.3 : -0.3;
      setZoom(scale + delta);
    },
    { passive: false }
  );

  // Instant mouse drag-to-pan when zoomed
  lbStage.addEventListener('mousedown', (e) => {
    if (!isOpen || scale <= 1.01) return;
    if (e.target !== lbImage && e.target !== lbStage) return;
    isMouseDragging = true;
    didDrag = false;
    mouseStartX = e.clientX - translateX;
    mouseStartY = e.clientY - translateY;
    lightbox.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!isMouseDragging) return;
    const nextX = e.clientX - mouseStartX;
    const nextY = e.clientY - mouseStartY;
    if (Math.hypot(nextX - translateX, nextY - translateY) > 3) {
      didDrag = true;
    }
    translateX = nextX;
    translateY = nextY;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (!isMouseDragging) return;
    isMouseDragging = false;
    lightbox.classList.remove('is-dragging');
    if (didDrag) {
      setTimeout(() => {
        didDrag = false;
      }, 60);
    }
  });

  // Mobile Touch Drag Panning & 2-Finger Pinch-to-Zoom
  const getTouchDistance = (t1, t2) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  lbStage.addEventListener(
    'touchstart',
    (e) => {
      if (!isOpen) return;

      if (e.touches.length === 2) {
        e.preventDefault();
        isPinching = true;
        isTouchPanning = false;
        didDrag = true;
        const [t1, t2] = e.touches;
        pinchStartDist = getTouchDistance(t1, t2) || 1;
        pinchStartScale = scale;
        pinchMidStartX = (t1.clientX + t2.clientX) / 2;
        pinchMidStartY = (t1.clientY + t2.clientY) / 2;
        pinchStartTx = translateX;
        pinchStartTy = translateY;
        lightbox.classList.add('is-dragging');
        return;
      }

      if (e.touches.length === 1) {
        const touch = e.touches[0];

        // Double-tap on image toggles 2.2x zoom <-> Fit
        if (e.target === lbImage) {
          const now = Date.now();
          if (now - lastTapTime < 280) {
            e.preventDefault();
            lastTapTime = 0;
            setZoom(scale > 1.05 ? 1 : 2.2);
            return;
          }
          lastTapTime = now;
        }

        // Start 1-finger touch drag pan whenever zoomed in
        if (scale > 1.01) {
          e.preventDefault();
          isTouchPanning = true;
          didDrag = false;
          touchStartX = touch.clientX - translateX;
          touchStartY = touch.clientY - translateY;
          lightbox.classList.add('is-dragging');
        }
      }
    },
    { passive: false }
  );

  lbStage.addEventListener(
    'touchmove',
    (e) => {
      if (!isOpen) return;

      if (isPinching && e.touches.length === 2) {
        e.preventDefault();
        const [t1, t2] = e.touches;
        const dist = getTouchDistance(t1, t2);
        const ratio = dist / pinchStartDist;
        scale = Math.min(4, Math.max(1, pinchStartScale * ratio));

        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        if (scale > 1.01) {
          translateX = pinchStartTx + (midX - pinchMidStartX);
          translateY = pinchStartTy + (midY - pinchMidStartY);
        } else {
          translateX = 0;
          translateY = 0;
        }
        applyTransform();
        return;
      }

      if (isTouchPanning && e.touches.length === 1 && scale > 1.01) {
        e.preventDefault();
        const touch = e.touches[0];
        const nextX = touch.clientX - touchStartX;
        const nextY = touch.clientY - touchStartY;
        if (Math.hypot(nextX - translateX, nextY - translateY) > 4) {
          didDrag = true;
        }
        translateX = nextX;
        translateY = nextY;
        applyTransform();
      }
    },
    { passive: false }
  );

  const handleTouchEnd = (e) => {
    if (!isOpen) return;

    if (e.touches.length === 1 && isPinching) {
      // Smooth handoff from 2-finger pinch to 1-finger pan
      isPinching = false;
      if (scale > 1.01) {
        const touch = e.touches[0];
        isTouchPanning = true;
        touchStartX = touch.clientX - translateX;
        touchStartY = touch.clientY - translateY;
      }
      return;
    }

    if (e.touches.length === 0) {
      isPinching = false;
      isTouchPanning = false;
      lightbox.classList.remove('is-dragging');
      if (didDrag) {
        setTimeout(() => {
          didDrag = false;
        }, 80);
      }
    }
  };

  lbStage.addEventListener('touchend', handleTouchEnd);
  lbStage.addEventListener('touchcancel', handleTouchEnd);

  lbPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });

  lbNext.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });

  lbZoomIn.addEventListener('click', (e) => {
    e.stopPropagation();
    setZoom(scale + 0.5);
  });

  lbZoomOut.addEventListener('click', (e) => {
    e.stopPropagation();
    setZoom(scale - 0.5);
  });

  lbZoomReset.addEventListener('click', (e) => {
    e.stopPropagation();
    resetZoom();
  });

  lbClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  /* =========================================================
     5. AI VIDEO & AI APP HOVER AUTOPLAY + SOUND-ON LOOP MODAL
     ========================================================= */
  const videoModal = document.getElementById('videoModal');
  const videoBackdrop = document.getElementById('videoModalBackdrop');
  const vmClose = document.getElementById('vmClose');
  const vmCategory = document.getElementById('vmCategory');
  const vmTitle = document.getElementById('vmTitle');
  const vmDesc = document.getElementById('vmDesc');
  const vmPlayer = document.getElementById('vmPlayer');

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const videoTriggers = Array.from(
    document.querySelectorAll('.video-card, .app-media.is-video')
  );

  const stopCardPreview = (trigger) => {
    const mediaBox = trigger.classList.contains('video-card')
      ? trigger.querySelector('.video-thumb')
      : trigger;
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

  const startCardPreview = (trigger) => {
    const src = trigger.dataset.video;
    if (!src) return;
    const mediaBox = trigger.classList.contains('video-card')
      ? trigger.querySelector('.video-thumb')
      : trigger;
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

  const openVideoModal = (el) => {
    if (isOpen) closeLightbox();
    stopCardPreview(el);

    vmCategory.textContent = el.dataset.category || 'Showcase';
    vmTitle.textContent = el.dataset.title || '';
    vmDesc.textContent = el.dataset.desc || '';
    vmPlayer.poster = el.dataset.poster || '';
    vmPlayer.src = el.dataset.video || '';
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
    // Desktop hover autoplay (muted) & stop on mouseleave
    if (!isCoarsePointer) {
      // For app cards, listen on the whole .app-card or .app-media so hovering feels natural
      const hoverTarget = card.classList.contains('app-media')
        ? card.closest('.app-card') || card
        : card;

      hoverTarget.addEventListener('mouseenter', () => {
        if (videoModal.classList.contains('is-open')) return;
        startCardPreview(card);
      });

      hoverTarget.addEventListener('mouseleave', () => {
        stopCardPreview(card);
      });
    }

    // Click plays in theater modal with sound ON in loop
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

  /* =========================================================
     6. GLOBAL KEYBOARD SHORTCUTS
     ========================================================= */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (videoModal.classList.contains('is-open')) {
        closeVideoModal();
      } else if (isOpen) {
        closeLightbox();
      }
    } else if (isOpen && e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
    } else if (isOpen && e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
    }
  });
})();
