'use server';

import Observation from '@/models/Observation';
import { PipelineStage } from 'mongoose';

/**
 * Filters for querying road segment data
 */
export interface RoadSegmentFilters {
    fromTimestamp?: number;
    toTimestamp?: number;
    datasetId?: string;
}

/**
 * MongoDB match stage for aggregation pipeline
 */
interface MongoMatchStage {
    referenceRoadId: { $exists: boolean; $ne: null };
    timestamp?: { $gte?: number; $lte?: number };
    datasetId?: string;
}

/**
 * MongoDB query for finding observations
 */
interface MongoQuery {
    referenceRoadId: number;
    timestamp?: { $gte?: number; $lte?: number };
    datasetId?: string;
}

/**
 * Aggregated analytics for a single road segment
 */
export interface RoadSegmentAnalytics {
    referenceRoadId: number;
    observationCount: number;
    avgTrashScore?: number;
    avgVehicleScore?: number;
    avgSidewalkScore?: number;
    avgGreenCoverScore?: number;
    overallScore?: number;
}

/**
 * Observation data for display
 */
export interface ObservationData {
    _id: string;
    photoId?: string;
    photoUrl?: string;
    photoUrl256?: string;
    photoUrl1024?: string;
    trashScore?: number;
    trashDescription?: string;
    vehicleScore?: number;
    vehicleDescription?: string;
    sidewalkScore?: number;
    sidewalkDescription?: string;
    greenCoverScore?: number;
    greenCover?: string;
    generalDescription?: string;
    detailedDescription?: string;
    datasetId?: string;
    timestamp: number;
    lon: number;
    lat: number;
    snapLon?: number;
    snapLat?: number;
    referenceRoadId?: number;
}

/**
 * Fetches aggregated analytics data for road segments based on filters
 * Used to populate the map with scored road segments
 */
export async function getRoadSegmentAnalytics(
    filters: RoadSegmentFilters = {}
): Promise<RoadSegmentAnalytics[]> {
    try {

        // Build the match stage based on filters
        const matchStage: MongoMatchStage = {
            referenceRoadId: { $exists: true, $ne: null },
        };

        if (filters.fromTimestamp !== undefined) {
            matchStage.timestamp = { ...matchStage.timestamp, $gte: filters.fromTimestamp };
        }

        if (filters.toTimestamp !== undefined) {
            matchStage.timestamp = { ...matchStage.timestamp, $lte: filters.toTimestamp };
        }

        if (filters.datasetId) {
            matchStage.datasetId = filters.datasetId;
        }

        const pipeline = [
            {
                $match: matchStage,
            },
            {
                $group: {
                    _id: '$referenceRoadId',
                    observationCount: { $sum: 1 },
                    avgTrashScore: {
                        $avg: {
                            $cond: [{ $ne: ['$trashScore', null] }, '$trashScore', null],
                        },
                    },
                    avgVehicleScore: {
                        $avg: {
                            $cond: [{ $ne: ['$vehicleScore', null] }, '$vehicleScore', null],
                        },
                    },
                    avgSidewalkScore: {
                        $avg: {
                            $cond: [{ $ne: ['$sidewalkScore', null] }, '$sidewalkScore', null],
                        },
                    },
                    avgGreenCoverScore: {
                        $avg: {
                            $cond: [{ $ne: ['$greenCoverScore', null] }, '$greenCoverScore', null],
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    referenceRoadId: '$_id',
                    observationCount: 1,
                    avgTrashScore: { $round: ['$avgTrashScore', 2] },
                    avgVehicleScore: { $round: ['$avgVehicleScore', 2] },
                    avgSidewalkScore: { $round: ['$avgSidewalkScore', 2] },
                    avgGreenCoverScore: { $round: ['$avgGreenCoverScore', 2] },
                },
            },
            {
                $addFields: {
                    // Calculate overall score as average of all available scores
                    overallScore: {
                        $round: [
                            {
                                $avg: {
                                    $filter: {
                                        input: [
                                            '$avgTrashScore',
                                            '$avgVehicleScore',
                                            '$avgSidewalkScore',
                                            '$avgGreenCoverScore',
                                        ],
                                        as: 'score',
                                        cond: { $ne: ['$$score', null] },
                                    },
                                },
                            },
                            2,
                        ],
                    },
                },
            },
            {
                $sort: { referenceRoadId: 1 },
            },
        ];
        // Aggregate observations by referenceRoadId
        const results = await Observation.aggregate(pipeline as PipelineStage[]);


        // const observation = await Observation.findOne({})
        // console.log(JSON.stringify(pipeline))
        // console.log({ results })

        return results as RoadSegmentAnalytics[];
    } catch (error) {
        console.error('Error fetching road segment analytics:', error);
        throw new Error('Failed to fetch road segment analytics');
    }
}

/**
 * Fetches individual observations for a specific road segment
 * Used to populate the road segment info box
 */
export async function getRoadSegmentObservations(
    referenceRoadId: number,
    filters: RoadSegmentFilters = {}
): Promise<ObservationData[]> {
    try {
        // Build query based on filters
        const query: MongoQuery = {
            referenceRoadId,
        };

        if (filters.fromTimestamp !== undefined) {
            query.timestamp = { ...query.timestamp, $gte: filters.fromTimestamp };
        }

        if (filters.toTimestamp !== undefined) {
            query.timestamp = { ...query.timestamp, $lte: filters.toTimestamp };
        }

        if (filters.datasetId) {
            query.datasetId = filters.datasetId;
        }

        // Fetch observations
        const observations = await Observation.find(query)
            .sort({ timestamp: -1 }) // Most recent first
            .lean()
            .exec();

        // Convert to plain objects and format _id
        return observations.map((obs) => ({
            ...obs,
            _id: obs._id.toString(),
        })) as ObservationData[];
    } catch (error) {
        console.error('Error fetching road segment observations:', error);
        throw new Error('Failed to fetch road segment observations');
    }
}
