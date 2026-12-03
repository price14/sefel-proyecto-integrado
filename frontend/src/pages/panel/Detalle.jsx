import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EstadoBadge, Historial, Vigencia } from '../../components/Estado';
import { useAuth } from '../../auth';
import { api, descargar } from '../../lib/api';
import { ESTADOS, URGENCIAS } from '../../lib/datos';
import { fecha, fechaHora, tamano } from '../../lib/formato';
import { revisarArchivo } from '../../lib/validar';

function ListaAdjuntos({ items, vacio }) {
  const [error, setError] = useState('');
  if (!items.length) return <p className="ayuda">{vacio}</p>;
  return (
    <>
      <ul className="space-y-1.5">
        {items.map((a) => (
          <li key={a.id} className="flex justify-between items-center gap-2 px-3 py-1 bg-fondo rounded-md text-sm">
            <span className="break-all">{a.nombre_sanitizado} · {tamano(a.tamano_bytes)}</span>
            <button type="button" className="btn-s btn-sm" onClick={async () => setError((await descargar(`/admin/adjuntos/${a.id}/descarga`, a.nombre_sanitizado)) ? '' : 'No fue posible descargar el archivo')}>Descargar</button>
          </li>
        ))}
      </ul>
      {error && <div className="msg-err">{error}</div>}
    </>
  );
}

export default function Detalle() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [nuevo, setNuevo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [aviso, setAviso] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [docError, setDocError] = useState('');
  const esGerencia = usuario.rol === 'GERENCIA';

  const cargar = useCallback(async () => {
    const r = await api(`/admin/solicitudes/${id}`, { autenticado: true });
    if (r.ok) {
      setS(r.data);
      setNuevo(r.data.siguientes.find((e) => e !== 'COTIZADA' || esGerencia) || '');
    } else setError(r.data.error || 'No fue posible cargar la solicitud');
  }, [id, esGerencia]);

  useEffect(() => { cargar(); }, [cargar]);

  async function guardarEstado(e) {
    e.preventDefault();
    if (!nuevo) return;
    setGuardando(true);
    const r = await api(`/admin/solicitudes/${id}/estado`, { method: 'PUT', body: { estado: nuevo, mensaje }, autenticado: true });
    setGuardando(false);
    if (r.ok) {
      setS(r.data);
      setMensaje('');
      setNuevo(r.data.siguientes.find((x) => x !== 'COTIZADA' || esGerencia) || '');
      setAviso({ ok: true, texto: `Estado actualizado a «${ESTADOS[r.data.estado]}». Se notificó al cliente.` });
    } else setAviso({ ok: false, texto: r.data.error || 'No fue posible actualizar el estado' });
  }

  async function subirDocumento(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const m = await revisarArchivo(f, ['application/pdf']);
    if (m) { setDocError(`${m}. Solo se permite un PDF de hasta 10 MB.`); return; }
    const form = new FormData();
    form.append('documento', f, f.name);
    const r = await api(`/admin/solicitudes/${id}/documentos`, { method: 'POST', form, autenticado: true });
    if (r.ok) {
      setDocError('');
      setAviso({ ok: true, texto: `Documento «${r.data.nombre}» adjuntado: el cliente podrá descargarlo al consultar su código.` });
      cargar();
    } else setDocError(r.data.error || 'No fue posible subir el documento');
  }

  if (error) return <div className="wrap"><div className="err-box">{error}</div><p className="mt-3"><Link to="/panel">← Volver al listado</Link></p></div>;
  if (!s) return <div className="wrap"><p>Cargando…</p></div>;

  const delCliente = s.adjuntos.filter((a) => a.origen === 'CLIENTE');
  const deSefel = s.adjuntos.filter((a) => a.origen === 'SEFEL');
  const extra = s.datos_extra || {};

  return (
    <div className="wrap">
      <p className="mb-3"><Link to="/panel" className="btn-s btn-sm">← Volver al listado</Link></p>
      {aviso && <div className={`${aviso.ok ? 'ok-box' : 'err-box'} mb-4`} role="status">{aviso.texto}</div>}
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <div className="card">
          <h1 className="text-2xl mb-1 flex flex-wrap items-center gap-2">{s.codigo} <EstadoBadge estado={s.estado} /></h1>
          <p className="ayuda mb-3">Recibida el {fechaHora(s.creado_en)}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="font-semibold">Cliente</dt><dd>{s.cliente_nombre} · RUT {s.cliente_rut}</dd>
            {s.tipo_cliente === 'EMPRESA' && (<>
              <dt className="font-semibold">Empresa</dt><dd>{s.razon_social} · RUT {s.rut_empresa}</dd>
              <dt className="font-semibold">OC / C. costo</dt><dd>{s.orden_compra || '—'}</dd>
            </>)}
            <dt className="font-semibold">Contacto</dt><dd className="break-all">{s.cliente_email} · {s.cliente_tel}</dd>
            <dt className="font-semibold">Servicio</dt><dd>{s.tipo_servicio}</dd>
            <dt className="font-semibold">Urgencia</dt><dd>{URGENCIAS[s.urgencia]}</dd>
            <dt className="font-semibold">Comuna</dt><dd>{s.ubicacion || 'No indicada'}</dd>
            <dt className="font-semibold">Fecha estimada</dt><dd>{s.fecha_estimada ? fecha(`${s.fecha_estimada}T12:00:00`) : '—'}</dd>
            {extra.metraje_m2 && (<><dt className="font-semibold">Superficie</dt><dd>{extra.metraje_m2} m²</dd></>)}
            {extra.normativa && (<><dt className="font-semibold">Normativa</dt><dd>{extra.normativa.join(', ')}</dd></>)}
            {extra.notas && (<><dt className="font-semibold">Notas</dt><dd>{extra.notas}</dd></>)}
          </dl>
          <h3 className="mt-4 mb-1">Descripción</h3>
          <p className="whitespace-pre-line text-[0.95rem]">{s.descripcion}</p>
          <h3 className="mt-4 mb-2">Adjuntos del cliente</h3>
          <ListaAdjuntos items={delCliente} vacio="Sin adjuntos." />
          <h3 className="mt-4 mb-2">Documentos enviados al cliente</h3>
          <ListaAdjuntos items={deSefel} vacio="Aún no se han adjuntado documentos." />
          <div className={`campo mt-3 ${docError ? 'campo-err' : ''}`}>
            <label htmlFor="doc">Adjuntar PDF para el cliente (cotización, informe o plano · hasta 10 MB)</label>
            <input id="doc" type="file" accept=".pdf,application/pdf" onChange={subirDocumento} className="block w-full text-sm min-h-[44px]" />
            {docError && <div className="msg-err" role="alert">{docError}</div>}
          </div>
          <Vigencia vigencia={s.vigencia} />
        </div>

        <div className="space-y-4">
          <form className="card" onSubmit={guardarEstado}>
            <h2 className="text-lg">Actualizar estado</h2>
            {s.siguientes.length === 0 ? (
              <p className="ayuda">Estado final: no admite más cambios.</p>
            ) : (
              <>
                <div className="campo">
                  <label htmlFor="n-estado">Nuevo estado</label>
                  <select id="n-estado" value={nuevo} onChange={(e) => setNuevo(e.target.value)}>
                    {s.siguientes.map((o) => {
                      const bloqueado = o === 'COTIZADA' && !esGerencia;
                      return <option key={o} value={o} disabled={bloqueado}>{ESTADOS[o]}{bloqueado ? ' (requiere Gerencia)' : ''}</option>;
                    })}
                  </select>
                </div>
                <div className="campo">
                  <label htmlFor="n-msg">Mensaje visible para el cliente</label>
                  <textarea id="n-msg" className="min-h-[80px]" maxLength={1000} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
                </div>
                {!esGerencia && s.siguientes.includes('COTIZADA') && (
                  <div className="aviso text-sm mb-3">Marcar una solicitud como Cotizada requiere la autorización de Gerencia.</div>
                )}
                <button type="submit" className="btn-p" disabled={guardando || !nuevo}>{guardando ? 'Guardando…' : 'Guardar cambio'}</button>
              </>
            )}
          </form>
          <div className="card">
            <h2 className="text-lg">Historial</h2>
            <Historial items={s.historial} />
          </div>
          <div className="card">
            <h2 className="text-lg">Notificaciones</h2>
            {s.notificaciones.length === 0 ? <p className="ayuda">Sin notificaciones registradas.</p> : (
              <ul className="text-sm space-y-1.5">
                {s.notificaciones.map((n) => (
                  <li key={n.id}>
                    <b>{n.canal === 'WHATSAPP' ? 'WhatsApp' : n.canal === 'N8N' ? 'n8n (correo)' : 'Correo'}</b> · {n.resultado.toLowerCase()} · {fechaHora(n.creado_en)}
                    <div className="text-[#595959] break-words">{n.detalle}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
