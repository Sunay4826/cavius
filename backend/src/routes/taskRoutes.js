import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createTask, deleteTask, getTasks, updateTask } from "../controllers/taskController.js";

const router = Router();

const taskValidation = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("status")
    .optional()
    .isIn(["todo", "in_progress", "done"])
    .withMessage("Status must be todo, in_progress, or done"),
  body("dueDate").optional({ values: "falsy" }).isISO8601().withMessage("dueDate must be ISO date")
];

router.use(protect);

router.get("/", getTasks);
router.post("/", [body("title").trim().notEmpty().withMessage("Title is required"), ...taskValidation], validate, createTask);
router.put("/:id", taskValidation, validate, updateTask);
router.delete("/:id", deleteTask);

export default router;
