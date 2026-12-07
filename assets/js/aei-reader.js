const root = document.documentElement;
root.classList.add('js');
const rail = document.getElementById('rail');
const veil = document.getElementById('veil');
const navButton = document.getElementById('navbutton');
const themeButton = document.getElementById('theme');
const progress = document.getElementById('progress');
const links = [...document.querySelectorAll('.nav a')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));

function setNavigation(open) {
  rail.classList.toggle('open', open);
  veil.classList.toggle('open', open);
  navButton.setAttribute('aria-expanded', String(open));
}

navButton.addEventListener('click', () => setNavigation(!rail.classList.contains('open')));
veil.addEventListener('click', () => setNavigation(false));
links.forEach(link => link.addEventListener('click', () => setNavigation(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && rail.classList.contains('open')) {
    setNavigation(false);
    navButton.focus();
  }
});

let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try {
  theme = localStorage.getItem('aei-theme') || theme;
} catch {}

function applyTheme() {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
}

applyTheme();
themeButton.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try {
    localStorage.setItem('aei-theme', theme);
  } catch {}
});

document.getElementById('print').addEventListener('click', () => window.print());

function updateLanguageLinks() {
  const current = links.find(link => link.hasAttribute('aria-current'));
  const deepLink = document.getElementById(location.hash.slice(1));
  const hash = deepLink?.closest('section')?.id === current?.hash.slice(1)
    ? location.hash
    : current?.hash || '';
  for (const link of document.querySelectorAll('.language-switch')) {
    const url = new URL(link.href);
    url.hash = hash;
    link.href = url;
  }
}

addEventListener('hashchange', updateLanguageLinks);
document.querySelectorAll('.language-switch').forEach(link => {
  link.addEventListener('pointerdown', updateLanguageLinks);
  link.addEventListener('focus', updateLanguageLinks);
});

let pending = false;
function updateProgress() {
  const scrollable = root.scrollHeight - innerHeight;
  progress.style.width = (scrollable > 0 ? 100 * scrollY / scrollable : 0) + '%';
  let active = -1;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top < 140) active = index;
  });
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  updateLanguageLinks();
  pending = false;
}

addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateProgress);
}, { passive: true });
addEventListener('resize', updateProgress);
updateProgress();
