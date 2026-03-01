import { asyncHandler } from "../middleware/asyncHandler.js";
import { generateTaskSuggestions } from "../services/aiService.js";

export const suggestTasks = asyncHandler(async (req, res) => {
  const { context } = req.body;
  const result = await generateTaskSuggestions(context);

  res.json({
    message: "Suggestions generated",
    ...result
  });
});
