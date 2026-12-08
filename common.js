// Shared helpers: DOM, snow, garland, sound, confetti, and the secret-link encoding.

function el(tag, cls, kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (kids !== undefined) (Array.isArray(kids) ? kids : [kids]).forEach(k => e.append(k instanceof Node ? k : document.createTextNode(String(k))));
  return e;
}
function img(src, alt = '', cls = '') { const i = new Image(); i.src = src; i.alt = alt; if (cls) i.className = cls; return i; }

function snow(n) {
  const box = el('div', 'snow'); box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i'), s = 3 + Math.random() * 6;
    f.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;--dx:${(Math.random() * 60 - 30).toFixed(0)}px;opacity:${(.5 + Math.random() * .5).toFixed(2)}`;
    box.append(f);
  }
  document.body.prepend(box);
}
function garland(count = 9) {
  const g = el('div', 'garland'); g.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) g.append(img('/img/' + (i % 2 ? 'stocking' : 'cane') + '.webp'));
  document.body.prepend(g);
}

// ---- sound: background music + one-shot effects, with a mute button ----
const Sound = {
  muted: localStorage.getItem('ss-muted') === '1', music: null,
  init() {
    this.music = new Audio('/audio/music.mp3'); this.music.loop = true; this.music.volume = .45;
    const b = el('button', 'soundbtn', this.muted ? '🔇' : '🔊'); b.type = 'button';
    b.setAttribute('aria-label', 'Musique'); b.onclick = () => this.toggle(b);
    document.body.append(b); this.btn = b;
  },
  toggle(b) { this.muted = !this.muted; localStorage.setItem('ss-muted', this.muted ? '1' : '0'); b.textContent = this.muted ? '🔇' : '🔊'; if (this.muted) this.music.pause(); else this.music.play().catch(() => {}); },
  play() { if (!this.muted) this.music.play().catch(() => {}); },
  fx(name, vol = .8) { if (this.muted) return; const a = new Audio('/audio/' + name + '.mp3'); a.volume = vol; a.play().catch(() => {}); },
  duck(v) { if (this.music) this.music.volume = v; },
};

// ---- confetti ----
function confetti(ms = 3500, count = 160) {
  const c = el('canvas', 'confetti'); document.body.append(c);
  const g = c.getContext('2d'); const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
  const cols = ['#f2b233', '#e1000e', '#fffdf7', '#78c89a', '#ffd25a'];
  const P = Array.from({ length: count }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 26 * devicePixelRatio, vy: (-Math.random() * 26 - 8) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .3, w: (6 + Math.random() * 8) * devicePixelRatio, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function frame(t) {
    g.clearRect(0, 0, W, H);
    P.forEach(p => { p.vy += .55 * devicePixelRatio; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore(); });
    if (t - t0 < ms) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

// ---- secret links: the pair travels in the URL fragment (never sent to the server), lightly scrambled ----
const b64u = { enc: u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
               dec: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) };
function scramble(bytes, salt) { const out = new Uint8Array(bytes.length); let k = 0; for (const s of salt) k = (k * 31 + s) >>> 0;
  for (let i = 0; i < bytes.length; i++) { k = (k * 1103515245 + 12345) >>> 0; out[i] = bytes[i] ^ (k >>> 16) ^ salt[i % salt.length]; } return out; }
function encodeLink(obj) {
  const salt = crypto.getRandomValues(new Uint8Array(6));
  const data = scramble(new TextEncoder().encode(JSON.stringify(obj)), salt);
  return location.origin + '/r#' + b64u.enc(salt) + '.' + b64u.enc(data);
}
function decodeLink(hash) {
  try { const [s, d] = hash.replace(/^#/, '').split('.'); const salt = b64u.dec(s);
    return JSON.parse(new TextDecoder().decode(scramble(b64u.dec(d), salt))); } catch { return null; }
}

// ---- the draw: everyone gives exactly once, never to themselves nor to an excluded person ----
function draw(names, exclusions) {
  const bad = new Set(); exclusions.forEach(([a, b]) => { bad.add(a + '\u0000' + b); bad.add(b + '\u0000' + a); });
  for (let tries = 0; tries < 50000; tries++) {
    const r = names.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
    if (names.every((g, i) => g !== r[i] && !bad.has(g + '\u0000' + r[i]))) return names.map((g, i) => ({ giver: g, receiver: r[i] }));
  }
  return null;
}
