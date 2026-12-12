import clsx from "clsx";
import { forwardRef, useId } from "react";

// Guía de estilos Arapack → Campo de texto (opción C: etiqueta flotante).
// La etiqueta vive dentro del campo y sube al enfocar o al tener valor.
// Los estilos están en app/ui/global.css (.ap-field).
interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Ícono a la izquierda (Heroicons o MUI). */
  iconLeft?: React.ReactNode;
  /** Unidad o ícono a la derecha ("mm", "pzas"…). */
  iconRight?: React.ReactNode;
  /** Si se pasa, iconRight se vuelve un botón (p. ej. mostrar contraseña). */
  onIconClick?: () => void;
  /** Etiqueta accesible del botón de iconRight. */
  iconLabel?: string;
  /** Texto de ayuda bajo el campo. */
  hint?: string;
  error?: string;
}

const TextInput = forwardRef<HTMLInputElement, TextInputProps>((props, ref) => {
  const {
    label,
    iconLeft,
    iconRight,
    onIconClick,
    iconLabel,
    hint,
    error,
    id,
    className,
    // El placeholder lo ocupa la etiqueta flotante; se descarta a propósito.
    placeholder: _placeholder,
    ...rest
  } = props;
  const autoId = useId();
  const inputId = id ?? autoId;
  const descId = error || hint ? `${inputId}-desc` : undefined;

  return (
    <div className={clsx("mb-4", className)}>
      <div
        className="ap-field"
        data-icon={iconLeft ? "" : undefined}
        data-invalid={error ? "" : undefined}
        data-disabled={rest.disabled ? "" : undefined}
      >
        {iconLeft && (
          <span className="ap-field__icon" aria-hidden>
            {iconLeft}
          </span>
        )}
        <input
          maxLength={255}
          {...rest}
          ref={ref}
          id={inputId}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          className="ap-field__input"
        />
        <label htmlFor={inputId} className="ap-field__label">
          {label}
        </label>
        {iconRight &&
          (onIconClick ? (
            <button
              type="button"
              onClick={onIconClick}
              aria-label={iconLabel}
              className="ap-field__icon rounded-sm hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              {iconRight}
            </button>
          ) : (
            <span className="ap-field__affix">{iconRight}</span>
          ))}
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

TextInput.displayName = "TextInput";

export default TextInput;
