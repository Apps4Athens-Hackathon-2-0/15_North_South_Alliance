'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    getRoadSegmentAnalytics,
    type RoadSegmentAnalytics,
    type RoadSegmentFilters,
} from '@/actions';

/**
 * Hook to manage road segment analytics data based on URL search params
 */
export function useRoadSegmentData() {
    const searchParams = useSearchParams();
    const [data, setData] = useState<RoadSegmentAnalytics[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Build filters from search params
    const filters: RoadSegmentFilters = {
        fromTimestamp: searchParams.get('fromTimestamp')
            ? Number(searchParams.get('fromTimestamp'))
            : undefined,
        toTimestamp: searchParams.get('toTimestamp')
            ? Number(searchParams.get('toTimestamp'))
            : undefined,
        datasetId: searchParams.get('datasetId') || undefined,
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await getRoadSegmentAnalytics(filters);

            setData(result);
        } catch (err) {
            console.error('Error fetching road segment data:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch data');
        } finally {
            setIsLoading(false);
        }
    }, [searchParams.toString()]); // Re-run when search params change

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchData,
        filters,
    };
}
