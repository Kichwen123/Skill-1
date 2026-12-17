import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const isProd = process.env.NODE_ENV === "production";

// Must be identical to the cookieOptions in auth.controller.js
const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
};

export const authMiddleware = {
    verifyToken: async (req, res, next) => {
        const token = req.cookies.sBridge;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "You have to be logged in First"
            });
        }

        try {
            // get user details from token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // find the user (never load the password hash)
            const user = await User.findById(decoded.userId).select("-password");

            if (!user) {
                res.clearCookie("sBridge", cookieOptions);
                return res.status(401).json({
                    success: false,
                    message: "User no longer exists, please log in again"
                });
            }

            // make user details available to all other controllers
            req.user = user;
            next();
        }
        catch (error) {
            // Invalid or expired token -> not authenticated
            if (
                error.name === "JsonWebTokenError" ||
                error.name === "TokenExpiredError"
            ) {
                res.clearCookie("sBridge", cookieOptions);
                return res.status(401).json({
                    success: false,
                    message: "Session expired, please log in again"
                });
            }

            // Anything else is a real server error (e.g. database down)
            console.log(error);
            return res.status(500).json({
                success: false,
                message: "Something went wrong"
            });
        }
    },

    // Accepts one or more roles: authorizeRole("admin") or authorizeRole("employer", "admin")
    authorizeRole: (...roles) => {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "You have to be logged in First"
                });
            }

            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorised Permission"
                });
            }

            next();
        };
    }
};