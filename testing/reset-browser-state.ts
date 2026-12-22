// Runs before every unit test in every project. Tests share one jsdom window
// per worker, so persisted choices (language, theme) would otherwise leak
// from one test file to the next and make results depend on file order.
beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('lang');
});
