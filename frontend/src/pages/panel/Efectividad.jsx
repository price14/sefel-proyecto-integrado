import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';

// CC-41: comparativa de solicitudes aceptadas y rechazadas (efectividad del sitio).
// Colores validados para daltonismo (verde #1E7B34 / coral #E8857A); el coral tiene
// poco contraste con el blanco, por eso todas las cifras van además en texto y en tabla.
const C_ACEP = '#1E7B34';
const C_RECH = '#E8857A';
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const nombreMes = (k) => { const [a, m] = k.split('-'); return `${MESES[Number(m) - 1]} ${a.slice(2)}`; };
const pct = (v) => (v === null || v === undefined ? '—' : `${v.toLocaleString('es-CL')} %`);

function Leyenda() {
  return (
    <div className="flex flex-wrap gap-4 text-sm" aria-hidden="true">
      <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm" style={{ background: C_ACEP }} />Aceptadas</span>
      <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm" style={{ background: C_RECH }} />Rechazadas</span>
    </div>
  );
}

// Barra 100 % apilada: aceptadas | rechazadas, con separación de 2 px.
function BarraComparativa({ a, r, alto = 'h-8', etiquetas = true }) {
  const t = a + r;
  if (!t) return <div className={`${alto} rounded bg-acero-claro flex items-center px-3 text-xs text-[#595959]`}>Sin solicitudes cerradas</div>;
  const pa = (a / t) * 100;
  return (
    <div className={`flex gap-[2px] ${alto}`} role="img" aria-label={`${a} aceptadas y ${r} rechazadas`}>
      {a > 0 && (
        <div className="rounded-l flex items-center px-2 text-white text-sm font-semibold overflow-hidden whitespace-nowrap" style={{ width: `${pa}%`, background: C_ACEP, borderRadius: r === 0 ? 4 : undefined }} title={`Aceptadas: ${a} (${Math.round(pa)} %)`}>
          {etiquetas && pa >= 12 && `${a} · ${Math.round(pa)} %`}
        </div>
      )}
      {r > 0 && (
        <div className="rounded-r flex items-center justify-end px-2 text-carbon text-sm font-semibold overflow-hidden whitespace-nowrap" style={{ width: `${100 - pa}%`, background: C_RECH, borderRadius: a === 0 ? 4 : undefined }} title={`Rechazadas: ${r} (${Math.round(100 - pa)} %)`}>
          {etiquetas && 100 - pa >= 12 && `${r} · ${Math.round(100 - pa)} %`}
        </div>
      )}
    </div>
  );
}

// Barras agrupadas por mes (una escala, base en cero).
function GraficoMensual({ datos }) {
  const [foco, setFoco] = useState(null);
  const caja = useRef(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);
  const max = Math.max(1, ...datos.map((d) => Math.max(d.aceptadas, d.rechazadas)));
  const H = 240; const pad = { l: 28, r: 8, t: 12, b: 28 };
  const ancho = (W - pad.l - pad.r) / datos.length;
  const barra = Math.max(6, Math.min(28, (ancho - 12) / 2));
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const marcas = [...new Set([0, Math.ceil(max / 2), max])];
  return (
    <div className="relative" ref={caja}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" role="img" aria-label="Aceptadas y rechazadas por mes de ingreso">
        {marcas.map((m) => (
          <g key={m}>
            <line x1={pad.l} x2={W - pad.r} y1={y(m)} y2={y(m)} stroke="#E6E6E6" strokeWidth="1" />
            <text x={pad.l - 6} y={y(m) + 4} textAnchor="end" fontSize="11" fill="#595959">{m}</text>
          </g>
        ))}
        {datos.map((d, i) => {
          const cx = pad.l + ancho * i + ancho / 2;
          return (
            <g key={d.mes} onMouseEnter={() => setFoco(i)} onMouseLeave={() => setFoco(null)} onFocus={() => setFoco(i)} onBlur={() => setFoco(null)} tabIndex={0}>
              <rect x={pad.l + ancho * i} y={pad.t} width={ancho} height={H - pad.t - pad.b} fill={foco === i ? '#F5F5F5' : 'transparent'} />
              {d.aceptadas > 0 && <rect x={cx - barra - 1} y={y(d.aceptadas)} width={barra} height={y(0) - y(d.aceptadas)} rx="3" fill={C_ACEP} />}
              {d.rechazadas > 0 && <rect x={cx + 1} y={y(d.rechazadas)} width={barra} height={y(0) - y(d.rechazadas)} rx="3" fill={C_RECH} />}
              <text x={cx} y={H - 10} textAnchor="middle" fontSize="11" fill="#595959">{nombreMes(d.mes)}</text>
            </g>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#8A8A8A" strokeWidth="1" />
      </svg>
      {foco !== null && (
        <div className="absolute top-0 right-0 bg-carbon text-white text-xs rounded px-3 py-2 pointer-events-none" role="status">
          <b className="block mb-1">{nombreMes(datos[foco].mes)}</b>
          Aceptadas: {datos[foco].aceptadas} · Rechazadas: {datos[foco].rechazadas}<br />
          En curso: {datos[foco].en_curso} · Tasa: {pct(datos[foco].tasa)}
        </div>
      )}
    </div>
  );
}

export default function Efectividad() {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(Object.entries({ desde, hasta }).filter(([, v]) => v));
    api(`/admin/efectividad?${q}`, { autenticado: true }).then((r) => {
      if (r.ok) { setD(r.data); setError(''); } else setError(r.data.error || 'No fue posible cargar la efectividad');
    });
  }, [desde, hasta]);

  return (
    <div className="wrap">
      <h1 className="text-2xl mb-1">Efectividad</h1>
      <p className="ayuda mb-4">Comparativa entre solicitudes aceptadas y rechazadas recibidas por el sitio. La tasa de aceptación se calcula sobre las solicitudes cerradas (aceptadas + rechazadas); las que siguen en curso se muestran aparte.</p>

      <form className="flex flex-wrap gap-3 items-end mb-4" aria-label="Período" onSubmit={(e) => e.preventDefault()}>
        <div className="min-w-[150px]">
          <label htmlFor="e-desde">Ingresadas desde</label>
          <input id="e-desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </div>
        <div className="min-w-[150px]">
          <label htmlFor="e-hasta">Hasta</label>
          <input id="e-hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </div>
        {(desde || hasta) && <button type="button" className="btn-s" onClick={() => { setDesde(''); setHasta(''); }}>Todo el período</button>}
      </form>

      {error && <div className="err-box mb-3" role="alert">{error}</div>}
      {!d && !error && <p>Cargando…</p>}
      {d && (
        <>
          <section aria-label="Indicadores" className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-sefel shadow-suave p-4 border-t-4 border-carbon">
              <span className="text-xs text-[#595959]">Tasa de aceptación</span>
              <b className="block font-titulo text-3xl text-carbon">{pct(d.tasa_aceptacion)}</b>
              <span className="text-xs text-[#595959]">{d.cerradas} solicitud(es) cerrada(s)</span>
            </div>
            <div className="bg-white rounded-sefel shadow-suave p-4 border-t-4" style={{ borderTopColor: C_ACEP }}>
              <span className="text-xs text-[#595959]">Aceptadas</span>
              <b className="block font-titulo text-3xl text-carbon">{d.aceptadas}</b>
            </div>
            <div className="bg-white rounded-sefel shadow-suave p-4 border-t-4" style={{ borderTopColor: C_RECH }}>
              <span className="text-xs text-[#595959]">Rechazadas</span>
              <b className="block font-titulo text-3xl text-carbon">{d.rechazadas}</b>
            </div>
            <div className="bg-white rounded-sefel shadow-suave p-4 border-t-4 border-acero">
              <span className="text-xs text-[#595959]">En curso (aún sin decisión)</span>
              <b className="block font-titulo text-3xl text-carbon">{d.en_curso}</b>
              <span className="text-xs text-[#595959]">de {d.total} en total</span>
            </div>
          </section>

          <section className="bg-white rounded-sefel shadow-suave p-4 mb-4" aria-labelledby="t-global">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
              <h2 id="t-global" className="text-lg">Aceptadas vs. rechazadas</h2>
              <Leyenda />
            </div>
            <BarraComparativa a={d.aceptadas} r={d.rechazadas} alto="h-10" />
          </section>

          <section className="bg-white rounded-sefel shadow-suave p-4 mb-4" aria-labelledby="t-servicio">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
              <h2 id="t-servicio" className="text-lg">Por tipo de servicio</h2>
              <Leyenda />
            </div>
            <table className="tabla tabla-resp">
              <thead>
                <tr><th>Servicio</th><th className="w-[40%]">Comparativa</th><th>Aceptadas</th><th>Rechazadas</th><th>En curso</th><th>Tasa</th></tr>
              </thead>
              <tbody>
                {d.por_servicio.map((s) => (
                  <tr key={s.servicio}>
                    <td data-l="Servicio"><b>{s.servicio}</b></td>
                    <td data-l="Comparativa"><BarraComparativa a={s.aceptadas} r={s.rechazadas} alto="h-6" etiquetas={false} /></td>
                    <td data-l="Aceptadas">{s.aceptadas}</td>
                    <td data-l="Rechazadas">{s.rechazadas}</td>
                    <td data-l="En curso">{s.en_curso}</td>
                    <td data-l="Tasa"><b>{pct(s.tasa)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="bg-white rounded-sefel shadow-suave p-4" aria-labelledby="t-mes">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
              <h2 id="t-mes" className="text-lg">Por mes de ingreso</h2>
              <Leyenda />
            </div>
            {d.por_mes.length === 0 ? <p className="ayuda">No hay solicitudes en el período elegido.</p> : (
              <>
                <GraficoMensual datos={d.por_mes} />
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold">Ver como tabla</summary>
                  <table className="tabla tabla-resp mt-2">
                    <thead><tr><th>Mes</th><th>Aceptadas</th><th>Rechazadas</th><th>En curso</th><th>Tasa</th></tr></thead>
                    <tbody>
                      {d.por_mes.map((m) => (
                        <tr key={m.mes}>
                          <td data-l="Mes">{nombreMes(m.mes)}</td>
                          <td data-l="Aceptadas">{m.aceptadas}</td>
                          <td data-l="Rechazadas">{m.rechazadas}</td>
                          <td data-l="En curso">{m.en_curso}</td>
                          <td data-l="Tasa">{pct(m.tasa)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
