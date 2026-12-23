/*
 * Runs synchronously in <head>, before first paint, so the page never flashes
 * the wrong theme, and <html lang> names the visitor's language from the
 * start. The prerendered text is Italian: a visitor who chose English sees it
 * switch once the app starts. Plain script, no framework. Keys and values
 * must match ThemeService and LanguageService in @portfolio/core, which take
 * over once the app starts.
 */
(function applySavedPreferences() {
  var root = document.documentElement;
  var theme = 'light';
  var language = 'it';
  try {
    var savedTheme = localStorage.getItem('portfolio.theme');
    var savedLanguage = localStorage.getItem('portfolio.language');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      theme = savedTheme;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
    if (savedLanguage === 'it' || savedLanguage === 'en') {
      language = savedLanguage;
    }
  } catch (error) {
    // Storage blocked: keep the defaults.
  }
  root.setAttribute('data-theme', theme);
  root.lang = language;
})();
