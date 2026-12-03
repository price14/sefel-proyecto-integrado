import { useCallback, useEffect, useState } from 'react';
import Campo, { aria } from '../../components/Campo';
import { useAuth } from '../../auth';
import { api } from '../../lib/api';
import { fechaHora } from '../../lib/formato';

const VACIO = { nombre: '', email: '', rol: 'ADMINISTRADOR', password: '' };

export default function Usuarios() {
  const { usuario } = useAuth();
  const [lista, setLista] = useState([]);
  const [v, setV] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);

  const cargar = useCallback(async () => {
    const r = await api('/admin/usuarios', { autenticado: true });
    if (r.ok) setLista(r.data);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function crear(e) {
    e.preventDefault();
    const r = await api('/admin/usuarios', { method: 'POST', body: v, autenticado: true });
    if (r.ok) {
      setV(VACIO);
      setErrores({});
      setAviso({ ok: true, texto: `Usuario ${r.data.email} creado.` });
      cargar();
    } else {
      setErrores(r.data.errores || {});
      setAviso({ ok: false, texto: r.data.error || 'No fue posible crear el usuario' });
    }
  }

  async function cambiar(u, cambios, texto) {
    const r = await api(`/admin/usuarios/${u.id}`, { method: 'PATCH', body: cambios, autenticado: true });
    setAviso(r.ok ? { ok: true, texto } : { ok: false, texto: r.data.error || 'No fue posible actualizar' });
    cargar();
  }

  const c = (id) => ({ ...aria(id, errores[id]), value: v[id], onChange: (e) => setV((p) => ({ ...p, [id]: e.target.value })) });
  const bloqueado = (u) => u.bloqueado_hasta && new Date(u.bloqueado_hasta) > new Date();

  return (
    <div className="wrap">
      <h1 className="text-2xl mb-4">Usuarios del panel</h1>
      {aviso && <div className={`${aviso.ok ? 'ok-box' : 'err-box'} mb-4`} role="status">{aviso.texto}</div>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr] items-start">
        <form className="card" noValidate onSubmit={crear}>
          <h2 className="text-lg">Nuevo usuario</h2>
          <Campo id="nombre" etiqueta="Nombre" requerido error={errores.nombre}><input type="text" {...c('nombre')} /></Campo>
          <Campo id="email" etiqueta="Correo" requerido error={errores.email}><input type="email" autoComplete="off" {...c('email')} /></Campo>
          <Campo id="rol" etiqueta="Rol" requerido error={errores.rol}>
            <select {...c('rol')}><option value="ADMINISTRADOR">Administrador</option><option value="GERENCIA">Gerencia</option></select>
          </Campo>
          <Campo id="password" etiqueta="Contraseña inicial" requerido error={errores.password} ayuda="Mínimo 10 caracteres, con mayúscula, minúscula, número y símbolo.">
            <input type="password" autoComplete="new-password" {...c('password')} {...aria('password', errores.password, true)} />
          </Campo>
          <button type="submit" className="btn-p">Crear usuario</button>
        </form>
        <table className="tabla tabla-resp">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u.id}>
                <td data-l="Nombre">{u.nombre}</td>
                <td data-l="Correo" className="break-all">{u.email}</td>
                <td data-l="Rol">{u.rol}</td>
                <td data-l="Estado">{!u.activo ? 'Inactivo' : bloqueado(u) ? `Bloqueado hasta ${fechaHora(u.bloqueado_hasta)}` : 'Activo'}</td>
                <td data-l="Acciones">
                  <span className="flex flex-wrap gap-2">
                    {u.id !== usuario.id && (
                      <button type="button" className="btn-s btn-sm" onClick={() => cambiar(u, { activo: !u.activo }, u.activo ? 'Usuario desactivado.' : 'Usuario activado.')}>{u.activo ? 'Desactivar' : 'Activar'}</button>
                    )}
                    {bloqueado(u) && <button type="button" className="btn-s btn-sm" onClick={() => cambiar(u, { desbloquear: true }, 'Cuenta desbloqueada.')}>Desbloquear</button>}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
