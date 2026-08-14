import pool from "../database/db.js";

export const createSession = async (req, res) => {
    try {
        const userId = req.user.id;
        const { match_id, scheduled_at } = req.body;

        if (!match_id || !scheduled_at) {
            return res.status(400).json({
                message: "match_id and scheduled_at are required"
            });
        }

        // Check that the match exists and user is part of it
        const match = await pool.query(
            `SELECT *
             FROM matches
             WHERE id = $1
               AND (requester_id = $2 OR provider_id = $2)`,
            [match_id, userId]
        );

        if (match.rows.length === 0) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO sessions (match_id, scheduled_at, status)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [match_id, scheduled_at, "scheduled"]
        );

        res.status(201).json({
            message: "Session created successfully",
            session: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

export const getSessions = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                s.id,
                s.match_id,
                s.scheduled_at,
                s.duration_minutes,
                s.status,
                s.meeting_link,
                u.id AS other_user_id,
                u.name AS other_user_name,
                sk.name AS skill_name
             FROM sessions s
             JOIN matches m
                ON s.match_id = m.id
             JOIN skills sk
                ON m.skill_id = sk.id
             JOIN users u
                ON u.id = CASE
                    WHEN m.requester_id = $1 THEN m.provider_id
                    ELSE m.requester_id
                END
             WHERE m.requester_id = $1
                OR m.provider_id = $1
             ORDER BY s.scheduled_at ASC`,
            [userId]
        );

        res.status(200).json({
            sessions: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

export const updateSessionStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["scheduled", "completed", "cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid session status"
            });
        }

        const result = await pool.query(
            `UPDATE sessions s
             SET status = $1
             FROM matches m
             WHERE s.id = $2
               AND s.match_id = m.id
               AND (m.requester_id = $3 OR m.provider_id = $3)
             RETURNING s.*`,
            [status, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        res.status(200).json({
            message: "Session status updated",
            session: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};