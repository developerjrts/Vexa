import express from "express";
import * as authController from "../controller/auth.controller.js"
import protectRoute from "../middleware/auth.middleware.js";

const authRouter = express.Router();

authRouter.route("/sign-in").post(authController.signIn)
authRouter.route("/sign-up").post(authController.signUp)
authRouter.route("/verify-code").post(
	protectRoute,
	(req, res) => authController.verifyEmail(
		req as Parameters<typeof authController.verifyEmail>[0],
		res,
	),
)

export default authRouter