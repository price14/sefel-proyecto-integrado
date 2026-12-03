import { Link, Route, Routes } from 'react-router-dom';
import LayoutPublico from './components/LayoutPublico';
import LayoutPanel from './components/LayoutPanel';
import { RequiereSesion } from './auth';
import Inicio from './pages/publico/Inicio';
import Servicios from './pages/publico/Servicios';
import Portafolio from './pages/publico/Portafolio';
import Nosotros from './pages/publico/Nosotros';
import Contacto from './pages/publico/Contacto';
import Privacidad from './pages/publico/Privacidad';
import Solicitud from './pages/publico/Solicitud';
import Confirmacion from './pages/publico/Confirmacion';
import Estado from './pages/publico/Estado';
import Acceso from './pages/panel/Acceso';
import Panel from './pages/panel/Panel';
import Detalle from './pages/panel/Detalle';
import Obras from './pages/panel/Obras';
import Efectividad from './pages/panel/Efectividad';
import Usuarios from './pages/panel/Usuarios';

function NoEncontrada() {
  return (
    <div className="wrap">
      <h1>Página no encontrada</h1>
      <p className="mt-3"><Link to="/">Volver al inicio</Link></p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<LayoutPublico />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/portafolio" element={<Portafolio />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/solicitud" element={<Solicitud />} />
        <Route path="/confirmacion" element={<Confirmacion />} />
        <Route path="/estado" element={<Estado />} />
        <Route path="/acceso" element={<Acceso />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
      <Route path="/panel" element={<RequiereSesion><LayoutPanel /></RequiereSesion>}>
        <Route index element={<Panel />} />
        <Route path="solicitudes/:id" element={<Detalle />} />
        <Route path="obras" element={<Obras />} />
        <Route path="efectividad" element={<Efectividad />} />
        <Route path="usuarios" element={<RequiereSesion rol="GERENCIA"><Usuarios /></RequiereSesion>} />
      </Route>
    </Routes>
  );
}
