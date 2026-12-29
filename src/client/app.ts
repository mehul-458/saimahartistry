/* ============================================================================
   saimahartistry — Typed Frontend Application (TypeScript Source)
   Compile with: npm run build  (outputs to public/js/app.js)
   ============================================================================ */

declare const lucide: { createIcons: () => void };

type ThemeMode = 'ivory' | 'noir';
type LookCategory = 'all' | 'bridal' | 'engagement' | 'party' | 'hairstyle';
type GalleryCategory = 'all' | 'hairstyle' | 'bridal' | 'party';
type GalleryView = 'horizontal' | 'grid';
type TimeSlotKey = 'morning_10_15' | 'evening_17_21';

interface PortfolioLook {
  id: string;
  title: string;
  category: Exclude<LookCategory, 'all'>;
  categoryLabel: string;
  img: string;
  shortDesc: string;
  skinPrep: string;
  keyNotes: string;
  duration: string;
}

interface FanPhoto {
  id: string;
  slot: number;
  title: string;
  cat: string;
  img: string;
}

interface GalleryItem {
  id: string;
  title: string;
  cat: Exclude<GalleryCategory, 'all'>;
  tag: string;
  img: string;
}

interface ReviewItem {
  id: string;
  name: string;
  service: string;
  rating: number;
  comment: string;
  photoUrl?: string | null;
}

interface AppState {
  theme: ThemeMode;
  lookFilter: LookCategory;
  galleryFilter: GalleryCategory;
  galleryView: GalleryView;
  baPercent: number;
  reviewRating: number;
  selectedSlot: TimeSlotKey | '';
}

const PORTFOLIO_LOOKS: PortfolioLook[] = [
  {
    id: 'ivory-bridal',
    title: 'Ivory Organza Dewy Bride',
    category: 'bridal',
    categoryLabel: 'Bridal Makeup',
    img: '/assets/bridal-ivory.jpg',
    shortDesc: 'Sunlit glass-skin bridal base with rose-gold satin lids and rosewood velvet lips.',
    skinPrep: 'Hydrating peptide mist, illuminating silk primer & sheer airbrush veil.',
    keyNotes: 'Rose-gold micro-shimmer, individual flutter lashes, satin rosewood lip.',
    duration: '2.5 Hours · 16hr Wear'
  },
  {
    id: 'regal-gold-bride',
    title: 'Regal Kundan & Gold Bride',
    category: 'bridal',
    categoryLabel: 'Bridal Makeup',
    img: '/assets/bridal-gold.jpg',
    shortDesc: 'Timeless gold-foil lid dimension paired with deep berry-rose couture lips.',
    skinPrep: 'Velvet-matte T-zone control with radiant cheekbone highlight.',
    keyNotes: '24k champagne gold lid wash, crisp smoked wing, velvet berry lip.',
    duration: '3 Hours · Traditional Bridal'
  },
  {
    id: 'pastel-engagement',
    title: 'Ethereal Rose Engagement',
    category: 'engagement',
    categoryLabel: 'Engagement',
    img: '/assets/engagement-rose.jpg',
    shortDesc: 'Dreamy champagne-pink shimmer, draped blush, and plush petal-pink gloss.',
    skinPrep: 'Luminous glass-skin serum base with diffused cream blush.',
    keyNotes: 'Champagne-pearl lid sparkle, feathered brows, glass petal lip.',
    duration: '2 Hours · Daylight & Flash Ready'
  },
  {
    id: 'bronze-party',
    title: 'Golden Hour Bronze Smokey',
    category: 'party',
    categoryLabel: 'Party Makeup',
    img: '/assets/party-bronze.jpg',
    shortDesc: 'Sultry espresso-bronze smokey eyes with sculpted glow and caramel nude gloss.',
    skinPrep: 'Warm golden illuminator under medium-buildable satin foundation.',
    keyNotes: 'Smudged kohl lashline, inner-corner gold pop, caramel gloss.',
    duration: '1.5 Hours · Cocktail & Sangeet'
  },
  {
    id: 'cocktail-halo',
    title: 'Champagne Halo Cocktail Glam',
    category: 'party',
    categoryLabel: 'Party Makeup',
    img: '/assets/party-cocktail.jpg',
    shortDesc: 'Luminous silver-champagne halo eye with sleek feline liner and rose-nude shine.',
    skinPrep: 'Soft-focus blurring balm with luminous editorial cheekbones.',
    keyNotes: 'Metallic champagne halo eye, sharp micro-wing, rose-nude glaze.',
    duration: '1.5 Hours · Evening Party'
  },
  {
    id: 'mogra-chignon',
    title: 'Fresh Mogra Low Chignon',
    category: 'hairstyle',
    categoryLabel: 'Hairstyle',
    img: '/assets/hair-mogra.jpg',
    shortDesc: 'Architectural textured bridal bun woven with fresh jasmine buds and pearl pins.',
    skinPrep: 'Heat-protected volume prep with flexible humidity-lock sheen spray.',
    keyNotes: 'Soft face-framing tendrils, hand-pinned fresh mogra & gold pearl pins.',
    duration: '1.25 Hours · Bridal Hair'
  }
];

const FAN_PHOTOS: FanPhoto[] = [
  { id: 'fan-l3', slot: -3, title: 'Mogra Bridal Chignon', cat: 'Hairstyle', img: '/assets/hair-mogra.jpg' },
  { id: 'fan-l2', slot: -2, title: 'Bronze Party Smokey', cat: 'Party Makeup', img: '/assets/party-bronze.jpg' },
  { id: 'fan-l1', slot: -1, title: 'Ethereal Engagement', cat: 'Engagement', img: '/assets/engagement-rose.jpg' },
  { id: 'fan-c0', slot:  0, title: 'Ivory Organza Bride', cat: 'Signature Bridal', img: '/assets/bridal-ivory.jpg' },
  { id: 'fan-r1', slot:  1, title: 'Regal Gold Bride', cat: 'Bridal Couture', img: '/assets/bridal-gold.jpg' },
  { id: 'fan-r2', slot:  2, title: 'Hollywood Glam Waves', cat: 'Hairstyle', img: '/assets/hair-waves.jpg' },
  { id: 'fan-r3', slot:  3, title: 'Floral Fishtail Braid', cat: 'Hairstyle', img: '/assets/hair-braid.jpg' }
];

const GALLERY_ITEMS: GalleryItem[] = [
  { id: 'g-1', title: 'Fresh Mogra Low Chignon', cat: 'hairstyle', tag: 'Hairstyle', img: '/assets/hair-mogra.jpg' },
  { id: 'g-2', title: 'Glossy Hollywood Waves', cat: 'hairstyle', tag: 'Hairstyle', img: '/assets/hair-waves.jpg' },
  { id: 'g-3', title: 'Baby’s Breath Fishtail Braid', cat: 'hairstyle', tag: 'Hairstyle', img: '/assets/hair-braid.jpg' },
  { id: 'g-4', title: 'Ivory Organza Bridal Glow', cat: 'bridal', tag: 'Bridal', img: '/assets/bridal-ivory.jpg' },
  { id: 'g-5', title: 'Champagne Halo Cocktail', cat: 'party', tag: 'Party Glam', img: '/assets/party-cocktail.jpg' },
  { id: 'g-6', title: 'Ethereal Rose Engagement', cat: 'bridal', tag: 'Engagement', img: '/assets/engagement-rose.jpg' },
  { id: 'g-7', title: 'Regal Gold Bridal Couture', cat: 'bridal', tag: 'Bridal', img: '/assets/bridal-gold.jpg' },
  { id: 'g-8', title: 'Golden Hour Bronze Smokey', cat: 'party', tag: 'Party Glam', img: '/assets/party-bronze.jpg' }
];

const FALLBACK_REVIEWS: ReviewItem[] = [
  {
    id: 'sample-1',
    name: 'Aishwarya Menon',
    service: 'Bridal Makeup',
    rating: 5,
    comment: 'Saimah made me feel like the most radiant version of myself! My base lasted through a 12-hour Indiranagar wedding without creasing once.',
    photoUrl: '/assets/bridal-ivory.jpg'
  },
  {
    id: 'sample-2',
    name: 'Divya Krishnan',
    service: 'Engagement Glam',
    rating: 5,
    comment: 'Loved the soft rose-champagne shimmer and how calm the entire session felt. Everyone at my Koramangala engagement asked who did my glam.',
    photoUrl: '/assets/engagement-rose.jpg'
  }
];

const appState: AppState = {
  theme: 'ivory',
  lookFilter: 'all',
  galleryFilter: 'all',
  galleryView: 'horizontal',
  baPercent: 50,
  reviewRating: 5,
  selectedSlot: ''
};

let toastTimer: number | undefined;

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg: string): void {
  const toast = document.getElementById('toast');
  const textEl = document.getElementById('toast-msg');
  if (!toast || !textEl) return;
  textEl.textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 3600);
}

function initWaveHeadline(): void {
  const el = document.getElementById('wave-headline');
  if (!el) return;
  const text = (el.textContent || '').trim();
  el.innerHTML = '';
  [...text].forEach((ch, idx) => {
    const span = document.createElement('span');
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.className = 'wave-char';
    span.style.animationDelay = `${idx * 40}ms`;
    el.appendChild(span);
  });
}

function initMagneticButtons(): void {
  document.querySelectorAll<HTMLElement>('.btn-magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e: MouseEvent) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
    btn.addEventListener('click', (e: MouseEvent) => {
      const r = btn.getBoundingClientRect();
      const circle = document.createElement('span');
      const d = Math.max(r.width, r.height);
      circle.style.width = circle.style.height = `${d}px`;
      circle.style.left = `${e.clientX - r.left - d / 2}px`;
      circle.style.top = `${e.clientY - r.top - d / 2}px`;
      circle.className = 'btn-ripple-circle';
      btn.appendChild(circle);
      window.setTimeout(() => circle.remove(), 680);
    });
  });
}

function initHeroParticles(): void {
  const canvas = document.getElementById('hero-particles') as HTMLCanvasElement | null;
  if (!canvas || !canvas.parentElement) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const mouse = { x: -999, y: -999 };
  const particles: Array<{ x: number; y: number; vx: number; vy: number; r: number; a: number }> = [];

  const resize = (): void => {
    const rect = canvas.parentElement!.getBoundingClientRect();
    w = canvas.width = rect.width;
    h = canvas.height = rect.height;
  };
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 38; i++) {
    particles.push({
      x: Math.random() * (w || 900),
      y: Math.random() * (h || 600),
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 2.1 + 0.8,
      a: Math.random() * 0.48 + 0.22
    });
  }

  canvas.parentElement.addEventListener('mousemove', (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -999;
    mouse.y = -999;
  });

  const tick = (): void => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 1) {
        p.vx += (dx / dist) * 0.14;
        p.vy += (dy / dist) * 0.14;
      }
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(184, 121, 101, ${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

function initInteractiveDeer(): void {
  const stage = document.getElementById('deer-stage');
  const canvas = document.getElementById('deer-canvas') as HTMLCanvasElement | null;
  if (!stage || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const deer = { x: 0.5, targetX: 0.5, facing: 1, stride: 0, speed: 0, jumpY: 0, jumpVy: 0, headTilt: 0 };
  const sparkles: Array<{ x: number; y: number; vx: number; vy: number; life: number; size: number }> = [];
  const ambientStars: Array<{ x: number; y: number; r: number; phase: number }> = [];

  const resize = (): void => {
    const r = stage.getBoundingClientRect();
    w = r.width;
    h = r.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ambientStars.length === 0) {
      for (let i = 0; i < 16; i++) {
        ambientStars.push({ x: Math.random() * w, y: Math.random() * (h * 0.6), r: Math.random() * 1.9 + 1, phase: Math.random() * Math.PI * 2 });
      }
    }
  };
  resize();
  window.addEventListener('resize', resize);

  const ridgeY = (px: number): number =>
    h * 0.72 + Math.sin(px * 0.008) * 6.5 + Math.sin(px * 0.023 + 1.4) * 3.2 + Math.cos(px * 0.065) * 1.3;

  const spawnSparkles = (x: number, y: number, count = 8): void => {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 2.1 + 0.6;
      sparkles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.1, life: 1, size: Math.random() * 3 + 1.4 });
    }
  };

  const triggerLeap = (): void => {
    if (deer.jumpY === 0) {
      deer.jumpVy = -7.4;
      const px = deer.x * w;
      spawnSparkles(px, ridgeY(px) - 34, 14);
    }
  };

  stage.addEventListener('mousemove', (e: MouseEvent) => {
    const r = stage.getBoundingClientRect();
    deer.targetX = Math.max(0.06, Math.min(0.94, (e.clientX - r.left) / r.width));
    deer.headTilt = Math.max(-0.35, Math.min(0.25, ((e.clientY - r.top) / r.height - 0.5) * 0.6));
  });
  stage.addEventListener('click', (e: MouseEvent) => {
    const r = stage.getBoundingClientRect();
    deer.targetX = Math.max(0.06, Math.min(0.94, (e.clientX - r.left) / r.width));
    triggerLeap();
  });
  stage.addEventListener('touchstart', (e: TouchEvent) => {
    if (!e.touches[0]) return;
    const r = stage.getBoundingClientRect();
    deer.targetX = Math.max(0.06, Math.min(0.94, (e.touches[0].clientX - r.left) / r.width));
    triggerLeap();
  }, { passive: true });

  const drawStar = (x: number, y: number, size: number, alpha: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(184, 121, 101, ${alpha})`;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
    }
    ctx.fill();
    ctx.restore();
  };

  const drawDeer = (px: number, py: number): void => {
    const deerColor = getComputedStyle(document.body).getPropertyValue('--deer-fill').trim() || '#2E1F1D';
    ctx.save();
    ctx.translate(px, py + deer.jumpY);
    ctx.scale(deer.facing, 1);
    const trot = Math.sin(deer.stride) * Math.min(1, deer.speed * 14);
    ctx.translate(0, Math.abs(trot) * -2.4);

    ctx.fillStyle = deerColor;
    ctx.strokeStyle = deerColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;

    ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-12 - trot * 6, -6); ctx.lineTo(-11 - trot * 9, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-5 + trot * 5, -6); ctx.lineTo(-6 + trot * 8, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(10 + trot * 6, -6); ctx.lineTo(9 + trot * 9, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -14); ctx.lineTo(3 - trot * 5, -6); ctx.lineTo(4 - trot * 8, 0); ctx.stroke();

    ctx.beginPath(); ctx.ellipse(0, -16, 12.5, 5.5, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-12.5, -19, 3, 1.8, -0.6, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.translate(9, -19);
    ctx.rotate(deer.headTilt);
    ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(3, -12); ctx.lineTo(7, -11); ctx.lineTo(3, 3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7.5, -12.5, 5.2, 3.2, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3.2, -16, 1.8, 3.4, -0.5, 0, Math.PI * 2); ctx.fill();

    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(5.5, -15); ctx.quadraticCurveTo(4, -24, 9, -29);
    ctx.moveTo(6.2, -21); ctx.lineTo(11, -23.5);
    ctx.moveTo(5.2, -23.5); ctx.lineTo(2, -27.5);
    ctx.moveTo(7.2, -15); ctx.quadraticCurveTo(9, -23, 14, -27.5);
    ctx.moveTo(10.5, -21.5); ctx.lineTo(14.5, -21);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  let t = 0;
  const animate = (): void => {
    t += 0.03;
    ctx.clearRect(0, 0, w, h);
    const ridgeFill = getComputedStyle(document.body).getPropertyValue('--ridge-fill').trim() || '#F8F2EE';

    for (const s of ambientStars) {
      drawStar(s.x, s.y, s.r * 1.8, 0.25 + 0.35 * Math.sin(t * 1.4 + s.phase));
    }

    const dx = deer.targetX - deer.x;
    deer.speed = Math.abs(dx);
    if (deer.speed > 0.002) {
      deer.facing = dx > 0 ? 1 : -1;
      deer.x += dx * 0.065;
      deer.stride += 0.32;
      if (Math.random() < 0.24) {
        const px = deer.x * w;
        spawnSparkles(px + deer.facing * 12, ridgeY(px) - 40, 1);
      }
    } else {
      deer.stride *= 0.9;
    }

    if (deer.jumpY < 0 || deer.jumpVy < 0) {
      deer.jumpY += deer.jumpVy;
      deer.jumpVy += 0.42;
      if (deer.jumpY >= 0) { deer.jumpY = 0; deer.jumpVy = 0; }
    }

    const deerPx = deer.x * w;
    drawDeer(deerPx, ridgeY(deerPx) + 2);

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.03;
      sp.life -= 0.024;
      if (sp.life <= 0) { sparkles.splice(i, 1); continue; }
      drawStar(sp.x, sp.y, sp.size * sp.life * 1.45, sp.life);
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) ctx.lineTo(x, ridgeY(x));
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.07)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = -4;
    ctx.fillStyle = ridgeFill;
    ctx.fill();
    ctx.restore();

    requestAnimationFrame(animate);
  };
  animate();
}

function initFanShowcase(): void {
  const stage = document.getElementById('fan-stage-container');
  const track = document.getElementById('fan-showcase');
  if (!stage || !track) return;

  stage.innerHTML = '';
  const cardEls = FAN_PHOTOS.map(item => {
    const el = document.createElement('div');
    el.className = 'fan-card group';
    el.style.zIndex = String(20 - Math.abs(item.slot));
    el.innerHTML = `
      <img src="${item.img}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/25 to-transparent text-white">
        <div class="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#E8C1B2]">${escapeHtml(item.cat)}</div>
        <div class="font-serif-editorial text-sm sm:text-lg leading-tight">${escapeHtml(item.title)}</div>
      </div>
    `;
    el.addEventListener('click', () => {
      openLightbox({
        id: item.id,
        title: item.title,
        category: 'bridal',
        categoryLabel: item.cat,
        img: item.img,
        shortDesc: 'Signature atelier look crafted for effortless movement and camera-ready glow.',
        skinPrep: 'Custom hydrating skin-prep ritual & luminous silk finish.',
        keyNotes: 'Hand-crafted by saimahartistry.',
        duration: 'Bespoke Bengaluru Session'
      });
    });
    stage.appendChild(el);
    return { el, slot: item.slot };
  });

  let targetP = 0;
  let currentP = 0;

  const computeTarget = (): void => {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    targetP = Math.max(0, Math.min(1, -rect.top / scrollable));
  };

  window.addEventListener('scroll', computeTarget, { passive: true });
  computeTarget();

  const renderSmooth = (): void => {
    currentP += (targetP - currentP) * 0.085;
    const ease = 1 - Math.pow(1 - currentP, 3);
    const stageW = stage.getBoundingClientRect().width || 900;
    const stepX = stageW < 520 ? Math.max(46, stageW / 7.1) : Math.min(176, stageW / 6.9);

    cardEls.forEach(({ el, slot }) => {
      const absSlot = Math.abs(slot);
      const localP = Math.max(0, Math.min(1, (ease - (absSlot - 1) * 0.075) / (1 - (absSlot - 1) * 0.075)));
      const tx = slot * stepX * (slot === 0 ? 0 : localP);
      const ty = absSlot * absSlot * (stageW < 520 ? 5 : 7.5) * (slot === 0 ? 0 : localP);
      const rot = slot * (stageW < 520 ? 3.5 : 4.6) * (slot === 0 ? 0 : localP);
      const sc = slot === 0 ? 1.07 - 0.07 * ease : 0.85 + (0.13 - absSlot * 0.03) * localP;
      const op = slot === 0 ? 1 : Math.min(1, localP * 1.5);

      el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${sc})`;
      el.style.opacity = String(op);
    });

    requestAnimationFrame(renderSmooth);
  };
  requestAnimationFrame(renderSmooth);
}

function moveFilterIndicator(activeBtn: HTMLElement | null): void {
  const track = document.getElementById('lookbook-filters');
  const bg = document.getElementById('filter-sliding-bg');
  if (!track || !bg || !activeBtn) return;
  const tr = track.getBoundingClientRect();
  const br = activeBtn.getBoundingClientRect();
  bg.style.width = `${br.width}px`;
  bg.style.height = `${br.height}px`;
  bg.style.transform = `translate3d(${br.left - tr.left - 5}px, ${br.top - tr.top - 5}px, 0)`;
}

function renderLookbook(): void {
  const grid = document.getElementById('lookbook-grid');
  if (!grid) return;
  const items = appState.lookFilter === 'all'
    ? PORTFOLIO_LOOKS
    : PORTFOLIO_LOOKS.filter(l => l.category === appState.lookFilter);

  grid.innerHTML = items.map((item, idx) => `
    <div class="tilt-card-shell card-animate-in" style="animation-delay: ${idx * 65}ms" data-look-id="${item.id}">
      <div class="tilt-card-inner">
        <div class="card-face">
          <div class="spotlight-overlay"></div>
          <img src="${item.img}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"></div>
          <div class="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <span class="px-3 py-1 rounded-full text-[11px] uppercase tracking-wider backdrop-blur-md bg-black/45 text-white">${escapeHtml(item.categoryLabel)}</span>
            <button type="button" class="flip-trigger-btn inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] backdrop-blur-md bg-white/90 text-[#251918] font-medium hover:bg-white transition-colors">
              <i data-lucide="rotate-cw" class="w-3 h-3"></i>
              <span>Notes</span>
            </button>
          </div>
          <div class="absolute inset-x-0 bottom-0 p-5 text-white z-10">
            <h3 class="font-serif-editorial text-2xl sm:text-3xl leading-tight">${escapeHtml(item.title)}</h3>
            <p class="text-xs text-white/80 mt-1.5 line-clamp-2">${escapeHtml(item.shortDesc)}</p>
          </div>
        </div>

        <div class="card-face card-face-back">
          <div class="flex-1 min-h-0 flex flex-col">
            <div class="flex items-center justify-between mb-3 shrink-0">
              <span class="text-[11px] uppercase tracking-widest font-medium" style="color: var(--accent-gold);">${escapeHtml(item.categoryLabel)} · Artistry</span>
              <button type="button" class="flip-trigger-btn inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] border hover:border-[var(--accent-gold)] transition-colors" style="border-color: var(--border-soft);">
                <i data-lucide="rotate-ccw" class="w-3 h-3"></i>
                <span>Front</span>
              </button>
            </div>
            <h3 class="font-serif-editorial text-2xl sm:text-[26px] leading-snug mb-2 shrink-0">${escapeHtml(item.title)}</h3>
            <p class="text-xs leading-relaxed mb-3.5 shrink-0" style="color: var(--text-muted);">${escapeHtml(item.shortDesc)}</p>

            <div class="space-y-2.5 text-xs overflow-y-auto pr-0.5">
              <div class="p-3 rounded-2xl border" style="background: var(--bg-primary); border-color: var(--border-soft);">
                <div class="font-semibold mb-1" style="color: var(--accent-gold);">Skin &amp; Base Prep</div>
                <div class="leading-relaxed" style="color: var(--text-muted);">${escapeHtml(item.skinPrep)}</div>
              </div>
              <div class="p-3 rounded-2xl border" style="background: var(--bg-primary); border-color: var(--border-soft);">
                <div class="font-semibold mb-1" style="color: var(--accent-gold);">Signature Finish</div>
                <div class="leading-relaxed" style="color: var(--text-muted);">${escapeHtml(item.keyNotes)}</div>
              </div>
            </div>
          </div>

          <div class="pt-3.5 border-t flex items-center justify-between gap-3 shrink-0" style="border-color: var(--border-soft);">
            <span class="text-[11px] font-medium" style="color: var(--text-muted);">${escapeHtml(item.duration)}</span>
            <button type="button" class="book-this-look-btn px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide shadow-sm" data-look-title="${escapeHtml(item.title)}" data-look-cat="${escapeHtml(item.category)}" style="background: var(--text-primary); color: var(--bg-primary);">
              Book Look
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  lucide.createIcons();

  grid.querySelectorAll<HTMLElement>('.tilt-card-shell').forEach(shell => {
    const inner = shell.querySelector<HTMLElement>('.tilt-card-inner');
    const spot = shell.querySelector<HTMLElement>('.spotlight-overlay');
    if (!inner || !spot) return;

    shell.addEventListener('mousemove', (e: MouseEvent) => {
      if (shell.classList.contains('is-flipped')) return;
      const r = shell.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      inner.style.transform = `rotateX(${((y / r.height) - 0.5) * -11}deg) rotateY(${((x / r.width) - 0.5) * 11}deg) scale3d(1.015, 1.015, 1.015)`;
      spot.style.setProperty('--mx', `${x}px`);
      spot.style.setProperty('--my', `${y}px`);
    });
    shell.addEventListener('mouseleave', () => {
      if (shell.classList.contains('is-flipped')) return;
      inner.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });

    shell.querySelectorAll<HTMLButtonElement>('.flip-trigger-btn').forEach(btn => {
      btn.addEventListener('click', (e: MouseEvent) => {
        e.stopPropagation();
        shell.classList.toggle('is-flipped');
        if (!shell.classList.contains('is-flipped')) inner.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });

    const bookBtn = shell.querySelector<HTMLButtonElement>('.book-this-look-btn');
    if (bookBtn) {
      bookBtn.addEventListener('click', (e: MouseEvent) => {
        e.stopPropagation();
        const title = bookBtn.getAttribute('data-look-title') || '';
        const notesEl = document.getElementById('bk-notes') as HTMLTextAreaElement | null;
        if (notesEl) notesEl.value = `Interested in the "${title}" look.`;
        document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`Booking form prefilled for "${title}"`);
      });
    }
  });
}

function initLookbookFilters(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.look-filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      appState.lookFilter = (btn.getAttribute('data-filter') || 'all') as LookCategory;
      buttons.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      moveFilterIndicator(btn);
      renderLookbook();
    });
  });
  requestAnimationFrame(() => moveFilterIndicator(document.querySelector<HTMLElement>('.look-filter-btn.is-active')));
  window.addEventListener('resize', () => {
    moveFilterIndicator(document.querySelector<HTMLElement>('.look-filter-btn.is-active'));
  });
}

function initBeforeAfter(): void {
  const container = document.getElementById('ba-slider');
  const beforeWrap = document.getElementById('ba-before-wrap');
  const line = document.getElementById('ba-line');
  const knob = document.getElementById('ba-knob');
  if (!container || !beforeWrap || !line || !knob) return;

  let dragging = false;
  const setPos = (pct: number): void => {
    const p = Math.max(0, Math.min(100, pct));
    appState.baPercent = p;
    beforeWrap.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    line.style.left = `${p}%`;
    knob.style.left = `${p}%`;
    knob.setAttribute('aria-valuenow', String(Math.round(p)));
  };

  container.addEventListener('pointerdown', (e: PointerEvent) => {
    dragging = true;
    container.setPointerCapture(e.pointerId);
    const r = container.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  });
  container.addEventListener('pointermove', (e: PointerEvent) => {
    if (!dragging) return;
    const r = container.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  });
  container.addEventListener('pointerup', () => { dragging = false; });
  container.addEventListener('pointercancel', () => { dragging = false; });

  document.querySelectorAll<HTMLButtonElement>('.ba-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => setPos(Number(btn.getAttribute('data-ba-pos'))));
  });
  setPos(50);
}

function renderGallery(): void {
  const container = document.getElementById('gallery-container');
  const scrollControls = document.getElementById('gallery-scroll-controls');
  if (!container || !scrollControls) return;

  const filtered = appState.galleryFilter === 'all'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter(i => i.cat === appState.galleryFilter);

  if (appState.galleryView === 'horizontal') {
    container.className = 'flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory scroll-smooth';
    scrollControls.classList.remove('hidden');
  } else {
    container.className = 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5';
    scrollControls.classList.add('hidden');
  }

  const cardWidthClass = appState.galleryView === 'horizontal' ? 'shrink-0 w-[235px] sm:w-[280px] snap-start' : 'w-full';
  container.innerHTML = filtered.map(item => `
    <article class="${cardWidthClass} group relative rounded-2xl overflow-hidden border shadow-sm cursor-pointer transition-transform duration-300 hover:-translate-y-1" data-gid="${item.id}" style="border-color: var(--border-soft); background: var(--bg-card);">
      <div class="aspect-[3/4] overflow-hidden">
        <img src="${item.img}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      </div>
      <div class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider backdrop-blur-md bg-black/45 text-white">${escapeHtml(item.tag)}</div>
      <div class="p-3.5 flex items-center justify-between gap-2">
        <h3 class="font-serif-editorial text-xl truncate">${escapeHtml(item.title)}</h3>
        <i data-lucide="maximize-2" class="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100"></i>
      </div>
    </article>
  `).join('');

  lucide.createIcons();

  container.querySelectorAll<HTMLElement>('article[data-gid]').forEach(art => {
    art.addEventListener('click', () => {
      const item = GALLERY_ITEMS.find(g => g.id === art.getAttribute('data-gid'));
      if (!item) return;
      openLightbox({
        id: item.id,
        title: item.title,
        category: 'hairstyle',
        categoryLabel: item.tag,
        img: item.img,
        shortDesc: 'Curated editorial hair & beauty archive by saimahartistry.',
        skinPrep: item.cat === 'hairstyle' ? 'Silk heat-protectant prep & flexible volume hold.' : 'Skin-first luminous studio finish.',
        keyNotes: 'Available for Bengaluru bridal, engagement & party bookings.',
        duration: 'Custom Bengaluru Session'
      });
    });
  });
}

function initGalleryControls(): void {
  document.querySelectorAll<HTMLButtonElement>('.gallery-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.galleryFilter = (btn.getAttribute('data-gfilter') || 'all') as GalleryCategory;
      document.querySelectorAll('.gallery-filter-btn').forEach(b => b.classList.remove('filter-pill-active'));
      btn.classList.add('filter-pill-active');
      renderGallery();
    });
  });

  const hBtn = document.getElementById('view-horizontal-btn');
  const gBtn = document.getElementById('view-grid-btn');
  hBtn?.addEventListener('click', () => {
    appState.galleryView = 'horizontal';
    hBtn.classList.add('filter-pill-active');
    gBtn?.classList.remove('filter-pill-active');
    renderGallery();
  });
  gBtn?.addEventListener('click', () => {
    appState.galleryView = 'grid';
    gBtn.classList.add('filter-pill-active');
    hBtn?.classList.remove('filter-pill-active');
    renderGallery();
  });

  const container = document.getElementById('gallery-container');
  document.getElementById('gal-prev-btn')?.addEventListener('click', () => container?.scrollBy({ left: -300, behavior: 'smooth' }));
  document.getElementById('gal-next-btn')?.addEventListener('click', () => container?.scrollBy({ left: 300, behavior: 'smooth' }));
}

function renderApprovedReviews(reviews: ReviewItem[]): void {
  const grid = document.getElementById('approved-reviews-grid');
  if (!grid) return;
  const list = reviews.length > 0 ? reviews : FALLBACK_REVIEWS;
  grid.innerHTML = list.map(r => `
    <article class="rounded-2xl p-5 border flex flex-col justify-between gap-4 shadow-sm" style="background: var(--bg-card); border-color: var(--border-soft);">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="text-sm tracking-widest" style="color: var(--accent-gold);">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider" style="background: var(--bg-secondary); color: var(--accent-gold);">Verified</span>
        </div>
        <p class="text-xs sm:text-sm leading-relaxed mb-3" style="color: var(--text-muted);">“${escapeHtml(r.comment)}”</p>
        ${r.photoUrl ? `<img src="${r.photoUrl}" alt="Client look by ${escapeHtml(r.name)}" class="w-full h-44 object-cover rounded-xl border" style="border-color: var(--border-soft);" />` : ''}
      </div>
      <div class="pt-3 border-t flex items-center justify-between text-xs" style="border-color: var(--border-soft);">
        <span class="font-medium">${escapeHtml(r.name)}</span>
        <span style="color: var(--text-muted);">${escapeHtml(r.service)}</span>
      </div>
    </article>
  `).join('');
}

async function loadLiveReviews(): Promise<void> {
  try {
    const res = await fetch('/api/reviews');
    if (!res.ok) { renderApprovedReviews(FALLBACK_REVIEWS); return; }
    const data = await res.json();
    renderApprovedReviews(Array.isArray(data.reviews) ? data.reviews : FALLBACK_REVIEWS);
  } catch {
    renderApprovedReviews(FALLBACK_REVIEWS);
  }
}

function initReviewsSection(): void {
  const starBtns = document.querySelectorAll<HTMLButtonElement>('.star-btn');
  starBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      appState.reviewRating = Number(btn.getAttribute('data-star'));
      starBtns.forEach(s => {
        s.style.opacity = Number(s.getAttribute('data-star')) <= appState.reviewRating ? '1' : '0.3';
      });
    });
  });

  const photoInput = document.getElementById('rev-photo') as HTMLInputElement | null;
  const photoLabel = document.getElementById('rev-photo-label');
  photoInput?.addEventListener('change', () => {
    if (photoLabel) {
      photoLabel.textContent = photoInput.files?.[0]
        ? `Attached: ${photoInput.files[0].name}`
        : 'Attach your look photo (optional · JPG/PNG/WebP)';
    }
  });

  const revForm = document.getElementById('review-form') as HTMLFormElement | null;
  revForm?.addEventListener('submit', async (e: SubmitEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('clientName', (document.getElementById('rev-name') as HTMLInputElement).value.trim());
    fd.append('serviceLabel', (document.getElementById('rev-service') as HTMLSelectElement).value);
    fd.append('rating', String(appState.reviewRating));
    fd.append('comment', (document.getElementById('rev-comment') as HTMLTextAreaElement).value.trim());
    if (photoInput?.files?.[0]) fd.append('photo', photoInput.files[0]);

    try {
      const res = await fetch('/api/reviews', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review.');
        return;
      }
      showToast(data.message || 'Submitted for Saimah’s verification!');
      revForm.reset();
      if (photoLabel) photoLabel.textContent = 'Attach your look photo (optional · JPG/PNG/WebP)';
    } catch {
      showToast('Upload failed — please check file type (JPG/PNG/WebP, max 5MB).');
    }
  });

  loadLiveReviews();
}

const HOURLY_SLOTS_UI = [
  { key: '10:00', label: '10:00 AM', session: 'morning' },
  { key: '11:00', label: '11:00 AM', session: 'morning' },
  { key: '12:00', label: '12:00 PM', session: 'morning' },
  { key: '13:00', label: '1:00 PM',  session: 'morning' },
  { key: '14:00', label: '2:00 PM',  session: 'morning' },
  { key: '15:00', label: '3:00 PM',  session: 'morning' },
  { key: '17:00', label: '5:00 PM',  session: 'evening' },
  { key: '18:00', label: '6:00 PM',  session: 'evening' },
  { key: '19:00', label: '7:00 PM',  session: 'evening' },
  { key: '20:00', label: '8:00 PM',  session: 'evening' },
  { key: '21:00', label: '9:00 PM',  session: 'evening' }
];

function renderSlotButtons() {
  const morningGrid = document.getElementById('morning-slots-grid');
  const eveningGrid = document.getElementById('evening-slots-grid');
  const hiddenSlot = document.getElementById('bk-slot');
  if (!morningGrid || !eveningGrid || !hiddenSlot) return;

  const makeBtn = (s) => `
    <button type="button" data-slot="${s.key}"
      class="slot-card text-left px-3.5 py-3 rounded-xl border flex items-center justify-between gap-2"
      style="background: var(--bg-primary); border-color: var(--border-soft);">
      <span class="slot-time text-sm font-semibold">${s.label}</span>
      <span data-slot-badge="${s.key}" class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-700">Available</span>
    </button>`;

  morningGrid.innerHTML = HOURLY_SLOTS_UI.filter(s => s.session === 'morning').map(makeBtn).join('');
  eveningGrid.innerHTML = HOURLY_SLOTS_UI.filter(s => s.session === 'evening').map(makeBtn).join('');

  document.querySelectorAll('[data-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      appState.selectedSlot = btn.getAttribute('data-slot') || '';
      hiddenSlot.value = appState.selectedSlot;
      document.querySelectorAll('[data-slot]').forEach(b => {
        b.classList.toggle('is-selected', b.getAttribute('data-slot') === appState.selectedSlot);
      });
    });
  });
}

async function syncAvailability() {
  const dateInput = document.getElementById('bk-date');
  if (!dateInput || !dateInput.value) return;
  try {
    const res = await fetch(`/api/availability?date=${encodeURIComponent(dateInput.value)}&_=${Date.now()}`, {
      cache: 'no-store'
    });
    if (!res.ok) return;
    const { slots = {} } = await res.json();

    for (const s of HOURLY_SLOTS_UI) {
      const btn = document.querySelector(`[data-slot="${s.key}"]`);
      const badge = document.querySelector(`[data-slot-badge="${s.key}"]`);
      if (!btn || !badge) continue;

      const info = slots[s.key] || { available: true, reason: 'open' };
      const avail = info.available !== false;
      const isBooked = info.reason === 'booked';
      const labelText = avail ? 'Available' : (isBooked ? 'Booked' : 'Closed');

      btn.disabled = !avail;
      btn.classList.toggle('is-booked', !avail);
      badge.textContent = labelText;
      badge.className = avail
        ? 'px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-700'
        : (isBooked
            ? 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-700'
            : 'px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-500/15 text-stone-500');

      if (!avail && appState.selectedSlot === s.key) {
        appState.selectedSlot = '';
        const hiddenSlot = document.getElementById('bk-slot');
        if (hiddenSlot) hiddenSlot.value = '';
        btn.classList.remove('is-selected');
      }
    }
  } catch { /* offline fallback */ }
}

function initBookingSystem() {
  const dateInput = document.getElementById('bk-date');
  const hiddenSlot = document.getElementById('bk-slot');
  const form = document.getElementById('booking-form');
  if (!dateInput || !hiddenSlot || !form) return;

  renderSlotButtons();

  const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  dateInput.min = todayStr;
  dateInput.value = todayStr;

  dateInput.addEventListener('change', () => {
    appState.selectedSlot = '';
    hiddenSlot.value = '';
    document.querySelectorAll('[data-slot]').forEach(b => b.classList.remove('is-selected'));
    syncAvailability();
  });

  window.addEventListener('focus', syncAvailability);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncAvailability();
  });
  setInterval(() => {
    if (document.visibilityState === 'visible') syncAvailability();
  }, 10000);
  syncAvailability();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = document.getElementById('booking-submit-btn');
    const btnText = document.getElementById('booking-btn-text');
    if (!hiddenSlot.value) {
      showToast('Please select an available time slot first.');
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = 'Locking Slot...';
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: document.getElementById('bk-name').value.trim(),
          phone: document.getElementById('bk-phone').value.trim(),
          email: document.getElementById('bk-email').value.trim(),
          serviceKey: document.getElementById('bk-service').value,
          quantity: 1,
          eventDate: dateInput.value,
          timeSlot: hiddenSlot.value,
          location: document.getElementById('bk-area').value,
          notes: document.getElementById('bk-notes').value.trim()
        })
      });
      const data = await res.json();
      if (res.status === 409) {
        showToast(data.error || 'This time slot was just booked by another client.');
        syncAvailability();
      } else if (!res.ok) {
        showToast(data.error || 'Could not complete booking.');
      } else {
        const bk = data.booking;
        const msg = bk.whatsappAutoSent
          ? `${bk.timeWindow} slot locked! WhatsApp confirmation sent to ${bk.phone}.`
          : `${bk.timeWindow} slot locked! Confirmation ready for WhatsApp & ${bk.email}.`;
        showToast(msg);

        let receipt = document.getElementById('booking-confirmation-card');
        if (!receipt) {
          receipt = document.createElement('div');
          receipt.id = 'booking-confirmation-card';
          receipt.className = 'sm:col-span-2 mt-2 p-5 rounded-2xl border space-y-3';
          receipt.style.cssText = 'background: var(--bg-primary); border-color: var(--accent-gold);';
          form.appendChild(receipt);
        }
        receipt.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm font-semibold" style="color: var(--accent-gold);">✓ Booking Confirmed · ${escapeHtml(bk.timeWindow)} IST</div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-700">
              ${bk.whatsappAutoSent ? 'WhatsApp Sent Automatically' : 'Slot Locked'}
            </span>
          </div>
          <div class="text-xs leading-relaxed" style="color: var(--text-muted);">
            <strong>${escapeHtml(bk.customerName)}</strong> · ${escapeHtml(bk.serviceLabel)} · <strong>${escapeHtml(bk.eventDate)}</strong> (${escapeHtml(bk.timeWindow)} IST)<br/>
            Area: ${escapeHtml(bk.location)} · Total: <strong>₹${Number(bk.totalInr || 0).toLocaleString('en-IN')}</strong>
          </div>
          ${!bk.whatsappAutoSent && bk.whatsappUrl ? `
            <a href="${bk.whatsappUrl}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white"
              style="background: #25D366;">
              Open Confirmation in WhatsApp →
            </a>` : ''}
        `;

        const keepDate = dateInput.value;
        form.reset();
        dateInput.value = keepDate;
        appState.selectedSlot = '';
        hiddenSlot.value = '';
        document.querySelectorAll('[data-slot]').forEach(b => b.classList.remove('is-selected'));
        syncAvailability();
      }
    } catch {
      showToast('Network error — please try again.');
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = 'Lock My Slot & Request Email';
    }
  });
}

function openLightbox(item: PortfolioLook): void {
  const modal = document.getElementById('lightbox-modal');
  if (!modal) return;
  (document.getElementById('lightbox-img') as HTMLImageElement).src = item.img;
  document.getElementById('lightbox-cat')!.textContent = item.categoryLabel;
  document.getElementById('lightbox-title')!.textContent = item.title;
  document.getElementById('lightbox-desc')!.textContent = item.shortDesc;
  document.getElementById('lightbox-notes')!.innerHTML = `
    <div><strong style="color: var(--accent-gold);">Prep:</strong> ${escapeHtml(item.skinPrep)}</div>
    <div><strong style="color: var(--accent-gold);">Details:</strong> ${escapeHtml(item.keyNotes)}</div>
    <div><strong style="color: var(--accent-gold);">Session:</strong> ${escapeHtml(item.duration)}</div>
  `;
  const bookBtn = document.getElementById('lightbox-book-btn');
  if (bookBtn) {
    bookBtn.onclick = () => {
      closeLightbox();
      (document.getElementById('bk-notes') as HTMLTextAreaElement).value = `Inspired by "${item.title}".`;
      document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Booking form prefilled for "${item.title}"`);
    };
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeLightbox(): void {
  const modal = document.getElementById('lightbox-modal');
  modal?.classList.add('hidden');
  modal?.classList.remove('flex');
}

function initCountersAndReveals(): void {
  document.querySelectorAll<HTMLElement>('.counter-num').forEach(el => {
    const target = Number(el.getAttribute('data-target') || 0);
    const start = performance.now();
    const step = (now: number): void => {
      const p = Math.min(1, (now - start) / 1150);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal-up').forEach(el => observer.observe(el));
}

function initChrome(): void {
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
  }, { passive: true });

  const toggleBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const iconWrap = document.getElementById('theme-icon-wrap');
  const applySiteTheme = (nextTheme) => {
    appState.theme = nextTheme;
    document.body.setAttribute('data-theme', nextTheme);
    try { localStorage.setItem('sa_site_theme', nextTheme); } catch {}
    if (themeLabel) themeLabel.textContent = nextTheme === 'ivory' ? 'Emerald' : 'Silk';
    if (iconWrap) {
      iconWrap.innerHTML = nextTheme === 'ivory'
        ? '<i data-lucide="sparkles" class="w-3.5 h-3.5" style="color: var(--accent-gold);"></i>'
        : '<i data-lucide="sun" class="w-3.5 h-3.5" style="color: var(--accent-gold);"></i>';
      lucide.createIcons();
    }
  };
  try {
    const saved = localStorage.getItem('sa_site_theme');
    if (saved === 'emerald' || saved === 'ivory') applySiteTheme(saved);
  } catch {}
  toggleBtn?.addEventListener('click', () => {
    applySiteTheme(appState.theme === 'ivory' ? 'emerald' : 'ivory');
  });

  const mBtn = document.getElementById('mobile-menu-btn');
  const mMenu = document.getElementById('mobile-menu');
  mBtn?.addEventListener('click', () => mMenu?.classList.toggle('hidden'));
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => mMenu?.classList.add('hidden'));
  });

  document.getElementById('open-booking-nav')?.addEventListener('click', () => {
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-modal')?.addEventListener('click', (e: MouseEvent) => {
    if ((e.target as HTMLElement).id === 'lightbox-modal') closeLightbox();
  });

  document.getElementById('replay-intro-btn')?.addEventListener('click', () => {
    const overlay = document.getElementById('preloader-overlay');
    const pBar = document.getElementById('preloader-bar');
    const pTxt = document.getElementById('preloader-percent');
    if (!overlay || !pBar || !pTxt) return;
    overlay.classList.add('is-active');
    let pct = 0;
    const timer = window.setInterval(() => {
      pct += 4;
      if (pct >= 100) {
        pct = 100;
        window.clearInterval(timer);
        window.setTimeout(() => overlay.classList.remove('is-active'), 260);
      }
      pBar.style.width = `${pct}%`;
      pTxt.textContent = `${pct}%`;
    }, 26);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  initWaveHeadline();
  initMagneticButtons();
  initHeroParticles();
  initInteractiveDeer();
  initFanShowcase();
  initLookbookFilters();
  renderLookbook();
  initBeforeAfter();
  initGalleryControls();
  renderGallery();
  initReviewsSection();
  initBookingSystem();
  initCountersAndReveals();
  initChrome();
});
