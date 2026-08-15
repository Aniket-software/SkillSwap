import { useState } from "react";
import {
    Link,
    useNavigate
} from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("token")
    );

    const handleLogout = () => {
        localStorage.removeItem("token");

        setIsLoggedIn(false);

        navigate("/login");
    };

    return (
        <nav className="navbar">

            <Link
                to="/"
                className="navbar-logo"
            >
                SkillSwap
            </Link>

            <div className="navbar-links">

                <Link to="/skills">
                    Explore Skills
                </Link>

                {isLoggedIn && (
                    <>
                        <Link to="/matches">
                            Matches
                        </Link>

                        <Link to="/sessions">
                            Sessions
                        </Link>

                        <Link to="/profile">
                            Profile
                        </Link>
                    </>
                )}

            </div>

            <div className="navbar-auth">

                {isLoggedIn ? (
                    <button
                        className="login-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                ) : (
                    <>
                        <Link
                            to="/login"
                            className="login-button"
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="register-nav-button"
                        >
                            Register
                        </Link>
                    </>
                )}

            </div>

        </nav>
    );
}

export default Navbar;