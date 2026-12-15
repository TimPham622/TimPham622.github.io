import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';

const source = ['src/**/*.{js,ts,tsx}'];
const typescript = ['src/**/*.{ts,tsx}'];
const tests = ['src/**/*.test.{ts,tsx}', 'src/setupTests.ts'];

export default [
  {
    ignores: [
      'build/**',
      'build-ci/**',
      'dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'browser-tests/snapshots/**',
    ],
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    ...js.configs.recommended,
    rules: {
      ...js.configs.recommended.rules,
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: typescript })),
  {
    files: ['scripts/**/*.mjs', 'browser-tests/**/*.mjs', '*.config.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['dsa/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: source,
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { react, 'react-hooks': hooks },
    rules: {
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: typescript,
    rules: {
      // Preserve existing untyped component interfaces during the build-only migration.
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: tests,
    languageOptions: { globals: { ...globals.jest, vi: 'readonly' } },
    plugins: { 'testing-library': testingLibrary },
    rules: {
      'testing-library/no-node-access': 'error',
      'testing-library/no-wait-for-multiple-assertions': 'error',
      'testing-library/render-result-naming-convention': 'error',
    },
  },
];
