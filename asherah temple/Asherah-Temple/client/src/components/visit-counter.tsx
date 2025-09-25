import { useVisitCounter } from "@/hooks/use-visit-counter";

export function VisitCounter() {
  const { totalVisits, isLoading } = useVisitCounter();

  if (isLoading) {
    return (
      <div className="fixed bottom-4 left-4 bg-black/80 backdrop-blur-sm border border-red-500/30 rounded-lg px-4 py-2 z-30">
        <div className="flex items-center space-x-2 text-gray-300">
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm">Loading visits...</span>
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
          <span className="text-red-400 font-medium">{totalVisits.toLocaleString()}</span>
          <span className="text-gray-500 text-xs ml-1">(Replit Analytics)</span>
        </div>
      </div>
    </div>
  );
}