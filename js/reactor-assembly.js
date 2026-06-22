// ===== CINEMATIC ARC REACTOR ASSEMBLY ANIMATION =====
// Runs in the hero section background after intro completes

window.initReactorAssembly = function() {
  const canvas = document.getElementById('reactor-assembly-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth  || window.innerWidth;
    canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // ── helpers ──────────────────────────────────────────────
  const PI  = Math.PI;
  const TAU = PI * 2;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeOutBack(t) {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInOutCubic(t) {
    return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
  }

  // ── reactor geometry (relative to center, radius R) ──────
  // All coords are computed at draw-time from cx,cy,R

  // ── PART DEFINITIONS ─────────────────────────────────────
  // Each part has: a draw function, a start offset (where it flies in from),
  // a delay, and a duration.
  // Progress 0→1 drives the lerp from startPos→finalPos and opacity 0→1.

  // We'll define parts as objects with:
  //   delay   : seconds before this part starts moving
  //   dur     : seconds to reach final position
  //   draw(ctx, cx, cy, R, progress, alpha)

  const TOTAL_DURATION = 4.2; // seconds for full assembly
  const HOLD_DURATION  = 999; // hold forever after assembled

  // ── PART DRAW FUNCTIONS ───────────────────────────────────

  // Outer housing ring — drops from top
  function drawOuterRing(ctx, cx, cy, R, p, a) {
    const offsetY = lerp(-canvas.height * 0.55, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx, cy + offsetY);
    ctx.globalAlpha = a;
    // thick housing
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.strokeStyle = '#0d3a4a';
    ctx.lineWidth = R * 0.055;
    ctx.stroke();
    // glowing edge
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    // inner lip
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.955, 0, TAU);
    ctx.strokeStyle = 'rgba(0,180,220,0.3)';
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  // Tick marks ring — flies in from right
  function drawTicks(ctx, cx, cy, R, p, a) {
    const offsetX = lerp(canvas.width * 0.6, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx + offsetX, cy);
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00d4ff';
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU - PI / 2;
      const r1 = R * 0.88, r2 = R * 0.97;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }
    // minor ticks
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = a * 0.4;
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * TAU - PI / 2;
      const r1 = R * 0.91, r2 = R * 0.96;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6 triangular segments — each flies in from a different direction
  function drawSegment(ctx, cx, cy, R, p, a, segIndex) {
    const segAngle = (segIndex / 6) * TAU;
    // Each segment comes from its own outward direction
    const flyAngle = segAngle + PI; // opposite direction = flies inward
    const dist = canvas.width * 0.7;
    const offsetX = lerp(Math.cos(flyAngle) * dist, 0, easeOutBack(Math.min(p * 1.1, 1)));
    const offsetY = lerp(Math.sin(flyAngle) * dist, 0, easeOutBack(Math.min(p * 1.1, 1)));
    const rotation = lerp(PI * (segIndex % 2 === 0 ? 1 : -1), 0, easeOutExpo(p));

    ctx.save();
    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.rotate(rotation);
    ctx.globalAlpha = a;

    const innerR = R * 0.32;
    const outerR = R * 0.62;
    const a1 = segAngle - PI / 6;
    const a2 = segAngle + PI / 6;

    // Segment fill
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.arc(0, 0, outerR, a1, a2);
    ctx.lineTo(Math.cos(a2) * innerR, Math.sin(a2) * innerR);
    ctx.arc(0, 0, innerR, a2, a1, true);
    ctx.closePath();
    const fillAlpha = segIndex % 2 === 0 ? 0.18 : 0.10;
    ctx.fillStyle = `rgba(0,180,220,${fillAlpha})`;
    ctx.fill();
    // Segment border
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();

    // Radial divider lines
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(0,212,255,0.35)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.stroke();

    ctx.restore();
  }

  // Outer segment ring border — rises from bottom
  function drawSegmentRing(ctx, cx, cy, R, p, a) {
    const offsetY = lerp(canvas.height * 0.6, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx, cy + offsetY);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.62, 0, TAU);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    // soft outer glow ring
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.62, 0, TAU);
    ctx.strokeStyle = 'rgba(0,212,255,0.08)';
    ctx.lineWidth = 10;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  // Coil ring — flies in from left
  function drawCoilRing(ctx, cx, cy, R, p, a) {
    const offsetX = lerp(-canvas.width * 0.65, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx + offsetX, cy);
    ctx.globalAlpha = a;
    const cr = R * 0.52;
    // Dark backing
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, TAU);
    ctx.strokeStyle = '#0d2a35';
    ctx.lineWidth = R * 0.07;
    ctx.shadowBlur = 0;
    ctx.stroke();
    // Dashed coil
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, TAU);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    ctx.setLineDash([]);
    // Inner dashed
    ctx.beginPath();
    ctx.arc(0, 0, cr * 0.92, 0, TAU);
    ctx.strokeStyle = 'rgba(0,212,255,0.3)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([3, 7]);
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Hexagon — drops from top-right with spin
  function drawHexagon(ctx, cx, cy, R, p, a) {
    const angle = lerp(-PI, 0, easeOutExpo(p));
    const offsetX = lerp(canvas.width * 0.5, 0, easeOutExpo(p));
    const offsetY = lerp(-canvas.height * 0.5, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.rotate(angle);
    ctx.globalAlpha = a;
    const hr = R * 0.32;
    // Draw hexagon
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ha = (i / 6) * TAU - PI / 6;
      const hx = Math.cos(ha) * hr, hy = Math.sin(ha) * hr;
      i === 0 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,25,45,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    // Inner hex
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ha = (i / 6) * TAU - PI / 6;
      const hx = Math.cos(ha) * hr * 0.85, hy = Math.sin(ha) * hr * 0.85;
      i === 0 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(0,212,255,0.3)';
    ctx.lineWidth = 0.8;
    ctx.shadowBlur = 0;
    ctx.stroke();
    // Internal cross lines
    ctx.strokeStyle = 'rgba(0,212,255,0.2)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) {
      const ha = (i / 3) * TAU - PI / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ha) * hr, Math.sin(ha) * hr);
      ctx.lineTo(Math.cos(ha + PI) * hr, Math.sin(ha + PI) * hr);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Inner ring — rises from bottom-left
  function drawInnerRing(ctx, cx, cy, R, p, a) {
    const offsetX = lerp(-canvas.width * 0.4, 0, easeOutExpo(p));
    const offsetY = lerp(canvas.height * 0.4, 0, easeOutExpo(p));
    ctx.save();
    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.globalAlpha = a;
    const ir = R * 0.355;
    ctx.beginPath();
    ctx.arc(0, 0, ir, 0, TAU);
    ctx.fillStyle = 'rgba(0,15,30,0.95)';
    ctx.fill();
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ir, 0, TAU);
    ctx.strokeStyle = 'rgba(0,212,255,0.07)';
    ctx.lineWidth = 10;
    ctx.shadowBlur = 0;
    ctx.stroke();
    // 6 detail dots
    ctx.fillStyle = '#00d4ff';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00d4ff';
    for (let i = 0; i < 6; i++) {
      const da = (i / 6) * TAU - PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(da) * ir, Math.sin(da) * ir, R * 0.018, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Core glow — last to appear, fades in from center
  function drawCore(ctx, cx, cy, R, p, a) {
    const scale = easeOutBack(p);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = a;
    // Glow layers
    const layers = [
      { r: R * 0.30, color: 'rgba(0,80,130,0.12)' },
      { r: R * 0.24, color: 'rgba(0,120,180,0.18)' },
      { r: R * 0.18, color: 'rgba(0,170,220,0.28)' },
      { r: R * 0.13, color: 'rgba(0,200,240,0.45)' },
      { r: R * 0.09, color: 'rgba(0,220,255,0.65)' },
      { r: R * 0.055,color: 'rgba(120,240,255,0.85)' },
      { r: R * 0.028,color: 'rgba(220,250,255,0.95)' },
      { r: R * 0.012,color: '#ffffff' },
    ];
    layers.forEach(l => {
      ctx.beginPath();
      ctx.arc(0, 0, l.r, 0, TAU);
      ctx.fillStyle = l.color;
      ctx.fill();
    });
    // Outer bloom
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.45);
    grad.addColorStop(0,   'rgba(0,212,255,0.25)');
    grad.addColorStop(0.4, 'rgba(0,212,255,0.08)');
    grad.addColorStop(1,   'rgba(0,212,255,0)');
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.45, 0, TAU);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  // Spinning detail ring (always on after assembled)
  let spinAngle = 0;
  function drawSpinRing(ctx, cx, cy, R, a) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spinAngle);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.88, 0, TAU);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([18, 10]);
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-spinAngle * 1.7);
    ctx.globalAlpha = a * 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.44, 0, TAU);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([6, 8]);
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#00d4ff';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ── ASSEMBLY SEQUENCE ─────────────────────────────────────
  // Each entry: { delay, dur, draw(ctx,cx,cy,R,progress,alpha) }
  const parts = [
    // Outer ring drops from top
    { delay: 0.0, dur: 1.1,
      draw: (c,cx,cy,R,p,a) => drawOuterRing(c,cx,cy,R,p,a) },
    // Tick marks from right
    { delay: 0.15, dur: 1.0,
      draw: (c,cx,cy,R,p,a) => drawTicks(c,cx,cy,R,p,a) },
    // 6 segments, staggered
    { delay: 0.3,  dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,0) },
    { delay: 0.38, dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,1) },
    { delay: 0.46, dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,2) },
    { delay: 0.54, dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,3) },
    { delay: 0.62, dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,4) },
    { delay: 0.70, dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawSegment(c,cx,cy,R,p,a,5) },
    // Segment ring rises from bottom
    { delay: 0.8,  dur: 0.9, draw:(c,cx,cy,R,p,a)=>drawSegmentRing(c,cx,cy,R,p,a) },
    // Coil ring from left
    { delay: 0.95, dur: 0.9, draw:(c,cx,cy,R,p,a)=>drawCoilRing(c,cx,cy,R,p,a) },
    // Hexagon spins in from top-right
    { delay: 1.2,  dur: 1.0, draw:(c,cx,cy,R,p,a)=>drawHexagon(c,cx,cy,R,p,a) },
    // Inner ring from bottom-left
    { delay: 1.4,  dur: 0.9, draw:(c,cx,cy,R,p,a)=>drawInnerRing(c,cx,cy,R,p,a) },
    // Core last — dramatic
    { delay: 1.9,  dur: 0.8, draw:(c,cx,cy,R,p,a)=>drawCore(c,cx,cy,R,p,a) },
  ];

  // ── IMPACT FLASH ─────────────────────────────────────────
  let flashAlpha = 0;
  let flashTriggered = false;

  // ── AMBIENT PARTICLES ────────────────────────────────────
  const ambientParticles = [];
  for (let i = 0; i < 60; i++) {
    ambientParticles.push({
      angle: Math.random() * TAU,
      radius: 0.55 + Math.random() * 0.45,
      speed: (Math.random() - 0.5) * 0.003,
      size: Math.random() * 1.5 + 0.4,
      alpha: Math.random() * 0.5 + 0.1,
      pulse: Math.random() * TAU,
      pulseSpeed: 0.02 + Math.random() * 0.03,
    });
  }

  // ── MAIN LOOP ─────────────────────────────────────────────
  let startTime = null;
  let rafId;

  function frame(ts) {
    if (!startTime) startTime = ts;
    const elapsed = (ts - startTime) / 1000; // seconds

    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const R  = Math.min(W, H) * 0.38; // reactor radius

    ctx.clearRect(0, 0, W, H);

    // ── Background deep space gradient ──
    const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.8);
    bgGrad.addColorStop(0,   'rgba(0,15,35,0.95)');
    bgGrad.addColorStop(0.5, 'rgba(0,5,15,0.7)');
    bgGrad.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ── Spinning detail ring (always visible once assembled) ──
    const assemblyDone = elapsed > TOTAL_DURATION;
    if (assemblyDone) {
      spinAngle += 0.004;
      drawSpinRing(ctx, cx, cy, R, 1);
    }

    // ── Draw each part ──
    parts.forEach(part => {
      const partElapsed = elapsed - part.delay;
      if (partElapsed < 0) return;
      const rawP = Math.min(partElapsed / part.dur, 1);
      const alpha = Math.min(partElapsed / 0.25, 1); // fade in over 0.25s
      part.draw(ctx, cx, cy, R, rawP, alpha);
    });

    // ── Impact flash when core appears ──
    const coreDelay = 1.9;
    if (elapsed > coreDelay && !flashTriggered) {
      flashTriggered = true;
      flashAlpha = 1.0;
    }
    if (flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = flashAlpha * 0.6;
      const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2);
      fg.addColorStop(0,   'rgba(0,220,255,1)');
      fg.addColorStop(0.3, 'rgba(0,180,220,0.5)');
      fg.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      flashAlpha -= 0.04;
    }

    // ── Ambient energy particles (after assembly) ──
    if (elapsed > TOTAL_DURATION) {
      ambientParticles.forEach(p => {
        p.angle += p.speed;
        p.pulse += p.pulseSpeed;
        const pr = R * p.radius;
        const px = cx + Math.cos(p.angle) * pr;
        const py = cy + Math.sin(p.angle) * pr;
        const pa = p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.pulse)));
        ctx.save();
        ctx.globalAlpha = pa;
        ctx.fillStyle = '#00d4ff';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00d4ff';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, TAU);
        ctx.fill();
        ctx.restore();
      });

      // Slow core pulse after assembly
      const pulseT = (Math.sin(elapsed * 1.2) + 1) / 2;
      const bloomR = R * (0.42 + pulseT * 0.06);
      const bloomA = 0.06 + pulseT * 0.08;
      ctx.save();
      ctx.globalAlpha = bloomA;
      const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
      bloom.addColorStop(0,   'rgba(0,212,255,0.9)');
      bloom.addColorStop(0.5, 'rgba(0,150,200,0.3)');
      bloom.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(cx, cy, bloomR, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);

  // Expose stop function
  window._stopReactorAssembly = () => cancelAnimationFrame(rafId);
};
