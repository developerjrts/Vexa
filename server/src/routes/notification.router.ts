import express from "express";
import * as notificationController from "../controller/notification.controller.js"
import protectRoute from "../middleware/auth.middleware.js";

const notificationRouter = express.Router();

notificationRouter.route("/get-notifications").get(protectRoute, notificationController.getNotification)
notificationRouter.route("/count").get(protectRoute, notificationController.getNotificationCount)

export default notificationRouter