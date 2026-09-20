import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    receiverId: {
        type: String,
        ref: "User",
        required: true
    },
    senderId: {
        type: String,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        enum: [
            "friend_request",
            "friend_accepted"
        ]
    },
    message: {
        type: String,
        required: true,
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const notificationModel = mongoose.model("Notification", notificationSchema);

export default notificationModel
