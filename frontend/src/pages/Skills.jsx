import { useEffect, useState } from "react";

function Skills() {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/skills"
                );

                const data = await response.json();

                setSkills(data.skills || []);
            } catch (error) {
                console.error("Error fetching skills:", error);
                setMessage("Unable to load skills.");
            } finally {
                setLoading(false);
            }
        };

        fetchSkills();
    }, []);

    // LEARN THIS
    const handleLearn = async (skillId) => {
        const token = localStorage.getItem("token");

        console.log("Learn clicked");
        console.log("Skill ID:", skillId);
        console.log("Token exists:", !!token);

        if (!token) {
            setMessage("Please login first.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/skills/request",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        skill_id: skillId,
                        description: "I want to learn this skill."
                    })
                }
            );

            const data = await response.json();

            console.log("Status:", response.status);
            console.log("Response:", data);

            if (!response.ok) {
                setMessage(
                    data.message ||
                    "Unable to request skill."
                );
                return;
            }

            setMessage(
                "Skill added to your learning requests."
            );

        } catch (error) {
            console.error("Learn request error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    // I CAN TEACH THIS
    const handleOffer = async (skillId) => {
        const token = localStorage.getItem("token");

        console.log("Offer clicked");
        console.log("Skill ID:", skillId);
        console.log("Token exists:", !!token);

        if (!token) {
            setMessage("Please login first.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/skills/offer",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        skill_id: skillId,
                        proficiency: "Intermediate"
                    })
                }
            );

            const data = await response.json();

            console.log("Status:", response.status);
            console.log("Response:", data);

            if (!response.ok) {
                setMessage(
                    data.message ||
                    "Unable to offer skill."
                );
                return;
            }

            setMessage(
                "Skill added to your teaching skills."
            );

        } catch (error) {
            console.error("Offer request error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    return (
        <main className="skills-page">

            <section className="skills-header">

                <p className="eyebrow">
                    EXPLORE
                </p>

                <h1>
                    Find something worth learning.
                </h1>

                <p>
                    Browse skills that people in the community
                    are ready to share.
                </p>

            </section>

            {message && (
                <p className="form-message">
                    {message}
                </p>
            )}

            {loading ? (
                <p className="empty-state">
                    Loading skills...
                </p>
            ) : skills.length === 0 ? (
                <p className="empty-state">
                    No skills available yet.
                </p>
            ) : (
                <section className="skills-grid">

                    {skills.map((skill) => (

                        <div
                            className="skill-card"
                            key={skill.id}
                        >

                            <span>
                                SKILL
                            </span>

                            <h2>
                                {skill.name}
                            </h2>

                            <p>
                                {skill.description ||
                                    "Learn this skill from someone in the community."}
                            </p>

                            <div className="skill-actions">

                                <button
                                    className="primary-button"
                                    onClick={() =>
                                        handleLearn(skill.id)
                                    }
                                >
                                    Learn this
                                </button>

                                <button
                                    className="secondary-button"
                                    onClick={() =>
                                        handleOffer(skill.id)
                                    }
                                >
                                    I can teach this
                                </button>

                            </div>

                        </div>

                    ))}

                </section>
            )}

        </main>
    );
}

export default Skills;