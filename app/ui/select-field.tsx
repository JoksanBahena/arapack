import clsx from "clsx";
import { forwardRef, useId } from "react";

// Guía de estilos Arapack → Campo de selección, mismo estilo que TextInput
// (etiqueta flotante). Un select siempre muestra un valor, así que la etiqueta
// va arriba desde el inicio.
interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: React.ReactNode;
  iconLeft?: React.ReactNode;
  hint?: string;
  error?: string;
}

const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>((props, ref) => {
  const { label, iconLeft, hint, error, id, className, children, ...rest } = props;
  const autoId = useId();
  const selectId = id ?? autoId;
  const descId = error || hint ? `${selectId}-desc` : undefined;

  return (
    <div className={className}>
      <div
        className="ap-field ap-field--select"
        data-icon={iconLeft ? "" : undefined}
        data-invalid={error ? "" : undefined}
        data-disabled={rest.disabled ? "" : undefined}
      >
        {iconLeft && (
          <span className="ap-field__icon" aria-hidden>
            {iconLeft}
          </span>
        )}
        <select
          {...rest}
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          className="ap-field__input"
        >
          {children}
        </select>
        <label htmlFor={selectId} className="ap-field__label">
          {label}
        </label>
      </div>
      {descId && (
        <p
          id={descId}
          className={clsx(
            "mt-1.5 px-1 text-xs",
            error ? "font-semibold text-danger" : "text-ink-muted"
          )}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});

SelectField.displayName = "SelectField";

export default SelectField;
