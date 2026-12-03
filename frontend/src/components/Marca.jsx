import { Link } from 'react-router-dom';

export default function Marca() {
  return (
    <Link to="/" className="flex items-center gap-2 text-white no-underline font-titulo font-bold text-xl tracking-wide" aria-label="SEFEL, ir al inicio">
      <i className="inline-block w-3.5 h-7 bg-sefel -skew-x-12" aria-hidden="true" />
      <span>
        SEFEL
        <small className="block text-[0.62rem] font-normal tracking-widest opacity-85">INGENIERÍA & CONSTRUCCIÓN</small>
      </span>
    </Link>
  );
}
