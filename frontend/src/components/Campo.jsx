/** Campo de formulario con etiqueta visible y mensaje de error junto al campo. */
export default function Campo({ id, etiqueta, requerido, error, ayuda, children, className = '' }) {
  return (
    <div className={`campo ${error ? 'campo-err' : ''} ${className}`}>
      <label htmlFor={id}>
        {etiqueta} {requerido && <span className="req" aria-hidden="true">*</span>}
      </label>
      {children}
      {ayuda && <div className="ayuda" id={`${id}-ayuda`}>{ayuda}</div>}
      {error && <div className="msg-err" id={`${id}-err`} role="alert">{error}</div>}
    </div>
  );
}

/** Atributos ARIA para el control dentro de <Campo>. */
export const aria = (id, error, ayuda) => ({
  id,
  name: id,
  'aria-invalid': error ? 'true' : undefined,
  'aria-describedby': [error ? `${id}-err` : null, ayuda ? `${id}-ayuda` : null].filter(Boolean).join(' ') || undefined,
});
