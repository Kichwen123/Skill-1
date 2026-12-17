import express from "express";
import {
  addProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

// must be logged in AND be a job seeker
router.use(
  authMiddleware.verifyToken,
  authMiddleware.authorizeRole("jobseeker")
);

router.route("/").get(getMyProjects).post(addProject);
router
  .route("/:id")
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

export default router;