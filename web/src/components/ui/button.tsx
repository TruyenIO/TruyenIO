'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading, children, className = '', disabled, ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-radius font-medium cursor-pointer transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed font-sans border-none';

  const variants: Record<string, string> = {
    primary: 'bg-accent text-white shadow-[0_0_20px_rgba(255,90,0,0.15)] hover:bg-accent-hover hover:shadow-[0_0_30px_rgba(255,90,0,0.3)]',
    outline: 'bg-none text-text-secondary border border-border hover:border-accent hover:text-accent',
    ghost: 'bg-none text-text-secondary hover:text-accent hover:bg-accent-light',
    danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c]',
    success: 'bg-[#16a34a] text-white hover:bg-[#15803d]',
  };

  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2 text-sm',
    lg: 'px-7 py-3 text-base',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full" />}
      {children}
    </button>
  );
}
