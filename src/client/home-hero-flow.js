/* Homepage hero: keep at most three rendered intro lines beside the image.
 * The untouched source paragraph retains data-content-key for admin editing,
 * translations and assistive technology; visible fragments are aria-hidden.
 * Recompute on content changes, text scaling and sidebar/container resizing. */
(() => {
  const start = () => {
    const home = document.querySelector('#home-view');
    const panel = home?.querySelector('.hero-panel');
    const copy = panel?.querySelector('.hero-copy');
    const original = copy?.querySelector('p[data-content-key="home.hero.intro"]');
    const visual = panel?.querySelector('.hero-visual');
    if (!home || !panel || !copy || !original || !visual) { window.__homeHeroFlowStatus = 'missing-dom'; return; }
    window.__homeHeroFlowStatus = 'mounting';

    const lead = document.createElement('p');
    lead.className = 'hero-intro-lead';
    
    lead.hidden = true;
    original.after(lead);
    const rest = document.createElement('p');
    rest.className = 'hero-intro-rest';
    
    rest.hidden = true;
    visual.after(rest);

    let queued = false;
    let lastWidth = -1;
    let lastText = '';
    const measureThreeLines = (value) => {
      const sample = original.cloneNode(false);
      sample.removeAttribute('data-content-key');
      sample.removeAttribute('id');
      sample.textContent = value;
      sample.className = 'hero-intro-measure';
      sample.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;inset:auto;width:' +
        original.getBoundingClientRect().width + 'px;max-width:none;margin:0;';
      const originalStyle = getComputedStyle(original);
      sample.style.font = originalStyle.font;
      sample.style.lineHeight = originalStyle.lineHeight;
      sample.style.letterSpacing = originalStyle.letterSpacing;
      sample.style.overflowWrap = originalStyle.overflowWrap;
      sample.style.whiteSpace = originalStyle.whiteSpace;
      copy.append(sample);
      try {
        const node = sample.firstChild;
        if (!node || !value.trim()) return value.length;
        const range = document.createRange();
        const words = /\S+/g;
        let match;
        let previousEnd = 0;
        const tops = [];
        while ((match = words.exec(value)) !== null) {
          const end = match.index + match[0].length;
          range.setStart(node, Math.max(0, match.index));
          range.setEnd(node, end);
          const rect = range.getBoundingClientRect();
          if (!tops.some(top => Math.abs(rect.top - top) < 2)) tops.push(rect.top);
          if (tops.length > 3) return previousEnd;
          previousEnd = end;
        }
        return value.length;
      } finally {
        sample.remove();
      }
    };
    const render = () => {
      queued = false;
      const full = original.textContent || '';
      lastText = full;
      // Below tablet width the existing mobile hero is authoritative.
      if (matchMedia('(max-width: 640px)').matches) {
        original.hidden = false;
        lead.hidden = true;
        rest.hidden = true;
        panel.classList.remove('hero-intro-split');
        return;
      }
      original.hidden = false;
      const cut = measureThreeLines(full);
      if (cut >= full.length || !full.slice(cut).trim()) {
        original.hidden = false;
        lead.hidden = true;
        rest.hidden = true;
        panel.classList.remove('hero-intro-split');
      } else {
        lead.textContent = full.slice(0, cut).trimEnd();
        rest.textContent = full.slice(cut).trimStart();
        lead.hidden = false;
        rest.hidden = false;
        original.hidden = true;
        panel.classList.add('hero-intro-split');
      }
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(render);
    };
    const observer = new MutationObserver(() => {
      if (original.textContent !== lastText) schedule();
    });
    observer.observe(original, {subtree:true,childList:true,characterData:true});
    const resizer = new ResizeObserver(() => {
      const width = Math.round(copy.getBoundingClientRect().width * 10) / 10;
      if (width !== lastWidth) { lastWidth = width; schedule(); }
    });
    resizer.observe(copy);
    window.addEventListener('resize', schedule, {passive:true});
    document.fonts?.ready.then(schedule).catch(() => {});
    window.__homeHeroFlowStatus = 'mounted';
    schedule();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, {once:true});
  } else start();
})();
