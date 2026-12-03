import { NavLink, Outlet } from 'react-router-dom';
import Marca from './Marca';
import { useAuth } from '../auth';

export default function LayoutPanel() {
  const { usuario, salir } = useAuth();
  const enlace = ({ isActive }) => `btn-sm btn ${isActive ? 'bg-white text-carbon' : 'text-white border-white/40 hover:bg-white/15'}`;
  return (
    <>
      <header className="bg-carbon text-white sticky top-0 z-20">
        <div className="max-w-sitio mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <Marca />
          <span className="font-titulo font-semibold ml-2">Panel interno</span>
          <nav aria-label="Panel" className="flex flex-wrap gap-2 nav:ml-6">
            <NavLink to="/panel" end className={enlace}>Solicitudes</NavLink>
            <NavLink to="/panel/efectividad" className={enlace}>Efectividad</NavLink>
            <NavLink to="/panel/obras" className={enlace}>Portafolio</NavLink>
            {usuario.rol === 'GERENCIA' && <NavLink to="/panel/usuarios" className={enlace}>Usuarios</NavLink>}
          </nav>
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-sm hidden sm:inline">{usuario.nombre}</span>
            <span className="bg-white text-carbon rounded-full px-3 py-1 text-xs font-bold" title="Rol del usuario">{usuario.rol}</span>
            <button type="button" className="btn-sm btn text-white border-white hover:bg-white hover:text-carbon" onClick={() => salir()}>Cerrar sesión</button>
          </div>
        </div>
      </header>
      <main id="contenido" className="pb-10">
        <Outlet />
      </main>
    </>
  );
}
