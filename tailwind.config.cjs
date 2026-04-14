const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#f8fafc',
          muted: '#f1f5f9',
          card: '#eaeaea',
          border: '#e2e8f0',
          inverted: '#0f172a',
          dark: {
            muted: '#111827',
            card: '#0b1220',
            border: 'rgba(148, 163, 184, 0.25)',
          },
        },
        text: {
          DEFAULT: '#0f172a',
          muted: '#475569',
          subtle: '#94a3b8',
          dark: {
            DEFAULT: '#f8fafc',
            muted: '#cbd5e1',
            subtle: '#94a3b8',
          },
        },
        brand: {
          primary: {
            DEFAULT: '#E99A00',
            foreground: '#ffffff',
            emphasis: '#E99A00',
            muted: '#dbeafe',
          },
          secondary: {
            DEFAULT: '#64748b',
            foreground: '#ffffff',
            emphasis: '#475569',
            muted: '#e2e8f0',
          },
          neutral: {
            DEFAULT: '#e5e7eb',
            foreground: '#111827',
            emphasis: '#d1d5db',
            muted: '#f3f4f6',
          },
        },
        state: {
          success: {
            DEFAULT: '#16a34a',
            foreground: '#052e16',
          },
          warning: {
            DEFAULT: '#f59e0b',
            foreground: '#78350f',
          },
          danger: {
            DEFAULT: '#dc2626',
            foreground: '#450a0a',
            emphasis: '#b91c1c',
            muted: '#fee2e2',
            contrast: '#ffffff',
          },
          info: {
            DEFAULT: '#0ea5e9',
            foreground: '#082f49',
          },
        },
        accent: {
          DEFAULT: '#1d4ed8',
          muted: '#eef2ff',
          border: '#cbd5f5',
          hoverBg: '#eff6ff',
          hoverBorder: '#bfdbfe',
        },
        shell: {
          sidebar: {
            gradientStart: '#033f74',
            gradientMid: '#023662',
            gradientEnd: '#012a4b',
            bg: '#023662',
            border: '#012947',
            link: '#ffffff',
            linkActiveBg: '#e99a00',
            linkActiveColor: '#ffffff',
            signoutColor: '#ffffff',
          },
          header: {
            avatarBg: '#fff',
            bg: '#EAEAEA',
            text: '#000',
            textMuted: '#000',
          },
        },
        app: {
          bg: 'var(--app-color-bg)',
          muted: 'var(--app-color-bg-muted)',
          card: 'var(--app-color-bg-card)',
          border: 'var(--app-color-border)',
          DEFAULT: 'var(--app-color-text)',
          'text-muted': 'var(--app-color-text-muted)',
          primary: 'var(--app-color-brand-primary)',
          'primary-fg': 'var(--app-color-brand-primary-foreground)',
          secondary: 'var(--app-color-brand-secondary)',
          'secondary-fg': 'var(--app-color-brand-secondary-foreground)',
          neutral: 'var(--app-color-brand-neutral)',
          'neutral-fg': 'var(--app-color-brand-neutral-foreground)',
          danger: 'var(--app-color-danger)',
          success: 'var(--app-color-success)',
          'accent-border': 'var(--app-dt-tag-border)',
          'accent-bg': 'var(--app-dt-tag-array-bg)',
          'accent-text': 'var(--app-dt-tag-color)',
          focus: 'var(--app-dt-focus-outline)',
        },
      },
      appTokens: {
        btn: {
          radius: '8px',
          gap: '0.4rem',
          borderWidth: '1px',
          fontWeight: '500',
          fontSize: '0.875rem',
          lineHeight: '1.25rem',
          transition:
            'background-color 120ms ease, color 120ms ease, border-color 120ms ease, box-shadow 120ms ease, transform 80ms ease',
          spinner: {
            light: 'rgba(255, 255, 255, 0.6)',
            dark: 'rgba(55, 65, 81, 0.7)',
          },
          disabledOpacity: '0.6',
          size: {
            xs: { padding: '0.2rem 0.6rem', fontSize: '0.75rem' },
            sm: { padding: '0.3rem 0.75rem', fontSize: '0.8rem' },
            md: { padding: '0.45rem 1rem', fontSize: '0.875rem' },
            lg: { padding: '0.6rem 1.25rem', fontSize: '0.95rem' },
          },
        },
        card: {
          radius: '0.75rem',
          outline: {
            light: 'rgba(148, 163, 184, 0.7)',
            lightHover: 'rgba(37, 99, 235, 0.7)',
            dark: 'rgba(148, 163, 184, 0.35)',
            darkHover: 'rgba(233, 154, 0, 0.55)',
          },
          shadow: {
            elevated: '0 1px 3px rgba(15, 23, 42, 0.12), 0 1px 2px rgba(15, 23, 42, 0.06)',
            hover: '0 4px 12px rgba(15, 23, 42, 0.15)',
          },
          hoverTranslate: '-1px',
          disabledOpacity: '0.6',
          padding: { sm: '0.75rem', md: '1rem', lg: '1.5rem' },
        },
        dt: {
          cellPadding: '0.5rem',
          rowHover: {
            light: 'rgba(148, 163, 184, 0.15)',
            dark: 'rgba(148, 163, 184, 0.12)',
          },
        },
        shell: {
          header: {
            height: '7rem',
            padding: '1.75rem 2rem',
            gap: '1.5rem',
            shadowLight: 'inset 0 -1px 0 rgba(17, 17, 17, 0.08)',
            shadowDark: 'inset 0 -1px 0 rgba(148, 163, 184, 0.12)',
          },
          sidebar: {
            width: '18rem',
            collapsedWidth: '5.75rem',
            shadow: '15px 0 45px rgba(2, 54, 98, 0.2)',
            toggleBorder: 'rgba(255, 255, 255, 0.35)',
            toggleHoverBg: 'rgba(255, 255, 255, 0.15)',
            linkHoverBg: 'rgba(255, 255, 255, 0.08)',
            sectionColor: 'rgba(255, 255, 255, 0.65)',
            childrenBorder: 'rgba(255, 255, 255, 0.25)',
          },
        },
      },

      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        display: ['Poppins', ...defaultTheme.fontFamily.sans],
      },

      fontSize: {
        'label-xs': ['0.7rem', { lineHeight: '0.95rem', fontWeight: '500' }],
        'label-sm': ['0.75rem', { lineHeight: '1.05rem', fontWeight: '500' }],
        body: ['0.95rem', { lineHeight: '1.45rem' }],
        'body-lg': ['1.05rem', { lineHeight: '1.6rem' }],
        'heading-sm': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'heading-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'heading-lg': ['2rem', { lineHeight: '2.5rem', fontWeight: '700' }],
      },

      borderRadius: {
        pill: '999px',
      },

      boxShadow: {
        card: '0 10px 25px -15px rgba(15, 23, 42, 0.45)',
      },
    },
  },
  plugins: [],
};
