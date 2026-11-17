(() => {
  const themes = {
    editorial: { home: 'design-1-editorial.html', label: 'Editorial concept' },
    cinematic: { home: 'design-2-cinematic.html', label: 'Cinematic concept' },
    video: { home: 'design-3-video.html', label: 'Video concept' },
    hybrid: { home: 'design-4-hybrid.html', label: 'Cinematic editorial concept' }
  };
  const pageParams = new URLSearchParams(location.search);
  const requestedTheme = pageParams.get('theme');
  const theme = themes[requestedTheme] ? requestedTheme : 'editorial';
  document.body.dataset.theme = theme;
  document.querySelectorAll('[data-theme-label]').forEach(node => node.textContent = themes[theme].label);
  document.querySelectorAll('[data-home-link]').forEach(link => link.href = themes[theme].home);
  document.querySelectorAll('[data-page-link]').forEach(link => {
    const page = link.dataset.pageLink;
    link.href = `${page}.html?theme=${theme}`;
  });

  const modal = document.querySelector('.modal');
  if (modal) {
    const player = modal.querySelector('video');
    const close = () => { modal.classList.remove('open'); player.pause(); player.removeAttribute('src'); document.body.style.overflow = ''; };
    document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
      player.src = button.dataset.video;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      player.addEventListener('loadedmetadata', () => { player.currentTime = Number(button.dataset.start || 0); player.play(); }, { once:true });
    }));
    modal.querySelector('.modal-close').addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  document.querySelectorAll('[data-preview-video]').forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    const previewStart = Number(video.dataset.previewStart || 0);
    if (previewStart) {
      const seekToPreview = () => { if (video.currentTime < previewStart) video.currentTime = previewStart; };
      if (video.readyState >= 1) seekToPreview(); else video.addEventListener('loadedmetadata', seekToPreview, { once:true });
      video.addEventListener('timeupdate', () => { if (video.currentTime < previewStart - .3) video.currentTime = previewStart; });
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold:.3 });
    observer.observe(video);
  });

  const resumePreviewVideos = () => document.querySelectorAll('[data-preview-video]').forEach(video => {
    if (document.visibilityState === 'visible' && video.getBoundingClientRect().top < innerHeight && video.getBoundingClientRect().bottom > 0) video.play().catch(() => {});
  });
  window.addEventListener('pageshow', resumePreviewVideos);
  document.addEventListener('visibilitychange', resumePreviewVideos);
  document.addEventListener('touchstart', resumePreviewVideos, { once:true, passive:true });

  const form = document.querySelector('#pageInquiry');
  if (form) {
    const selectedPackage = pageParams.get('package');
    const selectedService = pageParams.get('service');
    const selectedDuration = pageParams.get('duration');
    const selectedAmount = pageParams.get('amount');
    if (selectedPackage) {
      const coverageMap = { 'Photography':'Photography', 'Cinematography':'Cinematography', 'Photo + Film':'Photo + Film', 'Cultural Weddings':'Extended Cultural Wedding' };
      const summary = form.querySelector('[data-selection-summary]');
      summary.hidden = false;
      summary.querySelector('[data-selection-title]').textContent = `${selectedPackage} · ${selectedService || 'Wedding coverage'}`;
      summary.querySelector('[data-selection-meta]').textContent = [selectedDuration, selectedAmount].filter(Boolean).join(' · ');
      form.elements.package.value = selectedPackage;
      form.elements.duration.value = selectedDuration || '';
      form.elements.amount.value = selectedAmount || '';
      if (coverageMap[selectedService]) form.elements.coverage.value = coverageMap[selectedService];
    }
    form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const collection = data.get('package') ? `${data.get('package')} · ${data.get('coverage')}` : data.get('coverage');
    const subject = encodeURIComponent(`Wedding inquiry — ${data.get('names')} — ${collection}`);
    const body = encodeURIComponent(`Names: ${data.get('names')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\nDate: ${data.get('date')}\nLocation: ${data.get('location')}\nCoverage: ${data.get('coverage')}\nCollection: ${data.get('package') || 'Not selected'}\nDuration: ${data.get('duration') || 'Not selected'}\nListed amount: ${data.get('amount') || 'Not selected'}\n\nStory:\n${data.get('story')}`);
    form.querySelector('.status').textContent = 'Opening your email app…';
    location.href = `mailto:hello@titancarreonfilms.com?subject=${subject}&body=${body}`;
    });
  }
})();
