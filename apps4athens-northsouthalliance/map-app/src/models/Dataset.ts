import { db } from '@/lib/db/mongoose';
import { Schema, Document, Model } from 'mongoose';

export interface IDataset extends Document {
    datasetId?: string;
    snapRoadLinestring?: number[][];
    snapRoadName?: string;
    updated?: number;
}

const DatasetSchema = new Schema<IDataset>(
    {
        datasetId: {
            type: String,
            required: false,
        },
        snapRoadLinestring: {
            type: [[Number]],
            required: false,
        },
        snapRoadName: {
            type: String,
            required: false,
        },
        updated: {
            type: Number,
            required: false,
        },
    },
    {
        collection: 'datasets',
    }
);

// Create indexes for efficient querying
DatasetSchema.index({ datasetId: 1 });

const modelName = "Dataset"
const newModel: Model<IDataset> = db.models[modelName] || db.model(modelName, DatasetSchema)

export default newModel;
