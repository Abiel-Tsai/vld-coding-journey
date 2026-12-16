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
  themeColor.content = dark ? '#101528' : '#f6f8ff';
}
if(menuButton&&navigation){menuButton.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'Close':'Menu'});navigation.addEventListener('click',event=>{if(event.target instanceof HTMLAnchorElement){navigation.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='Menu'}})}
if(themeButton){updateThemeLabel();themeButton.addEventListener('click',()=>{const next=currentTheme()==='dark'?'light':'dark';root.dataset.theme=next;try{localStorage.setItem('vld-theme',next)}catch{}updateThemeLabel()})}
