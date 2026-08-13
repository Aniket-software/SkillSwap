import express from "express";

import {
    getSkills,
    createSkill,
    offerSkill,
    requestSkill
} from "../controllers/skillController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getSkills);

router.post("/", createSkill);

router.post("/offer", authenticateUser, offerSkill);
router.post("/request", authenticateUser, requestSkill);

export default router;