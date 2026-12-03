import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Campo from '../../components/Campo';
import { useAuth } from '../../auth';

export default function Acceso() {
  const { usuario, ingresar } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/panel" replace />;

  async function enviar(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Ingrese su correo y contraseña');
      return;
    }
    setEnviando(true);
    const r = await ingresar(email.trim(), password);
    setEnviando(false);
    if (r.ok) navigate(state?.desde || '/panel', { replace: true });
    else {
      setError(r.data.error || 'Credenciales inválidas');
      setPassword('');
    }
  }

  return (
    <div className="wrap">
      <form className="card max-w-md mx-auto" noValidate onSubmit={enviar}>
        <h1 className="text-2xl mb-3">Acceso al panel interno</h1>
        {state?.aviso && <div className="aviso text-sm mb-3">{state.aviso}</div>}
        {state?.desde && !state?.aviso && <div className="aviso text-sm mb-3">Debe iniciar sesión para ver esa página.</div>}
        <div className="bg-fondo rounded-md p-3 text-sm mb-4">
          <b>Cuentas de demostración</b>
          <br />Administrador: admin@sefel.test / Admin#2026seg
          <br />Gerencia: gerencia@sefel.test / Gerencia#2026seg
        </div>
        <Campo id="email" etiqueta="Correo">
          <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Campo>
        <Campo id="password" etiqueta="Contraseña">
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Campo>
        {error && <div className="err-box mb-3" role="alert">{error}</div>}
        <button type="submit" className="btn-t w-full" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  );
}
