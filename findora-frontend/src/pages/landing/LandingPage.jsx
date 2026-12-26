
import React from "react";
import {
    Search,
    ArrowRight,
    ShieldCheck,
    Zap,
    MapPin,
    Smartphone,
    Package,
    Laptop,
    Wallet,
    Watch,
    BriefcaseBusiness,
    KeyRound,
    Heart,
    BrainCircuit,
    CheckCircle2,
    UserRoundSearch,
    BellRing,
    Sparkles
} from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import Navbar from "./components/Navbar";
import "./LandingPage.css";

const categories = [
    { name: "Electronics", icon: Laptop, count: "Devices" },
    { name: "Mobile Phones", icon: Smartphone, count: "Smartphones" },
    { name: "Wallets", icon: Wallet, count: "Personal Items" },
    { name: "Watches", icon: Watch, count: "Accessories" },
    { name: "Bags", icon: BriefcaseBusiness, count: "Travel Items" },
    { name: "Keys", icon: KeyRound, count: "Essentials" },
];

const steps = [
    {
        number: "01",
        icon: Package,
        title: "Report Your Item",
        description: "Submit details and images of your lost or found belongings."
    },
    {
        number: "02",
        icon: BrainCircuit,
        title: "AI Finds Matches",
        description: "Our smart matching system searches for potentially matching reports."
    },
    {
        number: "03",
        icon: Heart,
        title: "Reconnect & Recover",
        description: "Connect with the other person and recover your belongings."
    }
];

const features = [
    {
        icon: BrainCircuit,
        title: "Smart Matching",
        description: "Intelligent matching based on item descriptions, categories, locations and dates."
    },
    {
        icon: ShieldCheck,
        title: "Secure Platform",
        description: "Controlled access and protected conversations help keep your information safe."
    },
    {
        icon: MapPin,
        title: "Location Based",
        description: "Find possible matches using reported locations and nearby areas."
    },
    {
        icon: BellRing,
        title: "Instant Notifications",
        description: "Stay updated when someone finds a potential match for your lost item."
    }
];

const LandingPage = () => {
    return (
        <div className="landing-page">

            <Navbar />

            {/* HERO SECTION */}
            <section className="hero-section" id="home">
                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="landing-container hero-container">

                    <motion.div
                        className="hero-content"
                        initial={{ opacity: 0, y: 35 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="hero-badge">
                            <Sparkles size={15} />
                            AI-POWERED LOST & FOUND PLATFORM
                        </div>

                        <h1>
                            Lost Something?
                            <br />
                            <span>Let's Find It.</span>
                        </h1>

                        <p className="hero-description">
                            Lost something valuable or found an item?
                            Findora connects people through intelligent
                            matching technology to bring belongings
                            back home.
                        </p>

                        <div className="hero-buttons">
                            <Link to="/register" className="hero-primary-btn">
                                Report an Item <ArrowRight size={18} />
                            </Link>

                            <a href="#how-it-works" className="hero-secondary-btn">
                                Explore Platform
                            </a>
                        </div>

                        <div className="hero-trust">
                            <div className="trust-icon">
                                <ShieldCheck size={18} />
                            </div>
                            <span>Smart Matching</span>
                            <span className="trust-dot">•</span>
                            <span>Secure Communication</span>
                        </div>
                    </motion.div>

                    {/* HERO VISUAL */}
                    <motion.div
                        className="hero-visual"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                    >
                        <div className="hero-orbit orbit-one"></div>
                        <div className="hero-orbit orbit-two"></div>

                        <div className="hero-main-card glass-card">
                            <div className="hero-card-top">
                                <div>
                                    <span className="card-label">SMART MATCHING</span>
                                    <h3>Possible Match Found!</h3>
                                </div>
                                <span className="match-status">
                                    <span></span> Active
                                </span>
                            </div>

                            <div className="match-items">
                                <div className="match-item">
                                    <div className="match-item-icon lost-icon">
                                        <Wallet size={28} />
                                    </div>
                                    <div>
                                        <span>LOST ITEM</span>
                                        <h4>Black Wallet</h4>
                                        <small>Railway Station</small>
                                    </div>
                                </div>

                                <div className="match-connection">
                                    <div></div>
                                    <span><Sparkles size={17} /></span>
                                    <div></div>
                                </div>

                                <div className="match-item">
                                    <div className="match-item-icon found-icon">
                                        <Wallet size={28} />
                                    </div>
                                    <div>
                                        <span>FOUND ITEM</span>
                                        <h4>Black Leather Wallet</h4>
                                        <small>Near Railway Station</small>
                                    </div>
                                </div>
                            </div>

                            <div className="match-score">
                                <div className="score-info">
                                    <span>Match Compatibility</span>
                                    <strong>92%</strong>
                                </div>
                                <div className="score-track">
                                    <div></div>
                                </div>
                            </div>

                            <div className="match-footer">
                                <CheckCircle2 size={17} />
                                Potential match detected
                            </div>
                        </div>

                        <div className="floating-card floating-card-top">
                            <Zap size={19} />
                            <div>
                                <strong>Smart AI</strong>
                                <span>Matching Engine</span>
                            </div>
                        </div>

                        <div className="floating-card floating-card-bottom">
                            <MapPin size={19} />
                            <div>
                                <strong>Location Based</strong>
                                <span>Nearby discovery</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* SEARCH */}
                <div className="landing-container">
                    <div className="hero-search-box">
                        <div className="search-heading">
                            <Search size={19} />
                            <span>Looking for something?</span>
                        </div>

                        <form
                            className="hero-search-form"
                            onSubmit={(e) => {
                                e.preventDefault();
                                window.location.href = "/login";
                            }}
                        >
                            <input
                                type="text"
                                placeholder="Search lost or found items..."
                                aria-label="Search items"
                            />

                            <select aria-label="Select category">
                                <option value="">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category.name} value={category.name}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            <button type="submit">
                                <Search size={18} />
                                Search Items
                            </button>
                        </form>

                        <p>Search access will be available after signing in.</p>
                    </div>
                </div>
            </section>

            {/* STATISTICS */}
            <section className="stats-section">
                <div className="landing-container stats-grid">
                    <div className="stat-item">
                        <h2>Smart</h2>
                        <p>Matching Technology</p>
                    </div>
                    <div className="stat-item">
                        <h2>Secure</h2>
                        <p>Private Communication</p>
                    </div>
                    <div className="stat-item">
                        <h2>Global</h2>
                        <p>Accessible Platform</p>
                    </div>
                    <div className="stat-item">
                        <h2>24/7</h2>
                        <p>Platform Availability</p>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="landing-section workflow-section" id="how-it-works">
                <div className="landing-container">
                    <div className="section-heading">
                        <span className="section-eyebrow">SIMPLE PROCESS</span>
                        <h2>How <span>Findora</span> Works</h2>
                        <p>
                            Recovering lost belongings should not be complicated.
                            Our simple process makes it easier.
                        </p>
                    </div>

                    <div className="workflow-grid">
                        {steps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <motion.div
                                    className="workflow-card glass-card"
                                    key={step.number}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.15 }}
                                >
                                    <div className="workflow-number">{step.number}</div>
                                    <div className="workflow-icon">
                                        <Icon size={28} />
                                    </div>
                                    <h3>{step.title}</h3>
                                    <p>{step.description}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CATEGORIES */}
            <section className="landing-section categories-section" id="categories">
                <div className="landing-container">
                    <div className="section-heading">
                        <span className="section-eyebrow">EXPLORE ITEMS</span>
                        <h2>Browse Popular <span>Categories</span></h2>
                        <p>Explore different types of lost and found belongings.</p>
                    </div>

                    <div className="categories-grid">
                        {categories.map((category) => {
                            const Icon = category.icon;

                            return (
                                <Link
                                    to="/login"
                                    className="category-card glass-card"
                                    key={category.name}
                                >
                                    <div className="category-icon">
                                        <Icon size={27} />
                                    </div>

                                    <div>
                                        <h3>{category.name}</h3>
                                        <p>{category.count}</p>
                                    </div>

                                    <ArrowRight className="category-arrow" size={19} />
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="landing-section features-section" id="features">
                <div className="landing-container">
                    <div className="section-heading">
                        <span className="section-eyebrow">WHY FINDORA</span>
                        <h2>Technology That <span>Connects People</span></h2>
                        <p>
                            Powerful features designed to make lost and found
                            item recovery smarter and easier.
                        </p>
                    </div>

                    <div className="features-grid">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    className="feature-card glass-card"
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.12 }}
                                >
                                    <div className="feature-icon">
                                        <Icon size={27} />
                                    </div>
                                    <h3>{feature.title}</h3>
                                    <p>{feature.description}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="landing-cta-section">
                <div className="landing-container">
                    <div className="landing-cta">
                        <div className="cta-glow"></div>
                        <div className="cta-content">
                            <span className="section-eyebrow">BE PART OF FINDORA</span>
                            <h2>
                                Every Lost Item Deserves
                                <br />
                                <span>A Chance to Be Found.</span>
                            </h2>
                            <p>
                                Join Findora and help make lost and found
                                recovery easier for everyone.
                            </p>

                            <Link to="/register" className="hero-primary-btn">
                                Get Started Today <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="landing-footer">
                <div className="landing-container footer-main">
                    <div className="footer-brand">
                        <Link to="/" className="nav-logo">
                            <span className="nav-logo-icon">
                                <Search size={23} />
                            </span>
                            <span>Findora<span className="logo-dot">.</span></span>
                        </Link>

                        <p>
                            An AI-powered smart lost and found platform
                            designed to reconnect people with their belongings.
                        </p>
                    </div>

                    <div className="footer-links">
                        <h4>Platform</h4>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#categories">Categories</a>
                        <a href="#features">Features</a>
                    </div>

                    <div className="footer-links">
                        <h4>Account</h4>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Create Account</Link>
                    </div>

                    <div className="footer-links">
                        <h4>Get Started</h4>
                        <p>Start reporting and discovering lost and found items.</p>
                        <Link to="/register" className="footer-cta-link">
                            Join Findora <ArrowRight size={15} />
                        </Link>
                    </div>
                </div>

                <div className="landing-container footer-bottom">
                    <p>© {new Date().getFullYear()} Findora. All rights reserved.</p>
                    <span>Built to reconnect people with their belongings.</span>
                </div>
            </footer>

        </div>
    );
};

export default LandingPage;
