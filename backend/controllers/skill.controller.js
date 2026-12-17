import mongoose from "mongoose";
import Skill from "../models/skill.model.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const handleError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: "You already added this skill" });
  }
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

// POST /api/skills
export const addSkill = async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: "Skill name is required" });
    }

    const skill = await Skill.create({ user: req.user._id, name });
    res.status(201).json(skill);
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/skills
export const getMySkills = async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(skills);
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/skills/:id
export const updateSkill = async (req, res) => {
  try {
    const { id } = req.params;
    const name = req.body.name?.trim();

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid skill ID" });
    }
    if (!name) {
      return res.status(400).json({ message: "Skill name is required" });
    }

    const skill = await Skill.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { name },
      { new: true, runValidators: true }
    );

    if (!skill) {
      return res.status(404).json({ message: "Skill not found" });
    }

    res.json(skill);
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/skills/:id
export const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid skill ID" });
    }

    const skill = await Skill.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({ message: "Skill not found" });
    }

    res.json({ message: "Skill deleted", id });
  } catch (error) {
    handleError(res, error);
  }
};