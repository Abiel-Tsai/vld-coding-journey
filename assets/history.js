(() => {
  const controls = document.querySelector('.scrubber');
  if (!controls) return;
  const previews = [...document.querySelectorAll('.preview')].reverse();
  const range = controls.querySelector('input');
  const [older, newer] = controls.querySelectorAll('button');
  let selected = previews.length - 1;

  function choose(index, initial = false) {
    if (index < 0 || index >= previews.length) return;
    const next = previews[index];
    const direction = Math.sign(index - selected);
    if (!initial && !direction) return;
    previews.forEach(el => { el.hidden = el !== next; });
    range.value = index;
    const date = next.querySelector('time').textContent;
    const title = next.querySelector('h3').textContent;
    range.setAttribute('aria-valuetext', date + ', ' + title);
    older.disabled = index === 0;
    newer.disabled = index === previews.length - 1;
    controls.style.setProperty('--portion', index / Math.max(previews.length - 1, 1));
    if (!initial && window.motionEnabled()) {
      next.getAnimations().forEach(animation => animation.cancel());
      next.animate([{opacity:.2, transform:'translateX(' + direction * 30 + 'px)'}, {opacity:1,transform:'none'}],
        {duration:400, easing:'cubic-bezier(.16,1,.3,1)'});
    }
    selected = index;
  }
  const hint = controls.querySelector('.range-hint');
  const track = controls.querySelector('.track');
  range.addEventListener('pointermove', event => {
    const box = track.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (event.clientX - box.left)/box.width));
    const index = Math.round(t * (previews.length-1));
    hint.textContent = previews[index].querySelector('time').textContent;
    hint.style.left = 11 + index * box.width/(previews.length-1) + 'px';
  });
  range.addEventListener('input', () => choose(range.valueAsNumber));
  older.addEventListener('click', () => choose(selected - 1));
  newer.addEventListener('click', () => choose(selected + 1));
  controls.hidden = previews.length < 2;
  choose(selected, true);
})();
