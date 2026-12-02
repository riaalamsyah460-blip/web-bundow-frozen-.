/**
 * ==========================================================================
 * BUNDOW FROZEN FOOD — JAVASCRIPT & ANIMASI INTERAKTIF
 * Praktikum Ujian Akhir — Kelompok 9 VII Fushilat
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. UPDATE TAHUN OTOMATIS DI FOOTER
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. TOGGLE MENU MOBILE & ANIMASI IKON HAMBURGER
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  const closeMenu = () => {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.classList.remove('is-open');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('open');
      navToggle.classList.toggle('is-open');
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // 3. EFEK HEADER SAAT SCROLL & SCROLLSPY NAVIGASI AKTIF
  const header = document.querySelector('.header');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  const sections = document.querySelectorAll('section[id]');

  const onScroll = () => {
    // Tambah bayangan halus di header saat halaman digulir
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }

    // Tandai link navigasi sesuai bagian yang sedang dibaca
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 4. ANIMASI SCROLL REVEAL (ELEMEN MUNCUL HALUS SAAT DIGULIR)
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-anim');

    const revealTargets = document.querySelectorAll(
      '.hero-content, .hero-visual, .section-header, .about-magazine, ' +
      '.standard-hero-card, .standard-item-card, .product-card, ' +
      '.member-card, .review-card, .faq-card, .cta-banner'
    );

    // Beri jeda berurutan (stagger) untuk kartu di dalam grid
    const staggerGroups = ['.products-container', '.team-showcase', '.reviews-grid', '.standards-grid', '.faq-container'];
    staggerGroups.forEach(groupSelector => {
      document.querySelectorAll(groupSelector).forEach(group => {
        const cards = group.querySelectorAll('.standard-item-card, .product-card, .member-card, .review-card, .faq-card');
        cards.forEach((card, index) => {
          card.style.setProperty('--reveal-delay', `${Math.min(index * 70, 280)}ms`);
        });
      });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Reset delay setelah animasi selesai agar hover tetap responsif
          entry.target.addEventListener('transitionend', () => {
            entry.target.style.removeProperty('--reveal-delay');
          }, { once: true });
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px'
    });

    revealTargets.forEach(el => {
      el.classList.add('reveal-item');
      revealObserver.observe(el);
    });
  }

  // 5. ANIMASI ANGKA SUHU (-18°C) SAAT TERLIHAT DI LAYAR
  const tempEl = document.querySelector('.gauge-temp');
  if (tempEl && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const tempObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        let current = 0;
        const target = -18;
        const timer = setInterval(() => {
          current -= 1;
          tempEl.textContent = `${current}°C`;
          if (current <= target) {
            clearInterval(timer);
          }
        }, 35);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    tempObserver.observe(tempEl);
  }

  // 6. FILTER KATEGORI MENU PRODUK DENGAN TRANSISI HALUS
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      productCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const shouldShow = filterVal === 'all' || cat === filterVal;

        if (shouldShow) {
          card.style.display = 'flex';
          card.classList.add('is-filtering-out');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              card.classList.remove('is-filtering-out');
              card.classList.add('is-visible');
            });
          });
        } else {
          card.classList.add('is-filtering-out');
          setTimeout(() => {
            if (card.classList.contains('is-filtering-out')) {
              card.style.display = 'none';
            }
          }, 220);
        }
      });
    });
  });

  // 7. SALIN NOMOR WHATSAPP KE CLIPBOARD
  const copyBtn = document.getElementById('copyBtn');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const phoneNumber = '08892257749';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(phoneNumber);
          showToast('✓ Nomor WhatsApp Bundow disalin ke clipboard!');
        } else {
          showToast('Nomor WhatsApp: ' + phoneNumber);
        }
      } catch (err) {
        showToast('Nomor WhatsApp: ' + phoneNumber);
      }
    });
  }

  // 8. ACCORDION FAQ (Hanya 1 terbuka dalam satu waktu)
  const faqCards = document.querySelectorAll('.faq-card');
  faqCards.forEach(card => {
    card.addEventListener('toggle', () => {
      if (card.open) {
        faqCards.forEach(other => {
          if (other !== card && other.open) {
            other.open = false;
          }
        });
      }
    });
  });
});
