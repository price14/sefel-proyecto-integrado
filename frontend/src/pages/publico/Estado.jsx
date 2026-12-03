import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Campo, { aria } from '../../components/Campo';
import { EstadoBadge, Historial, Vigencia } from '../../components/Estado';
import { api } from '../../lib/api';
import { fechaHora, tamano } from '../../lib/formato';

export default function Estado() {
  const [params, setParams] = useSearchParams();
  const [codigo, setCodigo] = useState(params.get('codigo') || '');
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const consultar = useCallback(async (c) => {
    const cod = c.trim().toUpperCase();
    setRes(null);
    if (!/^SEF-[A-Z0-9]{6}$/.test(cod)) {
      setError('Formato de código inválido. Ejemplo: SEF-A2B3C4');
      return;
    }
    setCargando(true);
    const r = await api(`/estado/${encodeURIComponent(cod)}`);
    setCargando(false);
    if (r.ok) {
      setError('');
      setRes(r.data);
      setParams({ codigo: cod }, { replace: true });
    } else setError(r.data.error || 'No fue posible consultar el estado');
  }, [setParams]);

  useEffect(() => {
    if (params.get('codigo')) consultar(params.get('codigo'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap">
      <div className="card max-w-3xl mx-auto">
        <h1 className="text-2xl mb-3">Consultar estado de mi solicitud</h1>
        <form noValidate onSubmit={(e) => { e.preventDefault(); consultar(codigo); }}>
          <Campo id="codigo" etiqueta="Código de seguimiento" error={error}>
            <input type="text" placeholder="SEF-A2B3C4" maxLength={12} autoComplete="off" {...aria('codigo', error)} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          </Campo>
          <button type="submit" className="btn-t" disabled={cargando}>{cargando ? 'Consultando…' : 'Consultar'}</button>
        </form>

        {res && (
          <section className="mt-6 border-t border-acero-claro pt-5" aria-live="polite">
            <p className="ayuda">Código</p>
            <h2 className="mb-1">{res.codigo}</h2>
            <p className="mb-1"><EstadoBadge estado={res.estado} /> <span className="text-sm text-[#595959] ml-2">{res.tipo_servicio}</span></p>
            <p className="ayuda">Última actualización: {fechaHora(res.actualizado_en)}</p>
            {res.mensaje && <div className="aviso mt-3"><b>Mensaje de SEFEL:</b> {res.mensaje}</div>}
            <Vigencia vigencia={res.vigencia} />
            {res.documentos.length > 0 && (
              <>
                <h3 className="mt-5 mb-2">Documentos de SEFEL</h3>
                <ul className="space-y-1.5">
                  {res.documentos.map((d) => (
                    <li key={d.id} className="flex justify-between items-center gap-2 px-3 py-1 bg-fondo rounded-md text-sm">
                      <span className="break-all">{d.nombre} · {tamano(d.tamano_bytes)}</span>
                      <a className="btn-s btn-sm" href={`/api/estado/${res.codigo}/documentos/${d.id}`} download={d.nombre}>Descargar</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="mt-5 mb-2">Historial</h3>
            <Historial items={res.historial} />
          </section>
        )}
      </div>
    </div>
  );
}
