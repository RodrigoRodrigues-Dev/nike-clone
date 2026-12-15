import snapshot from '../../content-fallback/products.json';
import { resolveCatalog } from '../../shared/product-catalog';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  setHeader(event, 'Cache-Control', 'no-store');
  return resolveCatalog({
    source: config.contentSource,
    snapshot,
    read: async () => {
      if (
        !/^[a-z0-9]+$/.test(config.sanityProjectId) ||
        !/^[a-z0-9_-]+$/.test(config.sanityDataset)
      )
        throw new Error('Invalid Sanity configuration');
      const url = new URL(
        `https://${config.sanityProjectId}.apicdn.sanity.io/v2025-05-15/data/query/${config.sanityDataset}`
      );
      url.searchParams.set('query', '*[_type == "product"]');
      url.searchParams.set('perspective', 'published');
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) throw new Error('CMS unavailable');
      return (await response.json()).result;
    }
  });
});
