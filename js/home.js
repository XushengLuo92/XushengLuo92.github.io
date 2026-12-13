(() => {
  const nav = document.querySelector('#site-nav');
  const mobile = window.matchMedia('(max-width: 780px)');

  // Fragment links may point inside one or more collapsed sections.
  function openDisclosures(hash) {
    const target = document.getElementById(hash.slice(1));
    for (let item = target?.closest('details'); item; item = item.parentElement.closest('details')) {
      item.open = true;
    }
    return target;
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) openDisclosures(link.hash);
  });
  function followFragment() {
    openDisclosures(location.hash)?.scrollIntoView();
  }
  window.addEventListener('hashchange', followFragment);

  const navLinks = [...nav.querySelectorAll('a')];
  function updateCurrentSection() {
    const headerBottom = mobile.matches ? nav.offsetHeight : 0;
    let current = navLinks[0];
    for (const link of navLinks) {
      const section = document.getElementById(link.hash.slice(1));
      if (section.getBoundingClientRect().top <= headerBottom + 32) current = link;
    }
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', updateCurrentSection, { passive: true });
  window.addEventListener('resize', updateCurrentSection);
  document.addEventListener('toggle', updateCurrentSection, true);

  if (document.querySelector('.publication-list')) {
    const papers = [...document.querySelectorAll('.publication')];
    const tabs = [...document.querySelectorAll('.filter-tab')];
    const search = document.querySelector('#paper-search');
    const allButton = document.querySelector('.all-papers');
    const count = document.querySelector('#results-count');
    const recentPapers = papers.slice(0, 3);
    let filter = 'recent';
    // Search the complete archive, including authors, venues, and years.
    const searchable = new Map(papers.map(paper => [paper, paper.textContent.toLowerCase().replace(/\s+/g, ' ')]));
    function applyFilter() {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      for (const paper of papers) {
        const inSelection = filter === 'all' || (filter === 'recent' ? recentPapers.includes(paper) : paper.dataset.selected === 'true');
        const matches = query ? query.split(/\s+/).every(word => searchable.get(paper).includes(word)) : inSelection;
        paper.hidden = !matches;
        if (matches) visible++;
        else paper.querySelector('video')?.pause();
      }
      for (const tab of tabs) {
        const active = tab.dataset.filter === (query ? 'all' : filter);
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      }
      count.textContent = `${visible} of ${papers.length} papers`;
      document.querySelector('.no-results').hidden = visible > 0;
      allButton.hidden = filter === 'all' || Boolean(query);
    }
    document.querySelector('.publication-toolbar').hidden = false;
    tabs.forEach(tab => tab.addEventListener('click', () => {
      filter = tab.dataset.filter;
      search.value = '';
      applyFilter();
    }));
    search.addEventListener('input', applyFilter);
    allButton.addEventListener('click', () => {
      filter = 'all';
      applyFilter();
      tabs.find(tab => tab.dataset.filter === 'all').focus({ preventScroll: true });
      document.querySelector('.publication-toolbar').scrollIntoView({ block: 'start' });
    });
    applyFilter();
  }
  followFragment();
  updateCurrentSection();
  document.querySelector('#copyright-year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window) {
    // Controls stay available; videos never autoplay or preload the full archive.
    const mediaObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) entry.target.pause();
      });
    });
    document.querySelectorAll('video').forEach(video => mediaObserver.observe(video));
  }
})();
