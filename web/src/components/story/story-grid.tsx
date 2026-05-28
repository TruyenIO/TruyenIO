import type { ReactNode } from 'react';

interface StoryGridProps { children: ReactNode; }

export function StoryGrid({ children }: StoryGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 max-sm:gap-3">
      {children}
    </div>
  );
}
