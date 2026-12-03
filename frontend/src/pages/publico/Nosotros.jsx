import { Link } from 'react-router-dom';

const PASOS = [
  ['1. Usted nos cuenta su necesidad', 'Envíe su solicitud con la descripción y los planos que tenga. Recibirá un código para seguirla.'],
  ['2. Evaluamos en terreno o en gabinete', 'Revisamos los antecedentes y le pedimos más información si hace falta.'],
  ['3. Le enviamos la cotización', 'Los presupuestos los autoriza uno de los dueños y llegan con su fecha de vigencia.'],
  ['4. Ejecutamos con seguridad', 'Trabajamos con responsabilidad, cumplimiento de plazos y cercanía con el cliente.'],
];

export default function Nosotros() {
  return (
    <div className="wrap">
      <h1>Quiénes somos</h1>
      <p className="text-lg max-w-3xl mt-3 mb-1 font-semibold">
        Resolvemos problemas técnicos de empresas e instituciones en Biobío y Ñuble, desde la primera visita hasta la entrega.
      </p>
      <p className="ayuda max-w-3xl">
        Empresa familiar fundada en 2022 por dos hermanos en Coelemu. Cada proyecto se evalúa con un equipo técnico antes de cotizar.
      </p>
      <h2 className="mt-6 text-xl">Cómo trabajamos</h2>
      <div className="grid gap-4 grid-cols-1 nav:grid-cols-2">
        {PASOS.map(([t, d]) => (
          <div key={t} className="card"><h3>{t}</h3><p className="text-[#404040] mt-1">{d}</p></div>
        ))}
      </div>
      <div className="card mt-4">
        <h3>Nuestra misión</h3>
        <p className="text-[#404040] mt-1">Entregar soluciones de ingeniería, construcción y mantenimiento que resuelvan requerimientos técnicos con calidad, seguridad y cumplimiento.</p>
      </div>
      <p className="mt-5"><Link to="/solicitud" className="btn-p">Solicitar evaluación</Link></p>
    </div>
  );
}
