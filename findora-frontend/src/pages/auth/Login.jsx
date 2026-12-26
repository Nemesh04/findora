
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    Sparkles,
    Search,
    KeyRound
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: ""
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = "Please enter a valid email address.";
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const getErrorMessage = (error) => {
        const data = error?.response?.data;

        if (typeof data?.message === "string") {
            return data.message;
        }

        if (typeof data?.detail === "string") {
            return data.detail;
        }

        if (typeof data?.error === "string") {
            return data.error;
        }

        if (data?.errors && typeof data.errors === "object") {
            const firstError = Object.values(data.errors).flat()[0];

            if (typeof firstError === "string") {
                return firstError;
            }
        }

        if (error?.code === "ERR_NETWORK") {
            return "Cannot connect to Findora server. Check your backend.";
        }

        return "Login failed. Please check your email and password.";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log("LOGIN BUTTON CLICKED");

        if (loading) return;

        if (!validateForm()) {
            console.log("LOGIN VALIDATION FAILED");
            return;
        }

        setLoading(true);

        console.log("LOGIN API REQUEST STARTED");

        try {
            const result = await login({
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            console.log("LOGIN API SUCCESS:", {
                user: result?.user,
                accessTokenReceived: Boolean(result?.access),
                refreshTokenReceived: Boolean(result?.refresh)
            });

            toast.success("Welcome back to Findora!");

            const destination =
                location.state?.from?.pathname || "/dashboard";

            navigate(destination, { replace: true });

        } catch (error) {
            console.error("LOGIN FAILED:", error);
            console.error("LOGIN RESPONSE:", error?.response?.data);
            console.error("LOGIN STATUS:", error?.response?.status);

            toast.error(getErrorMessage(error));

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-background">
                <div className="login-orb login-orb-one"></div>
                <div className="login-orb login-orb-two"></div>
                <div className="login-orb login-orb-three"></div>
                <div className="login-grid"></div>
            </div>

            <Link to="/" className="login-brand">
                <span className="login-brand-icon">
                    <Search size={23} />
                </span>
                <span>
                    Find<span>ora</span>
                </span>
            </Link>

            {/* Back to Website */}
            <Link to="/" className="login-back-website">
                <ArrowLeft size={17} />
                <span>Back to Website</span>
            </Link>

            <div className="login-main">

                <motion.div
                    className="login-visual"
                    initial={{ opacity: 0, x: -35 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <div className="login-visual-content">

                        <div className="login-eyebrow">
                            <Sparkles size={15} />
                            SMARTER LOST & FOUND
                        </div>

                        <h1>
                            Every Lost Item
                            <br />
                            Deserves a
                            <br />
                            <span>Second Chance.</span>
                        </h1>

                        <p>
                            Sign in to Findora and let intelligent matching
                            bring lost belongings closer to their owners.
                        </p>

                        <div className="login-feature-list">

                            <div className="login-feature">
                                <span><Search size={18} /></span>
                                <div>
                                    <h4>Smart Item Matching</h4>
                                    <p>Discover possible matches faster.</p>
                                </div>
                            </div>

                            <div className="login-feature">
                                <span><ShieldCheck size={18} /></span>
                                <div>
                                    <h4>Secure Platform</h4>
                                    <p>Your account and reports stay protected.</p>
                                </div>
                            </div>

                            <div className="login-feature">
                                <span><KeyRound size={18} /></span>
                                <div>
                                    <h4>Easy Communication</h4>
                                    <p>Connect with people through Findora.</p>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="login-floating-card">
                        <div className="login-floating-icon">
                            <ShieldCheck size={21} />
                        </div>

                        <div>
                            <strong>Your journey starts here</strong>
                            <span>Reconnect with what matters.</span>
                        </div>

                        <span className="login-status-dot"></span>
                    </div>
                </motion.div>

                <motion.div
                    className="login-form-wrapper"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                >
                    <div className="login-card">

                        <div className="login-card-heading">

                            <div className="login-card-icon">
                                <Lock size={23} />
                            </div>

                            <span className="login-welcome">
                                WELCOME BACK
                            </span>

                            <h2>Sign in to your account</h2>

                            <p>
                                Enter your details to continue your Findora journey.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit} noValidate>

                            <div className="login-field">

                                <label htmlFor="login-email">
                                    Email Address
                                </label>

                                <div className={`login-input-box ${errors.email ? "input-error" : ""}`}>

                                    <Mail size={18} />

                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        disabled={loading}
                                    />

                                </div>

                                {errors.email && (
                                    <span className="login-error">
                                        {errors.email}
                                    </span>
                                )}

                            </div>

                            <div className="login-field">

                                <div className="login-label-row">
                                    <label htmlFor="login-password">
                                        Password
                                    </label>
                                </div>

                                <div className={`login-input-box ${errors.password ? "input-error" : ""}`}>

                                    <Lock size={18} />

                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        disabled={loading}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>

                                </div>

                                {errors.password && (
                                    <span className="login-error">
                                        {errors.password}
                                    </span>
                                )}

                            </div>

                            <button
                                type="submit"
                                className="login-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="login-btn-spinner"></span>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={19} />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="login-divider">
                            <span></span>
                            <p>NEW TO FINDORA?</p>
                            <span></span>
                        </div>

                        <Link to="/register" className="login-register-btn">
                            Create an Account
                            <ArrowRight size={17} />
                        </Link>

                        <div className="login-security-note">
                            <ShieldCheck size={15} />
                            <span>Secure authentication powered by Findora</span>
                        </div>

                    </div>

                    <p className="login-bottom-text">
                        By continuing, you agree to use Findora responsibly.
                    </p>

                </motion.div>

            </div>

            <div className="login-footer">
                © {new Date().getFullYear()} Findora. All rights reserved.
            </div>

        </div>
    );
}

export default Login;
