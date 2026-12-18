// @ts-check
const { fontFamily } = require('tailwindcss/defaultTheme')
const colors = require('tailwindcss/colors')

/** @type {import("tailwindcss/types").Config } */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './layouts/**/*.{js,ts,jsx,tsx}',
    './data/**/*.mdx',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      lineHeight: {
        11: '2.75rem',
        12: '3rem',
        13: '3.25rem',
        14: '3.5rem',
      },
      fontFamily: {
        sans: ['var(--font-inter)', ...fontFamily.sans],
        display: ['var(--font-space-grotesk)', ...fontFamily.sans],
        mono: ['var(--font-jetbrains-mono)', ...fontFamily.mono],
      },
      colors: {
        primary: {
          50: '#fdf7ee',
          100: '#faecd7',
          200: '#f5d6ae',
          300: '#efc084',
          400: '#de9b52',
          500: '#9a4d17',
          600: '#7c3c10',
          700: '#632f0d',
          800: '#4d240b',
          900: '#381a08',
        },
        gray: colors.stone,
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': '#292524',
            '--tw-prose-headings': theme('colors.gray.900'),
            '--tw-prose-pre-bg': '#1c1917',
            p: {
              marginTop: '1.35em',
              marginBottom: '1.35em',
            },
            li: {
              marginTop: '0.45em',
              marginBottom: '0.45em',
            },
            a: {
              color: theme('colors.primary.500'),
              textUnderlineOffset: '3px',
              '&:hover': {
                color: `${theme('colors.primary.600')}`,
              },
              code: { color: theme('colors.primary.600') },
            },
            'h1,h2,h3,h4': {
              fontFamily: theme('fontFamily.display').join(', '),
              scrollMarginTop: '5.5rem',
            },
            'h1,h2': {
              fontWeight: '700',
              letterSpacing: theme('letterSpacing.tight'),
            },
            h2: {
              marginTop: '2.25em',
              marginBottom: '0.85em',
            },
            h3: {
              fontWeight: '600',
              marginTop: '1.75em',
              marginBottom: '0.65em',
            },
            blockquote: {
              fontStyle: 'normal',
              color: theme('colors.gray.700'),
              borderLeftColor: theme('colors.primary.500'),
              backgroundColor: 'rgb(154 77 23 / 0.06)',
              padding: '0.75rem 1rem',
              borderRadius: '0 0.5rem 0.5rem 0',
            },
            'blockquote p:first-of-type::before': {
              content: 'none',
            },
            'blockquote p:last-of-type::after': {
              content: 'none',
            },
            hr: {
              borderColor: theme('colors.gray.200'),
              marginTop: '2.5em',
              marginBottom: '2.5em',
            },
            pre: {
              fontSize: '0.84375rem',
              lineHeight: '1.65',
              border: '1px solid rgb(255 255 255 / 0.08)',
              '@screen md': {
                fontSize: '0.875rem',
              },
            },
            'code::before': {
              content: 'none',
            },
            'code::after': {
              content: 'none',
            },
            ':not(pre) > code': {
              color: theme('colors.gray.800'),
              backgroundColor: theme('colors.gray.100'),
              border: `1px solid ${theme('colors.gray.200')}`,
              padding: '0.125rem 0.375rem',
              borderRadius: '0.25rem',
              fontSize: '0.85em',
              fontWeight: '500',
              overflowWrap: 'anywhere',
            },
            'a code': {
              color: theme('colors.primary.600'),
            },
            table: {
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.9em',
            },
            'thead th': {
              padding: '0.625rem 0.75rem',
              backgroundColor: theme('colors.gray.100'),
              borderBottomWidth: '1px',
              borderBottomColor: theme('colors.gray.300'),
            },
            'tbody td': {
              padding: '0.625rem 0.75rem',
            },
            'tbody tr:nth-child(even)': {
              backgroundColor: theme('colors.gray.50'),
            },
          },
        },
        invert: {
          css: {
            '--tw-prose-invert-body': theme('colors.gray.300'),
            '--tw-prose-invert-headings': theme('colors.gray.100'),
            '--tw-prose-invert-pre-bg': '#1c1917',
            a: {
              color: theme('colors.primary.400'),
              '&:hover': {
                color: `${theme('colors.primary.300')}`,
              },
              code: { color: theme('colors.primary.300') },
            },
            'h1,h2,h3,h4,h5,h6': {
              color: theme('colors.gray.100'),
            },
            blockquote: {
              color: theme('colors.gray.300'),
              borderLeftColor: theme('colors.primary.400'),
              backgroundColor: 'rgb(222 155 82 / 0.09)',
            },
            hr: {
              borderColor: theme('colors.gray.800'),
            },
            ':not(pre) > code': {
              color: theme('colors.gray.200'),
              backgroundColor: theme('colors.gray.800'),
              border: `1px solid ${theme('colors.gray.700')}`,
            },
            'a code': {
              color: theme('colors.primary.300'),
            },
            'thead th': {
              backgroundColor: 'rgb(28 25 23 / 0.9)',
              borderBottomColor: theme('colors.gray.700'),
            },
            'tbody tr:nth-child(even)': {
              backgroundColor: 'rgb(28 25 23 / 0.45)',
            },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
}
