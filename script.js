(() => {
  const root = document.documentElement;
  const THEME_KEY = 'enek-theme';
  const themeBtn = document.getElementById('theme-toggle');

  const getPreferredTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      const next = theme === 'dark' ? 'Light' : 'Dark';
      themeBtn.textContent = `${next} mode`;
      themeBtn.setAttribute('aria-label', `Switch to ${next.toLowerCase()} mode`);
    }
  };

  applyTheme(getPreferredTheme());

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors
      }
    });
  }

  // Twinkling space starfield
  const canvas = document.getElementById('starfield');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const DARK_COLORS = [
      '242, 245, 247', // crest white
      '242, 245, 247',
      '242, 245, 247',
      '164, 187, 185', // ice blue
      '56, 158, 208',  // eye sky blue
      '75, 130, 235',  // cobalt glow
      '229, 183, 185', // blush pink
      '205, 105, 8',   // feather orange
      '241, 48, 32',   // beak red
    ];

    const LIGHT_COLORS = [
      '2, 57, 159',    // cobalt
      '46, 142, 186',  // sky blue
      '205, 105, 8',   // feather orange
      '100, 116, 139', // slate
    ];

    let stars = [];
    let width = 0;
    let height = 0;
    let rafId = null;

    const createStars = () => {
      const area = width * height;
      const count = Math.min(200, Math.max(70, Math.floor(area / 9500)));
      stars = Array.from({ length: count }, () => {
        const bright = Math.random() < 0.14;
        return {
          x: Math.random(),
          y: Math.random(),
          r: bright ? 1.3 + Math.random() * 1.1 : 0.45 + Math.random() * 1.0,
          baseAlpha: bright ? 0.45 + Math.random() * 0.4 : 0.16 + Math.random() * 0.45,
          speed: 0.4 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          glow: bright,
          colorIdx: Math.floor(Math.random() * DARK_COLORS.length),
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!stars.length) {
        createStars();
      }
    };

    const draw = (time) => {
      const isLight = root.getAttribute('data-theme') === 'light';
      const palette = isLight ? LIGHT_COLORS : DARK_COLORS;
      const t = time * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const px = s.x * width;
        const py = s.y * height;
        const wave = reducedMotion ? 0.75 : 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const twinkle = 0.22 + 0.78 * Math.pow(wave, 2.2);
        const alpha = (isLight ? s.baseAlpha * 0.45 : s.baseAlpha) * twinkle;
        const rgb = palette[s.colorIdx % palette.length];

        if (s.glow) {
          const glowRadius = s.r * 4.2;
          const grad = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
          grad.addColorStop(0, `rgba(${rgb}, ${Math.min(1, alpha * 0.85)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const start = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      draw(performance.now());
    };

    window.addEventListener('resize', () => {
      resize();
      if (reducedMotion) draw(0);
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reducedMotion && rafId === null) {
        rafId = window.requestAnimationFrame(draw);
      }
    });

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        if (reducedMotion) draw(0);
      });
    }

    resize();
    start();
  }
})();
