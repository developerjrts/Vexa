import express from "express";
import * as conversationController from "../controller/conversation.controller.js";
import protectRoute from "../middleware/auth.middleware.js";

const conversationRouter = express.Router();

conversationRouter.route("/").post(protectRoute, conversationController.createOrGetConversation)
conversationRouter.route("/").get(protectRoute, conversationController.getMyConversations)
conversationRouter.route("/id").get(protectRoute, conversationController.getConversationById)
conversationRouter.route("/messages").get(protectRoute, conversationController.getConversationMessages)
conversationRouter.route("/messages/seen").patch(protectRoute, conversationController.markMessagesAsSeen)

export default conversationRouter;
