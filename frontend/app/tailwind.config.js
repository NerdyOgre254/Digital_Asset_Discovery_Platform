/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './screens/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './@/components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // RNR CSS variables for components
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        foreground: 'hsl(var(--foreground))',
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Original theme colors restored
        primary: {
          DEFAULT: '#eb4d4b',
          light: '#85b4e9ff',
          foreground: 'hsl(var(--primary-foreground))', // Keep for RNR
        },
        background: {
          DEFAULT: '#48585fff',
          light: '#f5f5f5',
          dark: '#2b3338',
        },
        surface: '#85b4e9ff',
        text: {
          DEFAULT: '#333',
          secondary: '#666',
          dark: '#1d2a33',
          light: '#283a45',
        },
        status: {
          error: '#d32f2f',
          success: '#4caf50',
          warning: '#ff9800',
          danger: '#f44336',
          critical: '#b71c1c',
        },
        taskbar: {
          background: '#222',
          border: '#444',
          active: '#4F9CFF',
          inactive: '#E6EEF2',
        },
        scan: {
          active: '#2f7bdc',
          background: '#d9e6f7',
          light: '#e9eef7',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))', // Keep for RNR
          foreground: 'hsl(var(--accent-foreground))', // Keep for RNR
          green: {
            light: '#afd7ad',
            dark: '#388e3c',
          },
          orange: {
            dark: '#f57c00',
          },
          yellow: {
            dark: '#fbc02d',
          },
        },
        grey: {
          light: '#e0e0e0',
          'very-light': '#f9f9f9',
          icon: '#363b36ff',
          DEFAULT: '#607d8b',
        },
        disabled: '#999',
        overlay: 'rgba(255,255,255,0.3)',
        'modal-overlay': 'rgba(0, 0, 0, 0.5)',
        shadow: 'rgba(0,0,0,0.75)',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
      },
      borderRadius: {
        sm: '5px',
        md: '8px',
        lg: '10px',
      },
      fontSize: {
        'display-large': '50px',
        'display-medium': '40px',
        'title-xlarge': '36px',
        'title-large': '26px',
        'title-medium': '22px',
        'title-small': '20px',
        title: '24px',
        subtitle: '18px',
        'body-large': '18px',
        body: '16px',
        'body-secondary': '15px',
        'body-small': '14px',
        'button-large': '18px',
        button: '16px',
        'caption-medium': '13px',
        caption: '12px',
        'caption-small': '10px',
      },
      fontWeight: {
        bold: '700',
      },
      letterSpacing: {
        caption: '0.3px',
        monospace: '1px',
      },
      boxShadow: {
        default: '0px 2px 5px rgba(0,0,0,0.75)',
      },
      textShadow: {
        glow: '0px 0px 8px rgba(79,156,255,0.8)',
      },
    },
  },
  plugins: [],
};
