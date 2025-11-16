import mongoose from "mongoose";

const connection: { isConnected?: number } = {}

export async function connect() {
    try {
        console.log("Connecting to database...")
        if (connection.isConnected) return connection.isConnected;

        const db = await mongoose.connect(process.env.MONGODB_URI!, {
            bufferCommands: true, // This line ensures changing databases awaits
        });
        connection.isConnected = db.connection.readyState;
        return connection.isConnected
    } catch (e) {
        console.error("Failed to connect to database.")
        return false;
    }
}

connect();

export const db = mongoose.connection.useDb(`analytics`);