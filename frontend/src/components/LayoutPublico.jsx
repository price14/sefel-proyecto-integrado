import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Marca from './Marca';
import Icono from './Icono';
import { CONTACTO } from '../lib/datos';

const ENLACES = [
  ['/', 'Inicio'],
  ['/servicios', 'Servicios'],
  ['/portafolio', 'Portafolio'],
  ['/nosotros', 'Quiénes somos'],
  ['/contacto', 'Contacto'],
  ['/estado', 'Consultar estado'],
];

export default function LayoutPublico() {
  const [abierto, setAbierto] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    setAbierto(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const claseEnlace = ({ isActive }) =>
    `text-white no-underline whitespace-nowrap px-2.5 py-2.5 rounded-sefel min-h-[44px] flex items-center hover:bg-white/15 ${isActive ? 'bg-white/15' : ''}`;

  return (
    <>
      <a href="#contenido" className="absolute -left-[999px] focus:left-2 focus:top-2 focus:z-50 bg-white p-2">Saltar al contenido</a>
      <header className="bg-carbon text-white sticky top-0 z-20">
        <div className="max-w-sitio mx-auto px-4 py-3 flex items-center gap-4 relative">
          <Marca />
          <button
            type="button"
            className="nav:hidden ml-auto border-2 border-white rounded-sefel w-11 h-11 text-xl"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={abierto}
            aria-controls="menu-principal"
            onClick={() => setAbierto(!abierto)}
          >
            {abierto ? '✕' : '☰'}
          </button>
          <nav
            id="menu-principal"
            aria-label="Principal"
            className={`${abierto ? 'flex' : 'hidden'} nav:flex flex-col nav:flex-row items-stretch nav:items-center gap-1 absolute nav:static left-0 right-0 top-full bg-carbon px-4 pb-4 nav:p-0 nav:ml-auto`}
          >
            {ENLACES.map(([to, texto]) => (
              <NavLink key={to} to={to} end={to === '/'} className={claseEnlace}>{texto}</NavLink>
            ))}
            <Link to="/solicitud" className="btn-p btn-sm nav:ml-1">Solicitar evaluación</Link>
            <Link to="/acceso" className="text-white/80 no-underline px-2.5 py-2.5 min-h-[44px] flex items-center hover:bg-white/15 rounded-sefel text-sm">Acceso interno</Link>
          </nav>
        </div>
      </header>

      <main id="contenido" className="pb-20 min-h-[60vh]">
        <Outlet />
      </main>

      <a
        href={`https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent('Hola SEFEL, quisiera consultar por un servicio.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar a SEFEL por WhatsApp (se abre en una nueva pestaña)"
        className="fixed right-4 bottom-4 z-30 bg-ok hover:bg-[#155D26] text-white rounded-full px-5 py-3 no-underline font-bold shadow-lg min-h-[48px] flex items-center gap-2"
      >
        <Icono nombre="whatsapp" className="w-5 h-5" />
        WhatsApp
      </a>

      <footer className="bg-carbon text-[#D9D9D9] px-4 py-6 text-sm">
        <div className="max-w-sitio mx-auto flex flex-wrap gap-6 justify-between">
          <div>
            <b className="text-white">SEFEL Ingeniería & Construcción</b>
            <br />
            {CONTACTO.direccion}
          </div>
          <div>
            Cobertura: Biobío y Ñuble
            <br />
            Datos personales protegidos según la Ley 19.628 · <Link to="/privacidad" className="text-[#D9D9D9]">Política de privacidad</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
