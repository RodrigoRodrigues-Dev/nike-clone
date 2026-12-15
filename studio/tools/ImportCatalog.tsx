import { useState } from 'react';
import { useClient } from 'sanity';
import snapshot from '../../content-fallback/products.json';
import { validateCatalog } from '../../shared/product-catalog.ts';

function documentPayload() {
  return validateCatalog(snapshot).map((p) => ({
    ...p,
    _id: 'nike-product-' + p.productId,
    _type: 'product',
    images: {
      ...p.images,
      additional: p.images.additional.map((item, i) => ({
        ...item,
        _key: 'variant-' + i,
        _type: 'galleryVariant'
      }))
    },
    details: {
      ...p.details,
      kidsAge: p.details.kidsAge.map((item, i) => ({
        ...item,
        _key: 'age-' + i,
        _type: 'ageRange'
      })),
      highlight: p.details.highlight.map((item, i) => ({
        ...item,
        _key: 'highlight-' + i,
        _type: 'highlight'
      }))
    }
  }));
}
function CatalogImporter({ dataset }: { dataset: 'staging' | 'production' }) {
  const client = useClient({ apiVersion: '2025-05-15' }).withConfig({
    perspective: 'published',
    useCdn: false
  });
  const allowed =
    client.config().projectId === 'co43qwht' &&
    client.config().dataset === dataset;
  const production = dataset === 'production';
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false),
    [result, setResult] = useState('');
  async function run() {
    if (!allowed || busy || (production && !confirmed)) return;
    setBusy(true);
    setResult('Validando catálogo…');
    try {
      const docs = documentPayload();
      const existing = await client.fetch<{ _id: string; productId: number }[]>(
        '*[_type=="product"]{_id,productId}'
      );
      if (
        existing.some(
          (item) =>
            !docs.some(
              (doc) => doc._id === item._id && doc.productId === item.productId
            )
        )
      )
        throw new Error('Catálogo existente divergente. Nenhuma escrita.');
      const missing = docs.filter(
        (doc) => !existing.some((item) => item._id === doc._id)
      );
      if (missing.length) {
        let tx = client.transaction();
        for (const doc of missing) tx = tx.createIfNotExists(doc);
        await tx.commit({ visibility: 'sync' });
      }
      const verified = validateCatalog(
        await client.fetch('*[_type=="product"]')
      );
      if (verified.length !== docs.length)
        throw new Error('Quantidade divergente');
      setResult(
        `${verified.length}/${docs.length} presentes; ${missing.length} criados. Nenhum sobrescrito.`
      );
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Importação falhou.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main style={{ maxWidth: 700, margin: '32px auto', padding: 24 }}>
      <h1>
        Importar catálogo Nike — {production ? 'PRODUÇÃO' : 'homologação'}
      </h1>
      <p>
        12 registros de demonstração com nomes e preços históricos comprovados,
        URLs Cloudinary originais e dados de disponibilidade reconstruídos.
        Grupos 13–16 pendentes sem preços inventados. Escreve exclusivamente no
        dataset {dataset}, sem sobrescrever documentos existentes.
      </p>
      <ol>
        {snapshot.map((p) => (
          <li key={p.productId}>
            {p.productId}. {p.productName} — {p.productDescription} — USD{' '}
            {p.priceUSD}
          </li>
        ))}
      </ol>
      {production && (
        <label style={{ display: 'block', marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />{' '}
          Confirmo a importação dos 12 produtos aprovados no dataset production.
        </label>
      )}
      <button
        type="button"
        disabled={!allowed || busy || (production && !confirmed)}
        onClick={run}
      >
        {busy
          ? 'Importando…'
          : production
            ? 'Importar 12 produtos em PRODUÇÃO'
            : 'Importar 12 produtos aprovados'}
      </button>
      <p role="status">{result}</p>
    </main>
  );
}
export function ImportCatalog() {
  return <CatalogImporter dataset="staging" />;
}
export function ImportProductionCatalog() {
  return <CatalogImporter dataset="production" />;
}
