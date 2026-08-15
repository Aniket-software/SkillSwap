import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute.";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skills";
import Matches from "./pages/Matches";
import Sessions from "./pages/Sessions";
import Profile from "./pages/Profile";


function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>

    {/* Public pages */}

    <Route
        path="/"
        element={<Home />}
    />

    <Route
        path="/login"
        element={<Login />}
    />

    <Route
        path="/register"
        element={<Register />}
    />

    {/* Protected pages */}

    <Route
        path="/dashboard"
        element={
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        }
    />

    <Route
        path="/skills"
        element={
            <ProtectedRoute>
                <Skills />
            </ProtectedRoute>
        }
    />

    <Route
        path="/matches"
        element={
            <ProtectedRoute>
                <Matches />
            </ProtectedRoute>
        }
    />

    <Route
        path="/sessions"
        element={
            <ProtectedRoute>
                <Sessions />
            </ProtectedRoute>
        }
    />

    <Route
        path="/profile"
        element={
            <ProtectedRoute>
                <Profile />
            </ProtectedRoute>
        }
    />

</Routes>
        </BrowserRouter>
    );
}

function Home() {
    return (
        <main className="hero">
            <div className="hero-content">
                <p className="eyebrow">LEARN • SHARE • CONNECT</p>

                <h1>
                    Learn from people.
                    <br />
                    Share what you know.
                </h1>

                <p className="hero-description">
                    SkillSwap helps people teach what they know and find
                    others who can help them learn something new.
                </p>

                <div className="hero-actions">
                    <button className="primary-button">
                        Explore skills
                    </button>

                    <button className="secondary-button">
                        Offer a skill
                    </button>
                </div>
            </div>

            <div className="hero-side">
                <div className="skill-preview">
                    <span>Looking to learn</span>
                    <strong>React</strong>
                    <small>12 people can teach this</small>
                </div>

                <div className="skill-preview">
                    <span>You can teach</span>
                    <strong>Python</strong>
                    <small>8 people are looking for help</small>
                </div>
            </div>
        </main>
    );
}

export default App;