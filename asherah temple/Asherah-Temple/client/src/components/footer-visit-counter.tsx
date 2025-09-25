import { useTotalVisits } from '@/hooks/use-total-visits';

export function FooterVisitCounter() {
  const { totalVisits, providers, isLoading, lastUpdated, refreshVisits } = useTotalVisits();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-black/40 p-6 rounded-lg border border-red-500/30 max-w-md mx-auto">
      <div className="text-center">
        <h4 className="text-lg font-semibold text-red-400 mb-3">Sacred Site Statistics</h4>
        
        {isLoading ? (
          <div className="flex items-center justify-center space-x-2 text-gray-300 py-4">
            <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Calculating total visits...</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-red-900/20 p-4 rounded border border-red-500/20">
              <div className="text-2xl font-bold text-red-300 mb-1">
                {totalVisits.toLocaleString()}
              </div>
              <div className="text-sm text-gray-400">
                Total Sacred Visits to Date
              </div>
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <div>Analytics Sources: {providers.join(', ')}</div>
              <div>Last Updated: {formatDate(lastUpdated)}</div>
            </div>
          </div>
        )}
        
        <div className="mt-4 pt-3 border-t border-red-500/20">
          <p className="text-xs text-gray-400 italic">
            Tracking sacred journeys since the temple's digital manifestation
          </p>
        </div>
      </div>
    </div>
  );
}