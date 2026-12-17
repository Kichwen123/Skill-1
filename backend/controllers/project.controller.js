import mongoose from "mongoose";
import Project from "../models/project.model.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Accepts an array or a comma-separated string, returns a clean array
const parseTechnologies = (technologies) => {
  const list = Array.isArray(technologies)
    ? technologies
    : (technologies || "").split(",");

  return [...new Set(list.map((t) => String(t).trim()).filter(Boolean))];
};

const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({ message });
  }
  return res
    .status(500)
    .json({ message: "Server error", error: error.message });
};

// POST /api/projects
export const addProject = async (req, res) => {
  try {
    const { title, description, technologies, link } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const project = await Project.create({
      user: req.user._id,
      title: title.trim(),
      description: description.trim(),
      technologies: parseTechnologies(technologies),
      link: link?.trim() || "",
    });

    res.status(201).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/projects
export const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(projects);
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/projects/:id
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findOne({ _id: id, user: req.user._id });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/projects/:id
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, technologies, link } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }
    if (!title?.trim() || !description?.trim()) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const project = await Project.findOneAndUpdate(
      { _id: id, user: req.user._id },
      {
        title: title.trim(),
        description: description.trim(),
        technologies: parseTechnologies(technologies),
        link: link?.trim() || "",
      },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/projects/:id
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json({ message: "Project deleted", id });
  } catch (error) {
    handleError(res, error);
  }
};