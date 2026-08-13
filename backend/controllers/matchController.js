import pool from "../database/db.js";

export const getMatches = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `
            SELECT
                sr.id AS request_id,
                sr.skill_id,
                s.name AS skill_name,
                u.id AS provider_id,
                u.name AS provider_name,
                u.email AS provider_email,
                us.proficiency
            FROM skill_requests sr
            JOIN skills s
                ON sr.skill_id = s.id
            JOIN user_skills us
                ON sr.skill_id = us.skill_id
            JOIN users u
                ON us.user_id = u.id
            WHERE sr.user_id = $1
              AND us.user_id != $1
            ORDER BY s.name ASC
            `,
            [userId]
        );

        res.status(200).json({
            matches: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
export const createMatch = async (req, res) => {
    try {
        const requesterId = req.user.id;
        const { provider_id, skill_id } = req.body;

        if (!provider_id || !skill_id) {
            return res.status(400).json({
                message: "provider_id and skill_id are required"
            });
        }

        // Make sure the provider actually offers this skill
        const providerSkill = await pool.query(
            `SELECT id
             FROM user_skills
             WHERE user_id = $1
               AND skill_id = $2`,
            [provider_id, skill_id]
        );

        if (providerSkill.rows.length === 0) {
            return res.status(404).json({
                message: "Provider does not offer this skill"
            });
        }

        // Make sure the requester actually requested this skill
        const request = await pool.query(
            `SELECT id
             FROM skill_requests
             WHERE user_id = $1
               AND skill_id = $2`,
            [requesterId, skill_id]
        );

        if (request.rows.length === 0) {
            return res.status(404).json({
                message: "You have not requested this skill"
            });
        }

        // Create match
        const result = await pool.query(
            `INSERT INTO matches
             (requester_id, provider_id, skill_id, status)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [requesterId, provider_id, skill_id, "pending"]
        );

        res.status(201).json({
            message: "Match created successfully",
            match: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Match already exists"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};