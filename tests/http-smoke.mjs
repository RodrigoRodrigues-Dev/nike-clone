import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const port = process.env.TEST_PORT || '3129';
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: port,
    NUXT_CONTENT_SOURCE: 'snapshot'
  },
  stdio: 'inherit'
});
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(base + '/api/products')).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  assert.ok(ready, 'local server unavailable');
  const { products, source } = await (
    await fetch(base + '/api/products')
  ).json();
  assert.equal(products.length, 12);
  assert.equal(source, 'snapshot');
  const listing = await fetch(base + '/Releases');
  const listingHtml = await listing.text();
  assert.equal(listing.status, 200);
  assert.ok(
    listingHtml.includes('product-card__title') &&
      listingHtml.includes('Jordan Air')
  );
  for (const p of products) {
    const url =
      base +
      '/Releases/' +
      encodeURIComponent(p.productName) +
      '?product=' +
      p.productId;
    const r = await fetch(url);
    const html = await r.text();
    assert.equal(r.status, 200, p.productName);
    assert.ok(
      html.includes('product-view__name') &&
        html.includes(p.productDescription),
      p.productName
    );
    assert.ok(html.includes('res.cloudinary.com'));
  }
  const unrecognized = await fetch(base + '/Releases/Unknown');
  assert.equal(unrecognized.status, 503);
  console.log(
    'PASS: SSR listing, 12 direct product URLs, duplicate names, snapshot, missing route'
  );
} finally {
  server.kill();
}
