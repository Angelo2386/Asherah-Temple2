import { useState, useEffect } from 'react';
import { analytics } from '@/lib/analytics';

export function AnalyticsCounter() {
  const [visitData, setVisitData] = useState({
    totalVisits: 0,
    providers: [] as string[],
    isLoading: true
  });

  useEffect(() => {
    // Initialize analytics and get visit count
    const initializeAnalytics = () => {
      const summary = analytics.getAnalyticsSummary();
      setVisitData({
        totalVisits: summary.totalVisits,
        providers: summary.providers,
        isLoading: false
      });
    };

    // Small delay to ensure analytics providers are loaded
    const timer = setTimeout(initializeAnalytics, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (visitData.isLoading) {
    return (
      <div className="fixed bottom-4 left-4 bg-black/80 backdrop-blur-sm border border-red-500/30 rounded-lg px-4 py-2 z-30">
        <div className="flex items-center space-x-2 text-gray-300">
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm">Loading analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 bg-black/80 backdrop-blur-sm border border-red-500/30 rounded-lg px-4 py-2 shadow-lg z-30">
      <div className="flex items-center space-x-3 text-gray-300">
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        <div className="text-sm">
          <span className="text-gray-400">Sacred visits:</span>{" "}
          <span className="text-red-400 font-medium">{visitData.totalVisits.toLocaleString()}</span>
          <div className="text-xs text-gray-500 mt-1">
            Tracked by: {visitData.providers.join(', ')}
          </div>
        </div>
      </div>
    </div>
  );
}