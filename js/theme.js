(() => {
  const STORAGE_KEY = 'obuvazi-theme';
  const root = document.documentElement;
  const themeColor = theme => theme === 'dark' ? '#0C0D0F' : '#FF5A1F';

  const readPreference = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.warn('[Theme] Could not read the saved theme preference:', error);
      return null;
    }
  };

  const setTheme = theme => {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = themeColor(theme);

    const button = document.getElementById('obuvazi-theme-toggle');
    if (button) {
      const isDark = theme === 'dark';
      button.setAttribute('aria-checked', String(isDark));
      button.setAttribute('aria-label', `Dark theme ${isDark ? 'on' : 'off'}`);
      button.classList.toggle('bg-blue-800', isDark);
      button.classList.toggle('bg-slate-300', !isDark);
      button.querySelector('[data-theme-toggle-thumb]')?.classList.toggle('translate-x-5', isDark);
    }
  };

  const savedTheme = readPreference();
  const initialTheme = savedTheme === 'dark' || savedTheme === 'light'
    ? savedTheme
    : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setTheme(initialTheme);

  const attachThemeToggle = () => {
    const button = document.getElementById('obuvazi-theme-toggle');
    if (!button) return;

    button.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);

      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch (error) {
        console.warn('[Theme] Could not save the theme preference:', error);
      }
    });
    setTheme(root.dataset.theme);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachThemeToggle, { once: true });
  } else {
    attachThemeToggle();
  }
})();
