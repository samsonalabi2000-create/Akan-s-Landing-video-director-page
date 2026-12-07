/* ============================================
   AKAN — CINEMATIC PORTFOLIO JS
   Add this block to js/main.js (before closing })
   ============================================ */

(function initPortfolio() {

  /* ── References ── */
  var catBtns    = document.querySelectorAll('.cat-nav-btn');
  var heroLayers = document.querySelectorAll('.hero-layer');
  var reelItems  = document.querySelectorAll('.reel-item');
  var reelTrack  = document.getElementById('reel-track');
  var reelDots   = document.getElementById('reel-dots');
  var reelPrev   = document.getElementById('reel-prev');
  var reelNext   = document.getElementById('reel-next');
  var heroLabel  = document.getElementById('hero-label');
  var heroCatEl  = document.getElementById('hero-cat-label');
  var heroTitleEl= document.getElementById('hero-title');
  var heroDescEl = document.getElementById('hero-desc');
  var timecode   = document.getElementById('timecode');

  if (!catBtns.length || !reelTrack) return;

  var currentCat = 'all';
  var activeItem = null;

  /* ── Category metadata ── */
  var catMeta = {
    all:        { label: 'All Categories',  title: 'Featured Reel',       desc: 'A full body of work spanning cinematic videography, photography, fashion, and commercial production.' },
    video:      { label: 'Videography',     title: 'Cinematic Reels',     desc: 'High-energy music videos, short films, and documentary storytelling at cinema quality.' },
    photo:      { label: 'Photography',     title: 'Portrait & Editorial',desc: 'Precise, emotive photography from intimate portraits to full editorial shoots.' },
    commercial: { label: 'Commercial',      title: 'Brand Campaigns',     desc: 'Visual content that converts — product showcases, brand identity films, and advertising.' },
    fashion:    { label: 'Fashion',         title: 'Style & Culture',     desc: 'High fashion editorial work, lookbooks, and behind-the-scenes documentation.' },
    events:     { label: 'Events',          title: 'Live Moments',        desc: 'Concert coverage, weddings, and cultural events captured with cinematic precision.' }
  };

  /* ── Timecode ticker ── */
  if (timecode) {
    var t = 0;
    setInterval(function() {
      t++;
      var hh = String(Math.floor(t/3600)).padStart(2,'0');
      var mm = String(Math.floor((t%3600)/60)).padStart(2,'0');
      var ss = String(t%60).padStart(2,'0');
      var ff = String(Math.floor(Math.random()*24)).padStart(2,'0');
      timecode.textContent = hh+':'+mm+':'+ss+':'+ff;
    }, 1000);
  }

  /* ── Build progress dots ── */
  function buildDots() {
    if (!reelDots) return;
    reelDots.innerHTML = '';
    var visible = getVisibleItems();
    visible.forEach(function(_, i) {
      var dot = document.createElement('button');
      dot.className = 'reel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to item ' + (i+1));
      dot.addEventListener('click', function() {
        scrollToItem(visible[i]);
      });
      reelDots.appendChild(dot);
    });
  }

  function getVisibleItems() {
    return Array.from(reelItems).filter(function(el) {
      return !el.classList.contains('cat-hidden');
    });
  }

  /* ── Update dot active state on scroll ── */
  function updateDots() {
    if (!reelDots) return;
    var dots = reelDots.querySelectorAll('.reel-dot');
    var visible = getVisibleItems();
    var trackLeft = reelTrack.getBoundingClientRect().left;
    var closest = 0;
    var minDist = Infinity;
    visible.forEach(function(item, i) {
      var dist = Math.abs(item.getBoundingClientRect().left - trackLeft);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    dots.forEach(function(d, i) {
      d.classList.toggle('active', i === closest);
    });
  }

  if (reelTrack) {
    reelTrack.addEventListener('scroll', updateDots, { passive: true });
  }

  /* ── Scroll reel to specific item ── */
  function scrollToItem(item) {
    if (!item || !reelTrack) return;
    var offset = item.offsetLeft - 32;
    reelTrack.scrollTo({ left: offset, behavior: 'smooth' });
  }

  /* ── Arrow buttons ── */
  if (reelPrev) {
    reelPrev.addEventListener('click', function() {
      reelTrack.scrollBy({ left: -280, behavior: 'smooth' });
    });
  }
  if (reelNext) {
    reelNext.addEventListener('click', function() {
      reelTrack.scrollBy({ left: 280, behavior: 'smooth' });
    });
  }

  /* ── Switch hero panel ── */
  function switchHero(cat, srcOverride, typeOverride, titleOverride, descOverride) {
    /* Text transition out */
    if (heroLabel) heroLabel.classList.add('transitioning');

    var targetLayer;
    if (srcOverride) {
      /* Use a generic overlay layer driven by a clicked thumb */
      targetLayer = document.querySelector('.hero-layer[data-hero="all"]');
      var media = targetLayer.querySelector('video, img');
      if (typeOverride === 'video' && media.tagName === 'VIDEO') {
        media.src = srcOverride;
        media.load(); media.play();
      } else if (typeOverride === 'image') {
        /* swap to image — create if needed */
        var imgEl = targetLayer.querySelector('img');
        if (!imgEl) {
          imgEl = document.createElement('img');
          targetLayer.appendChild(imgEl);
          if (media) media.style.display = 'none';
        }
        imgEl.src = srcOverride;
        imgEl.style.display = '';
      }
    } else {
      targetLayer = document.querySelector('.hero-layer[data-hero="' + cat + '"]');
    }

    /* Fade layers */
    heroLayers.forEach(function(l) { l.classList.remove('active'); });
    if (targetLayer) {
      targetLayer.classList.add('active');
      var vid = targetLayer.querySelector('video');
      if (vid) { vid.currentTime = 0; vid.play().catch(function(){}); }
    }

    /* Update text after short delay */
    setTimeout(function() {
      var meta = catMeta[cat] || catMeta['all'];
      if (heroCatEl) heroCatEl.textContent = titleOverride ? catMeta[cat]?.label || 'Work' : meta.label;
      if (heroTitleEl) heroTitleEl.textContent = titleOverride || meta.title;
      if (heroDescEl) heroDescEl.textContent = descOverride || meta.desc;
      if (heroLabel) heroLabel.classList.remove('transitioning');
    }, 200);
  }

  /* ── Filter reel by category ── */
  function filterReel(cat) {
    var countEl = document.getElementById('reel-label');
    var countNumEl = document.getElementById('reel-count');
    var count = 0;

    reelItems.forEach(function(item) {
      var itemCat = item.dataset.category;
      var show = cat === 'all' || itemCat === cat;
      item.classList.toggle('cat-hidden', !show);
      if (show) count++;
    });

    if (countEl) countEl.textContent = catMeta[cat]?.label || 'All Work';
    if (countNumEl) countNumEl.textContent = count + ' item' + (count !== 1 ? 's' : '');

    /* Scroll reel back to start */
    if (reelTrack) reelTrack.scrollTo({ left: 0, behavior: 'smooth' });

    /* Set first visible item as active */
    var first = getVisibleItems()[0];
    setActiveThumb(first);

    /* Rebuild dots */
    buildDots();
  }

  /* ── Set active thumbnail ── */
  function setActiveThumb(item) {
    reelItems.forEach(function(el) { el.classList.remove('reel-active'); });
    if (!item) return;
    item.classList.add('reel-active');
    activeItem = item;

    /* Play this thumb's video */
    var vid = item.querySelector('video');
    if (vid) { vid.currentTime = 0; vid.play().catch(function(){}); }

    /* Switch hero */
    var src  = item.dataset.heroSrc;
    var type = item.dataset.heroType;
    var title= item.dataset.title;
    var desc = item.dataset.desc;
    switchHero(currentCat, src, type, title, desc);
  }

  /* ── Category nav click ── */
  catBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var cat = btn.dataset.cat;
      currentCat = cat;

      catBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');

      filterReel(cat);
      switchHero(cat);
    });
  });

  /* ── Reel thumb click ── */
  reelItems.forEach(function(item) {
    item.addEventListener('click', function() {
      setActiveThumb(item);
      scrollToItem(item);
    });

    /* Hover: play video preview */
    var vid = item.querySelector('video');
    if (vid) {
      item.addEventListener('mouseenter', function() {
        vid.play().catch(function(){});
      });
      item.addEventListener('mouseleave', function() {
        if (!item.classList.contains('reel-active')) {
          vid.pause();
        }
      });
    }
  });

  /* ── Init ── */
  filterReel('all');
  buildDots();

  /* Also pause all non-active videos initially to save bandwidth */
  reelItems.forEach(function(item) {
    if (!item.classList.contains('reel-active')) {
      var v = item.querySelector('video');
      if (v) v.pause();
    }
  });

})();
