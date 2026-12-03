import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Campo, { aria } from '../../components/Campo';
import { api } from '../../lib/api';
import { SERVICIOS, URGENCIAS } from '../../lib/datos';
import { tamano } from '../../lib/formato';
import { MAX_ARCHIVOS, revisarArchivo, validarEmail, validarRut, validarTelefono } from '../../lib/validar';
import { RESUMEN_LEY } from './Privacidad';

const CAMPOS_PASO1 = ['tipo_cliente', 'cliente_nombre', 'cliente_rut', 'cliente_email', 'cliente_tel', 'razon_social', 'rut_empresa', 'orden_compra'];

// Fecha de hoy del navegador en formato AAAA-MM-DD (mínimo del calendario).
const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Solicitud() {
  const [params] = useSearchParams();
  const servicioInicial = SERVICIOS.some((s) => s.nombre === params.get('servicio')) ? params.get('servicio') : '';
  const [paso, setPaso] = useState(1);
  const [v, setV] = useState({
    tipo_cliente: 'PERSONA', cliente_nombre: '', cliente_rut: '', cliente_email: '', cliente_tel: '',
    razon_social: '', rut_empresa: '', orden_compra: '',
    tipo_servicio: servicioInicial, urgencia: '', descripcion: '', ubicacion: '', fecha_estimada: '', metraje_m2: '',
    consentimiento: false,
  });
  const [archivos, setArchivos] = useState([]);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [verLey, setVerLey] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const formRef = useRef(null);
  const navigate = useNavigate();

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setV((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const enfocarError = () => setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);

  function validarPaso1() {
    const e = {};
    if (v.cliente_nombre.trim().length < 3) e.cliente_nombre = 'Ingrese su nombre (mínimo 3 caracteres)';
    if (!validarRut(v.cliente_rut)) e.cliente_rut = 'RUT inválido, verifique el dígito verificador';
    if (!validarEmail(v.cliente_email)) e.cliente_email = 'Correo electrónico inválido';
    if (!validarTelefono(v.cliente_tel)) e.cliente_tel = 'Teléfono inválido (ejemplo: +56 9 1234 5678)';
    if (v.tipo_cliente === 'EMPRESA') {
      if (v.razon_social.trim().length < 3) e.razon_social = 'Ingrese la razón social de la empresa';
      if (!validarRut(v.rut_empresa)) e.rut_empresa = 'RUT de empresa inválido';
    }
    return e;
  }

  function validarPaso2() {
    const e = {};
    if (!v.tipo_servicio) e.tipo_servicio = 'Seleccione un tipo de servicio';
    if (!v.urgencia) e.urgencia = 'Seleccione la urgencia';
    if (v.descripcion.trim().length < 30) e.descripcion = 'La descripción requiere mínimo 30 caracteres';
    if (v.fecha_estimada && v.fecha_estimada < hoyLocal()) e.fecha_estimada = 'La fecha estimada no puede ser anterior a hoy';
    if (v.metraje_m2 && !(Number(v.metraje_m2) > 0)) e.metraje_m2 = 'Ingrese un número mayor que cero';
    if (!v.consentimiento) e.consentimiento = 'Debe aceptar la política de privacidad';
    return e;
  }

  function siguiente() {
    const e = validarPaso1();
    setErrores(e);
    if (Object.keys(e).length) return enfocarError();
    setPaso(2);
    window.scrollTo(0, 0);
    return undefined;
  }

  async function agregarArchivos(e) {
    const lista = [...e.target.files];
    e.target.value = '';
    const nuevos = [...archivos];
    const msgs = [];
    for (const f of lista) {
      if (nuevos.length >= MAX_ARCHIVOS) { msgs.push(`Máximo ${MAX_ARCHIVOS} archivos por solicitud`); break; }
      const m = await revisarArchivo(f);
      if (m) msgs.push(m); else nuevos.push(f);
    }
    setArchivos(nuevos);
    setErrores((p) => ({ ...p, adjuntos: msgs.join('; ') || undefined }));
  }

  async function enviar(ev) {
    ev.preventDefault();
    const e = validarPaso2();
    setErrores(e);
    setErrorGeneral('');
    if (Object.keys(e).length) return enfocarError();
    setEnviando(true);
    const form = new FormData();
    for (const [k, val] of Object.entries(v)) form.append(k, typeof val === 'boolean' ? String(val) : val);
    for (const f of archivos) form.append('adjuntos', f, f.name);
    const r = await api('/solicitudes', { method: 'POST', form });
    setEnviando(false);
    if (r.ok) {
      navigate('/confirmacion', { state: { codigo: r.data.codigo } });
      return undefined;
    }
    setErrorGeneral(r.data.error || 'No fue posible enviar la solicitud');
    const errs = r.data.errores || {};
    setErrores(errs);
    if (Object.keys(errs).some((k) => CAMPOS_PASO1.includes(k))) setPaso(1);
    return enfocarError();
  }

  const c = (id) => ({ ...aria(id, errores[id]), value: v[id], onChange: cambiar });

  return (
    <div className="wrap">
      <h1 className="text-center mb-1.5">Solicitar evaluación de servicio</h1>
      <p className="ayuda text-center mb-5">Su solicitud inicia el proceso de evaluación técnica y cotización. Le entregaremos un código de seguimiento.</p>
      <form ref={formRef} className="card max-w-3xl mx-auto p-4 nav:p-6" noValidate onSubmit={enviar}>
        <div className="flex gap-2 items-center mb-5" aria-label="Progreso">
          <div className="flex-1 h-2 rounded bg-sefel" />
          <div className={`flex-1 h-2 rounded ${paso === 2 ? 'bg-sefel' : 'bg-acero-claro'}`} />
          <span className="text-sm text-[#595959] whitespace-nowrap" aria-live="polite">Paso {paso} de 2</span>
        </div>
        {errorGeneral && <div className="err-box mb-4" role="alert">{errorGeneral}</div>}

        {paso === 1 && (
          <div>
            <fieldset className="campo">
              <legend className="font-semibold text-carbon mb-1">¿A nombre de quién es la solicitud? <span className="req">*</span></legend>
              <div className="flex flex-wrap gap-2">
                {[['PERSONA', 'Persona natural'], ['EMPRESA', 'Empresa']].map(([val, txt]) => (
                  <label key={val} className={`chip font-normal flex items-center gap-2 mb-0 ${v.tipo_cliente === val ? 'chip-on' : ''}`}>
                    <input type="radio" name="tipo_cliente" value={val} checked={v.tipo_cliente === val} onChange={cambiar} className="w-4 h-4" />
                    {txt}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid nav:grid-cols-2 gap-x-4">
              <Campo id="cliente_nombre" etiqueta={v.tipo_cliente === 'EMPRESA' ? 'Nombre de la persona de contacto' : 'Nombre completo'} requerido error={errores.cliente_nombre}>
                <input type="text" autoComplete="name" {...c('cliente_nombre')} />
              </Campo>
              <Campo id="cliente_rut" etiqueta={v.tipo_cliente === 'EMPRESA' ? 'RUT de la persona de contacto' : 'RUT'} requerido error={errores.cliente_rut}>
                <input type="text" placeholder="12.345.678-5" {...c('cliente_rut')} />
              </Campo>
              <Campo id="cliente_email" etiqueta="Correo electrónico" requerido error={errores.cliente_email}>
                <input type="email" autoComplete="email" {...c('cliente_email')} />
              </Campo>
              <Campo id="cliente_tel" etiqueta="Teléfono" requerido error={errores.cliente_tel}>
                <input type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" {...c('cliente_tel')} />
              </Campo>
            </div>
            {v.tipo_cliente === 'EMPRESA' && (
              <div className="grid nav:grid-cols-2 gap-x-4 border-t border-acero-claro pt-4">
                <Campo id="razon_social" etiqueta="Razón social" requerido error={errores.razon_social}>
                  <input type="text" autoComplete="organization" {...c('razon_social')} />
                </Campo>
                <Campo id="rut_empresa" etiqueta="RUT de la empresa" requerido error={errores.rut_empresa}>
                  <input type="text" placeholder="76.123.456-0" {...c('rut_empresa')} />
                </Campo>
                <Campo id="orden_compra" etiqueta="Orden de compra o centro de costo (opcional)" error={errores.orden_compra} ayuda="Si su empresa lo exige para tramitar la cotización." className="nav:col-span-2">
                  <input type="text" maxLength={60} {...c('orden_compra')} {...aria('orden_compra', errores.orden_compra, true)} />
                </Campo>
              </div>
            )}
            <div className="flex justify-end mt-2">
              <button type="button" className="btn-t" onClick={siguiente}>Siguiente →</button>
            </div>
          </div>
        )}

        {paso === 2 && (
          <div>
            <div className="grid nav:grid-cols-2 gap-x-4">
              <Campo id="tipo_servicio" etiqueta="Tipo de servicio" requerido error={errores.tipo_servicio}>
                <select {...c('tipo_servicio')}>
                  <option value="">Seleccione…</option>
                  {SERVICIOS.map((s) => <option key={s.nombre}>{s.nombre}</option>)}
                </select>
              </Campo>
              <Campo id="urgencia" etiqueta="Urgencia" requerido error={errores.urgencia}>
                <select {...c('urgencia')}>
                  <option value="">Seleccione…</option>
                  {Object.entries(URGENCIAS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                </select>
              </Campo>
            </div>
            <Campo id="descripcion" etiqueta="Descripción del requerimiento" requerido error={errores.descripcion} ayuda={`${v.descripcion.trim().length} / mínimo 30 caracteres`}>
              <textarea maxLength={3000} placeholder="Describa el trabajo: qué necesita, medidas aproximadas, materiales y condiciones del lugar" {...c('descripcion')} {...aria('descripcion', errores.descripcion, true)} />
            </Campo>
            <div className="grid nav:grid-cols-3 gap-x-4">
              <Campo id="ubicacion" etiqueta="Comuna o dirección de la obra" error={errores.ubicacion}>
                <input type="text" placeholder="Coelemu" {...c('ubicacion')} />
              </Campo>
              <Campo id="fecha_estimada" etiqueta="Fecha estimada" error={errores.fecha_estimada}>
                <input type="date" min={hoyLocal()} {...c('fecha_estimada')} />
              </Campo>
              <Campo id="metraje_m2" etiqueta="Superficie aprox. (m²)" error={errores.metraje_m2}>
                <input type="number" min="0" step="any" inputMode="decimal" {...c('metraje_m2')} />
              </Campo>
            </div>
            <Campo id="adjuntos" etiqueta="Archivos técnicos (PDF, JPG, PNG o DWG · máximo 5 · hasta 10 MB cada uno)" error={errores.adjuntos}>
              <input id="adjuntos" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.dwg" onChange={agregarArchivos} className="block w-full text-sm min-h-[44px]" aria-invalid={errores.adjuntos ? 'true' : undefined} />
              {archivos.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {archivos.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex justify-between items-center gap-2 px-3 py-1 bg-fondo rounded-md text-sm">
                      <span className="break-all">{f.name} · {tamano(f.size)}</span>
                      <button type="button" className="text-error min-w-[44px] min-h-[44px]" aria-label={`Quitar ${f.name}`} onClick={() => setArchivos(archivos.filter((_, j) => j !== i))}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </Campo>
            <div className={`campo ${errores.consentimiento ? 'campo-err' : ''}`}>
              <label className="flex gap-2.5 items-start font-normal" htmlFor="consentimiento">
                <input type="checkbox" id="consentimiento" name="consentimiento" checked={v.consentimiento} onChange={cambiar} className="w-[22px] h-[22px] mt-0.5 shrink-0" aria-invalid={errores.consentimiento ? 'true' : undefined} />
                <span>
                  Acepto la <Link to="/privacidad" target="_blank">política de privacidad</Link> y el tratamiento de mis datos para evaluar mi solicitud{' '}
                  (<button type="button" className="underline text-carbon-2" aria-expanded={verLey} aria-controls="ley-resumen" onClick={() => setVerLey(!verLey)}>Ley 19.628, ver resumen</button>). <span className="req">*</span>
                </span>
              </label>
              {verLey && <div id="ley-resumen" className="aviso mt-2 text-sm" role="note"><b>La Ley 19.628 en simple:</b> {RESUMEN_LEY}</div>}
              {errores.consentimiento && <div className="msg-err" role="alert">{errores.consentimiento}</div>}
            </div>
            <div className="flex justify-between flex-wrap gap-3 mt-2">
              <button type="button" className="btn-s" onClick={() => setPaso(1)}>← Volver</button>
              <button type="submit" className="btn-p" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
