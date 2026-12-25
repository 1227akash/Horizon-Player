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

// 5. Interactive Engine Switcher
const engines = {
  video: {
    badge: 'mpv + libplacebo + FFmpeg',
    title: 'Cinema-grade Vulkan HDR playback.',
    desc: 'Hardware-direct decoding with 10-bit tone mapping, custom GLSL shaders, OpenSubtitles REST v1, Night Warm Tint, and Always-Cool Thermal Mode.',
    bullets: [
      'HW+ Direct decode for H.265, AV1, VP9 & 10-bit HDR',
      'Lowest display refresh-rate lock during playback to save battery',
      'Portrait & landscape PiP, gesture macros & merged series sheets',
      'Independent 1-tap Clear Voice (Dialogue Focus) for movies'
    ],
    img: 'screenshots/movie_details.jpg',
    alt: 'Horizon Player movie details and episode sheet'
  },
  audio: {
    badge: 'Oboe C++ + USB DAC Driver',
    title: 'Bit-perfect lossless audio & 15-band PEQ.',
    desc: 'Bypass Android resampling with exclusive MMAP / userspace USB DAC output, searchable AutoEQ headphone profiles, and real-time FFT spectrogram analysis.',
    bullets: [
      'Smart USB DAC detection restricted strictly to TYPE_USB_DEVICE',
      'Synced word-by-word karaoke lyrics with zero-blur hierarchy',
      '15-band native C++ parametric EQ, crossfeed & EBU R128 loudnorm',
      'Audio Spectrogram analyzer (Peak, RMS, PNG export) & .cue sheets'
    ],
    img: 'screenshots/audio_player.jpg',
    alt: 'Horizon Player hi-res audio player interface'
  },
  youtube: {
    badge: 'InnerTube + SponsorBlock + 4K',
    title: 'Ad-free YouTube & Music hub up to 2160p.',
    desc: 'Stream music & videos seamlessly with SponsorBlock auto-skip, endless radio, acoustic song recognition, and instant Video-to-Audio switching.',
    bullets: [
      'Quick Picks, Liked Music, visual chapters & Members-only badges',
      'Pause/resume downloads with resolution picker & direct fallback',
      'High-bitrate Opus audio & optional JioSaavn 320 kbps matching',
      'Swipe-to-queue, offline queue preloader & VTT captions'
    ],
    img: 'screenshots/youtube_music.jpg',
    alt: 'Horizon Player YouTube Music hub'
  },
  casting: {
    badge: 'DLNA / UPnP + SMB / WebDAV',
    title: 'Cast to any TV or stream your home server.',
    desc: 'Zero-dependency local network casting and direct streaming from SMB, FTP, WebDAV, and HTTPS servers with full resume support.',
    bullets: [
      'Built-in DLNA / UPnP discovery for smart TVs & speakers',
      'Direct SMB, FTP, WebDAV & custom URL streaming',
      'HTTPS enforced for all non-local public server connections',
      'Android Auto & Car / Driving Mode ready'
    ],
    img: 'screenshots/6.jpg',
    alt: 'Horizon Player 3-column tablet audio studio'
  },
  privacy: {
    badge: 'Biometric Vault · Zero Telemetry',
    title: '100% private. Zero ads. Zero tracking.',
    desc: 'Your library stays strictly on your device. Protect sensitive folders with hardware-backed biometrics and enjoy full offline local playback.',
    bullets: [
      'Biometric Secure Folder lock with AES-encrypted backups',
      'Zero analytics SDKs, zero ad networks, zero cloud profiling',
      'Open-source AGPL-3.0 code audited directly on GitHub',
      'Android 17 Frosted Depth settings & adaptive OLED theming'
    ],
    img: 'screenshots/preferences.jpg',
    alt: 'Horizon Player preferences and privacy controls'
  }
};

const engineTabs = document.querySelectorAll('.engine-tab');
const engineCopy = document.getElementById('engine-copy');
const engineImg = document.getElementById('engine-img');

engineTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.engine;
    const data = engines[key];
    if (!data || tab.getAttribute('aria-selected') === 'true') return;
    engineTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    engineCopy.classList.add('swapping');
    engineImg.classList.add('swapping');
    setTimeout(() => {
      document.getElementById('engine-badge').textContent = data.badge;
      document.getElementById('engine-title').textContent = data.title;
      document.getElementById('engine-desc').textContent = data.desc;
      const ul = document.getElementById('engine-list');
      ul.innerHTML = '';
      data.bullets.forEach(b => {
        const li = document.createElement('li');
        li.textContent = b;
        ul.appendChild(li);
      });
      engineImg.src = data.img;
      engineImg.alt = data.alt;
      engineCopy.classList.remove('swapping');
      engineImg.classList.remove('swapping');
    }, 180);
  });
});

// 6. Gallery tabs & Lightbox
const gallerySets = {
  phone: [
    ['screenshots/home_hub.jpg', 'Home Hub', 'Continue watching & pulsing audio rail'],
    ['screenshots/audio_player.jpg', 'Hi-Res Audio Player', 'Waveform seekbar & lossless badges'],
    ['screenshots/audio_lyrics.jpg', 'Synced Lyrics', 'Word-by-word karaoke wipe & crisp depth'],
    ['screenshots/movie_details.jpg', 'Movie Details', 'TMDB art, episodes & metadata'],
    ['screenshots/youtube_music.jpg', 'YouTube Music', 'Quick Picks, radio & song recognition'],
    ['screenshots/youtube_subscriptions.jpg', 'YouTube Feed', 'Ad-free subscriptions & chapters'],
    ['screenshots/music_rail.jpg', 'Music & Audio Pulsing', 'Dynamic frosted glass mini-player'],
    ['screenshots/preferences.jpg', 'Preferences', 'Expressive frosted depth settings']
  ],
  tablet: [
    ['screenshots/1.jpg', 'Tablet Home Hub', 'Cinematic widescreen overview & live VU meters'],
    ['screenshots/6.jpg', '3-Column Audio Studio', 'Queue, artwork & lyrics side by side'],
    ['screenshots/2.jpg', 'Movies & Series', 'Adaptive grid with instant resume'],
    ['screenshots/3.jpg', 'Video Folders', 'Smart folder browser & codec chips'],
    ['screenshots/4.jpg', 'Music Library', 'Lossless albums, artists & playlists'],
    ['screenshots/tablet_youtube_music.jpg', 'Tablet YouTube Music', 'Desktop-class streaming workspace']
  ]
};

const galleryGrid = document.getElementById('gallery-grid');
const galTabs = document.querySelectorAll('[data-gallery]');
let activeShots = gallerySets.phone;
let lbIndex = 0;

function renderGallery(kind) {
  activeShots = gallerySets[kind];
  galleryGrid.classList.toggle('tablet', kind === 'tablet');
  galleryGrid.innerHTML = '';
  activeShots.forEach(([src, title, sub], idx) => {
    const btn = document.createElement('button');
    btn.className = 'shot';
    btn.type = 'button';
    btn.setAttribute('aria-label', `Preview ${title}`);
    btn.innerHTML = `<img src="${src}" alt="${title}" loading="lazy"><figcaption>${title}<small>${sub}</small></figcaption>`;
    btn.addEventListener('click', () => openLightbox(idx));
    galleryGrid.appendChild(btn);
  });
}
galTabs.forEach(tab => tab.addEventListener('click', () => {
  galTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
  renderGallery(tab.dataset.gallery);
}));
renderGallery('phone');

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
    const tag = data.tag_name || 'v1.5.9';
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
      if (sz) sz.textContent = `${tag} · ${mb} MB`;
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
