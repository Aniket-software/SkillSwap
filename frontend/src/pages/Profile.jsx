import { useEffect, useState } from "react";

function Profile() {
    const [user, setUser] = useState(null);
    const [skills, setSkills] = useState([]);
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please login first.");
                setLoading(false);
                return;
            }

            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [profileResponse, goalsResponse] =
                    await Promise.all([
                        fetch(
                            "http://localhost:5000/api/auth/profile",
                            { headers }
                        ),
                        fetch(
                            "http://localhost:5000/api/learning-goals",
                            { headers }
                        )
                    ]);

                const profileData =
                    await profileResponse.json();

                const goalsData =
                    await goalsResponse.json();

                if (!profileResponse.ok) {
                    setMessage(
                        profileData.message ||
                        "Unable to load profile."
                    );
                    return;
                }

                setUser(profileData.user);
                setGoals(
                    goalsData.learningGoals || []
                );

                // Get skills offered by this user
                const skillsResponse = await fetch(
                    "http://localhost:5000/api/skills",
                    { headers }
                );

                const skillsData =
                    await skillsResponse.json();

                if (skillsResponse.ok) {
                    setSkills(
                        skillsData.skills || []
                    );
                }

            } catch (error) {
                console.error(error);
                setMessage(
                    "Unable to connect to server."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <main className="profile-page">
                <p className="empty-state">
                    Loading profile...
                </p>
            </main>
        );
    }

    return (
        <main className="profile-page">

            {message && (
                <p className="form-message">
                    {message}
                </p>
            )}

            {user && (
                <>
                    <section className="profile-header">

                        <div className="profile-avatar">
                            {user.name
                                ?.charAt(0)
                                .toUpperCase()}
                        </div>

                        <div>
                            <p className="eyebrow">
                                PROFILE
                            </p>

                            <h1>{user.name}</h1>

                            <p>{user.email}</p>
                        </div>

                    </section>

                    <section className="profile-section">

                        <div className="section-heading">
                            <h2>Learning goals</h2>
                        </div>

                        {goals.length === 0 ? (
                            <p className="empty-state">
                                No learning goals yet.
                            </p>
                        ) : (
                            <div className="profile-list">

                                {goals.map((goal) => (
                                    <div
                                        className="profile-item"
                                        key={goal.id}
                                    >
                                        <div>
                                            <span>
                                                {goal.skill_name}
                                            </span>

                                            <h3>
                                                {goal.goal}
                                            </h3>
                                        </div>

                                        <strong>
                                            {goal.progress}%
                                        </strong>
                                    </div>
                                ))}

                            </div>
                        )}

                    </section>

                    <section className="profile-section">

                        <div className="section-heading">
                            <h2>Skills</h2>
                        </div>

                        {skills.length === 0 ? (
                            <p className="empty-state">
                                No skills found.
                            </p>
                        ) : (
                            <div className="profile-skills">

                                {skills.map((skill) => (
                                    <span
                                        className="profile-skill"
                                        key={skill.id}
                                    >
                                        {skill.name}
                                    </span>
                                ))}

                            </div>
                        )}

                    </section>
                </>
            )}

        </main>
    );
}

export default Profile;