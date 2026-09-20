import "dotenv/config";

import express, {
  Express,
  Request,
  Response,
} from "express";

import "./jobs/account.deletion.js"

import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import router from "./routes/routes.js";
import { initializeSocket } from "./socket/socket.server.js";

const app: Express = express();
const port: number = Number(process.env.PORT) || 3000;

app.use(express.json());

app.use(router);

app.get("/active", (req: Request, res: Response) => {
  res.json({
    message: "Active",
    status: true,
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({
    message: "Unknown route",
    status: false,
  });
});

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

connectDB()
  .then(() => {
    initializeSocket(io);

    httpServer.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });