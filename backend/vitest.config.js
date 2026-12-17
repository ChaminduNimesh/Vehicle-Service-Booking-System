import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 120000,
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
      MONGO_URI: 'mongodb://placeholder.invalid/ignored',
      TIMEZONE: 'UTC',
      BCRYPT_ROUNDS: '4',
      BAYS_PER_SLOT: '2',
      CLOSED_WEEKDAYS: '0',
      CLIENT_URL: 'http://localhost:5173,http://localhost:3000',
    },
  },
});