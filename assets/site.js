const root=document.documentElement;
const menuButton=document.querySelector('.nav-toggle');
const navigation=document.querySelector('#site-nav');
const themeButton=document.querySelector('.theme-toggle');
const themeColor=document.querySelector('meta[name="theme-color"]');
function currentTheme(){return root.dataset.theme || 'dark'}
function updateThemeLabel(){
  const dark = currentTheme() === 'dark';
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  themeButton.setAttribute('aria-label', themeButton.title);
  themeColor.content = dark ? '#080a11' : '#f8f9fc';
}
function setMenu(open) {
  navigation.classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.textContent=open?'Close':'Menu';
}
menuButton.addEventListener('click',()=>setMenu(!navigation.classList.contains('open')));
document.addEventListener('click',event=>{
  if (!menuButton.contains(event.target)) setMenu(false);
});
window.addEventListener('keydown',event=>{
  if(event.key==='Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
window.addEventListener('pageshow',()=>{
  setMenu(false);
  try {
    const theme=localStorage.getItem('vld-theme');
    if (theme==='dark' || theme==='light') root.dataset.theme=theme;
  } catch {}
  updateThemeLabel();
});
updateThemeLabel();
themeButton.addEventListener('click',()=>{
  const next=currentTheme()==='dark'?'light':'dark';
  root.dataset.theme=next;
  try {localStorage.setItem('vld-theme',next)} catch {}
  updateThemeLabel();
});

// Keep the document visible if motion or observation is unavailable.
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(records => {
    let order = 0;
    for (const record of records) {
      if (!record.isIntersecting) continue;
      observer.unobserve(record.target);
      if (!motion.matches || record.boundingClientRect.top < 0) continue;
      record.target.animate([
        {opacity:.12,transform:'translateY(26px)'},
        {opacity:1,transform:'none'}
      ], {duration:680,delay:Math.min(order++,3)*65,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});
    }
  });
  document.querySelectorAll('.recent .row,.section ~ .section,.editor-actions').forEach(el=>{
    if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
  });
}
