import { Request, Response } from "express";
import notificationModel from "../models/notification.model.js";

export const getNotification = async(req: Request, res: Response) => {
    try {
        
        const userId = req.user._id
        const notifications = await notificationModel.find({
            receiverId: userId
        }).populate("senderId", "name username avatar").sort({
            createdAt: -1
        });

        res.status(200).json({
            status: true,
            notifications
        })


    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong.",
            status: false
        })
    }
}

export const getNotificationCount = async (req: Request, res: Response) => {
  try {
    const userId = req.user._id;

    const count = await notificationModel.countDocuments({
      receiverId: userId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get notification count",
    });
  }
};

export const deleteNotification = async(req: Request, res: Response) => {
  try {
    
    const notificationId = req.params.notificationId;

    const deleteNotification = await notificationModel.findByIdAndDelete(notificationId);

    if (!deleteNotification) {
      res.status(404).json({
        message: "This notification is no more exists.",
        status: false
      });
      return;
    };

    res.status(200).json({
      message: "Notification deleted.",
      status: true
    })

  } catch (error) {
     return res.status(500).json({
      success: false,
      message: "Failed to get notification count",
    });
  }
}