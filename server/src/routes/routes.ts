import express from "express";
import authRouter from "./auth.router.js";
import userRouter from "./user.router.js";
import friendsRouter from "./friends.router.js";
import notificationRouter from "./notification.router.js";
import conversationRouter from "./conversation.router.js";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/friend", friendsRouter);
router.use("/notification", notificationRouter);
router.use("/conversation", conversationRouter);

export default router