const sessions = [...document.querySelectorAll('.dates a')];
const pages = sessions.map(link => document.getElementById(link.hash.slice(1)));
function showSession() {
  const selected = Math.max(0, sessions.findIndex(link => link.hash === location.hash));
  sessions.forEach((link, i) => {
    pages[i].hidden = i !== selected;
    if (i === selected) link.setAttribute('aria-current', 'date');
    else link.removeAttribute('aria-current');
  });
  const link = sessions[selected];
  const strip = link.parentElement;
  if (strip.scrollWidth > strip.clientWidth) {
    strip.scrollLeft = link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2;
  }
  if (location.hash === link.hash) {
    pages[selected].querySelector('h2').focus({preventScroll:true});
    pages[selected].scrollIntoView({block:'start'});
  }
}
if (sessions.length && pages.every(Boolean)) {
  showSession();
  window.addEventListener('hashchange', showSession);
}
