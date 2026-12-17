(() => {
  const strip = document.querySelector('.dates');
  const links = Array.from(strip.querySelectorAll('a'));
  const entries = links.map(link => document.getElementById(link.hash.slice(1)));
  if (!links.length || entries.some(entry => !entry)) return;
  const marker = document.createElement('div');
  marker.className = 'selection';
  marker.setAttribute('aria-hidden', 'true');
  strip.append(marker);
  let active = -1;

  function mark(link, animate) {
    const from = marker.getBoundingClientRect();
    marker.style.left = link.offsetLeft + 'px';
    marker.style.top = link.offsetTop + 'px';
    marker.style.width = link.offsetWidth + 'px';
    marker.style.height = link.offsetHeight + 'px';
    marker.getAnimations().forEach(a => a.cancel());
    if (!animate) return;
    const to = marker.getBoundingClientRect();
    if (!to.width || !to.height) return;
    marker.animate([
      {transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')'},
      {transform:'none'}
    ], {duration:470, easing:'cubic-bezier(.2,.85,.2,1)'});
  }

  function select(initial = false) {
    const index = Math.max(0, links.findIndex(link => link.hash === location.hash));
    const link = links[index];
    const entry = entries[index];
    const animate = !initial && window.motionEnabled() && index !== active;
    links.forEach((item,i) => {
      entries[i].hidden = i !== index;
      if (i === index) item.setAttribute('aria-current','date');
      else item.removeAttribute('aria-current');
    });
    const horizontal = getComputedStyle(strip).display === 'flex';
    const behavior = animate ? 'smooth' : 'instant';
    mark(link, animate);
    if (horizontal) strip.scrollTo({left:link.offsetLeft-(strip.clientWidth-link.offsetWidth)/2,behavior});
    else if (link.offsetTop < strip.scrollTop || link.offsetTop+link.offsetHeight > strip.scrollTop+strip.clientHeight) {
      strip.scrollTo({top:link.offsetTop-(strip.clientHeight-link.offsetHeight)/2,behavior});
    }
    if (animate) {
      const direction = Math.sign(index - active);
      const move = horizontal ? 'translateX(' + direction*26 + 'px)' : 'translateY(' + direction*22 + 'px)';
      entry.querySelectorAll('header,.reflection-grid>div,.self-check,.reflection-gallery').forEach((el,i) => {
        el.getAnimations().forEach(a => a.cancel());
        el.animate([{opacity:.1,transform:move},{opacity:1,transform:'none'}], {
          duration:440, delay:Math.min(5,i)*28, fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'
        });
      });
    }
    active = index;
    if (!initial || location.hash === link.hash) {
      const top = entry.getBoundingClientRect().top;
      const edge = horizontal ? strip.parentElement.getBoundingClientRect().bottom : document.querySelector('.site-header').offsetHeight;
      if (top < edge || top > innerHeight*.65) entry.scrollIntoView({behavior,block:'start'});
      entry.querySelector('h2').focus({preventScroll:true});
    }
  }
  strip.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
    select();
  });
  window.addEventListener('hashchange',() => select());
  select(true);
  new ResizeObserver(() => mark(links[active],false)).observe(strip);
})();
