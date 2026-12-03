// Contenido del sitio. Los datos de contacto son de DEMOSTRACIÓN: reemplazar
// por los reales de SEFEL antes de publicar.
export const CONTACTO = {
  direccion: 'José Matus 552, Coelemu, Región de Ñuble',
  correo: 'contacto@sefel.example',
  telefono: '+56 9 0000 0000',
  whatsapp: '56900000000',
  cobertura: 'Biobío y Ñuble; otras regiones según la magnitud del trabajo',
  demo: true,
};

export const SERVICIOS = [
  { nombre: 'Estructuras metálicas', desc: 'Diseño, fabricación, modificación y montaje de estructuras metálicas a medida: pasarelas, escaleras, techumbres y soportes industriales.', icono: 'estructura' },
  { nombre: 'Construcción y obras civiles', desc: 'Galpones, radieres, muros y ampliaciones para uso industrial y comercial.', icono: 'obra' },
  { nombre: 'Mantenimiento mecánico', desc: 'Mantenimiento preventivo y correctivo de equipos, transportadores e instalaciones.', icono: 'engranaje' },
  { nombre: 'Mantenimiento eléctrico', desc: 'Instalaciones y mantenimiento eléctrico industrial: tableros, circuitos e iluminación.', icono: 'rayo' },
  { nombre: 'Fabricación especial', desc: 'Elementos a requerimiento: carros de arrastre, piezas especiales y adaptaciones.', icono: 'herramienta' },
  { nombre: 'Apoyo industrial', desc: 'Apoyo en terreno a clientes con operación continua y detenciones programadas.', icono: 'casco' },
];

export const CATEGORIAS_OBRA = ['Estructuras metálicas', 'Obras civiles', 'Mantenimiento', 'Fabricación especial'];

export const ESTADOS = {
  RECIBIDA: 'Recibida',
  EN_EVALUACION: 'En evaluación',
  REQUIERE_INFO: 'Requiere información adicional',
  COTIZADA: 'Cotizada',
  ACEPTADA: 'Aceptada',
  RECHAZADA: 'Rechazada',
};

export const URGENCIAS = { NORMAL: 'Normal', URGENTE: 'Urgente', MUY_URGENTE: 'Muy urgente' };
