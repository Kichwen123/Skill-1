import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Job from "../models/job.model.js";

const isProd = process.env.NODE_ENV === "production";

// One set of options for setting AND clearing the cookie (they must match)
const cookieOptions = {
  httpOnly: true,
  secure: isProd,                    // true only on HTTPS (deployed)
  sameSite: isProd ? "none" : "lax", // "none" requires secure: true
  path: "/",
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    //form validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    //check if user exists
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    //check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    //create token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2d",
      },
    );

    //create a cookie
    res.cookie("sBridge", token, {
      ...cookieOptions,
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: `Welcome back ${user.fullname}`,
      user: {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// Verifies the token itself, not just that a cookie exists
export const checkCookie = async (req, res) => {
  try {
    const token = req.cookies.sBridge;

    if (!token) {
      return res.status(200).json({ message: false });
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return res.status(200).json({ message: true });
    } catch {
      // fake, tampered or expired token
      return res.status(200).json({ message: false });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// Route uses authMiddleware.verifyToken, so only logged-in users reach this.
// The frontend calls it on every page load to confirm the login is real.
export const getUserData = async (req, res) => {
  try {
    const { password, ...safeUser } = req.user.toObject();

    return res.status(200).json({
      success: true,
      user: safeUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong!",
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.clearCookie("sBridge", cookieOptions);
    return res.status(200).json({
      success: true,
      message: "You have been Logged Out! ",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const changeAvatar = async (req, res) => {
  try {
    const { user } = req;
    const { file } = req;
    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No image has been selected!",
      });
    }
    user.avatar = file.path;

    await user.save();
    return res.status(201).json({
      success: true,
      message: "Image upload success!",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// Route must use authMiddleware.verifyToken
export const changePassword = async (req, res) => {
  try {
    const { password, newPassword, confirmPassword } = req.body;

    if (!password || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    // load the logged-in user WITH the password hash
    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

//fetch job details
export const jobDetails = async (req, res) => {
  try {
    const jobDetails = await Job.findById(req.params.id);

    if (!jobDetails) {
      return res.status(404).json({
        success: false,
        message: "Job does not exist",
      });
    }

    return res.status(200).json({
      success: true,
      jobDetails,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

//published jobs
export const fetchPublishedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      paymentStatus: "paid",
      isPublished: true,
      deadline: { $gt: new Date() },
    })
      .select(
        "jobTitle companyName location employmentType jobDescription jobRequirements experience deadline",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};