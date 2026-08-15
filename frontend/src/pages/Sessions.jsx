import { useEffect, useState } from "react";

function Sessions() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const [reviewSession, setReviewSession] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const fetchSessions = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login first.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/sessions",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to load sessions."
                );
                return;
            }

            setSessions(data.sessions || []);

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const updateStatus = async (sessionId, status) => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/sessions/${sessionId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to update session."
                );
                return;
            }

            setMessage("Session status updated.");

            fetchSessions();

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server.");
        }
    };

    const submitReview = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/reviews",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        session_id: reviewSession.id,
                        reviewee_id: reviewSession.other_user_id,
                        rating: Number(rating),
                        comment
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to submit review."
                );
                return;
            }

            setMessage("Review submitted successfully.");

            setReviewSession(null);
            setRating(5);
            setComment("");

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server.");
        }
    };

    return (
        <main className="sessions-page">

            <section className="sessions-header">
                <p className="eyebrow">YOUR SESSIONS</p>

                <h1>
                    Time set aside to learn.
                </h1>

                <p>
                    Keep track of your upcoming and completed
                    learning sessions.
                </p>
            </section>

            {message && (
                <p className="form-message">
                    {message}
                </p>
            )}

            {loading ? (
                <p className="empty-state">
                    Loading sessions...
                </p>
            ) : sessions.length === 0 ? (
                <p className="empty-state">
                    You don't have any sessions yet.
                </p>
            ) : (
                <section className="sessions-list">

                    {sessions.map((session) => (
                        <article
                            className="session-card"
                            key={session.id}
                        >

                            <div className="session-main">

                                <span>
                                    {session.skill_name}
                                </span>

                                <h2>
                                    Session with{" "}
                                    {session.other_user_name}
                                </h2>

                                <p>
                                    {new Date(
                                        session.scheduled_at
                                    ).toLocaleString()}
                                </p>

                            </div>

                            <div className="session-info">

                                <strong>
                                    {session.duration_minutes} min
                                </strong>

                                <span
                                    className={`status status-${session.status}`}
                                >
                                    {session.status}
                                </span>

                            </div>

                            <div className="session-actions">

                                {session.status === "scheduled" && (
                                    <>
                                        <button
                                            className="primary-button"
                                            onClick={() =>
                                                updateStatus(
                                                    session.id,
                                                    "completed"
                                                )
                                            }
                                        >
                                            Mark completed
                                        </button>

                                        <button
                                            className="secondary-button"
                                            onClick={() =>
                                                updateStatus(
                                                    session.id,
                                                    "cancelled"
                                                )
                                            }
                                        >
                                            Cancel
                                        </button>
                                    </>
                                )}

                                {session.status === "completed" && (
                                    <button
                                        className="primary-button"
                                        onClick={() =>
                                            setReviewSession(session)
                                        }
                                    >
                                        Leave review
                                    </button>
                                )}

                            </div>

                        </article>
                    ))}

                </section>
            )}

            {reviewSession && (
                <section className="review-panel">

                    <p className="eyebrow">
                        YOUR FEEDBACK
                    </p>

                    <h2>
                        How was your session with{" "}
                        {reviewSession.other_user_name}?
                    </h2>

                    <form onSubmit={submitReview}>

                        <div className="rating-select">
                            <label>Rating</label>

                            <select
                                value={rating}
                                onChange={(event) =>
                                    setRating(event.target.value)
                                }
                            >
                                <option value="5">
                                    5 — Excellent
                                </option>

                                <option value="4">
                                    4 — Good
                                </option>

                                <option value="3">
                                    3 — Average
                                </option>

                                <option value="2">
                                    2 — Poor
                                </option>

                                <option value="1">
                                    1 — Very poor
                                </option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Comment</label>

                            <textarea
                                value={comment}
                                onChange={(event) =>
                                    setComment(event.target.value)
                                }
                                placeholder="How was your experience?"
                                rows="4"
                            />
                        </div>

                        <div className="session-actions">

                            <button
                                className="primary-button"
                                type="submit"
                            >
                                Submit review
                            </button>

                            <button
                                className="secondary-button"
                                type="button"
                                onClick={() =>
                                    setReviewSession(null)
                                }
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </section>
            )}

        </main>
    );
}

export default Sessions;