import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './test/global-setup.ts',
    setupFiles: ['./test/setup.ts'],
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'financy-test-secret',
      FRONTEND_URL: 'http://localhost:5173',
      UPLOAD_DIR: 'test-uploads',
    },
    // os arquivos compartilham o mesmo banco SQLite
    fileParallelism: false,
  },
})
