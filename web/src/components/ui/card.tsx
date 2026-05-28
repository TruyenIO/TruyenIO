import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`bg-bg-card border border-border rounded-radius-lg overflow-hidden transition-shadow duration-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardCover({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`w-full aspect-[3/4] bg-accent-light flex items-center justify-center text-accent text-3xl relative ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <div className={`p-3 ${className}`}>{children}</div>;
}
