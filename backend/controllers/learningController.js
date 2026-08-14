import pool from "../database/db.js";

export const createLearningGoal = async (req, res) => {
    try {
        const userId = req.user.id;
        const { skill_id, goal } = req.body;

        if (!skill_id || !goal) {
            return res.status(400).json({
                message: "skill_id and goal are required"
            });
        }

        const skill = await pool.query(
            "SELECT id, name FROM skills WHERE id = $1",
            [skill_id]
        );

        if (skill.rows.length === 0) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO learning_goals
             (user_id, skill_id, goal, progress)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, skill_id, goal, 0]
        );

        res.status(201).json({
            message: "Learning goal created successfully",
            learningGoal: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


export const getLearningGoals = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                lg.id,
                lg.goal,
                lg.progress,
                lg.created_at,
                s.id AS skill_id,
                s.name AS skill_name
             FROM learning_goals lg
             JOIN skills s ON lg.skill_id = s.id
             WHERE lg.user_id = $1
             ORDER BY lg.created_at DESC`,
            [userId]
        );

        res.status(200).json({
            learningGoals: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


export const updateLearningProgress = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { progress } = req.body;

        if (progress === undefined || progress < 0 || progress > 100) {
            return res.status(400).json({
                message: "Progress must be between 0 and 100"
            });
        }

        const result = await pool.query(
            `UPDATE learning_goals
             SET progress = $1
             WHERE id = $2
               AND user_id = $3
             RETURNING *`,
            [progress, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Learning goal not found"
            });
        }

        res.status(200).json({
            message: "Learning progress updated",
            learningGoal: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};