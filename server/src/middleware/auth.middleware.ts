import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken"
import userModel from "../models/user.model.js";

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

const protectRoute = async(req: Request, res: Response, next: NextFunction) => {
    try {
        
        const authorization = req.headers.authorization;
        const session_code = authorization?.split(" ")[1];

        if (!session_code) {
            res.status(401).json({
                message: "Invalid session code",
                status: false
            })
            return;
        };


        if (!process.env.JWT_SECRET) {
            res.json({
                message: "Missing secret",
                status: false
            })
            return;
        }

        const decoded = jwt.verify(session_code, process.env.JWT_SECRET);

        if (typeof decoded === "string" || !("id" in decoded)) {
            res.status(401).json({
                message: "Invalid session code",
                status: false
            });
            return;
        }

        const user = await userModel.findById(decoded.id);
        
        if (!user) {
            res.status(404).json({
                message: "User not exists.",
                status: false
            });
            return;
        }

        req.user = user

        next();
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Something went wrong.",
            status: false
        })
    }
};

export default protectRoute