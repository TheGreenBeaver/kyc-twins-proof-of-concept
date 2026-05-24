import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import importPlugin from 'eslint-plugin-import';

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    ignores: [
      'dist/**/*',
      'eslint.config.mjs',
      'node_modules/**/*',
    ],
  },
  { files: ['**/*.{js,mjs,cjs,ts}'] },
  {
    plugins: {
      '@stylistic': stylistic,
      '@import': importPlugin,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: import.meta.dirname,
        },
      },
      'import/parsers': {
        '@typescript-eslint/parser': [".ts", ".tsx"]
      },
    },
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    }
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  stylistic.configs['disable-legacy'],
  stylistic.configs.recommended,
  {
    rules: {
      'default-case': 'off',
      '@typescript-eslint/switch-exhaustiveness-check': ['error', {
        considerDefaultExhaustiveForUnions: true,
      }],
      '@stylistic/semi': ['error', 'always'],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          'argsIgnorePattern': '^_',
          'varsIgnorePattern': '^_'
        }
      ],
      '@stylistic/quotes': ['error', 'single', { 'avoidEscape': true }],
      '@stylistic/indent': ['error', 2],
      '@stylistic/brace-style': ['error', '1tbs'],
      '@stylistic/no-tabs': 'error',
      '@stylistic/no-multi-spaces': 'error',
      '@stylistic/no-trailing-spaces': 'error',
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
      // `type` definitions are better handled by IDEs because they don't support declaration merging
      '@typescript-eslint/consistent-type-definitions': ['warn', 'type'],
      '@stylistic/object-curly-spacing': ['error', 'always'],
      'one-var': ['error', 'never'],
      '@stylistic/member-delimiter-style': ['error', {
        multiline: {
          delimiter: 'comma',
          requireLast: true
        },
        singleline: {
          delimiter: 'comma',
          requireLast: false
        },
        multilineDetection: 'brackets'
      }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@stylistic/arrow-parens': ['error', 'always'],
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@import/no-cycle': 'error',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      '@typescript-eslint/no-inferrable-types': 'off',
      '@stylistic/operator-linebreak': ['error', 'after', {
        overrides: {
          '?': 'before',
          ':': 'before',
          '|': 'before',
        },
      }],
      '@typescript-eslint/no-base-to-string': 'off',
      '@typescript-eslint/no-unsafe-member-access': ['error', {
        allowOptionalChaining: true,
      }]
    },
  },
];
