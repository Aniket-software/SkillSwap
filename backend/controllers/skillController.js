import pool from "../database/db.js";

// Get all skills
export const getSkills = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM skills ORDER BY name ASC"
        );

        res.status(200).json({
            skills: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Create a new skill
export const createSkill = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Skill name is required"
            });
        }

        const result = await pool.query(
            `INSERT INTO skills (name, description)
             VALUES ($1, $2)
             RETURNING *`,
            [name, description || null]
        );

        res.status(201).json({
            message: "Skill created successfully",
            skill: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        // Duplicate skill
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Skill already exists"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};

export const offerSkill = async (req, res) => {
    try {
        const userId = req.user.id;
        const { skill_id, proficiency } = req.body;

        if (!skill_id || !proficiency) {
            return res.status(400).json({
                message: "skill_id and proficiency are required"
            });
        }

        // Check that the skill exists
        const skill = await pool.query(
            "SELECT id, name FROM skills WHERE id = $1",
            [skill_id]
        );

        if (skill.rows.length === 0) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        // Check if user already offers this skill
        const existingSkill = await pool.query(
            `SELECT id
             FROM user_skills
             WHERE user_id = $1
             AND skill_id = $2`,
            [userId, skill_id]
        );

        if (existingSkill.rows.length > 0) {
            return res.status(409).json({
                message: "You already offer this skill."
            });
        }

        // Add skill to user's offered skills
        const result = await pool.query(
            `INSERT INTO user_skills
             (user_id, skill_id, proficiency)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, skill_id, proficiency]
        );

        res.status(201).json({
            message: "Skill offered successfully",
            userSkill: result.rows[0]
        });

    } catch (error) {
        console.error("offerSkill error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};  
export const requestSkill = async (req, res) => {
    try {
        const userId = req.user.id;
        const { skill_id, description } = req.body;

        if (!skill_id) {
            return res.status(400).json({
                message: "skill_id is required"
            });
        }

        // Check that the skill exists
        const skill = await pool.query(
            "SELECT id, name FROM skills WHERE id = $1",
            [skill_id]
        );

        if (skill.rows.length === 0) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        // Check if user already requested this skill
        const existingRequest = await pool.query(
            `SELECT id
             FROM skill_requests
             WHERE user_id = $1
             AND skill_id = $2`,
            [userId, skill_id]
        );

        if (existingRequest.rows.length > 0) {
            return res.status(409).json({
                message: "You already requested this skill."
            });
        }

        // Create skill request
        const result = await pool.query(
            `INSERT INTO skill_requests
             (user_id, skill_id, description)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, skill_id, description || null]
        );

        res.status(201).json({
            message: "Skill requested successfully",
            request: result.rows[0]
        });

    } catch (error) {
        console.error("requestSkill error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};