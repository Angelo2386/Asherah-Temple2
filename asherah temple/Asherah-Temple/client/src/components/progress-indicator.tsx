import { useScrollProgress } from '@/hooks/use-scroll-progress';

export function ProgressIndicator() {
  const progress = useScrollProgress();

  return (
    <div 
      className="progress-indicator" 
      style={{ width: `${progress}%` }}
    />
  );
}
