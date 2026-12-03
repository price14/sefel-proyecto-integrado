import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { CATEGORIAS_OBRA } from '../../lib/datos';

export function FotoObra({ obra }) {
  if (obra.imagen) {
    return <img src={obra.imagen} alt={`Fotografía de la obra: ${obra.titulo}`} className="h-44 w-full object-cover rounded-md mb-3" loading="lazy" />;
  }
  return (
    <div className="h-44 rounded-md mb-3 flex items-center justify-center text-center text-sm text-[#595959] p-2 bg-[repeating-linear-gradient(135deg,#DADADA,#DADADA_12px,#E6E6E6_12px,#E6E6E6_24px)]">
      Fotografía de la obra
      <br />
      (por proveer por SEFEL)
    </div>
  );
}

export default function Portafolio() {
  const [categoria, setCategoria] = useState('Todas');
  const [obras, setObras] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = categoria === 'Todas' ? '' : `?categoria=${encodeURIComponent(categoria)}`;
    api(`/obras${q}`).then((r) => {
      if (r.ok) { setObras(r.data); setError(''); } else setError(r.data.error || 'No fue posible cargar el portafolio');
    });
  }, [categoria]);

  return (
    <div className="wrap">
      <h1>Portafolio de obras</h1>
      <p className="ayuda mb-4">Proyectos ejecutados por SEFEL. Filtre por categoría.</p>
      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Filtrar por categoría">
        {['Todas', ...CATEGORIAS_OBRA].map((c) => (
          <button key={c} type="button" className={`chip ${c === categoria ? 'chip-on' : ''}`} aria-pressed={c === categoria} onClick={() => setCategoria(c)}>
            {c}
          </button>
        ))}
      </div>
      {error && <div className="err-box">{error}</div>}
      {obras === null && !error && <p>Cargando obras…</p>}
      {obras && obras.length === 0 && <p>No hay obras publicadas en esta categoría.</p>}
      <div className="grid gap-4 grid-cols-1 nav:grid-cols-2 lg:grid-cols-3">
        {obras?.map((o) => (
          <article key={o.id} className="card">
            <FotoObra obra={o} />
            <div className="flex flex-wrap gap-1.5">
              {o.destacada && <span className="badge bg-sefel-claro text-[#7A1515]">Obra destacada</span>}
              <span className="badge">{o.categoria}</span>
              {o.anio && <span className="badge">{o.anio}</span>}
            </div>
            <h3 className="mt-2">{o.titulo}</h3>
            <p className="text-[#404040] text-[0.95rem] mt-1">{o.descripcion}</p>
            <p className="text-sm text-[#595959] mt-2">Cliente: {o.cliente_reservado ? 'en reserva (confidencial)' : o.cliente || 'no informado'}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
