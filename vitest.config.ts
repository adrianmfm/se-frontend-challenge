import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: [
      'src/app/core/**/*.spec.ts',
      'src/app/features/**/*.spec.ts',
      'src/app/shared/**/*.spec.ts',
    ],
  },
});
