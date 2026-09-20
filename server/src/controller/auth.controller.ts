import { Request, Response } from "express";
import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import generateAuthSession from "../config/auth.session.js";
import sendVerificationCode from "../service/emails/verification.email.js";

export const signIn = async(req: Request, res: Response) => {
    try {
        
        const {identity, password} = req.body;

        const user = await userModel.findOne({
            $or: [
                {username: identity},
                {email: identity}
            ]
        }).select("+password");

        if (!user) {
            res.status(404).json({
                message: "Invalid username or email",
                status: false
            });
            return;
        };

        if (!user.password) {
            res.status(401).json({
                message: "Try signing in by providers",
                status: false
            });
            return;
        };

        const comparePassword = await bcrypt.compare(password, user.password);

        if (!comparePassword) {
            res.status(403).json({
                message: "Invalid credentials",
                status: false
            });
            return;
        };

        const session_code =  generateAuthSession(user._id.toString());

         res.status(201).json({
            message: "Signed In.",
            status: true,
            session_code
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong, please try again later",
            status: false
        })
    }
}

export const signUp = async(req: Request, res: Response) => {
    try {
        
        const {
            name,
            username,
            email,
            password
        } = req.body;

        const user = await userModel.findOne({
            $or: [
                {username},
                {email}
            ]
        });

        if (user) {
            if (user.username === username) {
                res.json({
                    message: "Account with this username is already exists",
                    status: false
                });
                return;
            }
            if (user.email === email) {
                res.json({
                    message: "Account with this email is already exists",
                    status: false
                });
                return;
            }
        }

        const fullName = name.replace(" ", "+")
        const avatar = `https://ui-avatars.com/api/?name=${fullName}&background=random`

        const salt = 10;
        const hashedPassword = await bcrypt.hash(password, salt);

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const sentEmail = await sendVerificationCode(
            email,
            name,
            otp
        )
        if (!sentEmail) {
            res.status(500).json({
                message: "Unable to send verification email",
                status: false
            });

            return;
        }
        
            const isAdmin = email.toLowerCase() === process.env.DEVELOPER_EMAIL && username === process.env.DEVELOPER_USERNAME 

        const newUser = await userModel.create({
            name,
            username,
            email,
            password: hashedPassword,
            avatar,
            otp,
            otpExpiryDate: Date.now() + 10 * 60 * 1000,
            isAdmin
        })

        const session_code = generateAuthSession(newUser._id.toString());

        res.status(201).json({
            message: "Verification code sent.",
            status: true,
            session_code
        })

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong, please try again later",
            status: false
        })
    }
};

export const verifyEmail = async(
    req: Request & { user: { _id: string } },
    res: Response
) => {
    try {
        const { otp } = req.body;
        const userId = req.user._id;

        if (!otp) {
            res.status(400).json({
                message: "Verification code is required",
                status: false
            });
            return;
        }

        const user = await userModel.findById(userId).select("+otp +otpExpiryDate");

        console.log({user});
        

        if (!user) {
            res.status(404).json({
                message: "User not found",
                status: false
            });
            return;
        }

        if (user.otp !== otp) {
            res.status(400).json({
                message: "Invalid verification code",
                status: false
            });
            return;
        }

        await userModel.findByIdAndUpdate(userId, {
            otp: null,
            otpExpiryDate: null,
            isVerified: true
        })

        res.status(200).json({
            message: "Account verified successfully",
            status: true
        });

    } catch (error) {
        console.log(error);
        res.status(501).json({
            message: "Something went wrong, please try again later",
            status: false
        })
    }
}
