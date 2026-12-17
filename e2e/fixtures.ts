import { test as base } from '@playwright/test';
import { MockApi } from './support/mock-api';

/**
 * Every test gets a fresh mock API already attached to its page. It is
 * installed automatically, so no test can reach a real backend by accident.
 */
export const test = base.extend<{ api: MockApi }>({
  api: [
    async ({ page }, use) => {
      const api = new MockApi();
      await api.install(page);
      await use(api);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
