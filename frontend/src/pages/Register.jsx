import { useState } from "react";

function Register() {
    const [formData, setFormData] = useState({
        name: "",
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

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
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
                setMessage(data.message || "Registration failed");
                return;
            }

            setMessage("Account created successfully!");

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to server");
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-container">

                <div className="auth-intro">
                    <p className="eyebrow">JOIN SKILLSWAP</p>

                    <h1>
                        Learn something.
                        <br />
                        Share something.
                    </h1>

                    <p>
                        Create an account and connect with people
                        who can teach what you want to learn.
                    </p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>

                    <div className="form-field">
                        <label>Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Your name"
                            required
                        />
                    </div>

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
                            placeholder="Create a password"
                            required
                        />
                    </div>

                    <button className="auth-button" type="submit">
                        Create account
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

export default Register;