// @ts-check
const { fontFamily } = require('tailwindcss/defaultTheme')
const colors = require('tailwindcss/colors')

/** @type {import("tailwindcss/types").Config } */
module.exports = {
  content: [
    './node_modules/pliny/**/*.js',
    './app/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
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
        sans: ['var(--font-space-grotesk)', ...fontFamily.sans],
      },
      colors: {
        primary: {
          300: '#7cc4f0',
          400: '#4aa3df',
          500: '#2970a0',
          600: '#256590',
        },
        gray: colors.gray,
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            a: {
              color: theme('colors.primary.500'),
              '&:hover': {
                color: `${theme('colors.primary.600')}`,
              },
              code: { color: theme('colors.primary.600') },
            },
            'h1,h2': {
              fontWeight: '700',
              letterSpacing: theme('letterSpacing.tight'),
            },
            'h1,h2,h3,h4': {
              scrollMarginTop: '6rem',
            },
            h3: {
              fontWeight: '600',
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
              fontWeight: '500',
            },
            table: {
              width: '100%',
              borderCollapse: 'collapse',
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
            ':not(pre) > code': {
              color: theme('colors.gray.200'),
              backgroundColor: theme('colors.gray.800'),
              border: `1px solid ${theme('colors.gray.700')}`,
            },
            'thead th': {
              backgroundColor: 'rgb(22 27 34 / 0.9)',
              borderBottomColor: theme('colors.gray.700'),
            },
            'tbody tr:nth-child(even)': {
              backgroundColor: 'rgb(22 27 34 / 0.45)',
            },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
}
