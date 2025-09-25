import { ReactNode } from 'react';

interface ChapterSectionProps {
  id: string;
  title: string;
  icon: string;
  children: ReactNode;
  className?: string;
}

export function ChapterSection({ id, title, icon, children, className = '' }: ChapterSectionProps) {
  return (
    <section id={id} className={`chapter-section relative z-10 py-20 ${className}`}>
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-blue-400">
            <span className="mr-4">{icon}</span>
            {title}
          </h2>
        </div>
        {children}
      </div>
      <div className="section-divider"></div>
    </section>
  );
}
