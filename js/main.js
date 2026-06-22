// ===== JARVIS MCU MAIN JS =====

// INTRO SEQUENCE
(function runIntro() {
  const overlay = document.getElementById('intro-overlay');
  const mainSite = document.getElementById('main-site');
  const initText = document.getElementById('init-text');
  const welcomeText = document.getElementById('welcome-text');
  const energyBar = document.getElementById('energy-bar');
  const energyLabel = document.getElementById('energy-label');
  const introCanvas = document.getElementById('intro-canvas');
  const ctx = introCanvas.getContext('2d');

  introCanvas.width = window.innerWidth;
  introCanvas.height = window.innerHeight;

  // Tunnel particles for intro
  let tunnelParticles = [];
  let tunnelActive = false;
  function TunnelParticle() {
    this.angle = Math.random() * Math.PI * 2;
    this.radius = Math.random() * 300 + 50;
    this.speed = Math.random() * 4 + 2;
    this.alpha = Math.random() * 0.8 + 0.2;
    this.size = Math.random() * 2 + 0.5;
    this.z = Math.random();
  }
  TunnelParticle.prototype.update = function() {
    this.z += 0.015;
    if (this.z > 1) { this.z = 0; this.angle = Math.random() * Math.PI * 2; this.radius = Math.random() * 300 + 50; }
  };
  TunnelParticle.prototype.draw = function(cx, cy) {
    const scale = this.z;
    const x = cx + Math.cos(this.angle) * this.radius * (1 - scale);
    const y = cy + Math.sin(this.angle) * this.radius * (1 - scale);
    const size = this.size * scale * 3;
    ctx.save();
    ctx.globalAlpha = this.alpha * scale;
    ctx.fillStyle = '#00d4ff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00d4ff';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  for (let i = 0; i < 120; i++) tunnelParticles.push(new TunnelParticle());

  let tunnelAnimId;
  function drawTunnel() {
    const cx = introCanvas.width / 2;
    const cy = introCanvas.height / 2;
    ctx.clearRect(0, 0, introCanvas.width, introCanvas.height);
    // Draw tunnel rings
    for (let r = 20; r < 400; r += 40) {
      const alpha = 0.05 + (r / 400) * 0.1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    tunnelParticles.forEach(p => { p.update(); p.draw(cx, cy); });
    if (tunnelActive) tunnelAnimId = requestAnimationFrame(drawTunnel);
  }

  // ===== LIGHTNING ARCS =====
  function initLightning() {
    const lc = document.getElementById('lightning-canvas');
    if (!lc) return;
    const lctx = lc.getContext('2d');
    const S = 380;
    lc.width = S; lc.height = S;
    const cx = S / 2, cy = S / 2;
    const reactorR = 148;

    function randBetween(a, b) { return a + Math.random() * (b - a); }

    function drawBolt(x1, y1, x2, y2, roughness, depth) {
      if (depth <= 0) {
        lctx.beginPath();
        lctx.moveTo(x1, y1);
        lctx.lineTo(x2, y2);
        lctx.stroke();
        return;
      }
      const mx = (x1 + x2) / 2 + randBetween(-roughness, roughness);
      const my = (y1 + y2) / 2 + randBetween(-roughness, roughness);
      drawBolt(x1, y1, mx, my, roughness / 2, depth - 1);
      drawBolt(mx, my, x2, y2, roughness / 2, depth - 1);
      // Occasional branch
      if (Math.random() < 0.3) {
        const bx = mx + randBetween(-roughness * 2, roughness * 2);
        const by = my + randBetween(-roughness * 2, roughness * 2);
        lctx.globalAlpha *= 0.5;
        drawBolt(mx, my, bx, by, roughness / 2, depth - 2);
        lctx.globalAlpha = Math.min(lctx.globalAlpha * 2, 0.9);
      }
    }

    function drawLightningFrame() {
      lctx.clearRect(0, 0, S, S);
      const numBolts = Math.floor(randBetween(1, 4));
      for (let i = 0; i < numBolts; i++) {
        const angle = Math.random() * Math.PI * 2;
        // Start from reactor edge
        const startX = cx + Math.cos(angle) * reactorR;
        const startY = cy + Math.sin(angle) * reactorR;
        // End further out
        const endAngle = angle + randBetween(-0.4, 0.4);
        const endDist = randBetween(reactorR + 20, reactorR + 55);
        const endX = cx + Math.cos(endAngle) * endDist;
        const endY = cy + Math.sin(endAngle) * endDist;

        lctx.save();
        // Outer glow
        lctx.strokeStyle = 'rgba(0,212,255,0.25)';
        lctx.lineWidth = 3;
        lctx.globalAlpha = 0.4;
        lctx.shadowBlur = 12;
        lctx.shadowColor = '#00d4ff';
        drawBolt(startX, startY, endX, endY, 14, 4);
        // Inner bright core
        lctx.strokeStyle = '#ffffff';
        lctx.lineWidth = 0.8;
        lctx.globalAlpha = 0.85;
        lctx.shadowBlur = 6;
        lctx.shadowColor = '#00d4ff';
        drawBolt(startX, startY, endX, endY, 10, 3);
        lctx.restore();
      }
    }

    let lightningInterval = setInterval(drawLightningFrame, 80);
    // Stop after intro ends
    setTimeout(() => clearInterval(lightningInterval), 7000);
  }

  function typeText(el, text, speed, cb) {
    el.classList.remove('hidden');
    let i = 0;
    const interval = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) { clearInterval(interval); if (cb) setTimeout(cb, 400); }
    }, speed);
  }

  function animateEnergy(target, duration, cb) {
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      energyBar.style.width = (progress * target) + '%';
      if (progress < 1) requestAnimationFrame(step);
      else if (cb) cb();
    }
    requestAnimationFrame(step);
  }

  // Lightning around reactor
  initLightning();

  // Start intro
  tunnelActive = true;
  drawTunnel();

  setTimeout(() => {
    typeText(initText, 'INITIALIZING J.A.R.V.I.S...', 60, () => {
      animateEnergy(60, 1200, () => {
        typeText(welcomeText, 'WELCOME TO THE HEART OF THE MCU', 55, () => {
          animateEnergy(100, 800, () => {
            energyLabel.textContent = 'SYSTEMS ONLINE';
            setTimeout(() => {
              // Zoom into reactor
              overlay.classList.add('zoom-in');
              setTimeout(() => {
                tunnelActive = false;
                cancelAnimationFrame(tunnelAnimId);
                overlay.style.display = 'none';
                mainSite.classList.remove('hidden');
                document.body.style.overflow = 'auto';
                if (window.initParticles) window.initParticles();
                if (window.initReactorAssembly) window.initReactorAssembly();
                initMainSite();
              }, 1500);
            }, 800);
          });
        });
      });
    });
  }, 600);

  document.body.style.overflow = 'hidden';
})();

// ===== MAIN SITE INIT =====
function initMainSite() {
  setFooterDate();
  applyCardColors();
  animateCounters();
  initNav();
  initChat();
  initHeroSearch();
  initScrollAnimations();
  animateQueryCount();
  initScrollProgress();
  initWarpReveal();
  initParallax();
  init3DTilt();
  initCursorGlow();
  addTiltShines();
}

// ===== SCROLL PROGRESS BAR =====
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

// ===== WARP SECTION REVEAL =====
function initWarpReveal() {
  const sections = document.querySelectorAll('.warp-section');
  const tunnel = document.getElementById('warp-tunnel');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('warp-visible')) {
        // Warp flash
        if (tunnel) {
          tunnel.classList.add('active');
          setTimeout(() => tunnel.classList.remove('active'), 500);
        }
        entry.target.classList.add('warp-visible');
        // Animate section title
        const title = entry.target.querySelector('.sh-title');
        if (title) {
          title.classList.remove('title-reveal');
          void title.offsetWidth; // reflow
          title.classList.add('title-reveal');
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  sections.forEach(s => observer.observe(s));
}

// ===== PARALLAX =====
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  const heroGrid = document.querySelector('.hero-grid');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (heroBg)  heroBg.style.transform  = `translateY(${y * 0.35}px)`;
    if (heroGrid) heroGrid.style.transform = `translateY(${y * 0.15}px)`;
  }, { passive: true });
}

// ===== 3D CARD TILT =====
function init3DTilt() {
  const cards = document.querySelectorAll('.k-card, .vault-card, .stat-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const tiltX = dy * -12;
      const tiltY = dx * 12;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px) scale(1.03)`;
      // Move shine
      const shine = card.querySelector('.tilt-shine');
      if (shine) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        shine.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.12) 0%, transparent 60%)`;
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

function addTiltShines() {
  document.querySelectorAll('.k-card, .vault-card').forEach(card => {
    if (!card.querySelector('.tilt-shine')) {
      const shine = document.createElement('div');
      shine.className = 'tilt-shine';
      card.appendChild(shine);
    }
  });
}

// ===== CURSOR GLOW =====
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  window.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  }, { passive: true });
}

// Footer date
function setFooterDate() {
  const el = document.getElementById('footer-date');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase();
  }
}

// Fallback values (used when .stat-card data-* attributes are not present),
// matched by the visible stat label so the markup does not need changing.
const STAT_FALLBACKS = {
  'FILMS RELEASED':  { target: 33,  suffix: '+' },
  'PHASES COMPLETE': { target: 5,   suffix: ''  },
  'CHARACTERS':      { target: 100, suffix: '+' },
  'YEARS OF STORY':  { target: 17,  suffix: '+' }
};

// Map each knowledge card title to its theme color so the existing
// .k-card[data-color="..."] CSS rules apply, without editing index.html.
const CARD_COLORS = {
  'INFINITY STONES':        '#a855f7',
  'THE AVENGERS':           '#00d4ff',
  'VILLAINS':               '#ff4444',
  'MULTIVERSE & VARIANTS':  '#00ff88',
  'TIMELINE & PHASES':      '#ffd700',
  "DIRECTOR'S CUT":         '#ff8c00'
};

function applyCardColors() {
  document.querySelectorAll('.k-card').forEach(card => {
    if (card.dataset.color) return;
    const titleEl = card.querySelector('.kc-title');
    if (!titleEl) return;
    const key = titleEl.textContent.trim().toUpperCase();
    if (CARD_COLORS[key]) card.dataset.color = CARD_COLORS[key];
  });
}

// Animated counters
function animateCounters() {
  const cards = document.querySelectorAll('.stat-card');
  cards.forEach(card => {
    const labelEl = card.querySelector('.stat-label');
    const label = labelEl ? labelEl.textContent.trim().toUpperCase() : '';
    const fallback = STAT_FALLBACKS[label] || {};
    const target = parseInt(card.dataset.target) || fallback.target || 0;
    const suffix = card.dataset.suffix || fallback.suffix || '';
    const counter = card.querySelector('.counter');
    const suffixEl = card.querySelector('.stat-suffix');
    if (!counter) return;
    let current = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const interval = setInterval(() => {
      current = Math.min(current + step, target);
      counter.textContent = Math.floor(current);
      if (suffixEl) suffixEl.textContent = suffix;
      if (current >= target) clearInterval(interval);
    }, 16);
  });
}

// Nav
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
  // Active nav on scroll
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    navLinks.forEach(l => {
      l.classList.remove('active');
      if (l.getAttribute('href') === '#' + current) l.classList.add('active');
    });
  });
}

// Hero search
function fillSearch(el) {
  const input = document.getElementById('hero-search');
  if (input) {
    input.value = el.textContent;
    input.focus();
  }
}
window.fillSearch = fillSearch;

function initHeroSearch() {
  const btn = document.getElementById('hero-search-btn');
  const input = document.getElementById('hero-search');
  if (!btn || !input) return;
  function doSearch() {
    const val = input.value.trim();
    if (!val) return;
    // Scroll to chat and pre-fill
    document.getElementById('chat').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const chatInput = document.getElementById('chat-input');
      if (chatInput) { chatInput.value = val; chatInput.focus(); }
    }, 800);
  }
  btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
}

// JARVIS mock responses
const jarvisResponses = [
  "Accessing MCU database... The answer to your query involves complex narrative threads spanning multiple phases. Based on confirmed canon and director statements, here is what I have found.",
  "Cross-referencing all 33 MCU films and official director commentary... This is a fascinating query. The MCU's official position, confirmed by Kevin Feige, provides a clear answer.",
  "Scanning Stark Industries intelligence archives... Your question touches on one of the most debated topics in the MCU. Here is the confirmed canonical answer.",
  "Initializing deep scan of MCU timeline data... Multiple films reference this directly. The Russo Brothers addressed this in their 2019 commentary.",
  "Querying Director's Vault... Kevin Feige has spoken about this topic. The official answer may surprise you.",
  "Processing multiverse probability matrices... This spans multiple timelines and variants. Based on confirmed MCU canon, the answer is definitively established.",
  "Accessing Phase classification data... The MCU's internal logic on this point was clarified by the creative team at Marvel Studios.",
  "Running character profile analysis... This hero or villain's arc is one of the most carefully crafted in the MCU. Here is what the directors confirmed."
];

function initChat() {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  const messages = document.getElementById('chat-messages');
  const waveform = document.getElementById('waveform');
  if (!input || !sendBtn || !messages) return;

  input.addEventListener('focus', () => waveform && waveform.classList.add('active'));
  input.addEventListener('blur', () => waveform && waveform.classList.remove('active'));

  function sendMessage() {
    const val = input.value.trim();
    if (!val) return;
    // User message
    const userMsg = document.createElement('div');
    userMsg.className = 'msg user';
    userMsg.innerHTML = '<span class="msg-prefix">YOU &#9658;</span><span class="msg-text">' + escapeHtml(val) + '</span>';
    messages.appendChild(userMsg);
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    // Typing indicator
    const typingMsg = document.createElement('div');
    typingMsg.className = 'msg jarvis';
    typingMsg.innerHTML = '<span class="msg-prefix">J.A.R.V.I.S &#9658;</span><span class="msg-text"><span class="typing-dots"><span></span><span></span><span></span></span></span>';
    messages.appendChild(typingMsg);
    messages.scrollTop = messages.scrollHeight;

    // Type out a JARVIS response with the existing typewriter effect
    function renderResponse(response) {
      typingMsg.remove();
      const jarvisMsg = document.createElement('div');
      jarvisMsg.className = 'msg jarvis';
      jarvisMsg.innerHTML = '<span class="msg-prefix">J.A.R.V.I.S &#9658;</span><span class="msg-text"></span>';
      messages.appendChild(jarvisMsg);
      messages.scrollTop = messages.scrollHeight;
      const textEl = jarvisMsg.querySelector('.msg-text');
      let i = 0;
      const typeInterval = setInterval(() => {
        textEl.textContent += response[i];
        i++;
        messages.scrollTop = messages.scrollHeight;
        if (i >= response.length) clearInterval(typeInterval);
      }, 18);
    }

    // Offline fallback (used only if the backend is unreachable)
    function fallbackResponse() {
      return jarvisResponses[Math.floor(Math.random() * jarvisResponses.length)];
    }

    // Ask the real AI backend, then type out the answer
    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: val })
    })
      .then(res => res.json().catch(() => ({})))
      .then(data => {
        const answer = (data && data.answer)
          ? data.answer
          : 'My apologies — I was unable to reach the MCU archives just now. Please try again in a moment.';
        renderResponse(answer);
      })
      .catch(() => {
        renderResponse(fallbackResponse());
      });
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Scroll animations (fade in sections)
function initScrollAnimations() {
  const targets = document.querySelectorAll('.stat-card, .k-card, .vault-card, .tl-phase');
  targets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = el.style.transform + ' translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease, box-shadow 0.4s ease, border-color 0.4s ease';
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = entry.target.style.transform.replace('translateY(30px)', 'translateY(0)');
        }, 100 * (Array.from(targets).indexOf(entry.target) % 6));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  targets.forEach(el => observer.observe(el));
}

// Animate query counter
function animateQueryCount() {
  const el = document.getElementById('query-count');
  if (!el) return;
  setInterval(() => {
    let num = parseInt(el.textContent.replace(/,/g, '')) + Math.floor(Math.random() * 3);
    el.textContent = num.toLocaleString();
  }, 3000);
}
