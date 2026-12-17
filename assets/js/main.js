/* ==========================================================================
   CONECTCORP — Motion, Navigation, Meta Pixel Events & Lead Capture Engine
   ========================================================================== */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // CONFIGURAÇÃO DE CAPTURA DE LEADS (OPCIONAL: GOOGLE SHEETS / WEBHOOK)
  // Para salvar todos os leads automaticamente em uma planilha Google Sheets,
  // cole abaixo a URL do seu Google Apps Script (instruções em MANUAL-DE-MARCA.md).
  // Mesmo em branco, o formulário valida, dispara o Meta Pixel (Lead) e abre
  // o WhatsApp com os dados estruturados sem perder nenhum contato.
  // --------------------------------------------------------------------------
  const CONFIG = {
    whatsappNumber: '5569984713784',
    leadWebhookUrl: '', // Ex: 'https://script.google.com/macros/s/SEU_ID/exec'
    brandName: 'CONECTCORP'
  };

  function trackPixel(eventName, params) {
    try {
      if (typeof window.fbq === 'function') {
        if (params) {
          window.fbq('track', eventName, params);
        } else {
          window.fbq('track', eventName);
        }
      }
    } catch (_) {}
  }

  // 1. Scroll Progress Bar & Sticky Header State
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
      progressBar.style.width = pct + '%';
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Drawer
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  if (menuBtn && drawer) {
    function setDrawer(open) {
      drawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    menuBtn.addEventListener('click', function () {
      const isOpen = drawer.classList.contains('is-open');
      setDrawer(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawer(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    });
  }

  // 3. Scroll Reveal Animations (IntersectionObserver)
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // 4. Smooth Animated Counters ([data-count])
  const countEls = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && countEls.length) {
    const countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          const prefix = el.getAttribute('data-prefix') || '';
          const suffix = el.getAttribute('data-suffix') || '';
          if (isNaN(target)) return;

          const duration = 1200;
          const start = performance.now();
          function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = prefix + val + suffix;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );
    countEls.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  // 5. Infinite Client Marquee Auto-Duplication
  const marqueeTrack = document.getElementById('clients-marquee-track');
  if (marqueeTrack) {
    const clone = marqueeTrack.cloneNode(true);
    clone.removeAttribute('id');
    clone.setAttribute('aria-hidden', 'true');
    marqueeTrack.parentElement.appendChild(clone);
  }

  // 6. Smart Offer Selector Buttons ([data-select-offer])
  document.querySelectorAll('[data-select-offer]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const offer = btn.getAttribute('data-select-offer');
      const select = document.getElementById('lead-service');
      if (select && offer) {
        for (let i = 0; i < select.options.length; i++) {
          if (select.options[i].value === offer) {
            select.selectedIndex = i;
            break;
          }
        }
      }
      trackPixel('ViewContent', {
        content_name: offer,
        content_category: document.body.getAttribute('data-brand-unit') || 'CONECTCORP'
      });
    });
  });

  // 7. Phone Input Mask (Brazil)
  document.querySelectorAll('input[type="tel"]').forEach(function (input) {
    input.addEventListener('input', function (e) {
      let digits = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (digits.length > 6) {
        digits = '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
      } else if (digits.length > 2) {
        digits = '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
      }
      e.target.value = digits;
    });
  });

  // 8. Qualification Form -> Pixel Lead + Optional Sheet Webhook + WhatsApp
  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const unit = form.getAttribute('data-lead-form') || 'CONECTCORP';
      const nome = (form.querySelector('[name="nome"]')?.value || '').trim();
      const empresa = (form.querySelector('[name="empresa"]')?.value || '').trim();
      const email = (form.querySelector('[name="email"]')?.value || '').trim();
      const celular = (form.querySelector('[name="celular"]')?.value || '').trim();
      const servico = (form.querySelector('[name="servico"]')?.value || '').trim();
      const desafio = (form.querySelector('[name="desafio"]')?.value || '').trim();
      const statusEl = form.querySelector('.form-status');

      if (!nome || !celular) {
        if (statusEl) {
          statusEl.textContent = 'Preencha seu nome e WhatsApp para iniciarmos o atendimento.';
          statusEl.style.color = '#F87171';
        }
        return;
      }

      const payload = {
        timestamp: new Date().toISOString(),
        unidade: unit,
        pagina: window.location.href,
        nome: nome,
        empresa: empresa,
        email: email,
        celular: celular,
        servico: servico,
        desafio: desafio
      };

      // Dispara Meta Pixel Lead + Contact (garante marcação mesmo se o usuário fechar o WhatsApp)
      trackPixel('Lead', {
        content_name: servico || unit,
        content_category: unit
      });
      trackPixel('Contact', {
        content_name: unit
      });

      // Salva em webhook externo se configurado (Google Sheets / CRM / Formspree)
      if (CONFIG.leadWebhookUrl) {
        try {
          fetch(CONFIG.leadWebhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            keepalive: true
          }).catch(function () {});
        } catch (_) {}
      }

      // Monta mensagem executiva estruturada para WhatsApp
      const lines = [
        'Olá, Aldo! Vim pelo site da *' + unit + '*.',
        '',
        '*Nome:* ' + nome,
        empresa ? '*Empresa:* ' + empresa : null,
        email ? '*E-mail:* ' + email : null,
        '*WhatsApp:* ' + celular,
        servico ? '*Interesse:* ' + servico : null,
        desafio ? '*Cenário atual:* ' + desafio : null
      ].filter(Boolean);

      const waUrl =
        'https://wa.me/' +
        CONFIG.whatsappNumber +
        '?text=' +
        encodeURIComponent(lines.join('\n'));

      if (statusEl) {
        statusEl.textContent = 'Dados registrados. Redirecionando para o WhatsApp da CONECTCORP...';
        statusEl.style.color = '#34D399';
      }

      // Pequeno delay para garantir envio do evento do Meta Pixel antes da navegação
      setTimeout(function () {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }, 220);
    });
  });

  // 9. Track Direct WhatsApp & Calendar Clicks with Meta Pixel
  document.querySelectorAll('a[href*="wa.me"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackPixel('Contact', {
        content_name: link.getAttribute('data-track-label') || 'WhatsApp Direct',
        content_category: document.body.getAttribute('data-brand-unit') || 'CONECTCORP'
      });
    });
  });

  document.querySelectorAll('a[href*="calendar.app.google"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackPixel('Schedule', {
        content_name: 'Google Calendar Reunião Estratégica',
        content_category: document.body.getAttribute('data-brand-unit') || 'CONECTCORP'
      });
    });
  });
})();
