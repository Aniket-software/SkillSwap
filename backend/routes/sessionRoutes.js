import express from "express";
import {
    createSession,
    getSessions,
    updateSessionStatus
} from "../controllers/sessionController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateUser, createSession);
router.get("/", authenticateUser, getSessions);

router.patch(
    "/:id/status",
    authenticateUser,
    updateSessionStatus
);
export default router;