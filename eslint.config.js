import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Class strings may not contain Tailwind arbitrary values (`p-[13px]`, `z-[999]`, `text-[#fff]`):
// every value must resolve to a token (CLAUDE.md hard rule 1).
const ARBITRARY_VALUE = String.raw`(^|[\s:!])-?[a-z][a-z0-9-]*-\[`
const ARBITRARY_COLOUR = String.raw`\[#`
// A whole string that is a raw hex colour, e.g. '#6B1D05'.
const RAW_HEX = String.raw`^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$`

const noRawValues = [
  {
    selector: `Literal[value=/${RAW_HEX}/]`,
    message: 'No raw hex in components. Use a colour token (see src/styles/tokens.css).',
  },
  {
    selector: `Literal[value=/${ARBITRARY_VALUE}/]`,
    message: 'No Tailwind arbitrary values. Use a token or a named step.',
  },
  {
    selector: `Literal[value=/${ARBITRARY_COLOUR}/]`,
    message: 'No raw colours in class strings. Use a colour token.',
  },
  {
    selector: `TemplateElement[value.raw=/${ARBITRARY_VALUE}/]`,
    message: 'No Tailwind arbitrary values. Use a token or a named step.',
  },
  {
    selector: String.raw`Literal[value=/(^|\s)z-\d/]`,
    message: 'No numeric z-index. Use a layer token (z-header, z-modal, ...).',
  },
]

export default tseslint.config(
  { ignores: ['dist', 'dist-device', '.shots', 'node_modules', 'src/assets', 'functions'] },

  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      // Named exports everywhere (PRD conventions). Pages and config files opt out below.
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true } }],
      'no-restricted-syntax': ['error', ...noRawValues],
    },
  },

  // The only place raw hex is allowed is src/styles/tokens.css, which ESLint does not lint.
  jsxA11y.flatConfigs.recommended,

  // Animation engines are imported only by the motion wrappers, hooks and libs (PRD: pages
  // compose wrappers and never contain timeline code; never animate one element with both).
  {
    files: [
      'src/pages/**',
      'src/components/sections/**',
      'src/components/ui/**',
      'src/components/layout/**',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(gsap|@gsap/react|lenis|motion)(/|$)',
              message:
                'Animation engines are imported only in src/lib, src/hooks and src/components/motion. Compose a motion wrapper instead.',
            },
          ],
        },
      ],
    },
  },

  // React.lazy needs default exports, so route components are an exception; so are tool configs.
  {
    files: ['src/pages/**/*.tsx', 'vite.config.ts'],
    rules: { 'no-restricted-exports': 'off' },
  },

  // Plain-JS tooling files: Node globals, no type information.
  {
    files: ['**/*.{js,mjs}'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      'no-restricted-exports': 'off',
    },
  },
)
