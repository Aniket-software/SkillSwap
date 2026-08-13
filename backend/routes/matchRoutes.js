import express from "express";

import {
    getMatches,
    createMatch
} from "../controllers/matchController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticateUser, getMatches);

router.post("/", authenticateUser, createMatch);

export default router;