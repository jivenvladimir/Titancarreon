(() => {
  const query = new URLSearchParams(location.search);
  const themeFromPath = location.pathname.includes('design-2') ? 'cinematic' : location.pathname.includes('design-3') ? 'video' : location.pathname.includes('design-4') ? 'hybrid' : 'editorial';
  const activeTheme = ['editorial', 'cinematic', 'video', 'hybrid'].includes(query.get('theme')) ? query.get('theme') : themeFromPath;
  const categories = [
    {
      label: 'Photography',
      services: [
        ['Essential', '4 hr', '$99 AUD', 'Special moments captured with elegance for intimate celebrations.', 'https://www.titancarreon.com/booking-calendar/essential'],
        ['Classic', '9 hr', '$699 AUD', 'Editorial portraits and candid moments across the essential chapters of the day.', 'https://www.titancarreon.com/booking-calendar/classic'],
        ['Heirloom', '12 hr', '$299 AUD', 'Timeless portraits and elegant storytelling with a warm, natural touch.', 'https://www.titancarreon.com/booking-calendar/heirloom']
      ]
    },
    {
      label: 'Cinematography',
      services: [
        ['Essential', '4 hr', '$99 AUD', 'Cinematic storytelling for intimate weddings and events.', 'https://www.titancarreon.com/booking-calendar/essential-3'],
        ['Classic', '9 hr', '$99 AUD', 'Full-day storytelling shaped with warmth and intention.', 'https://www.titancarreon.com/booking-calendar/classic-1'],
        ['Heirloom', '12 hr', '$99 AUD', 'A legacy film preserved with quiet luxury.', 'https://www.titancarreon.com/booking-calendar/heirloom-1']
      ]
    },
    {
      label: 'Photo + Film',
      services: [
        ['Essential', '5 hr', '$169 AUD', 'A considered blend of guided artistry and honest emotion.', 'https://www.titancarreon.com/booking-calendar/essential-4'],
        ['Classic', '8 hr', '$289 AUD', 'Timeless photography and cinematography in one refined collection.', 'https://www.titancarreon.com/booking-calendar/classic-2'],
        ['Heirloom', '10 hr', '$699 AUD', 'A cinematic heirloom crafted to be treasured for generations.', 'https://www.titancarreon.com/booking-calendar/heirloom-3']
      ]
    },
    {
      label: 'Cultural Weddings',
      services: [
        ['Heirloom + SDE', '12 hr', '$333 AUD', 'Extended coverage with a same-day edit for a cinematic celebration.', 'https://www.titancarreon.com/booking-calendar/heirloom-sde'],
        ['Legacy Collection', '12 hr', '$399 AUD', 'Crafted for cultural weddings with depth, meaning, and intention.', 'https://www.titancarreon.com/booking-calendar/legacy-collection'],
        ['Dynasty Collection', '12 hr', '$599 AUD', 'An unlimited, ultra-premium luxury wedding experience.', 'https://www.titancarreon.com/booking-calendar/dynasty-collection']
      ]
    }
  ];

  document.querySelectorAll('[data-service-explorer]').forEach((explorer, explorerIndex) => {
    const tabs = document.createElement('div');
    tabs.className = 'service-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Choose a wedding service');

    const grid = document.createElement('div');
    grid.className = 'service-grid';
    grid.setAttribute('aria-live', 'polite');

    const render = activeIndex => {
      grid.replaceChildren();
      categories[activeIndex].services.forEach(([name, duration, price, description, bookingUrl], serviceIndex) => {
        const article = document.createElement('article');
        article.className = 'service-card';
        article.style.setProperty('--service-index', serviceIndex);

        const meta = document.createElement('div');
        meta.className = 'service-meta';
        meta.innerHTML = `<span>${duration}</span><span>${price}</span>`;

        const heading = document.createElement('h3');
        heading.textContent = name;
        const copy = document.createElement('p');
        copy.textContent = description;
        const link = document.createElement('a');
        link.className = 'book-link';
        const inquiry = new URLSearchParams({ theme: activeTheme, service: categories[activeIndex].label, package: name, duration, amount: price });
        link.href = `contact.html?${inquiry.toString()}`;
        link.textContent = 'Inquire about this collection →';
        link.setAttribute('aria-label', `Inquire about ${name} ${categories[activeIndex].label}`);

        article.append(meta, heading, copy, link);
        grid.append(article);
      });
    };

    categories.forEach((category, categoryIndex) => {
      const button = document.createElement('button');
      button.className = 'service-tab';
      button.type = 'button';
      button.id = `service-tab-${explorerIndex}-${categoryIndex}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(categoryIndex === 0));
      button.textContent = category.label;
      button.addEventListener('click', () => {
        tabs.querySelectorAll('.service-tab').forEach((tab, index) => tab.setAttribute('aria-selected', String(index === categoryIndex)));
        render(categoryIndex);
      });
      tabs.append(button);
    });

    const priceNote = document.createElement('p');
    priceNote.className = 'service-price-note';
    priceNote.textContent = 'Amounts shown are the current listed prices in AUD. Your selected collection will be added automatically to the inquiry form.';

    explorer.replaceChildren(tabs, grid, priceNote);
    render(0);
  });
})();
