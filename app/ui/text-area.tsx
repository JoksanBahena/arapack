import clsx from "clsx";
import { forwardRef, useId } from "react";

// Guía de estilos Arapack → Área de texto (comentarios). Mismo borde y foco que TextInput;
// la etiqueta va arriba porque el texto puede ocupar varias líneas.
interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  /** Agrega "(opcional)" a la etiqueta. */
  optional?: boolean;
  hint?: string;
  error?: string;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>((props, ref) => {
  const { label, optional, hint, error, id, className, rows = 3, ...rest } = props;
  const autoId = useId();
  const areaId = id ?? autoId;
  const descId = error || hint ? `${areaId}-desc` : undefined;
  return (
    <div className={clsx("mb-4", className)}>
      <label htmlFor={areaId} className="mb-1.5 block text-[13px] font-semibold text-ink">
        {label} {optional && <span className="font-normal text-ink-muted">(opcional)</span>}
      </label>
      <textarea
        {...rest}
        ref={ref}
        id={areaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={descId}
        className={clsx(
          "block w-full rounded-[10px] border bg-surface-raised px-3.5 py-2.5 text-[15px] text-ink transition-shadow placeholder:text-ink-muted focus:outline-none",
          error
            ? "border-danger focus:shadow-[0_0_0_1px_rgb(var(--danger)),0_0_0_5px_rgb(var(--danger-soft))]"
            : "border-border-strong hover:border-ink-muted focus:border-primary focus:shadow-[0_0_0_1px_rgb(var(--primary)),0_0_0_5px_rgb(var(--primary-soft))]"
        )}
      />
      {descId && (
        <p id={descId} className={clsx("mt-1.5 px-1 text-xs", error ? "font-semibold text-danger" : "text-ink-muted")}>
          {error || hint}
        </p>
      )}
    </div>
  );
});

TextArea.displayName = "TextArea";

export default TextArea;
