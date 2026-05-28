// @ts-check
/* eslint-disable @typescript-eslint/no-require-imports */
const tsPlugin  = require('@typescript-eslint/eslint-plugin');
const tsParser  = require('@typescript-eslint/parser');
const ngPlugin  = require('@angular-eslint/eslint-plugin');
const ngTpl     = require('@angular-eslint/eslint-plugin-template');
const tplParser = require('@angular-eslint/template-parser');
const prettier  = require('eslint-config-prettier');
const storybook = require('eslint-plugin-storybook');

/** @type {import('eslint').Linter.Config[]} */
module.exports = [
  // ── Ignorados ────────────────────────────────────────────────────────────────
  {
    ignores: [
      'eslint.config.js',     // no lintear este archivo con las mismas reglas
      'dist/**',
      '.angular/**',
      'node_modules/**',
      'coverage/**',
      'storybook-static/**',
      '**/*.mjs',
    ],
  },

  // ── TypeScript (app + spec, con type-aware linting) ──────────────────────────
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.stories.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.spec.json'],
        tsconfigRootDir: __dirname,
      },
      globals: { window: true, document: true, localStorage: true, console: true },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      '@angular-eslint':    ngPlugin,
    },
    rules: {
      ...tsPlugin.configs['recommended'].rules,
      ...ngPlugin.configs.recommended.rules,

      '@angular-eslint/component-selector': ['error', { type: 'element',   prefix: 'app', style: 'kebab-case' }],
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],

      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars':  ['warn', { argsIgnorePattern: '^_' }],
      'no-console':                         ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // ── HTML templates ───────────────────────────────────────────────────────────
  {
    files: ['src/**/*.html'],
    languageOptions: { parser: tplParser },
    plugins: { '@angular-eslint/template': ngTpl },
    rules: {
      ...ngTpl.configs.recommended.rules,
      '@angular-eslint/template/alt-text':                      'error',
      '@angular-eslint/template/label-has-associated-control':  'error',
    },
  },

  // ── Stories (sin type-aware linting, no están en tsconfig de la app) ─────────
  {
    files: ['src/**/*.stories.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { tsconfigRootDir: __dirname },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      storybook,
    },
    rules: {
      ...tsPlugin.configs['recommended'].rules,
      ...storybook.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },

  // ── Prettier — debe ir al final para desactivar reglas de formato ─────────────
  { rules: prettier.rules },
];
