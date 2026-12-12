import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import path from 'path'

export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    alias: [
      { find: '#core', replacement: path.resolve(__dirname, 'app/core') },
      { find: '#infrastructure', replacement: path.resolve(__dirname, 'app/infrastructure') },
      { find: '#config', replacement: path.resolve(__dirname, 'config') },
      { find: '#start', replacement: path.resolve(__dirname, 'start') },
      {
        find: /^#plans\/(.*)$/,
        replacement: `${path.resolve(__dirname, 'plans')}/$1`,
      },
    ]
  },
  test: {
    environment: 'node',
    globals: true,

    include: ['tests/**/*.test.ts'],

    exclude: [
      'node_modules',
      'dist',
      'tests/integration-adonis/**'
    ],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['app/core/**/*.ts'],
      exclude: [
        'node_modules/**',
        'tests/**',
        '**/*.test.ts',
        '**/*.types.ts'
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90
      }
    }
  }
})
