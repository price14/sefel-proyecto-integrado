/** Guía visual SEFEL (Informe 2, sección 4.2) @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { nav: '900px' },
      colors: {
        carbon: { DEFAULT: '#171717', 2: '#2E2E2E' },
        sefel: { DEFAULT: '#C62828', osc: '#9E1F1F', claro: '#FBE4E4' },
        acero: { DEFAULT: '#8A8A8A', claro: '#E6E6E6' },
        fondo: '#F5F5F5',
        texto: '#1A1A1A',
        ok: '#1E7B34',
        error: '#B3261E',
        aviso: '#8A5A00',
      },
      fontFamily: {
        titulo: ['Poppins', '"Segoe UI"', 'Arial', 'sans-serif'],
        texto: ['"Segoe UI"', 'Arial', 'sans-serif'],
      },
      borderRadius: { sefel: '8px' },
      boxShadow: { suave: '0 2px 8px rgba(23,23,23,.14)' },
      maxWidth: { sitio: '1120px' },
    },
  },
  plugins: [],
};
