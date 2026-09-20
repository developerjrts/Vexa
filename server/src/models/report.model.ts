import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    reported: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    reason: {
        type: String,
        required: true,
        default: ""
    },
    status: {
        type: String,
        enum: [
            "pending",
            "seen",
            "resolved"
        ],
        default: "pending"
    }
}, {
    timestamps: true
});

const reportModel = mongoose.model("Report", reportSchema);

export default reportModel
