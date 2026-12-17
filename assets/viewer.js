(() => {
  const photos = document.querySelectorAll('.reflection-image img, .project-media img');
  const dialog = document.createElement('dialog');
  if (!photos.length || !dialog.showModal) return;

  dialog.className = 'photo-viewer';
  dialog.setAttribute('aria-label', 'Evidence preview');
  dialog.innerHTML = `
    <div class="viewer-controls">
      <button type="button" class="viewer-magnifier">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6"/><path class="plus" d="M10 7v6"/>
        </svg>
      </button>
      <button type="button" class="viewer-close" aria-label="Close preview" autofocus>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M6 6l12 12M6 18L18 6"/>
        </svg>
      </button>
    </div>
    <div class="viewer-stage">
      <button type="button" class="viewer-zoom"><img alt=""></button>
    </div>
    <div class="viewer-caption"></div>`;
  document.body.append(dialog);

  const stage = dialog.querySelector('.viewer-stage');
  const zoom = dialog.querySelector('.viewer-zoom');
  const magnifier = dialog.querySelector('.viewer-magnifier');
  const preview = dialog.querySelector('img');
  const caption = dialog.querySelector('.viewer-caption');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let source;
  let closing = false;

  // Move between the actual on-screen bounds, including interrupted transitions.
  function fly(from, duration, destination) {
    preview.getAnimations().forEach(animation => animation.cancel());
    if (reduce.matches || document.documentElement.dataset.motion === 'off') return;
    const fit = preview.getBoundingClientRect();
    const to = destination || fit;
    if (!from.width || !to.width || !fit.width) return;
    const frame = rect => ({
      transform:`translate(${rect.left-fit.left}px, ${rect.top-fit.top}px) scale(${rect.width/fit.width})`
    });
    return preview.animate([frame(from),frame(to)], {
      duration, easing:closing ? 'cubic-bezier(.3,0,.2,1)' : 'cubic-bezier(.2,.8,.2,1)'
    }).finished.catch(() => {});
  }

  function setZoom(expanded) {
    const label = expanded ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-label', label);
    magnifier.setAttribute('aria-label', label);
    stage.classList.toggle('expanded', expanded);
  }

  function open(image) {
    if (dialog.open || !image.naturalWidth) return;
    source = image;
    preview.src = source.currentSrc;
    preview.alt = source.alt;
    const copy = source.closest('figure')?.querySelector('figcaption');
    caption.replaceChildren(...(copy ? copy.cloneNode(true).children : [source.alt]));
    caption.scrollTop = 0;
    zoom.style.setProperty('--ratio', source.naturalWidth / source.naturalHeight);
    setZoom(false);
    dialog.showModal();
    source.parentElement.classList.add('viewing');
    fly(source.getBoundingClientRect(), 500);
    dialog.classList.add('visible');
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    dialog.classList.remove('visible');
    const current = preview.getBoundingClientRect();
    setZoom(false);
    await fly(current, 340, source.getBoundingClientRect());
    source.parentElement.classList.remove('viewing');
    dialog.close();
    source.parentElement.focus({preventScroll:true});
    closing = false;
  }

  // Offer a readable size even for very wide screenshots on a phone.
  zoom.addEventListener('click', event => {
    if (closing) return;
    const before = preview.getBoundingClientRect();
    const expand = !stage.classList.contains('expanded');
    if (expand) {
      const width = Math.max(zoom.offsetWidth * 2, source.naturalWidth);
      zoom.style.setProperty('--zoom-width', width + 'px');
      setZoom(true);
      const x = event.detail ? (event.clientX - before.left) / before.width : .5;
      const y = event.detail ? (event.clientY - before.top) / before.height : .5;
      stage.scrollLeft = width * x - stage.clientWidth / 2;
      stage.scrollTop = zoom.offsetHeight * y - stage.clientHeight / 2;
    } else {
      setZoom(false);
    }
    fly(before, 350);
  });
  magnifier.addEventListener('click', () => {
    zoom.click();
    zoom.focus({preventScroll:true});
  });
  dialog.querySelector('.viewer-close').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === stage || event.target.matches('.viewer-controls')) close();
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  window.addEventListener('hashchange', close);

  for (const image of photos) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'view-photo';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', 'Enlarge image. ' + image.alt);
    trigger.innerHTML = `<svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7"/>
    </svg>`;
    image.replaceWith(trigger);
    trigger.prepend(image);
    const sizeTrigger = () => trigger.classList.toggle('wide', image.naturalWidth > 8 * image.naturalHeight);
    if (image.complete) sizeTrigger();
    else image.addEventListener('load', sizeTrigger, {once:true});
    trigger.addEventListener('click', () => open(image));
  }
})();
