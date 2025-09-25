import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { apiRequest } from "@/lib/queryClient";
import type { SiteStats } from "@shared/schema";

export function useVisitCounter() {
  const queryClient = useQueryClient();

  // Query to get current site stats
  const { data: siteStats, isLoading } = useQuery<SiteStats>({
    queryKey: ['/api/site-stats'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Mutation to increment visit count
  const incrementVisit = useMutation<SiteStats, Error, void>({
    mutationFn: async (): Promise<SiteStats> => {
      const response = await apiRequest('/api/site-stats/visit', 'POST', {});
      if (!response.ok) {
        throw new Error('Failed to increment visit count');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/site-stats'] });
    },
  });

  // Track visit on component mount (every visit)
  useEffect(() => {
    incrementVisit.mutate();
  }, []);

  return {
    totalVisits: siteStats?.totalVisits || 0,
    isLoading,
    incrementVisit: incrementVisit.mutate,
  };
}