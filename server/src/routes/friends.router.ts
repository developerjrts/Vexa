import express from "express";
import * as friendsController from "../controller/friends.controller.js"
import protectRoute from "../middleware/auth.middleware.js";

const friendsRouter = express.Router()

friendsRouter.route("/send").post(protectRoute, friendsController.sendFriendRequest)
friendsRouter.route("/accept").post(protectRoute, friendsController.acceptFriendRequest)
friendsRouter.route("/decline").post(protectRoute, friendsController.declineFriendRequest)

export default friendsRouter