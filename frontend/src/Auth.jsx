
import { useState } from "react";
import axios from "axios";
import "./Auth.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_BASE_URL}/api/auth`;

function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {
           if (isLogin) {
    const response = await axios.post(`${API}/login`, {
        email,
        password
    });

    setEmail("");
    setPassword("");

    onLogin(response.data);
} else {
                const response = await axios.post(`${API}/register`, {
                    name,
                    email,
                    password
                });

                setMessage(response.data.message);
                setIsLogin(true);
                setName("");
                setPassword("");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>FriggaCloud<span>.</span></h1>

                <p className="auth-subtitle">
                    Your personal productivity workspace
                </p>

                <h2>
                    {isLogin ? "Welcome Back!" : "Create Account"}
                </h2>

                <p className="auth-description">
                    {isLogin
                        ? "Login to continue to your workspace."
                        : "Register to get started with Frigga Cloud."}
                </p>

                {message && (
                    <div className="auth-success">{message}</div>
                )}

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <div className="auth-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>

                </form>

                <p className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError("");
                            setMessage("");
                        }}
                    >
                        {isLogin ? "Register" : "Login"}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Auth;
