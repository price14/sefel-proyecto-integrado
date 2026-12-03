import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { alExpirarSesion, api, fijarToken } from './lib/api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const navigate = useNavigate();

  const salir = useCallback((motivo) => {
    fijarToken(null);
    setUsuario(null);
    navigate('/acceso', { replace: true, state: motivo ? { aviso: motivo } : undefined });
  }, [navigate]);

  useEffect(() => {
    alExpirarSesion(() => salir('Su sesión expiró. Ingrese nuevamente.'));
  }, [salir]);

  const ingresar = useCallback(async (email, password) => {
    const r = await api('/auth/login', { method: 'POST', body: { email, password } });
    if (r.ok) {
      fijarToken(r.data.token);
      setUsuario(r.data.usuario);
    }
    return r;
  }, []);

  const valor = useMemo(() => ({ usuario, ingresar, salir }), [usuario, ingresar, salir]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

/** Protege las vistas del panel: sin sesión redirige al inicio de sesión. */
export function RequiereSesion({ children, rol }) {
  const { usuario } = useAuth();
  const loc = useLocation();
  if (!usuario) return <Navigate to="/acceso" replace state={{ desde: loc.pathname }} />;
  if (rol && usuario.rol !== rol) return <Navigate to="/panel" replace />;
  return children;
}
