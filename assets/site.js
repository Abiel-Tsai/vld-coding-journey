(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 60.01rem)');
  const menuButton = document.querySelector('.nav-toggle');
  const navigation = document.querySelector('#site-nav');
  const themeButton = document.querySelector('.theme-toggle');
  const motionButton = document.querySelector('.motion-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const progress = document.querySelector('.reading-progress');

  window.motionEnabled = () => !reduce.matches && root.dataset.motion !== 'off';
  function label(button, text) {
    button.title = text;
    button.setAttribute('aria-label', text);
  }
  let themeTransition;
  function updateMotion() {
    if (!window.motionEnabled()) {
      root.classList.add('settled');
      themeTransition?.skipTransition();
      for (const a of document.getAnimations()) {
        if (a.constructor.name === 'Animation') a.cancel();
      }
    }
    label(motionButton, window.motionEnabled() ? 'Pause motion' : 'Resume motion');
    window.dispatchEvent(new Event('motionchange'));
  }
  motionButton.addEventListener('click', () => {
    root.dataset.motion = window.motionEnabled() ? 'off' : 'on';
    try { localStorage.setItem('vld-motion', root.dataset.motion); } catch {}
    updateMotion();
  });
  reduce.addEventListener('change', updateMotion);
  updateMotion();

  function applyTheme(theme) {
    root.dataset.theme = theme;
    label(themeButton, theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    themeColor.content = theme === 'dark' ? '#080a11' : '#f8f9fc';
  }
  applyTheme(root.dataset.theme || 'dark');
  let requestedTheme = root.dataset.theme;
  themeButton.addEventListener('click', () => {
    const next = requestedTheme === 'dark' ? 'light' : 'dark';
    requestedTheme = next;
    try { localStorage.setItem('vld-theme', next); } catch {}
    if (!document.startViewTransition || !window.motionEnabled() || themeTransition) {
      themeTransition?.skipTransition();
      applyTheme(next);
      return;
    }
    const box = themeButton.getBoundingClientRect();
    const x = box.left + box.width/2, y = box.top + box.height/2;
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    root.style.setProperty('--origin', x + 'px ' + y + 'px');
    root.style.setProperty('--radius', Math.ceil(radius) + 'px');
    root.classList.add('switching');
    themeTransition = document.startViewTransition(() => applyTheme(requestedTheme));
    // A second click can skip the capture before the browser has made a snapshot.
    themeTransition.ready.catch(error => {
      if (error.name !== 'AbortError') console.warn('Theme preview unavailable',error);
    });
    themeTransition.finished.finally(() => {
      root.classList.remove('switching');
      themeTransition = null;
    });
  });

  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!navigation.contains(event.target) && event.target !== menuButton) setMenu(false);
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    setMenu(false);
    try {
      applyTheme(localStorage.getItem('vld-theme') === 'light' ? 'light' : 'dark');
      requestedTheme = root.dataset.theme;
      root.dataset.motion = localStorage.getItem('vld-motion') === 'off' ? 'off' : 'on';
      updateMotion();
    } catch {}
  });

  // Carry the active underline across ordinary page loads without intercepting links.
  const active = navigation.querySelector('[aria-current]');
  const previous = [...navigation.querySelectorAll('a')].find(a =>
    a.href === document.referrer.split(/[?#]/)[0]);
  const marker = document.createElement('span');
  marker.className = 'nav-marker';
  marker.setAttribute('aria-hidden','true');
  navigation.append(marker);
  function pointTo(link) {
    marker.style.transform = link && desktop.matches
      ? 'translateX(' + link.offsetLeft + 'px) scaleX(' + link.offsetWidth + ')'
      : 'scaleX(0)';
  }
  pointTo(previous || active);
  requestAnimationFrame(() => {
    marker.classList.add('ready');
    pointTo(active);
  });
  for (const link of navigation.querySelectorAll('a')) {
    link.addEventListener('pointerenter', () => pointTo(link));
    link.addEventListener('focus', () => pointTo(link));
  }
  navigation.addEventListener('pointerleave', () => pointTo(active));
  navigation.addEventListener('focusout', () => pointTo(active));
  new ResizeObserver(() => pointTo(active)).observe(navigation);
  desktop.addEventListener('change', () => { setMenu(false); pointTo(active); });

  const strand = document.querySelector('.strand');
  let frame;
  function updateProgress() {
    frame = 0;
    const distance = root.scrollHeight - innerHeight;
    const fraction = distance > 1 ? Math.min(1, Math.max(0, scrollY/distance)) : 0;
    if (strand && window.motionEnabled()) {
      const t = Math.min(1, Math.max(0, scrollY / 380));
      strand.style.transform = 'translateY(' + t * 40 + 'px) rotate(' + t * -16 + 'deg)';
    }
    progress.style.transform = 'scaleX(' + fraction + ')';
  }
  function queueProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }
  window.addEventListener('scroll', queueProgress, {passive:true});
  window.addEventListener('resize', queueProgress);
  new ResizeObserver(queueProgress).observe(document.body);
  updateProgress();

  // Enter each chapter once. A failed or interrupted animation never hides content.
  const observer = new IntersectionObserver(records => {
    let order = 0;
    for (const record of records) {
      if (!record.isIntersecting) continue;
      observer.unobserve(record.target);
      if (!window.motionEnabled() || record.boundingClientRect.top < 0) continue;
      record.target.style.setProperty('--step', Math.min(order++,3));
      record.target.classList.add('entered');
    }
  }, {rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.recent,.timeline article,.traits li,.evidence-list li,.session-evidence,.project-feature,.callout').forEach(el => observer.observe(el));
})();
