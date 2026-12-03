const TRAZOS = {
  estructura: <path d="M3 21V9l9-6 9 6v12M3 21h18M9 21v-7h6v7" />,
  obra: <path d="M2 20h20M5 20V8l7-4 7 4v12M9 20v-6h6v6" />,
  engranaje: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></>,
  rayo: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  herramienta: <path d="M14 7l3-3 3 3-3 3M4 20l10-10 3 3L7 23z" />,
  casco: <path d="M4 15a8 8 0 0 1 16 0M2 15h20v3H2zM12 3v4" />,
  whatsapp: <path d="M21 12a9 9 0 1 1-3.6-7.2L21 3l-1.2 4.2A9 9 0 0 1 21 12z" />,
};

export default function Icono({ nombre, className = 'w-6 h-6', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRAZOS[nombre]}
    </svg>
  );
}
