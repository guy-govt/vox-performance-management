/* ============================================================
   VOX CINEMAS PM — MAIN SCRIPT
   Presentation Navigation, Charts, Animations
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     CONFIGURATION
     ---------------------------------------------------------- */
  const TOTAL_SLIDES = 15;
  const SLIDE_LABELS = [
    'Hero','Challenges','Company','Goals','Process',
    'KPI Alignment','Job Description','SMART Goals','Appraisal',
    'Rewards','Dashboard','Ethics','Conclusion','Team','References'
  ];

  let currentSlide = 0;
  let isTransitioning = false;
  const TRANSITION_MS = 750;

  /* ----------------------------------------------------------
     DOM REFERENCES
     ---------------------------------------------------------- */
  const slides = document.querySelectorAll('.slide');
  const progressFill = document.getElementById('progressFill');
  const navDotsContainer = document.getElementById('navDots');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  /* ----------------------------------------------------------
     LOADER
     ---------------------------------------------------------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.getElementById('loader').classList.add('hidden');
      activateSlide(0);
    }, 1200);
  });

  /* ----------------------------------------------------------
     NAVIGATION DOTS — BUILD
     ---------------------------------------------------------- */
  SLIDE_LABELS.forEach((label, i) => {
    const dot = document.createElement('button');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('data-label', label);
    dot.setAttribute('aria-label', 'Go to ' + label);
    dot.addEventListener('click', () => goToSlide(i));
    navDotsContainer.appendChild(dot);
  });
  const navDots = document.querySelectorAll('.nav-dot');

  /* ----------------------------------------------------------
     SLIDE NAVIGATION
     ---------------------------------------------------------- */
  function goToSlide(index) {
    if (isTransitioning || index === currentSlide || index < 0 || index >= TOTAL_SLIDES) return;
    isTransitioning = true;

    // Exit current
    slides[currentSlide].classList.remove('active');
    slides[currentSlide].classList.add('exit-up');

    // Enter new
    slides[index].classList.add('active');

    // Update state
    navDots[currentSlide].classList.remove('active');
    navDots[index].classList.add('active');
    currentSlide = index;
    updateProgress();
    triggerSlideAnimations(index);

    setTimeout(() => {
      slides.forEach((s, i) => { if (i !== currentSlide) { s.classList.remove('exit-up'); } });
      isTransitioning = false;
    }, TRANSITION_MS);
  }

  function nextSlide() { goToSlide(currentSlide + 1); }
  function prevSlide() { goToSlide(currentSlide - 1); }
  // Expose globally for CTA button
  window.goToSlide = goToSlide;

  function updateProgress() {
    const pct = ((currentSlide + 1) / TOTAL_SLIDES) * 100;
    progressFill.style.width = pct + '%';
    slideCounter.textContent =
      String(currentSlide + 1).padStart(2, '0') + ' / ' + String(TOTAL_SLIDES).padStart(2, '0');
  }

  /* ----------------------------------------------------------
     KEYBOARD & WHEEL EVENTS
     ---------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); nextSlide(); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); prevSlide(); }
    if (e.key === 'Home') { e.preventDefault(); goToSlide(0); }
    if (e.key === 'End') { e.preventDefault(); goToSlide(TOTAL_SLIDES - 1); }
  });

  let wheelCooldown = false;
  document.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (wheelCooldown) return;
    wheelCooldown = true;
    if (e.deltaY > 0) nextSlide(); else prevSlide();
    setTimeout(() => { wheelCooldown = false; }, 900);
  }, { passive: false });

  /* Touch / Swipe */
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const diff = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 50) { diff > 0 ? nextSlide() : prevSlide(); }
  }, { passive: true });

  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  /* ----------------------------------------------------------
     SLIDE ENTER ANIMATIONS
     ---------------------------------------------------------- */
  function triggerSlideAnimations(index) {
    const slide = slides[index];
    // Animate cards with staggered reveal
    const cards = slide.querySelectorAll('.glass-card, [data-anim]');
    cards.forEach((c, i) => {
      c.style.opacity = '0';
      c.style.transform = 'translateY(20px)';
      setTimeout(() => {
        c.style.transition = 'opacity .5s ease, transform .5s ease';
        c.style.opacity = '1';
        c.style.transform = 'translateY(0)';
      }, 80 + i * 70);
    });

    // Animate counters in this slide
    animateCounters(slide);

    // Animate progress bars
    const bars = slide.querySelectorAll('.progress-bar-inner');
    bars.forEach((b) => {
      b.style.width = '0';
      setTimeout(() => { b.style.width = b.dataset.width + '%'; }, 400);
    });

    // Render charts if dashboard or appraisal
    if (index === 8) setTimeout(drawRadarChart, 400);
    if (index === 10) setTimeout(drawDashboardCharts, 400);
  }

  /* ----------------------------------------------------------
     COUNTERS
     ---------------------------------------------------------- */
  function animateCounters(container) {
    const counters = container.querySelectorAll('.counter');
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.target);
      const isDecimal = String(target).includes('.');
      const duration = 1500;
      const start = performance.now();
      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = eased * target;
        el.textContent = isDecimal ? current.toFixed(2) : Math.round(current);
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    });
  }

  /* ----------------------------------------------------------
     PARTICLE SYSTEM (Hero)
     ---------------------------------------------------------- */
  const pCanvas = document.getElementById('particlesCanvas');
  const pCtx = pCanvas.getContext('2d');
  let particles = [];

  function resizeParticleCanvas() {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
  }
  resizeParticleCanvas();
  window.addEventListener('resize', resizeParticleCanvas);

  function createParticles() {
    particles = [];
    const count = Math.min(80, Math.floor(window.innerWidth / 16));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * pCanvas.width,
        y: Math.random() * pCanvas.height,
        r: Math.random() * 1.8 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        o: Math.random() * 0.5 + 0.15
      });
    }
  }
  createParticles();

  function drawParticles() {
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    particles.forEach((p) => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0) p.x = pCanvas.width;
      if (p.x > pCanvas.width) p.x = 0;
      if (p.y < 0) p.y = pCanvas.height;
      if (p.y > pCanvas.height) p.y = 0;
      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      pCtx.fillStyle = 'rgba(0,180,216,' + p.o + ')';
      pCtx.fill();
    });
    // Connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          pCtx.beginPath();
          pCtx.moveTo(particles[i].x, particles[i].y);
          pCtx.lineTo(particles[j].x, particles[j].y);
          pCtx.strokeStyle = 'rgba(0,180,216,' + (0.08 * (1 - dist / 130)) + ')';
          pCtx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  /* ----------------------------------------------------------
     RADAR CHART (Appraisal)
     ---------------------------------------------------------- */
  function drawRadarChart() {
    const canvas = document.getElementById('radarChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 40;
    const labels = ['Service Quality', 'Revenue', 'Leadership', 'Efficiency', 'Attendance'];
    const scores = [3.8, 4.2, 4.6, 4.1, 4.5]; // out of 5
    const n = labels.length;

    ctx.clearRect(0, 0, W, H);

    // Grid rings
    for (let ring = 1; ring <= 5; ring++) {
      const r = (R / 5) * ring;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = (Math.PI * 2 / n) * i - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();
    }

    // Axes
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 / n) * i - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(angle), cy + R * Math.sin(angle));
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    scores.forEach((s, i) => {
      const angle = (Math.PI * 2 / n) * i - Math.PI / 2;
      const r = (R / 5) * s;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,180,216,0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,180,216,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Data points + labels
    ctx.fillStyle = '#00b4d8';
    scores.forEach((s, i) => {
      const angle = (Math.PI * 2 / n) * i - Math.PI / 2;
      const r = (R / 5) * s;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // Labels
      const lx = cx + (R + 22) * Math.cos(angle);
      const ly = cy + (R + 22) * Math.sin(angle);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], lx, ly);
      ctx.fillStyle = '#00b4d8';
    });
  }

  /* ----------------------------------------------------------
     DASHBOARD CHARTS
     ---------------------------------------------------------- */
  function drawDashboardCharts() {
    drawLineChart();
    drawBarChart();
    drawDonutChart();
  }

  /* --- Line Chart --- */
  function drawLineChart() {
    const canvas = document.getElementById('lineChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const data = [88, 89, 91, 92, 93];
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const pad = { t: 20, r: 20, b: 30, l: 40 };
    const cw = W - pad.l - pad.r, ch = H - pad.t - pad.b;
    const minV = 85, maxV = 96;

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ch / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      const val = maxV - ((maxV - minV) / 4) * i;
      ctx.fillStyle = '#475569'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(0), pad.l - 8, y + 3);
    }

    // X labels
    ctx.fillStyle = '#475569'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
    data.forEach((_, i) => {
      const x = pad.l + (cw / (data.length - 1)) * i;
      ctx.fillText(labels[i], x, H - 8);
    });

    // Line + gradient fill
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad.l + (cw / (data.length - 1)) * i;
      const y = pad.t + ch - ((v - minV) / (maxV - minV)) * ch;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#00b4d8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Fill area
    const lastX = pad.l + cw;
    const firstX = pad.l;
    ctx.lineTo(lastX, pad.t + ch);
    ctx.lineTo(firstX, pad.t + ch);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
    grad.addColorStop(0, 'rgba(0,180,216,0.2)');
    grad.addColorStop(1, 'rgba(0,180,216,0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Dots
    ctx.fillStyle = '#00b4d8';
    data.forEach((v, i) => {
      const x = pad.l + (cw / (data.length - 1)) * i;
      const y = pad.t + ch - ((v - minV) / (maxV - minV)) * ch;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    });
  }

  /* --- Bar Chart --- */
  function drawBarChart() {
    const canvas = document.getElementById('barChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const data = [4.2, 4.0, 3.8, 3.4, 3.0];
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
    const pad = { t: 20, r: 20, b: 30, l: 40 };
    const cw = W - pad.l - pad.r, ch = H - pad.t - pad.b;
    const maxV = 5;
    const barW = cw / data.length * 0.5;
    const gap = cw / data.length;

    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (ch / 5) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
      ctx.fillText((maxV - i).toFixed(0), pad.l - 8, y + 3);
    }

    // Bars
    data.forEach((v, i) => {
      const x = pad.l + gap * i + (gap - barW) / 2;
      const barH = (v / maxV) * ch;
      const y = pad.t + ch - barH;
      const grad = ctx.createLinearGradient(x, y, x, pad.t + ch);
      grad.addColorStop(0, '#7c3aed');
      grad.addColorStop(1, 'rgba(124,58,237,0.2)');
      ctx.fillStyle = grad;
      roundRect(ctx, x, y, barW, barH, 4);

      // Label
      ctx.fillStyle = '#475569'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, H - 8);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }

  /* --- Donut Chart --- */
  function drawDonutChart() {
    const canvas = document.getElementById('donutChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, R = 80, inner = 50;
    const data = [30, 25, 20, 15, 10];
    const colors = ['#00b4d8', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];
    const total = data.reduce((a, b) => a + b, 0);

    ctx.clearRect(0, 0, W, H);

    let startAngle = -Math.PI / 2;
    data.forEach((v, i) => {
      const slice = (v / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, startAngle, startAngle + slice);
      ctx.arc(cx, cy, inner, startAngle + slice, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = colors[i];
      ctx.fill();
      startAngle += slice;
    });

    // Center text
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '700 18px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('4.30', cx, cy - 6);
    ctx.fillStyle = '#475569';
    ctx.font = '10px Inter';
    ctx.fillText('Overall', cx, cy + 12);
  }

  /* ----------------------------------------------------------
     INITIAL STATE
     ---------------------------------------------------------- */
  function activateSlide(index) {
    slides[index].classList.add('active');
    navDots[index].classList.add('active');
    updateProgress();
    setTimeout(() => triggerSlideAnimations(index), 300);
  }

})();
