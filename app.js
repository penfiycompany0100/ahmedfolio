(() => {
  const root = document.documentElement;
  const langButton = document.querySelector('.lang-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.desktop-nav');
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const savedLang = localStorage.getItem('ah-lang');

  function setLanguage(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en][data-ar]').forEach((node) => {
      const value = node.dataset[lang];
      if (value !== undefined) node.innerHTML = value;
    });
    document.title = lang === 'ar'
      ? 'أحمد عبد الحليم — مصمم جرافيك أول'
      : 'Ahmed Abdelhalim — Senior Graphic Designer';
    document.querySelector('meta[name="description"]').content = lang === 'ar'
      ? 'أحمد عبد الحليم — مصمم جرافيك أول يصمم هويات بصرية وتجارب رقمية لافتة.'
      : 'Ahmed Abdelhalim — Senior Graphic Designer shaping bold visual identities and digital experiences.';
    langButton.querySelector('.lang-label').textContent = lang === 'ar' ? 'EN' : 'عربي';
    langButton.lastElementChild.textContent = lang === 'ar' ? 'عربي' : 'EN';
    langButton.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    menuButton.setAttribute('aria-label', lang === 'ar' ? 'فتح القائمة' : 'Open menu');
    localStorage.setItem('ah-lang', lang);
    window.dispatchEvent(new CustomEvent('portfolio:language', { detail: lang }));
  }

  /* Dark theme only */
  root.dataset.theme = 'dark';
  document.querySelector('meta[name="theme-color"]').content = '#050a1b';
  localStorage.removeItem('ah-theme');

  setLanguage(savedLang === 'ar' ? 'ar' : 'en');
  langButton.addEventListener('click', () => setLanguage(root.lang === 'en' ? 'ar' : 'en'));
  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('open')) return;
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
      header.classList.toggle('scrolled', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && motionOK) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    reveals.forEach((item) => observer.observe(item));
  } else reveals.forEach((item) => item.classList.add('is-visible'));

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('.desktop-nav a').forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-38% 0px -54% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  if (motionOK && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        element.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
      });
      element.addEventListener('pointerleave', () => { element.style.transform = ''; });
    });
  }
})();

const projectGallery = (prefix, count) => Array.from({ length: count }, (_, i) => `assets/projects/${prefix}-${String(i + 1).padStart(2, '0')}.webp`);
const projectData = {
  'arch-code': { fullImage: 'assets/projects/arch-code-board.webp', name: 'Arch Code Engineering', ar: 'Arch Code Engineering — هوية هندسية ولافتات' },
  'zyara-travel': { fullImage: 'assets/projects/zyara-travel-board.webp', name: 'Zyara Travel', ar: 'Zyara Travel — نظام هوية بصرية للسفر' },
  'grand-deep': { fullImage: 'assets/projects/grand-deep-board.webp', name: 'Grand Deep Fashion', ar: 'Grand Deep Fashion — هوية أزياء' },
  'zirox': { fullImage: 'assets/projects/zirox-board.webp', name: 'Zirox', ar: 'Zirox — تطبيقات هوية العلامة' },
  'ayed-academy': { fullImage: 'assets/projects/ayed-academy-board.webp', name: 'Ayed Academy', ar: 'Ayed Academy — تصميم تعليمي وتحريري' },
  'frank': { fullImage: 'assets/projects/frank-cover.webp', name: 'Frank', ar: 'Frank — الصورة الطولية للهوية' },
  'bright-smile': { fullImage: 'assets/projects/bright-smile-board.webp', name: 'Bright Smile Dental Clinic', ar: 'Bright Smile — تصاميم سوشيال ميديا لعيادة أسنان' },
  'bk': { fullImage: 'assets/projects/bk-05.webp', images: projectGallery('bk', 9), name: 'Burger House', ar: 'Burger House — تصاميم سوشيال ميديا لمطعم برجر' },
  'gora': { fullImage: 'assets/projects/gora-09.webp', images: projectGallery('gora', 12), name: 'Gora Valley', ar: 'Gora Valley — تصاميم سوشيال ميديا للعقارات' },
  'pyramids': { fullImage: 'assets/projects/pyramids-03.webp', images: projectGallery('pyramids', 13), name: 'Pyramids for Shoes', ar: 'Pyramids for Shoes — تصاميم سوشيال ميديا للأحذية' },
  'flylive': { fullImage: 'assets/projects/flylive-01.webp', images: projectGallery('flylive', 35), name: 'Fly Live Travel App', ar: 'Fly Live — تصاميم سوشيال ميديا لتطبيق سفر' },
  'anouq': { fullImage: 'assets/projects/anouq-01.webp', images: projectGallery('anouq', 6), name: 'Anouq', ar: 'أنوق — تصاميم سوشيال ميديا لمنصة تجارة إلكترونية' },
  'education': { fullImage: 'assets/projects/education-01.webp', images: projectGallery('education', 8), name: 'Education Platform', ar: 'منصة تعليمية — تصاميم سوشيال ميديا' },
  'alfarismore': { fullImage: 'assets/projects/alfarismore-01.webp', images: projectGallery('alfarismore', 14), name: 'Alfaris More', ar: 'Alfaris More — تصاميم سوشيال ميديا للإلكترونيات' }
};
const imageLightbox = document.getElementById('imageLightbox');
if (imageLightbox) {
  const lightboxGallery = imageLightbox.querySelector('.image-lightbox-gallery');
  const lightboxClose = imageLightbox.querySelector('.image-lightbox-close');
  const lightboxPrev = imageLightbox.querySelector('.lightbox-prev');
  const lightboxNext = imageLightbox.querySelector('.lightbox-next');
  const lightboxCurrent = imageLightbox.querySelector('.lightbox-current');
  const lightboxTotal = imageLightbox.querySelector('.lightbox-total');
  const order = Object.keys(projectData);
  let activeProject = null;
  let activeCard = null;
  let activeIndex = 0;
  let activeImages = [];

  function updateLightboxLabels() {
    const arabic = document.documentElement.lang === 'ar';
    lightboxClose.setAttribute('aria-label', arabic ? 'إغلاق صور المشروع' : 'Close project images');
    imageLightbox.setAttribute('aria-label', arabic ? 'صور المشروع بملء الشاشة' : 'Full-screen project images');
    if (lightboxPrev) lightboxPrev.setAttribute('aria-label', arabic ? 'المشروع السابق' : 'Previous project');
    if (lightboxNext) lightboxNext.setAttribute('aria-label', arabic ? 'المشروع التالي' : 'Next project');
    if (!lightboxGallery || !activeProject) return;
    lightboxGallery.querySelectorAll('img').forEach((img, i) => {
      img.alt = arabic
        ? `${activeProject.ar} — صورة ${i + 1} من ${activeImages.length}`
        : `${activeProject.name} — image ${i + 1} of ${activeImages.length}`;
    });
  }

  function showProject(index) {
    if (!lightboxGallery) return;
    activeIndex = (index + order.length) % order.length;
    activeProject = projectData[order[activeIndex]];
    if (!activeProject) return;
    activeImages = Array.isArray(activeProject.images) && activeProject.images.length ? activeProject.images : [activeProject.fullImage];
    lightboxGallery.replaceChildren(...activeImages.map((src, i) => {
      const img = document.createElement('img');
      img.className = 'image-lightbox-image';
      img.src = src;
      img.decoding = 'async';
      img.loading = i === 0 ? 'eager' : 'lazy';
      return img;
    }));
    if (lightboxCurrent) lightboxCurrent.textContent = String(activeIndex + 1);
    if (lightboxTotal) lightboxTotal.textContent = String(order.length);
    updateLightboxLabels();
    imageLightbox.scrollTop = 0;
  }

  document.querySelectorAll('.portfolio-card').forEach((card) => card.addEventListener('click', () => {
    const index = order.indexOf(card.dataset.project);
    if (index < 0) return;
    activeCard = card;
    showProject(index);
    imageLightbox.showModal();
    lightboxClose.focus();
  }));
  lightboxPrev?.addEventListener('click', () => showProject(activeIndex - 1));
  lightboxNext?.addEventListener('click', () => showProject(activeIndex + 1));
  imageLightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); showProject(activeIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); showProject(activeIndex - 1); }
  });
  lightboxClose.addEventListener('click', () => imageLightbox.close());
  imageLightbox.addEventListener('click', (event) => {
    if (event.target === imageLightbox) imageLightbox.close();
  });
  imageLightbox.addEventListener('close', () => activeCard?.focus());
  window.addEventListener('portfolio:language', updateLightboxLabels);
}

/* Animated background: drifting particles and links */
(() => {
  const canvas = document.querySelector('.bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, particles = [], raf = 0;
  const pointer = { x: -9999, y: -9999 };
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(26, Math.min(80, Math.round((w * h) / 24000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: 0.8 + Math.random() * 1.9, a: 0.25 + Math.random() * 0.5
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const near = dx * dx + dy * dy < 20000;
      if (near) { p.x += dx * 0.0014; p.y += dy * 0.0014; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(145,188,255,${near ? Math.min(1, p.a + 0.25) : p.a})`;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const ddx = p.x - q.x, ddy = p.y - q.y;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < 14000) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(80,140,255,${0.14 * (1 - d2 / 14000)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  resize();
  if (reduced) draw(); else loop();
  window.addEventListener('resize', () => { resize(); if (reduced) draw(); });
  window.addEventListener('pointermove', (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (reduced) return;
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
    else if (!document.hidden && !raf) loop();
  });
})();

/* Back-to-top floating button */
(() => {
  const button = document.querySelector('.to-top');
  if (!button) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;
  const update = () => {
    button.classList.toggle('show', window.scrollY > 480);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
  update();
})();

/* Cursor glow (desktop pointer only) */
(() => {
  const glow = document.querySelector('.cursor-glow');
  if (!glow) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y, running = false;
  function loop() {
    cx += (x - cx) * 0.12;
    cy += (y - cy) * 0.12;
    glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    if (Math.abs(x - cx) > 0.5 || Math.abs(y - cy) > 0.5) requestAnimationFrame(loop);
    else running = false;
  }
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    x = event.clientX; y = event.clientY;
    glow.classList.add('on');
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
})();

/* Content protection: block copy, right click, drag, save and print shortcuts */
(() => {
  const editable = (target) => !!(target && target.closest && target.closest('input, textarea, select, [contenteditable], .adm-in'));
  document.addEventListener('contextmenu', (event) => {
    if (!editable(event.target)) event.preventDefault();
  });
  document.addEventListener('dragstart', (event) => event.preventDefault());
  document.addEventListener('selectstart', (event) => {
    if (!editable(event.target)) event.preventDefault();
  });
  ['copy', 'cut'].forEach((type) => {
    document.addEventListener(type, (event) => {
      if (editable(event.target)) return;
      event.preventDefault();
      if (event.clipboardData) event.clipboardData.setData('text/plain', '© Ahmed Abdelhalim — all rights reserved.');
    });
  });
  document.addEventListener('keydown', (event) => {
    const key = (event.key || '').toLowerCase();
    const mod = event.ctrlKey || event.metaKey;
    const blocked = key === 'f12'
      || (mod && event.shiftKey && ['i', 'j', 'c'].includes(key))
      || (mod && ['s', 'u', 'p'].includes(key));
    if (!blocked || editable(event.target)) return;
    event.preventDefault();
  });
})();
