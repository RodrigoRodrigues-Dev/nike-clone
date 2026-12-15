import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { ImportCatalog, ImportProductionCatalog } from './tools/ImportCatalog';
const common = {
  projectId: 'co43qwht',
  plugins: [structureTool()],
  schema: { types: schemaTypes }
};
export default defineConfig([
  {
    ...common,
    name: 'nike-staging',
    basePath: '/staging',
    title: 'Nike Clone — homologação',
    dataset: 'staging',
    tools: [
      {
        name: 'import-catalog',
        title: 'Importar catálogo',
        component: ImportCatalog
      }
    ]
  },
  {
    ...common,
    name: 'nike-production',
    basePath: '/production',
    title: 'Nike Clone — PRODUÇÃO',
    dataset: 'production',
    tools: [
      {
        name: 'import-catalog',
        title: 'Importar catálogo de produção',
        component: ImportProductionCatalog
      }
    ]
  }
]);
