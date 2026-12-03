import { CONTACTO } from '../../lib/datos';

export const RESUMEN_LEY = 'La Ley 19.628 protege sus datos personales. SEFEL solo usará sus datos para evaluar y responder su solicitud. Usted puede pedir en cualquier momento que le informen qué datos tenemos, que los corrijamos o que los eliminemos, escribiendo al correo de contacto del sitio. SEFEL no entrega sus datos a terceros ajenos a la evaluación.';

export default function Privacidad() {
  return (
    <div className="wrap max-w-3xl">
      <h1>Política de privacidad</h1>
      <div className="card mt-4 space-y-3">
        <p>{RESUMEN_LEY}</p>
        <p><b>Qué datos pedimos:</b> nombre, RUT, correo, teléfono, datos de la empresa (si corresponde), la descripción del requerimiento y los archivos que usted adjunte.</p>
        <p><b>Para qué:</b> evaluar técnicamente su solicitud, preparar la cotización y avisarle de cada cambio de estado.</p>
        <p><b>Cómo los protegemos:</b> conexión cifrada, acceso solo para el personal autorizado de SEFEL y archivos guardados fuera del sitio público. La consulta por código nunca muestra sus datos personales.</p>
        <p><b>Sus derechos:</b> acceso, rectificación, cancelación y oposición, escribiendo a <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>.</p>
      </div>
    </div>
  );
}
