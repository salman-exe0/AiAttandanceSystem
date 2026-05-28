/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#2563EB',
        'dark-blue': '#1E40AF',
        'light-blue': '#DBEAFE',
        'success-green': '#16A34A',
        'warning-orange': '#EA580C',
        'danger-red': '#DC2626',
        'bg-color': '#F8FAFC',
        'sidebar-bg': '#1E293B',
        'sidebar-text': '#94A3B8',
        'border-color': '#E2E8F0',
        'text-primary': '#0F172A',
        'text-secondary': '#64748B',
      }
    },
  },
  plugins: [],
}
