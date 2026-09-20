import { Request, Response } from "express";
import friendsModel from "../models/friends.model.js";
import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import notificationModel from "../models/notification.model.js";
import conversationModel from "../models/conversation.model.js";

export const sendFriendRequest = async (
    req: Request,
    res: Response
) => {
    try {
        const senderId = req.user._id;
        const user = await userModel.findById(senderId)

        if (!user) {
            res.status(404).json({
                status: false,
                message: "Invalid session code."
            });
            return;
        }

        const { receiverId } = req.body;

        if (!receiverId) {
            res.status(400).json({
                message: "Receiver ID is required.",
                status: false
            });
            return;
        }

        if (senderId.toString() === receiverId.toString()) {
            res.status(400).json({
                message: "You cannot send friend request to yourself.",
                status: false
            });
            return;
        }

        const areFriends = await friendsModel.findOne({
            $or:[ {
                senderId,
                receiverId
            },
            {
                receierId: senderId,
                senderId: receiverId
            }]
        })

        if (areFriends) {
            res.status(400).json({
                status: false,
                message: `Your request status is ${areFriends.status}`
            })
            return;
        }

        await friendsModel.create({
            senderId,
            receiverId,
            status: "pending"
        });

        await notificationModel.create({
            senderId,
            receiverId,
            type: "friend_request",
            message: `${user.name} sent a friend request`
        })

        res.status(201).json({
            message: "Friend request sent.",
            status: true
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Something went wrong.",
            status: false
        });
    }
};

export const acceptFriendRequest = async(req: Request, res: Response) => {
    try {
        
        const {receiverId} = req.body;
        const userId = req.user?._id;

        const friendRequest = await friendsModel.findOne({
            senderId: receiverId,
            receiverId: userId,
            status: "pending"
        })

        if (!friendRequest) {
            res.status(404).json({
                message: "Friend request not found",
                status: false
            });
            return
        };

        friendRequest.status = "accepted";
        await friendRequest.save();

        await conversationModel.create({
            participants: [userId, receiverId],
        })

        await notificationModel.findOneAndDelete({
            senderId: friendRequest.senderId,
            receiverId: friendRequest.receiverId,
            type: "friend_request",
        } as any);

        await notificationModel.create({
        senderId: friendRequest.receiverId,
        receiverId: friendRequest.senderId,
        type: "friend_accepted",
        message: "Accepted your friend request.",
        } as any);

        return res.status(200).json({
            status: true,
            message: "Friend request accepted"
        });

    } catch (error) {
       console.log(error);

        res.status(500).json({
            message: "Something went wrong.",
            status: false
        });   
    }
}


export const declineFriendRequest = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { senderId } = req.body;
    const userId = req.user?._id;

    if (!senderId) {
      return res.status(400).json({
        status: false,
        message: "Sender ID is required",
      });
    }

    const friendRequest = await friendsModel.findOne({
      senderId,
      receiverId: userId,
      status: "pending",
    });

    if (!friendRequest) {
      return res.status(404).json({
        status: false,
        message: "Friend request not found",
      });
    }

    await friendsModel.deleteOne({
      _id: friendRequest._id,
    });

    await notificationModel.findOneAndDelete({
      senderId,
      receiverId: userId,
      type: "friend_request",
    });

    return res.status(200).json({
      status: true,
      message: "Friend request declined",
    });
  } catch (error) {
    console.log("Decline friend request error:", error);

    return res.status(500).json({
      status: false,
      message: "Something went wrong",
    });
  }
};