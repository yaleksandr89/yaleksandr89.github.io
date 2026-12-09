(function () {
  if (window.__portfolioThemeInitialized) {
    return;
  }

  window.__portfolioThemeInitialized = true;

  const storageKey = 'portfolio-notebook-theme';
  const choices = ['light', 'system', 'dark'];
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  let choice = 'light';

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (choices.includes(saved)) {
      choice = saved;
    }
  } catch {
    // The preference remains usable in memory.
  }

  const applyTheme = (page) => {
    const dark = choice === 'dark' || (choice === 'system' && scheme.matches);
    page.documentElement.dataset.theme = dark ? 'dark' : 'light';

    const themeColor = page.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.content = dark ? '#151515' : '#f5f5f2';
    }
  };

  const syncControls = () => {
    const controls = document.querySelector('[data-theme-controls]');
    if (!controls) {
      return;
    }

    controls.querySelectorAll('[data-theme-choice]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === choice));
    });
    controls.hidden = false;
  };

  applyTheme(document);
  scheme.addEventListener('change', () => {
    if (choice === 'system') {
      applyTheme(document);
    }
  });

  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      && event.target.closest('[data-theme-controls] button[data-theme-choice]');
    if (!button || !choices.includes(button.dataset.themeChoice)) {
      return;
    }

    choice = button.dataset.themeChoice;
    applyTheme(document);
    syncControls();

    try {
      window.localStorage.setItem(storageKey, choice);
    } catch {
      // Keep using the in-memory preference.
    }
  });

  document.addEventListener('astro:before-swap', (event) => applyTheme(event.newDocument));
  document.addEventListener('astro:after-swap', syncControls);
  document.addEventListener('DOMContentLoaded', syncControls, { once: true });
})();
