// ══ ANTIGRAVITY-STYLE TYPING ANIMATION ══
(function () {
  const heroEl = document.getElementById('heroTyping');
  const taglineEl = document.getElementById('taglineTyping');
  const cursorEl = document.querySelector('.typing-cursor');
  if (!heroEl || !taglineEl) return;

  const heroText = 'One Stop IT Solution.';
  const taglineText = 'Smarter. Faster.\nBuilt for You.';

  const TYPE_SPEED = 65;       // ms per character
  const PAUSE_BETWEEN = 400;   // pause after title before tagline
  const START_DELAY = 600;     // initial delay before typing begins

  function typeText(el, text, speed, callback) {
    let i = 0;
    function tick() {
      if (i < text.length) {
        const char = text[i];
        if (char === '\n') {
          el.appendChild(document.createElement('br'));
        } else {
          el.textContent += char;
        }
        i++;
        // Slight random variance for a natural feel
        const jitter = Math.random() * 30 - 15;
        setTimeout(tick, speed + jitter);
      } else {
        if (callback) callback();
      }
    }
    tick();
  }

  setTimeout(() => {
    // Type the hero title
    typeText(heroEl, heroText, TYPE_SPEED, () => {
      // Brief pause, then type the tagline
      setTimeout(() => {
        // Move cursor to hide (tagline doesn't need it)
        if (cursorEl) cursorEl.classList.add('hidden');
        typeText(taglineEl, taglineText, TYPE_SPEED - 10, () => {
          // Typing done — stagger-reveal everything below
          const afterEls = document.querySelectorAll('.hero-after-typing');
          afterEls.forEach((el, i) => {
            setTimeout(() => el.classList.add('typed-visible'), 120 * i);
          });
        });
      }, PAUSE_BETWEEN);
    });
  }, START_DELAY);
})();

// ══ GADGET SLIDER ACTIVE SELECTION ══
(function () {
  const gcards = document.querySelectorAll('.gcard');
  gcards.forEach((c) => {
    c.addEventListener('click', () => {
      gcards.forEach(card => card.classList.remove('gactive'));
      c.classList.add('gactive');
    });
  });
  if (gcards[0]) gcards[0].classList.add('gactive');
})();

// ══ STATS COUNTER COUNT-UP ANIMATION ══
(function () {
  const stats = document.querySelectorAll('.hst-n');
  const data = Array.from(stats).map(el => {
    const txt = el.innerText;
    const num = parseInt(txt.replace(/\D/g, '')) || 0;
    const sfx = txt.replace(/[0-9]/g, '');
    el.innerText = '0' + sfx;
    return { el, num, sfx };
  });
  
  const startCounting = () => {
    const duration = 1500;
    const start = performance.now();
    function run(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      data.forEach(d => {
        d.el.innerText = Math.floor(ease * d.num) + d.sfx;
      });
      if (p < 1) requestAnimationFrame(run);
    }
    requestAnimationFrame(run);
  };

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        startCounting();
        observer.unobserve(heroStats);
      }
    }, { threshold: 0.1 });
    observer.observe(heroStats);
  }
})();

// ══ NAVBAR SCROLL SCROLL-STATE & MOBILE TOGGLE ══
window.addEventListener('scroll', () => { 
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40); 
});

function toggleMenu() { 
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('open'); 
}

// ══ CONTACT FORM AJAX POST AND EMAIL FALLBACK ══
function submitForm() {
  const n = document.getElementById('fname').value.trim();
  const e = document.getElementById('femail').value.trim();
  const p = document.getElementById('fphone').value.trim();
  const s = document.getElementById('fservice').value;
  const co = document.getElementById('fcompany').value.trim();
  const m = document.getElementById('fmessage').value.trim();
  
  if (!n || !e || !s) { 
    alert('Please fill in your name, email, and the service needed.'); 
    return; 
  }
  
  // Submit request to local Express backend API
  fetch('/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fname: n,
      femail: e,
      fphone: p,
      fservice: s,
      fcompany: co,
      fmessage: m
    })
  })
  .then(response => response.json())
  .then(data => {
    console.log('Saved to backend JSON database successfully:', data);
  })
  .catch(err => {
    console.error('Error saving message inquiry:', err);
  });

  const ok = document.getElementById('formOk'); 
  if (ok) {
    ok.style.display = 'block';
    setTimeout(() => ok.style.display = 'none', 6000);
  }
  
  // Open mailto link as client fallback
  const mailtoLink = 'mailto:info@nachits.com?subject=New Inquiry: ' + encodeURIComponent(s) + '&body=Name: ' + encodeURIComponent(n) + '%0APhone: ' + encodeURIComponent(p) + '%0AEmail: ' + encodeURIComponent(e) + '%0ACompany: ' + encodeURIComponent(co) + '%0AService: ' + encodeURIComponent(s) + '%0A%0AMessage:%0A' + encodeURIComponent(m);
  window.location.href = mailtoLink;
}

// ══ SCROLL REVEAL UTILITY ══
const obs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => { 
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80); 
    }
  });
}, { threshold: 0.05 });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// ══ SMOOTH SCROLL FOR ANCHORS ══
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { 
      e.preventDefault(); 
      t.scrollIntoView({ behavior: 'smooth' }); 
    }
  });
});

// ══ AMBIENT BACKGROUND MOUSE TRACKING ══
let mouse = { x: -1000, y: -1000 };
let lastMouseX = 0;
let lastMouseY = 0;
let globalHueOffset = 0;

document.addEventListener('mousemove', (e) => {
  document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
  document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
  
  // Calculate mouse speed for dynamic hue shift
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Speed-based hue offset
  globalHueOffset = (globalHueOffset + distance * 0.18) % 360;
  
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});

// ══ CARD MOUSE HOVER SPOTLIGHT ══
(function () {
  const cards = document.querySelectorAll('.svc, .gcard, .cform, .proc-step');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--card-mouse-x', `${x}px`);
      card.style.setProperty('--card-mouse-y', `${y}px`);
    });
  });
})();

// ══ GEOMETRIC CONSTEL-RINGS CANVAS BACKGROUND ══
(function () {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;
  
  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });
  
  // Neon vivid base colors
  const baseHues = [
    275, // Electric Purple
    185, // Vibrant Cyan
    330, // Bright Magenta
    28,  // Neon Orange
    115  // Vibrant Lime Green
  ];
  
  const particles = [];
  const particleCount = Math.min(Math.floor((w * h) / 38000), 50); // Scale with resolution, max 50
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      radius: Math.random() * 12 + 6,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      h: baseHues[Math.floor(Math.random() * baseHues.length)],
      s: 100, // 100% saturation for intense neon
      l: 55,  // 55% lightness
      a: 0.55, // Vivid base opacity
      lineWidth: Math.random() * 1.5 + 0.8,
      pulseSpeed: Math.random() * 0.02 + 0.006,
      pulseFactor: Math.random() * 3 + 1.5,
      pulsePhase: Math.random() * Math.PI * 2,
      isDouble: Math.random() > 0.5,
      isDashed: Math.random() > 0.6
    });
  }
  
  function draw() {
    ctx.clearRect(0, 0, w, h);
    
    // Draw connecting lines between close particles
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      
      // Calculate hue rotation: Base Hue + Global Movement Hue Shift
      let currentHue = (p1.h + globalHueOffset) % 360;
      let currentLightness = p1.l;
      let currentAlpha = p1.a;
      
      // Calculate distance to cursor
      const mdx = p1.x - mouse.x;
      const mdy = p1.y - mouse.y;
      const md = Math.sqrt(mdx * mdx + mdy * mdy);
      
      if (md < 220) {
        const factor = 1 - md / 220; // 0 to 1
        // Dynamic Proximity Hue shift (shifts the color spectrum as mouse approaches)
        currentHue = (currentHue + factor * 120) % 360;
        currentLightness = p1.l + factor * 15; // Brighten near cursor
        currentAlpha = p1.a + factor * 0.4;    // Intensify near cursor
        
        // Draw fiber connection to mouse
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `hsla(${currentHue}, 100%, ${currentLightness}%, ${factor * 0.22})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          const alpha = (1 - d / 140) * 0.07;
          // Connect using the dynamic hue of the first particle
          ctx.strokeStyle = `hsla(${currentHue}, 100%, ${currentLightness}%, ${alpha})`;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }
      
      // Update particle positioning
      p1.x += p1.vx;
      p1.y += p1.vy;
      p1.pulsePhase += p1.pulseSpeed;
      
      if (p1.x < 0) p1.x = w;
      if (p1.x > w) p1.x = 0;
      if (p1.y < 0) p1.y = h;
      if (p1.y > h) p1.y = 0;
      
      const currentRadius = p1.radius + Math.sin(p1.pulsePhase) * p1.pulseFactor;
      const strokeStyle = `hsla(${currentHue}, 100%, ${currentLightness}%, ${currentAlpha})`;
      
      // Draw outer secondary rings
      if (p1.isDouble) {
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, currentRadius * 1.8, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${currentHue}, 100%, ${currentLightness}%, ${currentAlpha * 0.25})`;
        ctx.lineWidth = p1.lineWidth * 0.5;
        if (p1.isDashed) {
          ctx.setLineDash([3, 3]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      // Draw main outer ring
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, currentRadius, 0, Math.PI * 2);
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = p1.lineWidth;
      ctx.stroke();
      
      // Draw solid neon core (makes it look like a physical ball!)
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, Math.max(currentRadius * 0.25, 2.5), 0, Math.PI * 2);
      ctx.fillStyle = strokeStyle;
      ctx.fill();
    }
    
    requestAnimationFrame(draw);
  }
  
  requestAnimationFrame(draw);
})();
