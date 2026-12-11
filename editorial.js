(() => {
  // The two supplied Cedar Mews addresses are separate listings in this version.
  const cedarIndex = properties.findIndex(property => property.title === '12 & 16 Cedar Mews');
  if (cedarIndex !== -1) {
    const cedar = properties[cedarIndex];
    properties.splice(cedarIndex, 1,
      {...cedar, title:'12 Cedar Mews', description:'New terraced home · 3 bedrooms'},
      {...cedar, title:'16 Cedar Mews', description:'New terraced home · 3 bedrooms', image:'interior'});
    renderProperties();
  }

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motionPreference.matches;


  const headings = [...document.querySelectorAll('main h1, main h2, .testimonial blockquote')];
  headings.forEach(heading => {
    heading.classList.add('animated-heading');
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) { fragment.append(document.createTextNode(word)); return; }
        const mask = document.createElement('span');
        mask.className = 'word-mask';
        const inner = document.createElement('span');
        inner.className = 'word-inner';
        inner.style.setProperty('--word-index', index++);
        inner.textContent = word;
        mask.append(inner);
        fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: .12 });
  headings.forEach(heading => observer.observe(heading));
  // Observe the unclipped container: a fully clipped target has no intersection area.
  const mediaObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.editorial-reveal').forEach(media => media.classList.add('is-visible'));
      mediaObserver.unobserve(entry.target);
    });
  }, { threshold: .06 });
  document.querySelectorAll('.explore-tile, .about-photo, .testimonial-quote').forEach(element => {
    element.classList.add('editorial-reveal');
    mediaObserver.observe(element.parentElement);
  });

  const blockObserver = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('blocks-arrived');
      blockObserver.unobserve(target);
    });
  }, {threshold: .12});
  function observeBlocks() {
    document.querySelectorAll('.listing-card, .about, .testimonial').forEach(element => {
      if (element.classList.contains('blocks-pending')) return;
      element.classList.add('blocks-pending');
      blockObserver.observe(element);
    });
  }
  observeBlocks();
  new MutationObserver(observeBlocks).observe(document.querySelector('#listing-grid'), {childList:true});

  // Sky silhouettes are traced in each source photo's pixel coordinates.
  // Reproject to the wordmark after object-fit, responsive cropping and photo zoom.
  const rooflines = [
    [[0,470],[878,470],[945,350],[1019,359],[1019,335],[1036,332],[1036,322],[1053,322],[1053,332],[1072,335],[1072,366],[1119,371],[1187,269],[1187,263],[1198,263],[1202,270],[1337,291],[1337,264],[1362,258],[1362,245],[1387,243],[1387,249],[1377,250],[1377,257],[1411,264],[1411,309],[1471,318],[1559,422],[1672,422]],
    [[0,465],[123,465],[277,298],[383,316],[476,312],[476,233],[502,230],[502,215],[520,213],[520,230],[529,230],[545,239],[623,199],[810,305],[1264,292],[1311,250],[1410,342],[1536,345]],
    [[0,400],[1220,400],[1220,345],[1255,300],[1263,244],[1275,289],[1310,247],[1420,271],[1420,190],[1427,150],[1434,183],[1455,22],[1479,174],[1487,157],[1495,195],[1500,337],[1590,337],[1610,302],[1610,272],[1630,268],[1630,290],[1738,278],[1738,250],[1754,245],[1776,256],[1776,266],[1850,261]]
  ];
  const signature = document.querySelector('.hero-signature');
  const heroPhotos = [...document.querySelectorAll('.hero-frame')];
  const compactHero = matchMedia('(max-width: 800px)');
  function updateRoofMask() {
    if (compactHero.matches) return;
    const index = heroPhotos.findIndex(photo => photo.classList.contains('is-current'));
    signature.dataset.scene = String(index);
    const photo = heroPhotos[index];
    if (!photo?.naturalWidth) return;
    const rect = photo.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const word = signature.getBoundingClientRect();
    const width = photo.clientWidth, height = photo.clientHeight;
    const fit = Math.max(width/photo.naturalWidth, height/photo.naturalHeight);
    const [px,py] = getComputedStyle(photo).objectPosition.split(' ').map(value=>parseFloat(value)/100);
    const dx = (width-photo.naturalWidth*fit)*px;
    const dy = (height-photo.naturalHeight*fit)*py;
    const points = rooflines[index].map(([x,y])=>[
      rect.left+(x*fit+dx)*rect.width/width-word.left,
      rect.top+(y*fit+dy)*rect.height/height-word.top
    ]);
    const edge = 10000;
    const polygon = [[-edge,-edge],[edge,-edge],[edge,points.at(-1)[1]],...points.reverse(),[-edge,points.at(-1)[1]]];
    signature.style.clipPath = `polygon(${polygon.map(([x,y])=>`${x.toFixed(2)}px ${y.toFixed(2)}px`).join(',')})`;
  }
  // Fade the wordmark completely before touching the photo or its mask.
  const changePhoto = changeSlide;
  let sceneTransition = false;
  changeSlide = async function(offset) {
    if (sceneTransition || offset === 0) return;
    sceneTransition = true;
    clearTimeout(timer);
    signature.classList.add('is-changing-scene');
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    try {
      await wait(motionPreference.matches || compactHero.matches ? 0 : 950);
      changePhoto(offset);
      document.querySelectorAll('[data-scene-index]').forEach(button => {
        if (+button.dataset.sceneIndex === activeSlide) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      updateRoofMask();
      await wait(motionPreference.matches ? 0 : 1700);
      updateRoofMask();
      signature.classList.remove('is-changing-scene');
      await wait(motionPreference.matches || compactHero.matches ? 0 : 1250);
    } finally {
      sceneTransition = false;
    }
  };

  document.querySelectorAll('[data-scene-index]').forEach(button => {
    button.addEventListener('click', () => changeSlide(+button.dataset.sceneIndex - activeSlide));
  });

  let roofFrame;
  let heroVisible = true;
  function animateRoofMask() {
    updateRoofMask();
    if (heroVisible && !document.hidden) roofFrame = requestAnimationFrame(animateRoofMask);
  }
  new IntersectionObserver(([entry])=>{
    heroVisible = entry.isIntersecting;
    cancelAnimationFrame(roofFrame);
    if (heroVisible) animateRoofMask();
  }).observe(document.querySelector('.hero'));
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(roofFrame);
    if (!document.hidden && heroVisible) animateRoofMask();
  });

  let queued = false;
  function updateScroll() {
    queued = false;
    if(paused) return;
    const hero = document.querySelector('.hero');
    const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    hero.style.setProperty('--hero-scroll', progress.toFixed(3));
    const signature = document.querySelector('.hero-signature');
    signature.style.transform = `translateY(${progress * -45}px)`;
    document.querySelectorAll('.card-image').forEach((image, index) => {
      const rect = image.getBoundingClientRect();
      if(rect.top > innerHeight || rect.bottom < 0) return;
      const offset = (rect.top / innerHeight - .4) * 22;
      image.style.translate = `0 ${offset * (index % 2 ? -1 : 1)}px`;
    });
  }
  addEventListener('scroll', () => {
    if(!queued) { queued = true; requestAnimationFrame(updateScroll); }
  }, {passive:true});
  function setMotion(value) {
    paused = value;
    document.body.classList.toggle('motion-paused', paused);
    // Keep the existing slideshow controls and the page-wide motion setting in sync.
    if (paused) {
      const control = document.querySelector('.scene-toggle');
      if (control.getAttribute('aria-label') === 'Pause slideshow') control.click();
      document.querySelector('.hero-signature').style.transform = '';
      document.querySelectorAll('.card-image').forEach(image => image.style.translate = '');
    }
    updateScroll();
  }
  motionPreference.addEventListener('change', event => setMotion(event.matches));
  setMotion(paused);
})();
