(() => {
  const page = location.pathname.split('/').pop() || 'index.html';
  const plans = {
    'index.html': [
      ['.intro > *', 'up', 90],
      ['footer > *', 'up', 90]
    ],
    'design-1-editorial.html': [
      ['.statement > div', 'left', 0],
      ['.statement blockquote', 'right', 0],
      ['.section-head > *', 'up', 80],
      ['.film', 'group-media', 130],
      ['.process > *', 'up', 100],
      ['.service-tab', 'up', 55],
      ['.service-card', 'up', 100],
      ['.contact > *', 'up', 120],
      ['footer > *', 'up', 70]
    ],
    'design-2-cinematic.html': [
      ['.manifesto > *', 'up', 120],
      ['.features-head > *', 'up', 80],
      ['.feature', 'group-media', 100],
      ['.reel-grid > *', 'up', 110],
      ['.booking-head > *', 'up', 100],
      ['.service-tab', 'up', 55],
      ['.service-card', 'up', 100],
      ['.inquiry > *', 'up', 120],
      ['footer > *', 'up', 70]
    ],
    'design-3-video.html': [
      ['.service-tab', 'up', 55],
      ['.service-card', 'up', 95],
      ['.contact form .field', 'up', 65],
      ['.contact form .submit', 'up', 80],
      ['.contact-meta > *', 'up', 60]
    ],
    'design-4-hybrid.html': [
      ['.hybrid-intro > *', 'up', 120],
      ['.section-head > *', 'up', 90],
      ['.hybrid-film', 'group-media', 120],
      ['.principles-head > *', 'up', 110],
      ['.principle', 'up', 100],
      ['.service-tab', 'up', 55],
      ['.service-card', 'up', 100],
      ['.hybrid-inquiry > *', 'up', 130],
      ['.inquiry-form .field', 'up', 55],
      ['.inquiry-form .submit', 'up', 70],
      ['footer > *', 'up', 70]
    ],
    'gallery.html': [
      ['.page-hero > *', 'up', 110],
      ['.section-title > *', 'up', 80],
      ['.gallery-item', 'group-media', 130],
      ['.photo-journal-head > *', 'up', 100],
      ['.photo-frame', 'group-media', 120],
      ['.page-footer > *', 'up', 70]
    ],
    'services.html': [
      ['.page-hero > *', 'up', 110],
      ['.section-title > *', 'up', 80],
      ['.service-tab', 'up', 55],
      ['.service-card', 'up', 100],
      ['.page-footer > *', 'up', 70]
    ],
    'contact.html': [
      ['.page-hero > *', 'up', 110],
      ['.contact-layout > *', 'up', 130],
      ['.inquiry-form .field', 'up', 55],
      ['.inquiry-form .submit', 'up', 70],
      ['.page-footer > *', 'up', 70]
    ],
    'privacy-policy.html': [
      ['.legal-hero > *', 'up', 100],
      ['.legal-nav', 'left', 0],
      ['.legal-content article > section', 'up', 80],
      ['footer > *', 'up', 70]
    ]
  };

  const registered = new Set();
  (plans[page] || []).forEach(([selector, reveal, step]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (registered.has(element)) return;
      registered.add(element);
      element.classList.add('scroll-reveal');
      element.dataset.reveal = reveal === 'group-media' ? 'up' : reveal;
      if (reveal === 'group-media') {
        const media = element.matches('.photo-frame') ? element.querySelector('img') : element.querySelector('.film-media,.feature-media,.gallery-media');
        if (media) media.classList.add('scroll-media-child');
      }
      element.style.setProperty('--reveal-delay', `${Math.min(index * step, 300)}ms`);
    });
  });

  if (!registered.size) return;
  document.documentElement.classList.add('motion-ready');

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    registered.forEach(element => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .12 });

  registered.forEach(element => observer.observe(element));
})();
