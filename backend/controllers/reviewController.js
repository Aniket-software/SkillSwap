import pool from "../database/db.js";

export const createReview = async (req, res) => {
    try {
        const reviewerId = req.user.id;
        const { session_id, reviewee_id, rating, comment } = req.body;

        if (!session_id || !reviewee_id || !rating) {
            return res.status(400).json({
                message: "session_id, reviewee_id and rating are required"
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        // Check completed session and participants
        const session = await pool.query(
            `SELECT m.requester_id, m.provider_id
             FROM sessions s
             JOIN matches m ON s.match_id = m.id
             WHERE s.id = $1
               AND s.status = 'completed'
               AND (m.requester_id = $2 OR m.provider_id = $2)`,
            [session_id, reviewerId]
        );

        if (session.rows.length === 0) {
            return res.status(404).json({
                message: "Completed session not found"
            });
        }

        const { requester_id, provider_id } = session.rows[0];

        // Make sure reviewer is reviewing the other participant
        if (
            reviewerId !== requester_id &&
            reviewerId !== provider_id
        ) {
            return res.status(403).json({
                message: "You are not part of this session"
            });
        }

        if (Number(reviewee_id) !== requester_id &&
            Number(reviewee_id) !== provider_id) {
            return res.status(400).json({
                message: "Invalid reviewee"
            });
        }

        if (Number(reviewee_id) === reviewerId) {
            return res.status(400).json({
                message: "You cannot review yourself"
            });
        }

        const result = await pool.query(
            `INSERT INTO reviews
             (session_id, reviewer_id, reviewee_id, rating, comment)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                session_id,
                reviewerId,
                reviewee_id,
                rating,
                comment || null
            ]
        );

        res.status(201).json({
            message: "Review created successfully",
            review: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "You already reviewed this session"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};