const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-links');
const filterButtons = [...document.querySelectorAll('.filter')];
const projectCards = [...document.querySelectorAll('[data-category]')];
const dialog = document.querySelector('#project-dialog');

function readTheme() {
  try { return localStorage.getItem('portfolio-theme'); } catch { return null; }
}

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

setTheme(readTheme() === 'dark' ? 'dark' : 'light');
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage may be unavailable. */ }
});

function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}

menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-wrap')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 681px)').addEventListener('change', closeMenu);

function filterProjects(category) {
  filterButtons.forEach(button => {
    const selected = button.dataset.filter === category;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  let count = 0;
  projectCards.forEach(card => {
    const visible = category === 'all' || card.dataset.category === category;
    card.hidden = !visible;
    if (visible) count += 1;
  });
  document.querySelectorAll('.featured-grid, .mini-grid').forEach(grid => {
    grid.hidden = ![...grid.children].some(card => !card.hidden);
  });
  document.querySelector('#filter-status').textContent = `Showing ${count} projects.`;
}
filterButtons.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));

const projects = {
  aurelia: {
    title: 'Aurelia HRM',
    type: 'Web application',
    description: 'A single-page HR workspace with role-aware access, Supabase authentication and PostgreSQL data storage.',
    features: [
      'Employee directory, attendance, leave and payroll workflows',
      'Hiring, onboarding, expenses and workforce insights',
      'Row-Level Security, private document storage and a read-only demo mode'
    ],
    tags: ['HTML', 'CSS', 'JavaScript', 'Supabase', 'PostgreSQL'],
    url: 'https://github.com/charmintank-byte/Aurelia_hrm'
  },
  weather: {
    title: 'Weather App',
    type: 'Web application',
    description: 'A weather dashboard using Open-Meteo for city lookup and forecasts without an API key.',
    features: [
      'Search by city or use browser geolocation',
      'View current conditions, humidity, wind and a seven-day forecast',
      'Switch between Celsius and Fahrenheit and remember the last location'
    ],
    tags: ['HTML', 'CSS', 'JavaScript', 'Open-Meteo'],
    url: 'https://github.com/charmintank-byte/Weatherapp'
  },
  chatbot: {
    title: 'Rule-Based Chatbot',
    type: 'Python project',
    description: 'A chatbot that uses patterns in a user’s message to choose a response.',
    features: ['Built with Python and NLTK', 'Uses rule-based matching to respond to questions'],
    tags: ['Python', 'NLTK']
  },
  scraper: {
    title: 'Web Scraper',
    type: 'Python project',
    description: 'A Python program that collects book titles and prices from a web page and organizes them into a table.',
    features: ['Retrieves page content with Requests', 'Parses book information with BeautifulSoup'],
    tags: ['Python', 'Requests', 'BeautifulSoup']
  },
  records: {
    title: 'Student Record Manager',
    type: 'Python project',
    description: 'A menu-driven program for storing student marks and calculating each student’s average.',
    features: ['Organizes records with Python data structures', 'Displays average scores from stored marks'],
    tags: ['Python', 'Data structures']
  }
};

let lastTrigger = null;
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    if (!project) return;
    lastTrigger = button;
    document.querySelector('#dialog-type').textContent = project.type;
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-description').textContent = project.description;
    const features = document.querySelector('#dialog-features');
    features.replaceChildren(...project.features.map(feature => {
      const item = document.createElement('li');
      item.textContent = feature;
      return item;
    }));
    document.querySelector('#dialog-tags').replaceChildren(...project.tags.map(tag => {
      const item = document.createElement('span');
      item.textContent = tag;
      return item;
    }));
    const link = document.querySelector('#dialog-link');
    link.hidden = !project.url;
    if (project.url) link.href = project.url;
    else link.removeAttribute('href');
    dialog.showModal();
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (lastTrigger) lastTrigger.focus();
  lastTrigger = null;
});

const navLinks = [...navigation.querySelectorAll('a')];
const sections = ['projects', 'about', 'skills', 'contact'].map(id => document.getElementById(id));
let scrollScheduled = false;
function updateNavigation() {
  const marker = window.scrollY + 115;
  let current = '';
  sections.forEach(section => {
    if (section.offsetTop <= marker) current = section.id;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 && window.scrollY > 0) current = 'contact';
  navLinks.forEach(link => {
    if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollScheduled = false;
}
window.addEventListener('scroll', () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateNavigation);
  }
}, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();
document.querySelector('#year').textContent = new Date().getFullYear();
