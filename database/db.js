import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB verbonden...");
    } catch (err) {
        console.error("Fout bij verbinden MongoDB:", err.message);
        process.exit(1);
    }
};

export default connectDB;