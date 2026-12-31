import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import '../styles/fonts.css';
import '../styles/tokens.css';
import './button.css';

// Cómo se ve lo decide el design system: no se puede cambiar desde fuera con className o style.
type NativeProps = Omit<ComponentPropsWithRef<'button'>, 'className' | 'style' | 'children'>;

export interface ButtonProps extends NativeProps {
  /** Peso de la acción. Un solo primary por grupo de acciones. */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** La acción no está disponible. */
  disabled?: boolean;
  /** La acción está en marcha: sale un círculo que gira y no admite otro clic. */
  loading?: boolean;
  /** Texto del botón. Empieza por un verbo y dice qué va a pasar. */
  children: string;
  /** Icono detrás del texto: un svg que use currentColor. Sin él, no hay icono. */
  iconEnd?: ReactNode;
}

/** Lanza una acción: reservar, enviar, guardar. Para ir a otra página, usa un enlace. */
export function Button({
  variant = 'primary',
  disabled = false,
  loading = false,
  children,
  iconEnd,
  type = 'button',
  onClick,
  ...rest
}: ButtonProps) {
  // Con loading no se usa disabled: el botón perdería el foco del teclado.
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...rest}
      type={type}
      className={`button button--${variant}`}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      <span className="button__text">{children}</span>
      {iconEnd && (
        <span className="button__icon" aria-hidden="true">
          {iconEnd}
        </span>
      )}
      {loading && (
        <svg className="button__spinner" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M16.36 3.64A9 9 0 1 0 16.36 16.36" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
    </button>
  );
}
