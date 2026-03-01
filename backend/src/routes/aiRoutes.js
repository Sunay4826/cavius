import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { suggestTasks } from "../controllers/aiController.js";

const router = Router();

router.post(
  "/suggest-tasks",
  protect,
  [body("context").optional().isString().withMessage("Context must be a string")],
  validate,
  suggestTasks
);

export default router;
