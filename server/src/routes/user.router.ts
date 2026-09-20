import express from "express";
import * as userController from "../controller/user.controller.js"
import protectRoute from "../middleware/auth.middleware.js";

const userRouter = express.Router();

userRouter.route("/").get(protectRoute, userController.getUser)
userRouter.route("/user").get(protectRoute, userController.getUserByUsername)
userRouter.route("/users").get(protectRoute, userController.getUsers)
userRouter.route("/authenticate").get(protectRoute, userController.checkAuth)
userRouter.route("/delete").delete(protectRoute, userController.requestAccountDeletion)
userRouter.route("/cancel-deletion").post(protectRoute, userController.cancelAccountDeletion)

export default userRouter;