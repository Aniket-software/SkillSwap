import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed");
                return;
            }

            localStorage.setItem("token", data.token);

            navigate("/dashboard");

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server");
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-container">

                <div className="auth-intro">
                    <p className="eyebrow">WELCOME BACK</p>

                    <h1>
                        Continue
                        <br />
                        learning.
                    </h1>

                    <p>
                        Sign in to find people, manage your
                        sessions and keep track of your learning.
                    </p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>

                    <div className="form-field">
                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Your password"
                            required
                        />
                    </div>

                    <button
                        className="auth-button"
                        type="submit"
                    >
                        Sign in
                    </button>

                    {message && (
                        <p className="form-message">
                            {message}
                        </p>
                    )}

                </form>

            </div>
        </main>
    );
}

export default Login;