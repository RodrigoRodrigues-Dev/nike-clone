import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { ImportCatalog } from './tools/ImportCatalog';
export default defineConfig({
  name: 'nike-staging',
  title: 'Nike Clone — homologação',
  projectId: 'co43qwht',
  dataset: 'staging',
  plugins: [structureTool()],
  schema: { types: schemaTypes },
  tools: [
    {
      name: 'import-catalog',
      title: 'Importar catálogo',
      component: ImportCatalog
    }
  ]
});
