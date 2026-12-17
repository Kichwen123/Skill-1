import express from "express";
import {
  addSkill,
  getMySkills,
  updateSkill,
  deleteSkill,
} from "../controllers/skill.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

// must be logged in AND be a job seeker
router.use(
  authMiddleware.verifyToken,
  authMiddleware.authorizeRole("jobseeker")
);

router.route("/").get(getMySkills).post(addSkill);
router.route("/:id").put(updateSkill).delete(deleteSkill);

export default router;