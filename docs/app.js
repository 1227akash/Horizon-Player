'use strict';

const REPO = '1227akash/Horizon-Player';
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 1. Mobile nav & scrolled header
const topbar = document.getElementById('topbar');
const navLinks = document.getElementById('nav-links');
const menuToggle = document.getElementById('menu-toggle');
const scrollBeam = document.getElementById('scroll-progress');

menuToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

function onScroll() {
  const y = window.scrollY;
  topbar?.classList.toggle('scrolled', y > 32);
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (scrollBeam) scrollBeam.style.transform = `scaleX(${Math.min(1, y / max)})`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 2. Scroll reveal observer
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

// 3. Ambient starlight dust canvas
const canvas = document.getElementById('ambient-canvas');
const ctx = canvas?.getContext('2d');
let cw = 0, ch = 0, mouseX = 0.5, mouseY = 0.3, rafId = 0;
const stars = Array.from({ length: 68 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 1.45 + 0.35,
  s: Math.random() * 0.00018 + 0.00005,
  p: Math.random() * Math.PI * 2,
  hue: Math.random() > 0.35 ? '56, 214, 255' : '129, 140, 248'
}));

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  cw = window.innerWidth;
  ch = window.innerHeight;
  canvas.width = Math.floor(cw * dpr);
  canvas.height = Math.floor(ch * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawAmbient(t) {
  if (!ctx || reduceMotion.matches || document.hidden) return;
  ctx.clearRect(0, 0, cw, ch);
  for (const s of stars) {
    const px = ((s.x + (mouseX - 0.5) * 0.025) * cw + Math.sin(t * 0.0004 + s.p) * 14 + cw) % cw;
    const py = ((s.y - t * s.s + (mouseY - 0.5) * 0.02) * ch % ch + ch) % ch;
    const a = 0.25 + 0.38 * (0.5 + 0.5 * Math.sin(t * 0.0014 + s.p));
    ctx.beginPath();
    ctx.fillStyle = `rgba(${s.hue}, ${a.toFixed(3)})`;
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  rafId = requestAnimationFrame(drawAmbient);
}
if (!reduceMotion.matches) rafId = requestAnimationFrame(drawAmbient);
document.addEventListener('visibilitychange', () => {
  cancelAnimationFrame(rafId);
  if (!document.hidden && !reduceMotion.matches) rafId = requestAnimationFrame(drawAmbient);
});

// 4. 3D perspective tilt on hero stage + bento spotlight glow
const stageFrame = document.getElementById('stage-frame');
window.addEventListener('pointermove', e => {
  if (reduceMotion.matches || e.pointerType !== 'mouse') return;
  mouseX = e.clientX / Math.max(1, window.innerWidth);
  mouseY = e.clientY / Math.max(1, window.innerHeight);
  if (stageFrame) {
    const rect = stageFrame.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const rx = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * -5.5;
      const ry = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 6;
      stageFrame.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  }
}, { passive: true });
document.addEventListener('pointerleave', () => {
  if (stageFrame) stageFrame.style.transform = '';
});

document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
});

// One set of screenshots for the guided tour and fullscreen gallery.
const screens = [
  [
    "home",
    "Home",
    "Continue watching or open recent media",
    "Pick up where you left off.",
    "Home brings recent videos and music together. Open a quick shortcut or browse by media type.",
    [
      "Time-based greeting",
      "Quick access to recent files",
      "Resume a video from its saved position"
    ]
  ],
  [
    "music-feed",
    "Music feed",
    "Library mixes and listening history",
    "Rediscover your library.",
    "Play a shuffled mix or browse collections built from your own songs.",
    [
      "Favorites and recently added tracks",
      "Lossless and decade collections",
      "Mini player with queue controls"
    ]
  ],
  [
    "artists",
    "Artist spotlight",
    "Artist pages and recent tracks",
    "Find your next album.",
    "Explore an artist from your library and jump back into familiar songs.",
    [
      "Artist shortcuts",
      "Artist playback",
      "Recent listening history"
    ]
  ],
  [
    "now-playing",
    "Now playing",
    "Artwork and playback controls",
    "Keep the music playing.",
    "See the cover art, control playback and return to browsing with the mini player.",
    [
      "Play, pause and skip tracks",
      "Shuffle, repeat and sleep timer",
      "Swipe down to minimize"
    ]
  ],
  [
    "audio-info",
    "Audio information",
    "Sample rate, levels and spectrogram",
    "Look inside the track.",
    "Check the decoded audio format and inspect the spectrum of each channel.",
    [
      "Sample rate and PCM format",
      "Peak and RMS levels",
      "Per-channel spectrogram"
    ]
  ],
  [
    "streaming",
    "Online streaming",
    "Stream links and manage downloads",
    "Play a link or save it for later.",
    "Paste a supported media link and choose whether to stream it or download it.",
    [
      "Direct media links",
      "Parallel download segments",
      "Download queue"
    ]
  ]
];
const activeShots = screens.map(([id, title, sub]) => [`screenshots/${id}.webp`, title, sub]);
const engineTabs = document.querySelectorAll('[data-engine]');
const engineCopy = document.getElementById('engine-copy');
const engineImg = document.getElementById('engine-img');
let switchTimer;
engineTabs.forEach(tab => tab.addEventListener('click', () => {
  const idx = screens.findIndex(([id]) => id === tab.dataset.engine);
  if (idx < 0 || tab.getAttribute('aria-pressed') === 'true') return;
  engineTabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
  clearTimeout(switchTimer);
  engineCopy.classList.add('swapping');
  engineImg.classList.add('swapping');
  switchTimer = setTimeout(() => {
    const [, name, , title, description, details] = screens[idx];
    document.getElementById('engine-badge').textContent = name;
    document.getElementById('engine-title').textContent = title;
    document.getElementById('engine-desc').textContent = description;
    document.getElementById('engine-list').replaceChildren(...details.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    engineImg.src = activeShots[idx][0];
    engineImg.alt = name;
    engineCopy.classList.remove('swapping');
    engineImg.classList.remove('swapping');
  }, reduceMotion.matches ? 0 : 140);
}));

const galleryGrid = document.getElementById('gallery-grid');
let lbIndex = 0;
activeShots.forEach(([src, title, sub], idx) => {
  const btn = document.createElement('button');
  btn.className = 'shot';
  btn.type = 'button';
  btn.setAttribute('aria-label', `Preview ${title}`);
  btn.innerHTML = `<img src="${src}" alt="${title}" loading="lazy"><figcaption>${title}<small>${sub}</small></figcaption>`;
  btn.addEventListener('click', () => openLightbox(idx));
  galleryGrid.appendChild(btn);
});
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbCap = document.getElementById('lightbox-cap');

function openLightbox(i) {
  lbIndex = (i + activeShots.length) % activeShots.length;
  const [src, title, sub] = activeShots[lbIndex];
  lbImg.src = src;
  lbImg.alt = title;
  lbCap.textContent = `${title} — ${sub}`;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}
document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
document.getElementById('lb-prev')?.addEventListener('click', () => openLightbox(lbIndex - 1));
document.getElementById('lb-next')?.addEventListener('click', () => openLightbox(lbIndex + 1));
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (!lightbox?.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
  if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
});

// 7. Copy git clone command
const copyBtn = document.getElementById('copy-clone');
copyBtn?.addEventListener('click', async () => {
  const cmd = document.getElementById('clone-cmd')?.textContent || '';
  try {
    await navigator.clipboard.writeText(cmd);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
  } catch {
    copyBtn.textContent = 'Select text';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
  }
});

// 8. Live GitHub Releases hydration (Akash Tiwari's repo)
async function hydrateRelease() {
  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const data = await res.json();
    const tag = data.tag_name || 'v1.7.1';
    document.querySelectorAll('[data-release-tag]').forEach(el => { el.textContent = tag; });
    const assets = Array.isArray(data.assets) ? data.assets : [];

    const bind = (id, sizeId, shaId, matcher) => {
      const asset = assets.find(a => matcher(a.name));
      if (!asset) return;
      const el = document.getElementById(id);
      if (el && typeof asset.browser_download_url === 'string' && asset.browser_download_url.startsWith('https://')) {
        el.href = asset.browser_download_url;
      }
      const mb = (asset.size / (1024 * 1024)).toFixed(1);
      const sz = document.getElementById(sizeId);
      if (sz) sz.textContent = `${tag} · ${mb} MiB`;
      const sh = document.getElementById(shaId);
      if (sh && asset.digest) sh.textContent = asset.digest.replace('sha256:', 'SHA-256: ').slice(0, 32) + '…';
    };

    bind('dl-arm64', 'meta-arm64', 'sha-arm64', n => n.includes('arm64-v8a') && !n.includes('no-vulkan') && n.endsWith('.apk'));
    bind('dl-universal', 'meta-universal', 'sha-universal', n => n.includes('universal') && !n.includes('no-vulkan') && n.endsWith('.apk'));
    bind('dl-novulkan', 'meta-novulkan', 'sha-novulkan', n => n.includes('no-vulkan-armeabi-v7a') && n.endsWith('.apk'));
  } catch {
    // Keep static GitHub Releases links on offline/rate-limited clients.
  }
}
hydrateRelease();
