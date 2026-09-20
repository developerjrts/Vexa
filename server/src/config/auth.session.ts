import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined");
}

const generateAuthSession = (id: string) => {
    const session_code = jwt.sign(
        { id },
        jwtSecret,
        {
            expiresIn: "30d"
        }
    );

    return session_code;
};

export default generateAuthSession;