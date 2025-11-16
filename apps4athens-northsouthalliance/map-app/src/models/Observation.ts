import { db } from '@/lib/db/mongoose';
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IObservation extends Document {
    photoId?: string;
    photoUrl?: string;
    trashScore?: number;
    trashDescription?: string;
    vehicleScore?: number;
    vehicleDescription?: string;
    sidewalkScore?: number;
    sidewalkDescription?: string;
    generalDescription?: string;
    detailedDescription?: string;
    greenCoverScore?: number;
    greenCover?: string;
    datasetId?: string;
    timestamp: number;
    lon: number;
    lat: number;
    snapLon?: number;
    snapLat?: number;
    referenceRoadId?: number;
    updated?: number;
}

const ObservationSchema = new Schema<IObservation>(
    {
        photoId: {
            type: String,
            required: false,
        },
        photoUrl: {
            type: String,
            required: false,
        },
        trashScore: {
            type: Number,
            min: 1,
            max: 3,
            required: false,
        },
        trashDescription: {
            type: String,
            required: false,
        },
        vehicleScore: {
            type: Number,
            min: 1,
            max: 3,
            required: false,
        },
        vehicleDescription: {
            type: String,
            required: false,
        },
        sidewalkScore: {
            type: Number,
            min: 1,
            max: 3,
            required: false,
        },
        sidewalkDescription: {
            type: String,
            required: false,
        },
        greenCoverScore: {
            type: Number,
            min: 1,
            max: 3,
            required: false,
        },
        greenCover: {
            type: String,
            required: false,
        },
        generalDescription: {
            type: String,
            required: false,
        },
        detailedDescription: {
            type: String,
            required: false,
        },
        datasetId: {
            type: String,
            required: false,
        },
        timestamp: {
            type: Number,
            required: true,
        },
        lon: {
            type: Number,
            required: true,
            min: -180,
            max: 180,
        },
        lat: {
            type: Number,
            required: true,
            min: -90,
            max: 90,
        },
        snapLon: {
            type: Number,
            required: false,
            min: -180,
            max: 180,
        },
        snapLat: {
            type: Number,
            required: false,
            min: -90,
            max: 90,
        },
        referenceRoadId: {
            type: Number,
            required: false,
        },
        updated: {
            type: Number,
            required: false,
        },
    },
    {
        collection: 'observations5',
    }
);

// Create indexes for efficient querying
ObservationSchema.index({ timestamp: 1 });
ObservationSchema.index({ datasetId: 1 });
ObservationSchema.index({ referenceRoadId: 1 });
ObservationSchema.index({ timestamp: 1, datasetId: 1, referenceRoadId: 1 });


const modelName = "Observation"
const newModel: Model<IObservation> = db.models[modelName] || db.model(modelName, ObservationSchema)

export default newModel;
