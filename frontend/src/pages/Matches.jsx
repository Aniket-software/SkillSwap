import { useEffect, useState } from "react";

function Matches() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [scheduledAt, setScheduledAt] = useState("");

    useEffect(() => {
        const fetchMatches = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please login first.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    "http://localhost:5000/api/matches",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setMessage(
                        data.message || "Unable to load matches."
                    );
                    return;
                }

                setMatches(data.matches || []);

            } catch (error) {
                console.error(error);
                setMessage("Unable to connect to server.");
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, []);

    const handleConnect = (match) => {
        setSelectedMatch(match);
        setMessage("");
    };

    const handleBookSession = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login first.");
            return;
        }

        if (!scheduledAt) {
            setMessage("Please select a date and time.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/sessions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        match_id: selectedMatch.match_id,
                        scheduled_at: scheduledAt
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to book session."
                );
                return;
            }

            setMessage("Session booked successfully.");

            setSelectedMatch(null);
            setScheduledAt("");

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server.");
        }
    };

    return (
        <main className="matches-page">

            <section className="matches-header">
                <p className="eyebrow">YOUR MATCHES</p>

                <h1>
                    People who can help you learn.
                </h1>

                <p>
                    These matches are based on the skills you
                    want to learn and the skills others can teach.
                </p>
            </section>

            {loading && (
                <p className="empty-state">
                    Finding your matches...
                </p>
            )}

            {message && (
                <p className="form-message">
                    {message}
                </p>
            )}

            {!loading &&
                matches.length === 0 &&
                !message && (
                    <p className="empty-state">
                        No matches found yet.
                    </p>
                )}

            <section className="matches-list">

                {matches.map((match) => (
                    <div
                        className="match-card"
                        key={match.request_id}
                    >

                        <div className="match-skill">
                            <span>SKILL</span>

                            <h2>
                                {match.skill_name}
                            </h2>
                        </div>

                        <div className="match-person">

                            <div className="avatar">
                                {match.provider_name
                                    ?.charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div>
                                <span>CAN TEACH YOU</span>

                                <h3>
                                    {match.provider_name}
                                </h3>

                                <p>
                                    {match.provider_email}
                                </p>
                            </div>

                        </div>

                        <div className="match-level">
                            <span>PROFICIENCY</span>

                            <strong>
                                {match.proficiency}
                            </strong>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() =>
                                handleConnect(match)
                            }
                        >
                            Connect
                        </button>

                    </div>
                ))}

            </section>

            {selectedMatch && (
                <div className="booking-panel">

                    <div>
                        <p className="eyebrow">
                            BOOK A SESSION
                        </p>

                        <h2>
                            React with{" "}
                            {selectedMatch.provider_name}
                        </h2>

                        <p>
                            Choose when you'd like to
                            have your learning session.
                        </p>
                    </div>

                    <form onSubmit={handleBookSession}>

                        <div className="form-field">
                            <label>
                                Date and time
                            </label>

                            <input
                                type="datetime-local"
                                value={scheduledAt}
                                onChange={(event) =>
                                    setScheduledAt(
                                        event.target.value
                                    )
                                }
                                required
                            />
                        </div>

                        <div className="booking-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                Book session
                            </button>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => {
                                    setSelectedMatch(null);
                                    setScheduledAt("");
                                }}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>
            )}

        </main>
    );
}

export default Matches;