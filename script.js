document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const header = document.getElementById('header');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    // Header and mobile navigation
    const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 20);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const setMenu = (open) => {
        if (!hamburger || !navLinks) return;
        navLinks.classList.toggle('open', open);
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };

    hamburger?.addEventListener('click', () => {
        setMenu(hamburger.getAttribute('aria-expanded') !== 'true');
    });

    navLinks?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenu(false);
    });

    // FAQ accordion
    document.querySelectorAll('.faq-question').forEach((button) => {
        button.addEventListener('click', () => {
            const item = button.closest('.faq-item');
            const willOpen = !item?.classList.contains('open');

            document.querySelectorAll('.faq-item.open').forEach((openItem) => {
                openItem.classList.remove('open');
                openItem.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
            });

            if (item && willOpen) {
                item.classList.add('open');
                button.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // Gallery filters
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            filterButtons.forEach((item) => {
                item.classList.remove('active');
                item.setAttribute('aria-selected', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-selected', 'true');

            galleryItems.forEach((item) => {
                item.classList.toggle('is-hidden', filter !== 'todos' && item.dataset.category !== filter);
            });
        });
    });

    // Gallery lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCat = document.getElementById('lightboxCat');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const closeLightboxButton = document.getElementById('lightboxClose');
    const previousButton = document.getElementById('lightboxPrev');
    const nextButton = document.getElementById('lightboxNext');
    let visibleGalleryItems = galleryItems;
    let activeGalleryIndex = 0;
    let touchStartX = 0;

    const refreshVisibleItems = () => galleryItems.filter((item) => !item.classList.contains('is-hidden'));

    const showGalleryItem = (index) => {
        if (!lightbox || !lightboxImg) return;
        visibleGalleryItems = refreshVisibleItems();
        if (!visibleGalleryItems.length) return;

        activeGalleryIndex = (index + visibleGalleryItems.length) % visibleGalleryItems.length;
        const item = visibleGalleryItems[activeGalleryIndex];
        const image = item.querySelector('img');
        if (!image) return;

        lightboxImg.src = image.src;
        lightboxImg.alt = image.alt;
        if (lightboxCat) lightboxCat.textContent = item.querySelector('.gallery-cat')?.textContent || '';
        if (lightboxTitle) lightboxTitle.textContent = item.dataset.title || '';
        if (lightboxDesc) lightboxDesc.textContent = item.dataset.desc || '';
    };

    const openLightbox = (item) => {
        if (!lightbox) return;
        visibleGalleryItems = refreshVisibleItems();
        activeGalleryIndex = Math.max(0, visibleGalleryItems.indexOf(item));
        showGalleryItem(activeGalleryIndex);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeLightboxButton?.focus();
    };

    const closeLightbox = () => {
        if (!lightbox) return;
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => openLightbox(item));
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openLightbox(item);
            }
        });
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
    });

    closeLightboxButton?.addEventListener('click', closeLightbox);
    previousButton?.addEventListener('click', () => showGalleryItem(activeGalleryIndex - 1));
    nextButton?.addEventListener('click', () => showGalleryItem(activeGalleryIndex + 1));

    lightbox?.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });
    lightbox?.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    lightbox?.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) > 50) showGalleryItem(activeGalleryIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });

    document.addEventListener('keydown', (event) => {
        if (!lightbox?.classList.contains('open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') showGalleryItem(activeGalleryIndex - 1);
        if (event.key === 'ArrowRight') showGalleryItem(activeGalleryIndex + 1);
    });

    // Animated counters
    const counters = document.querySelectorAll('.stat-number');
    const animateCounter = (counter) => {
        const target = Number(counter.dataset.target);
        if (!target) return;
        const suffix = counter.textContent.includes('%') ? '%' : '+';
        const duration = 1100;
        const start = performance.now();

        const update = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = `${Math.floor(target * eased)}${suffix}`;
            if (progress < 1) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
    };

    if ('IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach((counter) => counterObserver.observe(counter));
    }

    // Contact form sent to WhatsApp
    const contactForm = document.getElementById('contactForm');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    let toastTimer;

    const showToast = (message, isError = false) => {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.classList.toggle('error', isError);
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
    };

    const phoneInput = document.getElementById('telefone');
    phoneInput?.addEventListener('input', () => {
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        let formatted = digits;
        if (digits.length > 2) formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length > 7) formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        phoneInput.value = formatted;
    });

    const dateInput = document.getElementById('dataEvento');
    if (dateInput) {
        const today = new Date();
        const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
            .toISOString()
            .split('T')[0];
        dateInput.min = localToday;
    }

    contactForm?.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = document.getElementById('nome');
        const phone = document.getElementById('telefone');
        const type = document.getElementById('tipo');
        const date = document.getElementById('dataEvento');
        const location = document.getElementById('local');
        const details = document.getElementById('mensagem');
        const fields = [name, phone, type, date];

        fields.forEach((field) => field?.classList.remove('invalid'));
        const missing = fields.filter((field) => !field?.value.trim());
        if (missing.length) {
            missing.forEach((field) => field?.classList.add('invalid'));
            missing[0]?.focus();
            showToast('Preencha todos os campos obrigatórios.', true);
            return;
        }

        const formattedDate = date.value
            ? new Date(`${date.value}T12:00:00`).toLocaleDateString('pt-BR')
            : '';

        const message = [
            'Olá! Gostaria de solicitar um orçamento.',
            '',
            `*Nome:* ${name.value.trim()}`,
            `*Telefone:* ${phone.value.trim()}`,
            `*Tipo de evento:* ${type.value}`,
            `*Data prevista:* ${formattedDate}`,
            `*Local:* ${location?.value.trim() || 'Não informado'}`,
            `*Detalhes:* ${details?.value.trim() || 'Não informado'}`
        ].join('\n');

        showToast('Abrindo o WhatsApp com sua mensagem...');
        window.open(`https://wa.me/5579999999999?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    });

});