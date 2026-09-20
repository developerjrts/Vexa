import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        select: false
    },
    avatar: {
        type: String,
        default: ""
    },
    bio: {
        type: String,
        default: "Hey there! I am using Vexa."
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isBanned: {
        type: Boolean,
        default: false,
        select: false
    },
    isActive: {
        type: Boolean,
        default: false
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    lastSeen: {
        type: Date,
    },
    otp: {
        type: String,
        select: false
    },
    otpExpiryDate: {
        type: Date,
        select: false
    },
    publicVisibility: {
        type: Boolean,
        default: true,
        select: false
    },
    pushToken: {
        type: String,
        default: ""
    },
    signInAlert: {
        type: Boolean,
        default: false,
        select: false
    },
    deletionRequestedAt: {
        type: Date,
        default: null,
        select: false
    },
    deletionScheduledAt: {
        type: Date,
        default: null,
        select: false
    }, 
    isDeleted: {
        type: Boolean,
        default: false,
        select: false
    }
}, {
    timestamps: true
});

const userModel = mongoose.model("User", userSchema);

export default userModel