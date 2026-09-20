import { Request, Response } from "express";
import { Types } from "mongoose";
import userModel from "../models/user.model.js";
import conversationModel from "../models/conversation.model.js";
import messageModel from "../models/message.model.js";

export const createOrGetConversation = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?._id;
    const targetedUserId = req.body._id;

    if (!targetedUserId) {
      res.status(400).json({
        message: "Targeted user ID is required.",
        status: false,
      });
      return;
    }

    const user = await userModel.findById(userId);

    if (!user) {
      res.status(404).json({
        message: "Invalid session code please sign in again.",
        status: false,
      });
      return;
    }

    if (!user.isVerified) {
      res.status(403).json({
        message: "Verify your account before creating a conversation.",
        status: false,
      });
      return;
    }

    if (userId.toString() === targetedUserId.toString()) {
      res.status(400).json({
        message: "You cannot create a conversation with yourself.",
        status: false,
      });
      return;
    }

    const targetedUser = await userModel.findById(
      targetedUserId
    );

    const appName = process.env.APP_NAME || "Vexa";

    if (!targetedUser) {
      res.status(404).json({
        message: `This user is no more on ${appName}.`,
        status: false,
      });
      return;
    }

    if (!targetedUser.isVerified) {
      res.status(403).json({
        message: "This user is not verified.",
        status: false,
      });
      return;
    }

    let conversation = await conversationModel.findOne({
      participants: [userId, targetedUserId],
    });

    if (!conversation) {
      conversation = await conversationModel.create({
        participants: [userId, targetedUserId],
      });
    }

    res.status(200).json({
      message: "Conversation ready.",
      status: true,
      conversation,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: false,
      message: "Something went wrong",
    });
  }
};

export const getMyConversations = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user._id;

    const user = await userModel.findById(userId);

    if (!user) {
      res.status(404).json({
        message: "Invalid session code please sign in again.",
        status: false,
      });
      return;
    }

    const conversations = await conversationModel
      .find({
        participants: {
          $in: [userId],
        },
      })
      .populate(
        "participants",
        "name username avatar isActive"
      )
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    const conversationsWithUnreadCount = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await messageModel.countDocuments({
          conversationId: conversation._id,
          senderId: {
            $ne: userId,
          },
          status: "sent",
        });

        return {
          ...conversation.toObject(),
          unreadCount,
        };
      })
    );

    res.status(200).json({
      message: "Conversation found.",
      status: true,
      conversations: conversationsWithUnreadCount,
      userId,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: false,
      message: "Something went wrong",
    });
  }
};


export const getConversationById = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user._id;
    const { conversationId } = req.query;

    const conversation = await conversationModel
      .findOne({
        _id: conversationId,
        participants: userId,
      })
      .populate("participants", "name avatar username");

    if (!conversation) {
      return res.status(404).json({
        status: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      status: true,
      conversation,
      userId
    });
  } catch (error) {
    console.log("Get conversation error:", error);

    return res.status(500).json({
      status: false,
      message: "Something went wrong",
    });
  }
};

export const getConversationMessages = async(req: Request, res: Response) => {
  try {
    
    const userId = req.user._id;
    const conversationId = req.query.conversationId;

    if (
      typeof conversationId !== "string" ||
      !Types.ObjectId.isValid(conversationId)
    ) {
      return res.status(400).json({
        message: "Valid conversation ID is required",
        status: false,
      });
    }

    const conversation = await conversationModel.findById(conversationId).populate("participants", "name username avatar");
    if (!conversation) {
      return res.status(404).json({
        message: "There is no conversation exists with this id",
        status: false
      })
    };

    const otherUser = conversation.participants.find((participant: any) => participant._id.toString() !== userId.toString())

    const messages = await messageModel.find({
      conversationId: new Types.ObjectId(conversationId),
    }).populate("senderId", "name username avatar");

    res.status(201).json({
      userId,
      messages,
      otherUser
    })

  } catch (error) {
    console.log("Get conversation error:", error);

    return res.status(500).json({
      status: false,
      message: "Something went wrong",
    });
  }
};

export const markMessagesAsSeen = async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.body;
    const loggedInUserId = req.user.id;

    await messageModel.updateMany(
      {
        conversationId,
        senderId: { $ne: loggedInUserId },
        status: "sent",
      },
      {
        $set: {
          status: "seen",
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Messages marked as seen",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark messages as seen",
    });
  }
};