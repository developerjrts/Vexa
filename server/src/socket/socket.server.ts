import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import messageModel from "../models/message.model.js";
import conversationModel from "../models/conversation.model.js";

export const initializeSocket = (io: Server) => {
  io.use(async (socket, next) => {
    try {
      const sessionCode =
        socket.handshake.auth?.sessionCode;

      if (!sessionCode) {
        return next(
          new Error("Authentication required")
        );
      }

      const decoded = jwt.verify(
        sessionCode,
        process.env.JWT_SECRET!
      ) as {
        id: string;
      };

      const user = await userModel.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.data.userId = user._id.toString();

      next();
    } catch (error) {
      console.log("Socket authentication error:", error);

      next(new Error("Invalid session"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.data.userId as string;

    socket.on("join-conversation", (conversationId) => {
      console.log(`received conversation id from Client is ${conversationId}`);
      socket.join(conversationId)
    })

    socket.on("send-message", async(message: {
      conversationId: string,
      senderId: string,
      text: string
    }) => {

      let newMessage;

      try {

        const {conversationId, senderId, text} = message;

        newMessage = await messageModel.create({
          conversationId,
          senderId: userId,
          text
        });

        await conversationModel.findByIdAndUpdate(conversationId, {
          lastMessage: newMessage._id
        });

        await newMessage.populate("senderId", "name avatar username");

        io.to(newMessage.conversationId.toString()).emit("receive-message", newMessage)
        
      } catch (error) {
        console.log(error);
        
      }

    })

    try {
      await userModel.findByIdAndUpdate(userId, {
        isActive: true,
      });

      console.log("User is active:", userId);

      socket.on("disconnect", async () => {
        try {
          await userModel.findByIdAndUpdate(userId, {
            isActive: false,
          });

          console.log("User is inactive:", userId);
        } catch (error) {
          console.log(
            "Failed to update inactive user:",
            error
          );
        }
      });
    } catch (error) {
      console.log(
        "Socket user status error:",
        error
      );
    }
  });
};