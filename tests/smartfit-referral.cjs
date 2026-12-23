// Run with Playwright and a saved public SmartFit page. All browser traffic is intercepted.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const origin = 'https://shop.footbalance.com.tr';
const path = '/pages/sana-uygun-smartfiti-bul';
const parent = 'duRnXC3P5H', child = 'sV6EfOLEso';
const source = fs.readFileSync(process.argv[2], 'utf8');
const markup = source.slice(source.indexOf('<div id="smartfit-stand">'), source.indexOf('</script>', source.indexOf('id="smartfit-products"')) + 9);
const html = `<!doctype html><meta charset=utf-8><style>${fs.readFileSync('assets/smartfit-stand.css')}</style>
${markup}<script src="/smartfit-referral.js"></script><script src="/smartfit-stand.js"></script>`;
const row = (id, ref, center = '', name = 'Gizem Er') =>
  `<span data-id="${id}" data-ref="${ref}" data-url="${origin}?bg_ref=${ref}" data-center="${center}" data-name="${name}" data-title="Eğitmen" data-order="${id}"></span>`;

async function run(browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  page.setDefaultTimeout(4000);
  let mode = '', payload, navigations = 0;
  const errors = [];
  const recorded = [];
  await page.exposeFunction('recordEvent', event => recorded.push(event));
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    window.Shopify = { customerPrivacy: { analyticsProcessingAllowed: () => !location.search.includes('deny') } };
    window.dataLayer = [];
    window.dataLayer.push = event => {
      window.recordEvent(event);
      return Array.prototype.push.call(window.dataLayer, event);
    };
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const section = url.searchParams.get('section_id');
    const send = body => route.fulfill({ contentType: 'text/html', body });
    if (section) {
      if (mode === 'error') return route.abort();
      const n = Number(url.searchParams.get('page'));
      const centers = section === 'smartfit-centers';
      const many = mode === 'grid' && !centers;
      const people = mode === 'none' ? '' : row(2, child, 1);
      const rows = centers ? row(1, parent) : many && n === 1
        ? Array.from({length:250}, (_, i) => row(i+10, 'fixture'+i, i === 0 ? 1 : 3, 'Test')).join('')
        : people;
      return send(`<template data-sf-page="${n}" data-pages="${many ? 2 : 1}">${rows}</template>`);
    }
    if (url.pathname === path) { navigations++; return send(html); }
    if (url.pathname === '/cart/add.js') {
      payload = route.request().postDataJSON();
      return route.fulfill({json: {items:payload.items}});
    }
    if (url.pathname === '/cart') return send('cart');
    if (/^\/smartfit-(stand|referral)\.js$/.test(url.pathname)) {
      return route.fulfill({path:'assets' + url.pathname, contentType:'application/javascript'});
    }
    return route.abort();
  });
  const visit = (code, extra = '') => page.goto(origin + path + '?utm_source=qr&gclid=g' + (code ? '&bg_ref=' + code : '') + extra);
  const click = selector => page.locator(selector).first().click();
  const start = () => click('.sf-start-test');
  const question = () => page.waitForSelector('.sf-option[data-answer]');
  const events = () => page.evaluate(() => window.dataLayer.map(e=>e.event));
  const check = async code => {
    const url = new URL(page.url());
    assert.equal(url.searchParams.get('bg_ref'), code);
    assert.equal(url.searchParams.get('utm_source'), 'qr');
    assert.equal(url.searchParams.get('gclid'), 'g');
    assert.equal(url.hash,'');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth),false);
  };
  for (const code of [null, 'unknown', child]) {
    await visit(code); await start(); await question(); await check(code);
    assert.deepEqual(await events(), ['smartfit_quiz_started']);
  }
  for (mode of ['none','error']) {
    await visit(parent); await start(); await question(); await check(parent);
  }
  mode = '';
  await visit(parent,'&deny'); await page.locator('.sf-start-test').last().click();
  await click('.sf-skip'); await question(); await check(parent);
  assert.deepEqual(await events(), []);
  await visit(parent); await start();
  assert.equal(await page.locator('.sf-avatar').innerText(),'GE');
  await check(parent);
  if (process.env.SF_PREVIEWS) await page.screenshot({animations:'disabled',path:'/private/tmp/smartfit-mobile.png'});
  const before = navigations;
  await click('.sf-skip'); await question();
  assert.equal(navigations,before);
  assert.deepEqual(await events(), ['trainer_selection_view','trainer_selection_skipped','smartfit_quiz_started']);
  await page.goBack(); await click('.sf-trainer'); await page.waitForURL('**/*bg_ref='+child+'*');
  await question(); await check(child);
  assert.deepEqual(await events(), ['smartfit_quiz_started']);
  assert.deepEqual(recorded.find(e => e.event === 'trainer_selected'), {
    event:'trainer_selected', center_id:'1', trainer_id:'2', selection_type:'trainer'
  });
  await page.reload(); await question(); await check(child);
  assert.deepEqual(await events(), []);
  await click('.sf-back'); await click('.sf-skip'); await page.waitForURL('**/*bg_ref='+parent+'*');
  await question(); await check(parent);
  await visit(parent); await start(); await click('.sf-trainer');
  await page.waitForURL('**/*bg_ref='+child+'*'); await question();
  await click('[data-answer="0"]'); await page.getByText('Yumuşaklık ve konfor').click();
  await click('.sf-size-item:not(:disabled)');
  const variant = await page.evaluate(()=>JSON.parse(document.querySelector('#smartfit-products').textContent).konfor.variants.find(v=>v.available).id);
  await click('.sf-add-product'); await page.waitForURL(origin+'/cart');
  assert.deepEqual(payload, {items:[{id:variant,quantity:1}]});
  mode = 'grid';
  await page.setViewportSize({width:1440,height:900});
  await visit(parent); await start(); await page.waitForSelector('.sf-trainer');
  assert.equal(await page.locator('.sf-trainer').count(),2);
  assert.equal(await page.locator('.sf-trainers').evaluate(el=>el.children[0].offsetTop===el.children[1].offsetTop),true);
  await check(parent);
  if (process.env.SF_PREVIEWS) await page.screenshot({animations:'disabled',path:'/private/tmp/smartfit-grid.png'});
  await click('.sf-picker .sf-back');
  await page.waitForSelector('.sf-home');
  await visit(parent, '&bg_ref='+child); await start(); await question();
  assert.equal(new URL(page.url()).searchParams.getAll('bg_ref').length,2);
  assert.deepEqual(errors,[]);
  console.log('SmartFit browser scenarios passed');
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try { await run(browser); } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
