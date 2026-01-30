// eslint.config.mjs
import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,               // includes most common recommended rules

  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    languageOptions: {
      sourceType: 'module',               // your project uses import/export
      globals: {
        ...globals.browser,               // window, document, console, etc.
        $: 'readonly',                    // jQuery global
        jQuery: 'readonly',               // optional, if you use the full name
      },
      ecmaVersion: 'latest',
    },
    rules: {
      // You can customize / override rules here if needed
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }], // allow unused vars starting with _
      'no-undef': 'error',
      // Add more if you want stricter or looser rules
    },
  },

  // Optional: if you have Node.js files (e.g. scripts), you can add another object
  // {
  //   files: ['scripts/**.js', 'build.js'],
  //   languageOptions: { globals: globals.node },
  // },
];