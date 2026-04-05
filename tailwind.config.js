/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: [
  				'Inter',
  				'sans-serif'
  			],
			display: [
				'Fredericka the Great',
				'cursive'
			],
  			mono: [
  				'JetBrains Mono',
  				'monospace'
  			]
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
        'sketchy': '2px 8px 4px 12px'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
        forest: {
          DEFAULT: '#2D5A27',
          light: '#4A7c44',
          dark: '#1B3D17'
        },
        earth: {
          DEFAULT: '#8B5A2B',
          light: '#A67B52',
          dark: '#5D3A1A'
        },
        sun: {
          DEFAULT: '#F4D03F',
          light: '#F7DC6F',
          dark: '#D4AC0D'
        },
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			ring: 'hsl(var(--ring))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			input: 'hsl(var(--input))'
  		},
  		keyframes: {
  			'sketch-pulse': {
  				'0%, 100%': { transform: 'scale(1) rotate(0deg)' },
  				'50%': { transform: 'scale(1.02) rotate(1deg)' }
  			}
  		},
  		animation: {
  			'sketch-pulse': 'sketch-pulse 3s ease-in-out infinite'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")]
}