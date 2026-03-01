import mongoose from "mongoose";
import { Task } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.body,
    owner: req.user._id
  });

  res.status(201).json({ message: "Task created", task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task id");
  }

  const task = await Task.findOneAndUpdate({ _id: id, owner: req.user._id }, req.body, {
    new: true,
    runValidators: true
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.json({ message: "Task updated", task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task id");
  }

  const task = await Task.findOneAndDelete({ _id: id, owner: req.user._id });
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.json({ message: "Task deleted" });
});
