import express from "express";

import { createReview } from "../controllers/reviewController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateUser, createReview);

export default router;