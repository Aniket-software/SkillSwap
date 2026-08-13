import express from "express";

import {
    registerUser,
    loginUser,
    getProfile
} from "../controllers/authController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/profile", authenticateUser, getProfile);

export default router;