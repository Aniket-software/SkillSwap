import { useEffect, useState } from "react";

function Dashboard() {
    const [user, setUser] = useState(null);
    const [goals, setGoals] = useState([]);
    const [skills, setSkills] = useState([]);

    const [skillId, setSkillId] = useState("");
    const [goal, setGoal] = useState("");

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    const fetchDashboard = async () => {
        try {
            const headers = {
                Authorization: `Bearer ${token}`
            };

            const [
                profileResponse,
                goalsResponse,
                skillsResponse
            ] = await Promise.all([
                fetch(
                    "http://localhost:5000/api/auth/profile",
                    { headers }
                ),
                fetch(
                    "http://localhost:5000/api/learning-goals",
                    { headers }
                ),
                fetch(
                    "http://localhost:5000/api/skills",
                    { headers }
                )
            ]);

            const profileData =
                await profileResponse.json();

            const goalsData =
                await goalsResponse.json();

            const skillsData =
                await skillsResponse.json();

            if (!profileResponse.ok) {
                setMessage(
                    profileData.message ||
                    "Unable to load dashboard."
                );
                return;
            }

            setUser(profileData.user);
            setGoals(
                goalsData.learningGoals || []
            );
            setSkills(
                skillsData.skills || []
            );

        } catch (error) {
            console.error(error);
            setMessage(
                "Unable to connect to server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleAddGoal = async (event) => {
        event.preventDefault();

        if (!skillId || !goal.trim()) {
            setMessage(
                "Please select a skill and describe your goal."
            );
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/learning-goals",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        skill_id: Number(skillId),
                        goal: goal.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message ||
                    "Unable to create learning goal."
                );
                return;
            }

            setMessage(
                "Learning goal added successfully."
            );

            setSkillId("");
            setGoal("");

            fetchDashboard();

        } catch (error) {
            console.error(error);
            setMessage(
                "Unable to connect to server."
            );
        }
    };

    if (loading) {
        return (
            <main className="dashboard-page">
                <p className="empty-state">
                    Loading dashboard...
                </p>
            </main>
        );
    }

    return (
        <main className="dashboard-page">

            <section className="dashboard-header">

                <div>
                    <p className="eyebrow">
                        YOUR SPACE
                    </p>

                    <h1>
                        Good to see you,{" "}
                        {user?.name}.
                    </h1>

                    <p>
                        Keep learning, keep sharing,
                        keep moving forward.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() =>
                        document
                            .getElementById("goal-form")
                            ?.scrollIntoView({
                                behavior: "smooth"
                            })
                    }
                >
                    Add learning goal
                </button>

            </section>

            {message && (
                <p className="form-message">
                    {message}
                </p>
            )}

            <section className="dashboard-stats">

                <div className="dashboard-stat">
                    <span>
                        LEARNING GOALS
                    </span>

                    <strong>
                        {goals.length}
                    </strong>

                    <p>
                        active goals
                    </p>
                </div>

                <div className="dashboard-stat">
                    <span>
                        SKILLS AVAILABLE
                    </span>

                    <strong>
                        {skills.length}
                    </strong>

                    <p>
                        skills to explore
                    </p>
                </div>

            </section>

            <section
                className="goal-form-section"
                id="goal-form"
            >

                <div>
                    <p className="eyebrow">
                        NEW GOAL
                    </p>

                    <h2>
                        What do you want to learn?
                    </h2>

                    <p>
                        Create a goal and start building
                        your learning path.
                    </p>
                </div>

                <form onSubmit={handleAddGoal}>

                    <div className="form-field">

                        <label>
                            Skill
                        </label>

                        <select
                            value={skillId}
                            onChange={(event) =>
                                setSkillId(
                                    event.target.value
                                )
                            }
                        >
                            <option value="">
                                Choose a skill
                            </option>

                            {skills.map((skill) => (
                                <option
                                    key={skill.id}
                                    value={skill.id}
                                >
                                    {skill.name}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div className="form-field">

                        <label>
                            Your goal
                        </label>

                        <textarea
                            rows="4"
                            value={goal}
                            onChange={(event) =>
                                setGoal(
                                    event.target.value
                                )
                            }
                            placeholder="Example: Build a full-stack React application."
                        />

                    </div>

                    <button
                        type="submit"
                        className="primary-button"
                    >
                        Create goal
                    </button>

                </form>

            </section>

            <section className="goals-section">

                <p className="eyebrow">
                    YOUR GOALS
                </p>

                <h2>
                    Learning in progress
                </h2>

                {goals.length === 0 ? (
                    <p className="empty-state">
                        You haven't created a learning
                        goal yet.
                    </p>
                ) : (
                    <div className="goals-list">

                        {goals.map((item) => (
                            <div
                                className="goal-card"
                                key={item.id}
                            >

                                <div>
                                    <span>
                                        {item.skill_name}
                                    </span>

                                    <h3>
                                        {item.goal}
                                    </h3>
                                </div>

                                <strong>
                                    {item.progress || 0}%
                                </strong>

                            </div>
                        ))}

                    </div>
                )}

            </section>

        </main>
    );
}

export default Dashboard;