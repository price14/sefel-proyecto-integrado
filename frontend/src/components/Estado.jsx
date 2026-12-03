import { ESTADOS } from '../lib/datos';
import { fecha, fechaHora } from '../lib/formato';

export function EstadoBadge({ estado }) {
  return <span className={`st st-${estado}`}>{ESTADOS[estado] || estado}</span>;
}

/** Indicador de vigencia de la cotización (RF-14). */
export function Vigencia({ vigencia }) {
  if (!vigencia) return null;
  const d = vigencia.dias_restantes;
  let clase = 'bg-[#E6F4EA] text-[#124D20]';
  let texto = `Cotización vigente: ${d} día${d === 1 ? '' : 's'} restante${d === 1 ? '' : 's'} (válida hasta el ${fecha(vigencia.hasta)})`;
  if (!vigencia.vigente) {
    clase = 'bg-[#FDECEA] text-[#7A1812]';
    texto = `Cotización vencida el ${fecha(vigencia.hasta)}: los precios deben recalcularse. Contáctenos para actualizarla.`;
  } else if (d <= 7) {
    clase = 'bg-[#FFF1C9] text-[#6B4A00]';
  }
  return <div className={`mt-3 px-4 py-2.5 rounded-md font-semibold ${clase}`} role="status">{texto}</div>;
}

/** Línea de tiempo del historial de estados. */
export function Historial({ items }) {
  return (
    <ul className="border-l-[3px] border-acero-claro ml-2 pl-4">
      {items.map((h, i) => (
        <li key={h.id || i} className="relative mb-3 list-none">
          <span className="absolute -left-[23px] top-1.5 w-[11px] h-[11px] rounded-full bg-sefel" aria-hidden="true" />
          <b>{ESTADOS[h.estado || h.estado_nuevo]}</b>{' '}
          <small className="text-[#595959]">· {fechaHora(h.fecha || h.creado_en)}{h.responsable ? ` · ${h.responsable}` : ''}</small>
          {(h.mensaje || h.mensaje_cliente) && <div className="text-sm mt-0.5">{h.mensaje || h.mensaje_cliente}</div>}
        </li>
      ))}
    </ul>
  );
}
