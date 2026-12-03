import { Link } from 'react-router-dom';
import { CONTACTO } from '../../lib/datos';

export default function Contacto() {
  return (
    <div className="wrap">
      <h1>Contacto</h1>
      <div className="card mt-4 max-w-2xl space-y-2">
        <p><b>Dirección:</b> {CONTACTO.direccion}</p>
        <p><b>Cobertura:</b> {CONTACTO.cobertura}</p>
        <p><b>Correo:</b> <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a></p>
        <p><b>Teléfono:</b> <a href={`tel:${CONTACTO.telefono.replace(/\s/g, '')}`}>{CONTACTO.telefono}</a></p>
        <p><b>WhatsApp:</b> use el botón verde disponible en todas las páginas.</p>
        {CONTACTO.demo && <p className="ayuda">Correo, teléfono y WhatsApp son datos de demostración.</p>}
        <p className="pt-3"><Link to="/solicitud" className="btn-p">Solicitar evaluación de servicio</Link></p>
      </div>
    </div>
  );
}
