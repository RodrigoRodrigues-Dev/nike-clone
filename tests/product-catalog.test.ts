import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  validateCatalog,
  resolveCatalog,
  findProduct,
  mediaUrl
} from '../shared/product-catalog.ts';
const snapshot = JSON.parse(
  readFileSync(
    new URL('../content-fallback/products.json', import.meta.url),
    'utf8'
  )
);
test('twelve historical cards: recovered prices and unique folder ids', () => {
  const products = validateCatalog(snapshot);
  assert.equal(products.length, 12);
  assert.deepEqual(
    products.map((p) => p.priceUSD),
    [42, 45, 45, 185, 88, 80, 42, 29, 36, 36, 55, 18]
  );
  assert.equal(
    products.reduce((n, p) => n + p.images.additional.length, 0),
    36
  );
});
test('historical duplicate names resolve with product id', () => {
  const products = validateCatalog(snapshot);
  assert.equal(findProduct(products, 'Nike Court Legacy', '11')?.productId, 11);
  assert.equal(findProduct(products, 'Nike Court Legacy', '03'), undefined);
  assert.equal(findProduct(products, 'Nike Court Legacy')?.productId, 2);
  assert.equal(findProduct(products, 'Jordan Essentials', '6')?.productId, 6);
  assert.equal(findProduct(products, 'Jordan Essentials', '2'), undefined);
});
test('catalog validation rejects incorrect URLs, unknown prices, duplicates', () => {
  assert.equal(mediaUrl('https://bad.example/foo'), false);
  assert.throws(() => validateCatalog([{ ...snapshot[0], priceUSD: null }]));
  assert.throws(() => validateCatalog([snapshot[0], snapshot[0]]));
});
test('sanity read succeeds only with all recovered records; independent fallback on failure', async () => {
  assert.equal(
    (
      await resolveCatalog({
        source: 'sanity',
        snapshot,
        read: async () => snapshot
      })
    ).source,
    'sanity'
  );
  for (const read of [
    async () => {
      throw Error('offline');
    },
    async () => [],
    async () => snapshot.slice(1)
  ]) {
    const r = await resolveCatalog({ source: 'sanity', snapshot, read });
    assert.equal(r.source, 'snapshot');
    assert.equal(r.products.length, 12);
  }
});
