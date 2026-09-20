import "dotenv/config"
import mongoose from "mongoose";

const uri: string | undefined = process.env.MONGO_URI;

const connectDB = async() => {
    try {
        if (!uri) {
            console.log("MongoDB uri missing.");
            return;
        }
        await mongoose.connect(uri)
        console.log("connected to MongoDB.");
    } catch (error) {
        console.log(error);
        process.exit(1)
    }
};

export default connectDB