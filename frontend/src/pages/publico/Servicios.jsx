import { SERVICIOS } from '../../lib/datos';
import TarjetaServicio from './TarjetaServicio';

export default function Servicios() {
  return (
    <div className="wrap">
      <h1>Nuestros servicios</h1>
      <p className="ayuda mb-5">Seis líneas de negocio. Todos los trabajos requieren evaluación técnica previa: no existen precios fijos.</p>
      <div className="grid gap-4 grid-cols-1 nav:grid-cols-2 lg:grid-cols-3">
        {SERVICIOS.map((s) => <TarjetaServicio key={s.nombre} s={s} conEnlace />)}
      </div>
    </div>
  );
}
