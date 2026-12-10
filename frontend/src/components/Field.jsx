// Campo de formulario con label y mensaje de error.
// children es el input/select; si no se pasa, se renderiza un <input> con el resto de las props.
export default function Field({ label, name, error, hint, children, ...inputProps }) {
  const id = `field-${name}`;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children ?? <input id={id} name={name} aria-invalid={Boolean(error)} {...inputProps} />}
      {error ? <small className="field__error">{error}</small> : hint && <small className="field__hint">{hint}</small>}
    </div>
  );
}
