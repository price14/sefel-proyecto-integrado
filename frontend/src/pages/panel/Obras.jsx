import { useCallback, useEffect, useRef, useState } from 'react';
import Campo, { aria } from '../../components/Campo';
import { FotoObra } from '../publico/Portafolio';
import { api } from '../../lib/api';
import { CATEGORIAS_OBRA } from '../../lib/datos';
import { revisarArchivo } from '../../lib/validar';

const VACIO = { titulo: '', categoria: CATEGORIAS_OBRA[0], descripcion: '', anio: '', cliente: '', cliente_reservado: false, destacada: false };

export default function Obras() {
  const [obras, setObras] = useState([]);
  const [v, setV] = useState(VACIO);
  const [imagen, setImagen] = useState(null);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);
  const fileRef = useRef(null);

  const cargar = useCallback(async () => {
    const r = await api('/admin/obras', { autenticado: true });
    if (r.ok) setObras(r.data);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setV((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  async function elegirImagen(e) {
    const f = e.target.files[0];
    if (!f) { setImagen(null); return; }
    const m = await revisarArchivo(f, ['image/jpeg', 'image/png']);
    if (m) {
      setErrores((p) => ({ ...p, imagen: `${m}. Use JPG o PNG.` }));
      e.target.value = '';
      setImagen(null);
    } else {
      setErrores((p) => ({ ...p, imagen: undefined }));
      setImagen(f);
    }
  }

  async function publicar(e) {
    e.preventDefault();
    const err = {};
    if (v.titulo.trim().length < 3) err.titulo = 'Ingrese un título (mínimo 3 caracteres)';
    if (v.descripcion.trim().length < 10) err.descripcion = 'Ingrese una descripción (mínimo 10 caracteres)';
    if (v.anio && !(Number(v.anio) >= 2000 && Number(v.anio) <= 2100)) err.anio = 'Año inválido';
    setErrores(err);
    if (Object.keys(err).length) return;
    const form = new FormData();
    for (const [k, val] of Object.entries(v)) form.append(k, String(val));
    if (imagen) form.append('imagen', imagen, imagen.name);
    const r = await api('/admin/obras', { method: 'POST', form, autenticado: true });
    if (r.ok) {
      setV(VACIO);
      setImagen(null);
      if (fileRef.current) fileRef.current.value = '';
      setAviso({ ok: true, texto: `Obra «${r.data.titulo}» publicada en el portafolio.` });
      cargar();
    } else {
      setErrores(r.data.errores || {});
      setAviso({ ok: false, texto: r.data.error || 'No fue posible publicar la obra' });
    }
  }

  async function actualizar(o, cambios, texto) {
    const r = await api(`/admin/obras/${o.id}`, { method: 'PUT', body: cambios, autenticado: true });
    setAviso(r.ok ? { ok: true, texto } : { ok: false, texto: r.data.error || 'No fue posible actualizar la obra' });
    cargar();
  }

  async function eliminar(o) {
    if (!window.confirm(`¿Eliminar definitivamente la obra «${o.titulo}»?`)) return;
    const r = await api(`/admin/obras/${o.id}`, { method: 'DELETE', autenticado: true });
    setAviso(r.ok ? { ok: true, texto: 'Obra eliminada.' } : { ok: false, texto: r.data.error || 'No fue posible eliminar la obra' });
    cargar();
  }

  const c = (id) => ({ ...aria(id, errores[id]), value: v[id], onChange: cambiar });

  return (
    <div className="wrap">
      <h1 className="text-2xl mb-4">Gestión del portafolio</h1>
      {aviso && <div className={`${aviso.ok ? 'ok-box' : 'err-box'} mb-4`} role="status">{aviso.texto}</div>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_1fr] items-start">
        <form className="card" noValidate onSubmit={publicar}>
          <h2 className="text-lg">Publicar nueva obra</h2>
          <Campo id="titulo" etiqueta="Título" requerido error={errores.titulo}><input type="text" maxLength={200} {...c('titulo')} /></Campo>
          <Campo id="categoria" etiqueta="Categoría" requerido error={errores.categoria}>
            <select {...c('categoria')}>{CATEGORIAS_OBRA.map((x) => <option key={x}>{x}</option>)}</select>
          </Campo>
          <Campo id="descripcion" etiqueta="Descripción breve" requerido error={errores.descripcion}><textarea className="min-h-[80px]" maxLength={2000} {...c('descripcion')} /></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo id="anio" etiqueta="Año" error={errores.anio}><input type="number" min="2000" max="2100" {...c('anio')} /></Campo>
            <Campo id="cliente" etiqueta="Cliente" error={errores.cliente}><input type="text" maxLength={150} {...c('cliente')} /></Campo>
          </div>
          <label className="flex gap-2 items-center font-normal mb-2" htmlFor="cliente_reservado">
            <input id="cliente_reservado" name="cliente_reservado" type="checkbox" className="w-5 h-5" checked={v.cliente_reservado} onChange={cambiar} />
            Mantener el nombre del cliente en reserva (confidencial)
          </label>
          <label className="flex gap-2 items-center font-normal mb-3" htmlFor="destacada">
            <input id="destacada" name="destacada" type="checkbox" className="w-5 h-5" checked={v.destacada} onChange={cambiar} />
            Destacar en el portafolio
          </label>
          <Campo id="imagen" etiqueta="Fotografía (JPG o PNG, hasta 10 MB)" error={errores.imagen}>
            <input id="imagen" ref={fileRef} type="file" accept=".jpg,.jpeg,.png" onChange={elegirImagen} className="block w-full text-sm min-h-[44px]" />
          </Campo>
          <button type="submit" className="btn-p">Publicar obra</button>
        </form>

        <section aria-label="Obras publicadas">
          <h2 className="text-lg">Obras ({obras.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {obras.map((o) => (
              <article key={o.id} className={`card ${o.activo ? '' : 'opacity-70'}`}>
                <FotoObra obra={o} />
                <div className="flex flex-wrap gap-1.5">
                  <span className="badge">{o.categoria}</span>
                  {o.destacada && <span className="badge bg-sefel-claro text-[#7A1515]">Destacada</span>}
                  {!o.activo && <span className="badge bg-[#FFF1C9] text-[#6B4A00]">Oculta</span>}
                  {o.cliente_reservado && <span className="badge">Cliente en reserva</span>}
                </div>
                <h3 className="mt-2">{o.titulo}</h3>
                <p className="text-sm text-[#595959]">{o.cliente ? `Cliente: ${o.cliente}` : 'Sin cliente registrado'}{o.anio ? ` · ${o.anio}` : ''}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button type="button" className="btn-s btn-sm" onClick={() => actualizar(o, { destacada: !o.destacada }, o.destacada ? 'Se quitó el destacado.' : 'Obra destacada: aparece primero en el portafolio.')}>{o.destacada ? 'Quitar destacado' : 'Destacar'}</button>
                  <button type="button" className="btn-s btn-sm" onClick={() => actualizar(o, { activo: !o.activo }, o.activo ? 'Obra oculta del portafolio público.' : 'Obra publicada.')}>{o.activo ? 'Ocultar' : 'Publicar'}</button>
                  <button type="button" className="btn-s btn-sm" onClick={() => actualizar(o, { cliente_reservado: !o.cliente_reservado }, o.cliente_reservado ? 'El nombre del cliente ahora es visible.' : 'El nombre del cliente quedó en reserva.')}>{o.cliente_reservado ? 'Mostrar cliente' : 'Reservar cliente'}</button>
                  <button type="button" className="btn btn-sm text-error border-error hover:bg-error hover:text-white" onClick={() => eliminar(o)}>Eliminar</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
