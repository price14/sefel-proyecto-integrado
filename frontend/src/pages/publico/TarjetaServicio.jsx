import { Link } from 'react-router-dom';
import Icono from '../../components/Icono';

export default function TarjetaServicio({ s, conEnlace = false }) {
  return (
    <div className="card flex flex-col">
      <span className="w-11 h-11 rounded-full bg-sefel-claro flex items-center justify-center mb-3">
        <Icono nombre={s.icono} color="#9E1F1F" />
      </span>
      <h3>{s.nombre}</h3>
      <p className="text-[#404040] text-[0.95rem] mt-1 flex-1">{s.desc}</p>
      {conEnlace && (
        <Link to={`/solicitud?servicio=${encodeURIComponent(s.nombre)}`} className="btn-s btn-sm mt-4 self-start">
          Solicitar evaluación
        </Link>
      )}
    </div>
  );
}
