
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
    UserRound,
    Phone,
    CheckCircle2,
    KeyRound
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import "./Register.css";

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        password: "",
        confirm_password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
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

        if (!formData.first_name.trim()) {
            newErrors.first_name = "First name is required.";
        }

        if (!formData.last_name.trim()) {
            newErrors.last_name = "Last name is required.";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = "Please enter a valid email address.";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required.";
        } else if (!/^\d{10}$/.test(formData.phone.trim())) {
            newErrors.phone = "Enter a valid 10-digit phone number.";
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must contain at least 8 characters.";
        }

        if (!formData.confirm_password) {
            newErrors.confirm_password = "Please confirm your password.";
        } else if (formData.password !== formData.confirm_password) {
            newErrors.confirm_password = "Passwords do not match.";
        }

        if (!acceptTerms) {
            newErrors.terms = "Please accept the terms to continue.";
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

        if (data && typeof data === "object") {
            const firstError = Object.values(data).flat()[0];

            if (typeof firstError === "string") {
                return firstError;
            }
        }

        if (error?.code === "ERR_NETWORK") {
            return "Cannot connect to Findora server. Check your backend.";
        }

        return "Registration failed. Please try again.";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!validateForm()) return;

        setLoading(true);

        try {
            await register({
                first_name: formData.first_name.trim(),
                last_name: formData.last_name.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim(),
                password: formData.password,
                confirm_password: formData.confirm_password
            });

            toast.success("Account created successfully!");

            navigate("/login", {
                replace: true,
                state: { registered: true }
            });

        } catch (error) {
            console.error("REGISTER FAILED:", error);
            console.error("REGISTER RESPONSE:", error?.response?.data);

            toast.error(getErrorMessage(error));

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            {/* Background */}
            <div className="register-background">
                <div className="register-orb register-orb-one"></div>
                <div className="register-orb register-orb-two"></div>
                <div className="register-orb register-orb-three"></div>
                <div className="register-grid"></div>
            </div>

            {/* Brand */}
            <Link to="/" className="register-brand">
                <span className="register-brand-icon">
                    <Search size={23} />
                </span>

                <span>
                    Find<span>ora</span>
                </span>
            </Link>

            {/* Back to Website */}
            <Link to="/" className="register-back-website">
                <ArrowLeft size={17} />
                <span>Back to Website</span>
            </Link>

            <div className="register-main">

                {/* Left Visual Section */}
                <motion.div
                    className="register-visual"
                    initial={{ opacity: 0, x: -35 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <div className="register-visual-content">

                        <div className="register-eyebrow">
                            <Sparkles size={15} />
                            JOIN THE FINDORA COMMUNITY
                        </div>

                        <h1>
                            Be Part of
                            <br />
                            Something
                            <br />
                            <span>Meaningful.</span>
                        </h1>

                        <p>
                            Create your Findora account and become part of
                            a smarter community that helps lost belongings
                            find their way home.
                        </p>

                        <div className="register-feature-list">

                            <div className="register-feature">
                                <span>
                                    <Search size={18} />
                                </span>

                                <div>
                                    <h4>Find Lost Belongings</h4>
                                    <p>Discover items through intelligent matching.</p>
                                </div>
                            </div>

                            <div className="register-feature">
                                <span>
                                    <ShieldCheck size={18} />
                                </span>

                                <div>
                                    <h4>Safe & Secure</h4>
                                    <p>Your account and information stay protected.</p>
                                </div>
                            </div>

                            <div className="register-feature">
                                <span>
                                    <KeyRound size={18} />
                                </span>

                                <div>
                                    <h4>Connect & Reconnect</h4>
                                    <p>Communicate with people through Findora.</p>
                                </div>
                            </div>

                        </div>
                    </div>

                   
                </motion.div>

                {/* Registration Form */}
                <motion.div
                    className="register-form-wrapper"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                >
                    <div className="register-card">

                        <div className="register-card-heading">

                            <div className="register-card-icon">
                                <UserRound size={23} />
                            </div>

                            <span className="register-welcome">
                                GET STARTED TODAY
                            </span>

                            <h2>Create your account</h2>

                            <p>
                                Enter your details to join the Findora community.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit} noValidate>

                            {/* Name Fields */}
                            <div className="register-name-grid">

                                <div className="register-field">

                                    <label htmlFor="register-first-name">
                                        First Name
                                    </label>

                                    <div className={`register-input-box ${errors.first_name ? "input-error" : ""}`}>
                                        <UserRound size={17} />

                                        <input
                                            id="register-first-name"
                                            type="text"
                                            name="first_name"
                                            placeholder="First name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            autoComplete="given-name"
                                            disabled={loading}
                                        />
                                    </div>

                                    {errors.first_name && (
                                        <span className="register-error">
                                            {errors.first_name}
                                        </span>
                                    )}

                                </div>

                                <div className="register-field">

                                    <label htmlFor="register-last-name">
                                        Last Name
                                    </label>

                                    <div className={`register-input-box ${errors.last_name ? "input-error" : ""}`}>
                                        <UserRound size={17} />

                                        <input
                                            id="register-last-name"
                                            type="text"
                                            name="last_name"
                                            placeholder="Last name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            autoComplete="family-name"
                                            disabled={loading}
                                        />
                                    </div>

                                    {errors.last_name && (
                                        <span className="register-error">
                                            {errors.last_name}
                                        </span>
                                    )}

                                </div>

                            </div>

                            {/* Email */}
                            <div className="register-field">

                                <label htmlFor="register-email">
                                    Email Address
                                </label>

                                <div className={`register-input-box ${errors.email ? "input-error" : ""}`}>
                                    <Mail size={18} />

                                    <input
                                        id="register-email"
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
                                    <span className="register-error">
                                        {errors.email}
                                    </span>
                                )}

                            </div>

                            {/* Phone */}
                            <div className="register-field">

                                <label htmlFor="register-phone">
                                    Phone Number
                                </label>

                                <div className={`register-input-box ${errors.phone ? "input-error" : ""}`}>
                                    <Phone size={18} />

                                    <input
                                        id="register-phone"
                                        type="tel"
                                        name="phone"
                                        placeholder="Enter 10-digit phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        autoComplete="tel"
                                        maxLength={10}
                                        disabled={loading}
                                    />
                                </div>

                                {errors.phone && (
                                    <span className="register-error">
                                        {errors.phone}
                                    </span>
                                )}

                            </div>

                            {/* Password */}
                            <div className="register-field">

                                <label htmlFor="register-password">
                                    Password
                                </label>

                                <div className={`register-input-box ${errors.password ? "input-error" : ""}`}>
                                    <Lock size={18} />

                                    <input
                                        id="register-password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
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
                                    <span className="register-error">
                                        {errors.password}
                                    </span>
                                )}

                            </div>

                            {/* Confirm Password */}
                            <div className="register-field">

                                <label htmlFor="register-confirm-password">
                                    Confirm Password
                                </label>

                                <div className={`register-input-box ${errors.confirm_password ? "input-error" : ""}`}>
                                    <Lock size={18} />

                                    <input
                                        id="register-confirm-password"
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirm_password"
                                        placeholder="Confirm your password"
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                        disabled={loading}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>

                                {errors.confirm_password && (
                                    <span className="register-error">
                                        {errors.confirm_password}
                                    </span>
                                )}

                            </div>

                            {/* Terms */}
                            <div className="register-terms">

                                <label className="register-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={acceptTerms}
                                        onChange={(e) => {
                                            setAcceptTerms(e.target.checked);
                                            setErrors((prev) => ({
                                                ...prev,
                                                terms: ""
                                            }));
                                        }}
                                        disabled={loading}
                                    />

                                    <span>
                                        I agree to use Findora responsibly and accept
                                        the platform's terms.
                                    </span>
                                </label>

                                {errors.terms && (
                                    <span className="register-error">
                                        {errors.terms}
                                    </span>
                                )}

                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                className="register-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="register-btn-spinner"></span>
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight size={19} />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* Login Link */}
                        <div className="register-divider">
                            <span></span>
                            <p>ALREADY HAVE AN ACCOUNT?</p>
                            <span></span>
                        </div>

                        <Link to="/login" className="register-login-btn">
                            Sign In to Findora
                            <ArrowRight size={17} />
                        </Link>

                        <div className="register-security-note">
                            <ShieldCheck size={15} />
                            <span>Secure authentication powered by Findora</span>
                        </div>

                    </div>

                    <p className="register-bottom-text">
                        Your journey towards reconnecting starts with one account.
                    </p>

                </motion.div>

            </div>

            <div className="register-footer">
                © {new Date().getFullYear()} Findora. All rights reserved.
            </div>

        </div>
    );
}

export default Register;
