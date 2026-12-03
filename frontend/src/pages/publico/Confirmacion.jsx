import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';

export default function Confirmacion() {
  const { state } = useLocation();
  const [aviso, setAviso] = useState('');
  if (!state?.codigo) return <Navigate to="/solicitud" replace />;
  const { codigo } = state;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setAviso(`Código copiado: ${codigo}`);
    } catch {
      setAviso(`Seleccione y copie el código: ${codigo}`);
    }
  }

  return (
    <div className="wrap">
      <div className="card max-w-2xl mx-auto text-center">
        <div className="ok-box text-left" role="status"><b>Solicitud registrada correctamente.</b> Le enviamos el código y un resumen a su correo.</div>
        <p className="mt-4">Su código de seguimiento es:</p>
        <div className="font-titulo text-[1.6rem] nav:text-[2.2rem] tracking-[3px] text-carbon bg-fondo border-2 border-dashed border-acero rounded-sefel px-5 py-3 inline-block my-3 select-all" data-testid="codigo">{codigo}</div>
        <div className="flex flex-wrap gap-3 justify-center">
          <button type="button" className="btn-s" onClick={copiar}>Copiar código</button>
          <Link className="btn-t" to={`/estado?codigo=${codigo}`}>Consultar estado</Link>
        </div>
        <p className="ayuda mt-4" aria-live="polite">{aviso || 'Guarde este código: lo necesitará para consultar el avance de su solicitud.'}</p>
      </div>
    </div>
  );
}
