import { Request, Response } from "express";
import userModel from "../models/user.model.js";
import mongoose from "mongoose";
import friendsModel from "../models/friends.model.js";
import reportModel from "../models/report.model.js";
import messageModel from "../models/message.model.js";
import notificationModel from "../models/notification.model.js";
import conversationModel from "../models/conversation.model.js";

export const getUser = async(req: Request, res: Response) => {
    try {

        const userId = req.user._id;

        const user = await userModel.findById(userId).select("+isDeleted")

        res.status(200).json({
            status: true,
            message: "User found",
            user
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};


export const getUsers = async(req: Request, res: Response) => {
    try {

        const userId = req.user._id
        const users = await userModel.find({ _id: { 
            $ne: userId,
        },
        publicVisibility: true
     });
        console.log(users)

        if (users.length === 0) {
            res.status(404).json({
                message: "There are no users on this app.",
                status: false
            });
            return;
        }


        res.status(200).json({
            message: "User found",
            users,
            status: true
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};

export const getUserByUsername = async(req: Request, res: Response) => {
  try {
        const username = req.query.username;
        const userId = req.user?._id;

        if (typeof username !== "string" || !username.trim()) {
            return res.status(400).json({ status: false, message: "Username is required" });
        }

        const targetUser = await userModel.findOne({ username });
        if (!targetUser) {
            return res.status(404).json({ status: false, message: "User not found" });

        }

        const friendshipStatus = await friendsModel.findOne({
            $or: [
                {
                    senderId: userId,
                    receiverId: targetUser._id
                },
                {
                    senderId: targetUser._id,
                    receiverId: userId
                }
            ]
        })

        let relationshipStatus = "none";

        if (friendshipStatus) {

            if (friendshipStatus?.status === "accepted") {
            relationshipStatus = "friends"
            }

            if (friendshipStatus?.status === "pending" && friendshipStatus.senderId.equals(req.user?._id)) {
            relationshipStatus = "pending_sent"
            }

            if (friendshipStatus?.status === "pending" && friendshipStatus.receiverId.equals(req.user?._id)) {
            relationshipStatus = "pending_received"
            }
        }

        const isUser = targetUser._id.toString() === userId.toString()

        return res.status(200).json({
            status: true,
            user: targetUser,
            isUser,
            relationshipStatus
        });

    } catch (error: any) {
        return res.status(500).json({ status: false, message: error.message });
    }
};

export const reportUser = async(req: Request, res: Response) => {
    try {
        
        const userId = req.user._id;

        const reportedIdParam = req.params.reportedId;

        if (typeof reportedIdParam !== "string" || !mongoose.Types.ObjectId.isValid(reportedIdParam)) {
            return res.status(400).json({
                message: "Invalid reported user ID",
                status: false
            });
        }

        const reportedId = new mongoose.Types.ObjectId(reportedIdParam);
        const {reason} = req.body;

        if (!reason) {
            res.json({
                message: "Give reason why are you reporting this user",
                status: false
            });
            return;
        }

        const reportedUser = await userModel.findById(reportedId);

        if (!reportedUser) {
            res.status(404).json({
                message: "This user is no more exists",
                status: false
            });
            return;
        };

        const isReported = await reportModel.findOne({
            reporter: userId,
            reported: reportedId
        });

        if (isReported) {
            res.json({
                message: "You have already reported this user. Admin will take action very soon",
                status: false
            });
            return;
        }

        const createReport = await reportModel.create({
            reporter: userId,
            reported: reportedId,
            reason,
            status: "pending"
        });

        res.status(201).json({
            message: "You request submited. wait until admin response",
            status: true
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};


export const checkAuth = async(req: Request, res: Response) => {
    try {
        
        const userId = req.user._id;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "Invalid Session",
                status: false,
                authenticated: false
            })
        };

        res.status(201).json({
            status: true,
            message: `Welcome back ${user.username}`,
            authenticated: true
        })


    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};

export const requestAccountDeletion = async(req: Request, res: Response) => {
    try {
        
        const userId = req.user._id;

        const user = await userModel.findById(userId)
        .select("+deletionRequestedAt +deletionScheduledAt +isDeleted");

        if (!user) {
            return res.status(404).json({
                message: "User not found, Invalid session code.",
                status: false
            });
        };

        if (user.isDeleted) {
            return res.status(400).json({
                message: "Account deletion is already scheduled.",
                status: false,
                deletionScheduledAt: user.deletionScheduledAt
            });
        };

        const now = new Date();
        const deletionDate = new Date( now.getTime() + 7 * 24 * 60 * 60 * 1000 );

        user.isDeleted = true;
        user.deletionRequestedAt = now;
        user.deletionScheduledAt = deletionDate;

        await user.save();

        return res.status(200).json({
            message: "Account scheduled for deletion",
            status: true,
            deletionScheduledAt: deletionDate
        })




    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};

export const cancelAccountDeletion = async(req:Request, res:Response) => {
    try {
        
        const userId = req.user._id;
        const user = await userModel.findById(userId)
        .select("+deletionRequestedAt +deletionScheduledAt +isDeleted");

        if (!user) {
            return res.status(404).json({
                message: "User not found, Invalid session code.",
                status: false  
            })
        };

        if (!user.isDeleted) {
            return res.status(400).json({
                message: "No account deletion is scheduled.",
                status: false
            });
        };

        if (
            user.deletionScheduledAt && 
            user.deletionScheduledAt <= new Date()
        ) {
            return res.status(400).json({
                message: "The account deletion period has expired.",
                status: false
            });
        };

        user.isDeleted = false;
        user.deletionScheduledAt = null;
        user.deletionRequestedAt = null;

        await user.save()

        res.status(200).json({
            message: "Account deletion cancelled successfully",
            status: true
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};

export const deleteAccount = async(req:Request, res:Response) => {
    try {
        
        const now = new Date()

        const users = await userModel.find({
            isDeleted: true,
            deletionScheduledAt: {
                $lte: now
            }
        });

        for (const user of users) {

            await messageModel.deleteMany({
                senderId: user._id.toString()
            });

            await notificationModel.deleteMany({
                senderId: user._id.toString()
            });

            await conversationModel.deleteMany({
                participants: [user._id]
            })

            await userModel.findByIdAndDelete(user._id);

        };

        console.log(`Deleted ${users.length} expired accounts`)
        
    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
};