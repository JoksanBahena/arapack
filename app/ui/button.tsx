import clsx from 'clsx';

// Guía de estilos Arapack → Botones.
// primary: la acción principal de la vista (una por vista) · accent: acción kraft ligada al cartón
// secondary: acciones normales · ghost: acciones en filas de tabla · danger: borrar (con confirmación)
export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  accent: 'bg-accent text-accent-foreground hover:bg-accent-hover',
  secondary: 'border border-border-strong bg-surface-raised text-ink hover:bg-surface-sunken',
  ghost: 'text-primary-ink hover:bg-primary-soft',
  danger: 'bg-danger text-danger-foreground hover:brightness-95',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[15px]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return clsx(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    '[&_svg]:h-5 [&_svg]:w-5 [&_svg]:shrink-0',
    VARIANTS[variant],
    SIZES[size],
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ children, className, variant = 'primary', size = 'md', ...rest }: ButtonProps) {
  return (
    <button {...rest} className={clsx(buttonClasses(variant, size), className)}>
      {children}
    </button>
  );
}
