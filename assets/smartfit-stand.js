/* FootBalance SmartFit Stand */

(() => {
  const app = document.getElementById('smartfit-stand');

  if (!app) return;

  console.log('SmartFit Stand başarıyla yüklendi.');

  const status = app.querySelector('[data-js-status]');

  if (status) {
    status.textContent = 'JavaScript aktif ✓';
  }
})();