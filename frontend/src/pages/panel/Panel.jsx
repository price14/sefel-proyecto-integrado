import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EstadoBadge } from '../../components/Estado';
import { api } from '../../lib/api';
import { ESTADOS, SERVICIOS, URGENCIAS } from '../../lib/datos';
import { fecha } from '../../lib/formato';

const FILTROS = ['estado', 'tipo', 'desde', 'hasta', 'q', 'pagina'];

export default function Panel() {
  const [params, setParams] = useSearchParams();
  const f = Object.fromEntries(FILTROS.map((k) => [k, params.get(k) || '']));
  const [lista, setLista] = useState(null);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');
  const [texto, setTexto] = useState(f.q);
  const navigate = useNavigate();

  const cargar = useCallback(async () => {
    const q = new URLSearchParams(Object.entries(Object.fromEntries(FILTROS.map((k) => [k, params.get(k) || '']))).filter(([, v]) => v));
    const [l, r] = await Promise.all([api(`/admin/solicitudes?${q}`, { autenticado: true }), api('/admin/resumen', { autenticado: true })]);
    if (l.ok) { setLista(l.data); setError(''); } else setError(l.data.error || 'No fue posible cargar las solicitudes');
    if (r.ok) setResumen(r.data);
  }, [params]);

  useEffect(() => { cargar(); }, [cargar]);

  const fijar = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v); else n.delete(k);
    if (k !== 'pagina') n.delete('pagina');
    setParams(n);
  };

  return (
    <div className="wrap">
      <h1 className="text-2xl mb-4">Solicitudes</h1>
      <section aria-label="Resumen por estado" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        {Object.entries(ESTADOS).map(([k, t]) => (
          <button
            key={k}
            type="button"
            onClick={() => fijar('estado', f.estado === k ? '' : k)}
            aria-pressed={f.estado === k}
            className={`bg-white rounded-sefel shadow-suave p-3 text-center border-t-4 ${f.estado === k ? 'border-sefel' : 'border-acero'} hover:bg-fondo`}
          >
            <b className="block font-titulo text-2xl text-carbon">{resumen ? resumen.resumen[k] : '…'}</b>
            <span className="text-xs text-[#595959]">{t}</span>
          </button>
        ))}
      </section>

      <form className="flex flex-wrap gap-3 items-end mb-3" onSubmit={(e) => { e.preventDefault(); fijar('q', texto.trim()); }} aria-label="Filtros">
        <div className="min-w-[170px] flex-1">
          <label htmlFor="f-estado">Estado</label>
          <select id="f-estado" value={f.estado} onChange={(e) => fijar('estado', e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(ESTADOS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </div>
        <div className="min-w-[170px] flex-1">
          <label htmlFor="f-tipo">Tipo de servicio</label>
          <select id="f-tipo" value={f.tipo} onChange={(e) => fijar('tipo', e.target.value)}>
            <option value="">Todos</option>
            {SERVICIOS.map((s) => <option key={s.nombre}>{s.nombre}</option>)}
          </select>
        </div>
        <div className="min-w-[150px]">
          <label htmlFor="f-desde">Desde</label>
          <input id="f-desde" type="date" value={f.desde} onChange={(e) => fijar('desde', e.target.value)} />
        </div>
        <div className="min-w-[150px]">
          <label htmlFor="f-hasta">Hasta</label>
          <input id="f-hasta" type="date" value={f.hasta} onChange={(e) => fijar('hasta', e.target.value)} />
        </div>
        <div className="min-w-[200px] flex-1">
          <label htmlFor="f-q">Buscar código o cliente</label>
          <input id="f-q" type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="SEF-… o nombre" />
        </div>
        <button type="submit" className="btn-t">Buscar</button>
        {FILTROS.some((k) => f[k]) && <button type="button" className="btn-s" onClick={() => { setTexto(''); setParams({}); }}>Limpiar</button>}
      </form>

      {error && <div className="err-box mb-3" role="alert">{error}</div>}
      <table className="tabla tabla-resp">
        <thead>
          <tr><th>Código</th><th>Cliente</th><th>Servicio</th><th>Urgencia</th><th>Fecha</th><th>Estado</th></tr>
        </thead>
        <tbody>
          {lista?.datos.map((s) => (
            <tr
              key={s.id}
              tabIndex={0}
              className="cursor-pointer hover:bg-[#F0F0F0]"
              onClick={() => navigate(`/panel/solicitudes/${s.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/panel/solicitudes/${s.id}`)}
              aria-label={`Abrir solicitud ${s.codigo}`}
            >
              <td data-l="Código"><b>{s.codigo}</b></td>
              <td data-l="Cliente">{s.razon_social || s.cliente_nombre}</td>
              <td data-l="Servicio">{s.tipo_servicio}</td>
              <td data-l="Urgencia">{URGENCIAS[s.urgencia]}</td>
              <td data-l="Fecha">{fecha(s.creado_en)}</td>
              <td data-l="Estado"><EstadoBadge estado={s.estado} /></td>
            </tr>
          ))}
          {lista && lista.datos.length === 0 && <tr><td colSpan={6}>No hay solicitudes con esos filtros.</td></tr>}
          {!lista && !error && <tr><td colSpan={6}>Cargando…</td></tr>}
        </tbody>
      </table>
      {lista && (
        <div className="flex flex-wrap justify-between items-center gap-3 mt-3">
          <span className="ayuda">{lista.total} solicitud(es) · página {lista.pagina} de {lista.paginas}</span>
          <span className="flex gap-2">
            <button type="button" className="btn-s btn-sm" disabled={lista.pagina <= 1} onClick={() => fijar('pagina', String(lista.pagina - 1))}>← Anterior</button>
            <button type="button" className="btn-s btn-sm" disabled={lista.pagina >= lista.paginas} onClick={() => fijar('pagina', String(lista.pagina + 1))}>Siguiente →</button>
          </span>
        </div>
      )}
    </div>
  );
}
