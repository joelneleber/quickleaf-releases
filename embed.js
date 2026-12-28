(() => {
  function reveal(node) {
    for (let el = node; el; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
    }
  }
  function openFragment() {
    const section = document.getElementById(location.hash.slice(1));
    if (!section?.closest('details')) return;
    reveal(section);
    section.scrollIntoView();
  }
  window.addEventListener('hashchange', openFragment);
  document.addEventListener('DOMContentLoaded', () => {
    openFragment();
    for (const group of document.querySelectorAll('details.guide-fold')) {
      group.addEventListener('toggle', () => {
        if (!group.open) group.querySelectorAll('video,audio').forEach(media => media.pause());
      });
    }
  });
  if (!new URLSearchParams(location.search).has('embed')) return;
  document.documentElement.classList.add('embedded');
  if (parent === window || !window.frameElement) return;

  // Home owns the browser location. Same-page jumps stay inside this guide.
  const routes = new Map([
    ['examples.html', '#examples'], ['agents.html', '#agents'], ['media.html', '#watch']
  ]);
  document.addEventListener('DOMContentLoaded', () => {
    for (const link of document.links) {
      const href = link.getAttribute('href');
      if (link.hasAttribute('download') || href.startsWith('#')) continue;
      const url = new URL(link.href);
      const dest = url.pathname.split('/').pop();
      if (url.origin === location.origin && (routes.has(dest) || href.startsWith('./'))) {
        const target = new URL(parent.location.href);
        target.hash = routes.get(dest) || url.hash || '#top';
        link.href = target.href;
        link.target = '_parent';
        // Preserve the requested section when the parent replaces this frame.
        link.addEventListener('click', e => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          parent.quickleafGuideTarget = {
            path: url.pathname, section: url.hash.slice(1), example: url.searchParams.get('example')
          };
        });
      } else if (href.endsWith('.csv')) {
        link.download = '';
      } else {
        // Full-size assets and external resources should never replace the reader.
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
    const target = parent.quickleafGuideTarget;
    delete parent.quickleafGuideTarget;
    if (target?.path !== location.pathname) return;
    if (target.example === 'audio') document.querySelector('#jobs button:last-child')?.click();
    const section = document.getElementById(target.section);
    if (section) {
      reveal(section);
      section.tabIndex = -1;
      section.focus({preventScroll:true});
      window.scrollTo(0, section.getBoundingClientRect().top + scrollY - 10);
    }
  });
})();
