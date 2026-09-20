import mongoose from "mongoose";

const friendsSchema = new mongoose.Schema({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: [
            "pending",
            "accepted",
            "rejected"
        ],
        default: "pending"
    },
}, {
    timestamps: true
});

const friendsModel = mongoose.model("Friend", friendsSchema);

export default friendsModel