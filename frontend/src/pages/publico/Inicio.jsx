import { Link } from 'react-router-dom';
import { SERVICIOS } from '../../lib/datos';
import TarjetaServicio from './TarjetaServicio';

export default function Inicio() {
  return (
    <>
      <section className="bg-gradient-to-r from-carbon via-carbon-2 to-[#3A3A3A] text-white px-4 py-10 nav:py-14" aria-labelledby="t-inicio">
        <div className="max-w-sitio mx-auto">
          <p className="uppercase tracking-widest text-sm text-white/80 mb-2">Ingeniería, construcción y mantenimiento</p>
          <h1 id="t-inicio" className="text-white nav:text-[2.4rem] max-w-3xl">
            Soluciones metálicas, obras civiles y mantenimiento industrial en Biobío y Ñuble
          </h1>
          <p className="max-w-2xl my-4 text-lg opacity-95">
            Diseñamos, fabricamos y montamos estructuras, y damos continuidad operacional a su planta. Cuéntenos su requerimiento y evaluamos su caso.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/solicitud" className="btn-p">Solicitar evaluación de servicio</Link>
            <Link to="/servicios" className="btn-s">Ver servicios</Link>
          </div>
        </div>
      </section>
      <div className="wrap">
        <h2>Servicios destacados</h2>
        <div className="grid gap-4 grid-cols-1 nav:grid-cols-2 lg:grid-cols-3">
          {SERVICIOS.slice(0, 3).map((s) => <TarjetaServicio key={s.nombre} s={s} />)}
        </div>
        <p className="mt-4"><Link to="/servicios">Ver las 6 líneas de servicio →</Link></p>
        <div className="grid gap-4 grid-cols-1 nav:grid-cols-3 mt-8">
          {[
            ['Evaluación técnica', 'Cada trabajo se evalúa antes de cotizar: no hay precios fijos ni sorpresas.'],
            ['Seguimiento con código', 'Al enviar su solicitud recibe un código para consultar el avance cuando quiera.'],
            ['Cotización autorizada', 'Los presupuestos los autoriza uno de los dueños e indican su fecha de vigencia.'],
          ].map(([t, d]) => (
            <div key={t} className="card border-t-4 border-sefel"><h3>{t}</h3><p className="text-[#404040] mt-1">{d}</p></div>
          ))}
        </div>
      </div>
    </>
  );
}
