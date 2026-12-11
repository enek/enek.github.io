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

  // Copy email with direct inline feedback
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email') || '';
      if (!email) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = email;
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  // Live project filter
  const searchInput = document.getElementById('project-filter');
  const projectRows = Array.from(document.querySelectorAll('.project-row'));
  const emptyState = document.getElementById('project-empty');
  const countEl = document.getElementById('project-count');

  if (searchInput && projectRows.length) {
    const updateFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      let visible = 0;
      projectRows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        const match = !q || text.includes(q);
        row.hidden = !match;
        if (match) visible += 1;
      });
      if (emptyState) {
        emptyState.hidden = visible > 0;
      }
      if (countEl) {
        countEl.textContent = `${visible} of ${projectRows.length}`;
      }
    };

    searchInput.addEventListener('input', updateFilter);
    updateFilter();
  }

  // Current year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
