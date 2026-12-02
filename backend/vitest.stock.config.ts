import { defineConfig } from 'vitest/config';

export default defineConfig({ test: {
  include: ['tests/categoryCovers.integration.ts', 'tests/storefrontContent.integration.ts', 'tests/shopping.integration.ts', 'tests/apparelEditor.integration.ts', 'tests/stock.integration.ts', 'tests/access.integration.ts', 'tests/demoSupport.integration.ts', 'tests/catalogLifecycle.integration.ts', 'tests/commercialItems.integration.ts', 'tests/demoCatalog.integration.ts', 'tests/productImage.integration.ts', 'tests/fashionSetup.integration.ts'],
  fileParallelism: false,
  testTimeout: 60000,
  hookTimeout: 60000
} });
