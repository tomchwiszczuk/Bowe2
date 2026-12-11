const properties = [
  { title: '51 Old Abbey', location: 'Waterfall, Co. Cork', area: 'waterfall', type: 'detached', description: 'Detached house', image: 'old-abbey', office: 'ballincollig' },
  { title: '35 Malbay', location: 'Upper Farran, Ovens, Co. Cork', area: 'ovens', type: '', description: 'Residential property', image: 'malbay', office: 'ballincollig' },
  { title: '12 & 16 Cedar Mews', location: 'Coolfadda, Bandon, Co. Cork', area: 'bandon', type: 'terraced', description: 'New terraced homes · 3 bedrooms', image: 'cedar-mews', office: 'bandon' },
];

const search = document.querySelector('#property-search');
const grid = document.querySelector('#listing-grid');
const propertyDialog = document.querySelector('#property-dialog');
const enquiry = document.querySelector('#enquiry');
const enquiryStatus = document.querySelector('#enquiry-status');
const areas = search.elements.area;
const types = search.elements.type;
let market = 'sale';
let selectedProperty;

function propertyCard(property) {
  const card = document.createElement('article');
  card.className = 'listing-card';
  card.innerHTML = `
    <div class="card-image"><img src="assets/${property.image}.webp" alt="" width="722" height="724" loading="lazy"><span class="tag">For sale</span></div>
    <div class="card-info">
      <h3>${property.title}</h3>
      <p>${property.location}</p>
      <div class="card-meta"><span>${property.description}</span>
      <button type="button" aria-label="View ${property.title}"><svg aria-hidden="true"><use href="#diagonal"/></svg></button></div>
    </div>`;
  card.querySelector('button').addEventListener('click', () => showProperty(property));
  return card;
}

function renderProperties() {
  const matches = market === 'sale' ? properties.filter(property =>
    (!areas.value || property.area === areas.value) &&
    (!types.value || property.type === types.value)
  ) : [];
  grid.replaceChildren(...matches.map(propertyCard));
  document.querySelector('#empty').hidden = matches.length > 0;
  document.querySelector('#results').textContent = `${matches.length} featured ${matches.length === 1 ? 'property' : 'properties'} found.`;
  document.querySelectorAll('.filters [data-market]').forEach(button => {
    button.setAttribute('aria-pressed', String(market === button.dataset.market));
  });
}

function showProperty(property) {
  selectedProperty = property;
  const image = document.querySelector('#detail-image');
  image.src = `assets/${property.image}.webp`;
  image.alt = 'Illustrative exterior';
  document.querySelector('#detail-title').textContent = property.title;
  document.querySelector('#detail-location').textContent = property.location;
  document.querySelector('#detail-type').textContent = property.description;
  propertyDialog.showModal();
}

const searchChoices = [...document.querySelectorAll('[data-search-market]')];

function syncSearchChoices() {
  searchChoices.forEach(choice => {
    choice.setAttribute('aria-expanded', String(!search.hidden && choice.dataset.searchMarket === market));
  });
}

searchChoices.forEach(choice => {
  choice.addEventListener('click', () => {
    const nextMarket = choice.dataset.searchMarket;
    const wasOpen = !search.hidden;
    search.hidden = wasOpen && market === nextMarket;
    market = nextMarket;
    syncSearchChoices();
  });
});

search.addEventListener('submit', event => {
  event.preventDefault();
  renderProperties();
  document.querySelector('#properties').scrollIntoView();
});

document.querySelectorAll('[data-market]').forEach(control => {
  control.addEventListener('click', () => {
    market = control.dataset.market;
    areas.value = '';
    types.value = control.dataset.type ?? '';
    syncSearchChoices();
    renderProperties();
  });
});

document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => {
    enquiry.elements.topic.value = link.dataset.topic;
  });
});

document.querySelector('#detail-enquire').addEventListener('click', () => {
  const message = enquiry.elements.message;
  const reference = `Property: ${selectedProperty.title}, ${selectedProperty.location}`;
  if (!message.value.includes(reference)) {
    message.value = `${reference}\n\n${message.value}`;
  }
  enquiry.elements.topic.value = 'Property enquiry';
  enquiry.elements.office.value = selectedProperty.office;
  propertyDialog.close();
});

const officeEmails = { ballincollig: 'ballincollig@bowe.ie', bandon: 'bandon@bowe.ie' };
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(enquiry);
  const subject = encodeURIComponent(data.get('topic'));
  const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
  const recipient = officeEmails[data.get('office')];
  enquiryStatus.textContent = `If your email app doesn’t open, email ${recipient} directly.`;
  const draft = document.querySelector('#email-draft');
  draft.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  draft.hidden = false;
  draft.click();
});

const cookieDialog = document.querySelector('#cookie-dialog');
document.querySelector('#cookie-button').addEventListener('click', () => cookieDialog.showModal());
document.querySelectorAll('.dialog-close').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

const masthead = document.querySelector('.masthead');

function updateMasthead() {
  masthead.classList.toggle('is-scrolled', window.scrollY > 64);
}

window.addEventListener('scroll', updateMasthead, { passive: true });
window.addEventListener('pageshow', updateMasthead);
updateMasthead();

const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');
const mobileNavigation = matchMedia('(max-width: 1080px)');
let hoverCloseTimer;

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
  if (!open) {
    clearTimeout(hoverCloseTimer);
    navigation.querySelector('.nav-group[open]')?.removeAttribute('open');
  }
}

function closeMenuOutside(event) {
  if (!masthead.contains(event.target)) setMenu(false);
}

function isDesktopMouse(event) {
  return !mobileNavigation.matches && event.pointerType === 'mouse';
}

navigation.querySelectorAll('.nav-group').forEach(group => {
  const summary = group.querySelector('summary');

  group.addEventListener('pointerenter', event => {
    if (!isDesktopMouse(event)) return;
    clearTimeout(hoverCloseTimer);
    group.open = true;
  });

  group.addEventListener('pointerleave', event => {
    if (!isDesktopMouse(event) || !group.open) return;
    hoverCloseTimer = setTimeout(() => {
      if (!group.matches(':hover') && !group.querySelector(':focus-visible')) {
        group.open = false;
      }
    }, 240);
  });

  summary.addEventListener('click', event => {
    if (!isDesktopMouse(event) || event.detail === 0) return;
    event.preventDefault();
    group.open = true;
  });
});

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
masthead.querySelectorAll('.brand, .header-cta').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});
mobileNavigation.addEventListener('change', () => setMenu(false));
document.addEventListener('pointerdown', closeMenuOutside);
document.addEventListener('focusin', closeMenuOutside);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  const group = navigation.querySelector('.nav-group[open]');
  if (group) {
    group.open = false;
    group.querySelector('summary').focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

navigation.querySelector('[data-open-search]').addEventListener('click', () => {
  search.hidden = false;
  syncSearchChoices();
});

const guideContent = {
  buying: ['Buying guide', 'Start with your budget and the areas you want to live in. When a home catches your eye, ask the agent to arrange a viewing and explain the next steps before making an offer.', 'Property enquiry'],
  bidding: ['Online bidding', 'Ask your Bowe agent how to submit an offer and whether online bidding is available for the property you’re interested in.', 'Property enquiry'],
  letting: ['Letting guide', 'Talk to us about your property and when it will be available. We can discuss rental valuation, finding tenants and ongoing property management.', 'Lettings'],
  faq: ['Frequently asked questions', 'Where are your offices? Find the Bowe team in Ballincollig and Bandon. How do I arrange a viewing or a valuation? Use the enquiry form and tell us about the property.', 'Property enquiry'],
  news: ['Our news', 'News articles will appear here when the news section is published. For current updates, get in touch with the Bowe team.', 'Property enquiry'],
};
const navigationDialog = document.querySelector('#navigation-dialog');
const navInfoLink = document.querySelector('#nav-info-link');
let dialogReturnFocus;

navigation.querySelectorAll('[data-nav-info]').forEach(button => {
  button.addEventListener('click', () => {
    const [title, text, topic] = guideContent[button.dataset.navInfo];
    dialogReturnFocus = mobileNavigation.matches ? menu : button.closest('.nav-group')?.querySelector('summary') ?? button;
    document.querySelector('#nav-info-title').textContent = title;
    document.querySelector('#nav-info-text').textContent = text;
    navInfoLink.dataset.topic = topic;
    setMenu(false);
    navigationDialog.showModal();
  });
});

navInfoLink.addEventListener('click', () => {
  enquiry.elements.topic.value = navInfoLink.dataset.topic;
  dialogReturnFocus = null;
  navigationDialog.close();
});
navigationDialog.addEventListener('close', () => dialogReturnFocus?.focus());

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const slides = [...hero.querySelectorAll('.hero-frame')];
const captions = ['The Cork coast', 'Country homes', 'Cork’s market towns'];
const caption = document.querySelector('#scene-caption');
const sceneCount = document.querySelector('#scene-count');
const progress = hero.querySelector('.hero-progress span');
const playback = hero.querySelector('.scene-toggle');
const sceneDuration = 7000;
let activeSlide = 0;
let playing = !reducedMotion.matches;
let timer;

function prepareNextSlide() {
  clearTimeout(timer);
  progress.classList.remove('is-running');
  if (!playing || document.hidden) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (playing && !document.hidden) progress.classList.add('is-running');
  }));
  timer = setTimeout(() => changeSlide(1), sceneDuration);
}

function changeSlide(offset) {
  slides[activeSlide].classList.remove('is-current');
  activeSlide = (activeSlide + offset + slides.length) % slides.length;
  slides[activeSlide].classList.add('is-current');
  caption.textContent = captions[activeSlide];
  sceneCount.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  prepareNextSlide();
}

function setPlayback(enabled) {
  playing = enabled;
  hero.classList.toggle('is-playing', playing);
  playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
  playback.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  caption.setAttribute('aria-live', playing ? 'off' : 'polite');
  prepareNextSlide();
}

hero.querySelector('.scene-prev').addEventListener('click', () => changeSlide(-1));
hero.querySelector('.scene-next').addEventListener('click', () => changeSlide(1));
playback.addEventListener('click', () => setPlayback(!playing));
document.addEventListener('visibilitychange', prepareNextSlide);
reducedMotion.addEventListener('change', event => setPlayback(!event.matches));
setPlayback(playing);

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.remove('reveal-pending');
      observer.unobserve(target);
    });
  }, { threshold: 0.06 });

  document.querySelectorAll('.reveal').forEach(section => {
    if (section.getBoundingClientRect().top < innerHeight) return;
    section.classList.add('reveal-pending');
    observer.observe(section);
  });

  document.addEventListener('focusin', event => {
    const section = event.target.closest('.reveal-pending');
    if (!section) return;
    section.classList.remove('reveal-pending');
    observer.unobserve(section);
  });
}
renderProperties();
