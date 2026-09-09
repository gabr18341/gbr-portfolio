const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const words = Array.from(document.querySelectorAll('.word'));
let wordIndex = 0;
let wordTimer;
const letterTimers = new Set();

// Restore the original staggered, three-dimensional letter rotation.
words.forEach(word => {
  const text = word.textContent;
  word.textContent = '';
  word.setAttribute('aria-label', text);
  Array.from(text).forEach(character => {
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = character;
    letter.setAttribute('aria-hidden', 'true');
    word.append(letter);
  });
});
function scheduleLetter(callback, delay) {
  const timer = setTimeout(() => {
    letterTimers.delete(timer);
    callback();
  }, delay);
  letterTimers.add(timer);
}
function changeText() {
  const currentWord = words[wordIndex];
  const nextIndex = (wordIndex + 1) % words.length;
  const nextWord = words[nextIndex];
  currentWord.setAttribute('aria-hidden', 'true');
  nextWord.setAttribute('aria-hidden', 'false');
  Array.from(currentWord.children).forEach((letter, i) => {
    scheduleLetter(() => { letter.className = 'letter out'; }, i * 80);
  });
  nextWord.style.opacity = '1';
  Array.from(nextWord.children).forEach((letter, i) => {
    letter.className = 'letter behind';
    scheduleLetter(() => { letter.className = 'letter in'; }, 340 + i * 80);
  });
  wordIndex = nextIndex;
}
function updateWordAnimation() {
  clearInterval(wordTimer);
  letterTimers.forEach(timer => clearTimeout(timer));
  letterTimers.clear();
  words.forEach((word, i) => {
    word.style.opacity = i === wordIndex ? '1' : '0';
    word.setAttribute('aria-hidden', String(i !== wordIndex));
    Array.from(word.children).forEach(letter => { letter.className = 'letter'; });
  });
  if (!reducedMotion.matches && !document.hidden && words.length > 1) {
    changeText();
    wordTimer = setInterval(changeText, 3000);
  }
}
updateWordAnimation();
reducedMotion.addEventListener('change', updateWordAnimation);
document.addEventListener('visibilitychange', updateWordAnimation);

// Build skill rings once instead of rebuilding them on every scroll event.
const circles = document.querySelectorAll('.circle');
function drawCircle(circle) {
  const dots = Number(circle.dataset.dots);
  const marked = Math.floor(dots * Number(circle.dataset.percent) / 100);
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < dots; i++) {
    const point = document.createElement('div');
    point.className = i < marked ? 'points marked' : 'points';
    point.style.setProperty('--i', i);
    point.style.setProperty('--rot', `${360 / dots}deg`);
    fragment.append(point);
  }
  circle.setAttribute('aria-hidden', 'true');
  circle.append(fragment);
}
if ('IntersectionObserver' in window) {
  const skillObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        drawCircle(entry.target);
        skillObserver.unobserve(entry.target);
      }
    });
  });
  circles.forEach(circle => skillObserver.observe(circle));
} else {
  circles.forEach(drawCircle);
}

const filters = Array.from(document.querySelectorAll('[data-filter]'));
const cards = Array.from(document.querySelectorAll('.portfolio-gallery .mix'));
const count = document.querySelector('.project-count');
function updateFilters(selector, total) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === selector)));
  count.textContent = `${total} ${total === 1 ? 'project' : 'projects'}`;
}
updateFilters('all', cards.length);
if (typeof mixitup === 'function') {
  const mixer = mixitup('.portfolio-gallery', {
    animation: { enable: !reducedMotion.matches, duration: 250 },
    callbacks: {
      onMixEnd(state) {
        const selector = state.activeFilter.selector === '.mix' ? 'all' : state.activeFilter.selector;
        updateFilters(selector, state.totalShow);
      }
    }
  });
  reducedMotion.addEventListener('change', () => mixer.configure({ animation: { enable: !reducedMotion.matches } }));
} else {
  // Keep filters usable if the optional animation library fails to load.
  filters.forEach(button => button.addEventListener('click', () => {
    const selector = button.dataset.filter;
    let total = 0;
    cards.forEach(card => {
      const visible = selector === 'all' || card.matches(selector);
      card.style.display = visible ? '' : 'none';
      if (visible) total++;
    });
    updateFilters(selector, total);
  }));
}

const menuIcon = document.getElementById('menu-icon');
const navbar = document.querySelector('.navlist');
const links = Array.from(navbar.querySelectorAll('a'));
const sections = Array.from(document.querySelectorAll('section[id]'));
const header = document.querySelector('header');
function setMenu(open) {
  navbar.classList.toggle('open', open);
  menuIcon.classList.toggle('bx-x', open);
  menuIcon.setAttribute('aria-expanded', String(open));
  menuIcon.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menuIcon.addEventListener('click', () => setMenu(menuIcon.getAttribute('aria-expanded') !== 'true'));
links.forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuIcon.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuIcon.focus();
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setMenu(false);
});
window.matchMedia('(max-width: 768px)').addEventListener('change', () => setMenu(false));
function activeMenu() {
  const position = window.scrollY + header.offsetHeight + 48;
  const activeSection = sections.filter(section => section.offsetTop <= position).pop() || sections[0];
  links.forEach(link => {
    const active = link.hash === `#${activeSection.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  header.classList.toggle('sticky', window.scrollY > 50);
}
activeMenu();
window.addEventListener('scroll', activeMenu, { passive: true });
window.addEventListener('resize', activeMenu);

// No mail service is configured: prepare a draft, without claiming it was sent.
function buildEmailDraft(data) {
  const name = data.get('name').trim();
  const subject = `Portfolio enquiry from ${name}`;
  const body = `${data.get('message').trim()}\n\nName: ${name}\nEmail: ${data.get('email').trim()}\nPhone: ${data.get('phone').trim() || 'Not provided'}`;
  return `mailto:gabr18341@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
const contactForm = document.getElementById('contact-form');
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  window.location.href = buildEmailDraft(new FormData(contactForm));
});
document.getElementById('copyright-year').textContent = new Date().getFullYear();
