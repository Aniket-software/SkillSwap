import express from "express";

import {
    createLearningGoal,
    getLearningGoals,
    updateLearningProgress
} from "../controllers/learningController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateUser, createLearningGoal);

router.get("/", authenticateUser, getLearningGoals);

router.patch(
    "/:id",
    authenticateUser,
    updateLearningProgress
);

export default router;