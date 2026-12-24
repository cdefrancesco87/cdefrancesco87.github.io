/*
 * Runs synchronously in <head>, before first paint, so the page never flashes
 * the wrong theme, and <html lang> names the visitor's language from the
 * start. The prerendered text is Italian: a visitor who chose English sees it
 * switch once the app starts. Plain script, no framework. Keys and values
 * must match ThemeService and LanguageService in @portfolio/core, which take
 * over once the app starts.
 *
 * It also marks the christmas season (1 December to 6 January, the visitor's
 * own date) as data-season="christmas": the seasonal decorations are always
 * in the prerendered HTML and only this attribute shows them, so they need no
 * rebuild to come and go, and never shift the page once it is shown.
 */
(function applySavedPreferences() {
  // The theme the whole site uses for now, whatever was saved or the system
  // prefers. Keep it in step with FIXED_THEME in the site's app.config.ts;
  // null brings back the saved choice or the system theme.
  var FIXED_THEME = 'dark';
  var root = document.documentElement;
  var theme = 'light';
  var language = 'it';
  var today = new Date();
  if (today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6)) {
    root.setAttribute('data-season', 'christmas');
  }
  try {
    var savedTheme = localStorage.getItem('portfolio.theme');
    var savedLanguage = localStorage.getItem('portfolio.language');
    if (FIXED_THEME) {
      theme = FIXED_THEME;
    } else if (savedTheme === 'light' || savedTheme === 'dark') {
      theme = savedTheme;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
    if (savedLanguage === 'it' || savedLanguage === 'en') {
      language = savedLanguage;
    }
  } catch (error) {
    // Storage blocked: keep the defaults.
    if (FIXED_THEME) theme = FIXED_THEME;
  }
  root.setAttribute('data-theme', theme);
  root.lang = language;
})();
