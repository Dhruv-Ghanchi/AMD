/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // === DESIGN SYSTEM TOKENS (from stitch/vanguard_health) ===
        'primary':                  '#43ed9e',
        'primary-container':        '#00d084',
        'primary-fixed':            '#59fead',
        'primary-fixed-dim':        '#31e193',
        'on-primary':               '#003920',
        'on-primary-fixed':         '#002111',
        'on-primary-fixed-variant': '#005231',
        'on-primary-container':     '#005331',
        'inverse-primary':          '#006d43',

        'secondary':                '#d2bbff',
        'secondary-container':      '#6001d1',
        'secondary-fixed':          '#eaddff',
        'secondary-fixed-dim':      '#d2bbff',
        'on-secondary':             '#3f008e',
        'on-secondary-container':   '#c9aeff',
        'on-secondary-fixed':       '#25005a',
        'on-secondary-fixed-variant': '#5a00c6',

        'tertiary':                 '#ffc3c0',
        'tertiary-container':       '#ff9b96',
        'tertiary-fixed':           '#ffdad7',
        'tertiary-fixed-dim':       '#ffb3af',
        'on-tertiary':              '#68000e',
        'on-tertiary-container':    '#8f111d',
        'on-tertiary-fixed':        '#410005',
        'on-tertiary-fixed-variant': '#8e101c',

        'surface':                  '#131318',
        'surface-dim':              '#131318',
        'surface-bright':           '#39383e',
        'surface-variant':          '#35343a',
        'surface-tint':             '#31e193',
        'surface-container-lowest': '#0e0e13',
        'surface-container-low':    '#1b1b20',
        'surface-container':        '#1f1f25',
        'surface-container-high':   '#2a292f',
        'surface-container-highest':'#35343a',
        'inverse-surface':          '#e4e1e9',
        'inverse-on-surface':       '#303036',

        'background':               '#131318',
        'on-background':            '#e4e1e9',
        'on-surface':               '#e4e1e9',
        'on-surface-variant':       '#bacbbd',

        'outline':                  '#859588',
        'outline-variant':          '#3c4a40',

        'error':                    '#ffb4ab',
        'error-container':          '#93000a',
        'on-error':                 '#690005',
        'on-error-container':       '#ffdad6',
      },
      fontFamily: {
        sans:    ['Inter', 'sans-serif'],
        headline:['Inter', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['Courier New', 'Courier', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0.125rem',
        sm:      '0.25rem',
        md:      '0.375rem',
        lg:      '0.5rem',
        xl:      '0.75rem',
        '2xl':   '1rem',
        '3xl':   '1.5rem',
        '4xl':   '2rem',
        full:    '9999px',
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite linear',
        pulse:   'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
