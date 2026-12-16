(() => {
  const strip = document.querySelector('.dates');
  const links = Array.from(strip.querySelectorAll('a'));
  const entries = links.map(link => document.getElementById(link.hash.slice(1)));
  if (!links.length || entries.some(entry => !entry)) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  function select(initial = false) {
    const index = Math.max(0, links.findIndex(link => link.hash === location.hash));
    const link = links[index];
    const entry = entries[index];
    links.forEach((item,i) => {
      entries[i].hidden = i !== index;
      if (i === index) item.setAttribute('aria-current','date');
      else item.removeAttribute('aria-current');
    });
    const horizontal = strip.scrollWidth > strip.clientWidth;
    const behavior = initial || reduce.matches ? 'instant' : 'smooth';
    if (horizontal) strip.scrollTo({left:link.offsetLeft-(strip.clientWidth-link.offsetWidth)/2,behavior});
    else if (link.offsetTop < strip.scrollTop || link.offsetTop+link.offsetHeight > strip.scrollTop+strip.clientHeight) {
      strip.scrollTo({top:link.offsetTop-(strip.clientHeight-link.offsetHeight)/2,behavior});
    }
    if (!initial && !reduce.matches && active !== index) {
      entry.animate([{opacity:0,transform:'translateY('+ (index>active ? 18 : -18) +'px)'},{opacity:1,transform:'none'}],
        {duration:460,easing:'cubic-bezier(.16,1,.3,1)'});
    }
    active = index;
    if (!initial || location.hash === link.hash) {
      const top = entry.getBoundingClientRect().top;
      if (top < (horizontal ? 110 : 0) || top > innerHeight*.65) entry.scrollIntoView({behavior,block:'start'});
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
})();
