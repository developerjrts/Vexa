import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        reff: "User"
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    text: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: [
            "sent",
            "seen"
        ],
        default: "sent"
    }
}, {
    timestamps: true
});

const messageModel = mongoose.model("Message", messageSchema);

export default messageModel
