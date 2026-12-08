import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-4 text-xs font-medium rounded-full gap-1.5',
  md: 'h-10 px-5 text-sm font-medium rounded-full gap-2',
  lg: 'h-12 px-6 text-sm font-medium rounded-full gap-2',
};

const variantClasses: Record<Variant, string> = {
  primary: 'bg-[var(--md-primary)] text-[var(--md-on-primary)] hover:brightness-105',
  secondary: 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] hover:brightness-95',
  ghost: 'bg-transparent text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)]',
  danger: 'bg-transparent border border-[var(--md-outline-variant)] text-[var(--md-error)] hover:bg-[var(--md-error-container)]/40',
  outline: 'bg-transparent border border-[var(--md-outline-variant)] text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)]',
};

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  children,
  disabled,
  className = '',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      className={[
        'inline-flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.97]',
        sizeClasses[size],
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer',
        className,
      ].filter(Boolean).join(' ')}
      disabled={isDisabled}
      {...rest}
    >
      {loading ? (
        <span className="accent-spinner" />
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children && <span>{children}</span>}
      {iconRight && !loading && <span className="flex-shrink-0">{iconRight}</span>}
    </button>
  );
};

export default Button;
