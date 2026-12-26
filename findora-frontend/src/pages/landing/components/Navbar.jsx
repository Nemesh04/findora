import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Menu,
    X,
    Search,
    LogIn,
    UserPlus,
    Sparkles
} from "lucide-react";
import "./Navbar.css";

// Navigation sections
const sections = ["home", "how-it-works", "categories", "features"];

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("home");

    const closeMenu = () => setMenuOpen(false);

    // Automatic active section on scroll
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 160;

            let currentSection = "home";

            sections.forEach((section) => {
                const element = document.getElementById(section);

                if (element && scrollPosition >= element.offsetTop) {
                    currentSection = section;
                }
            });

            setActiveSection(currentSection);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const handleSectionClick = (section) => {
        setActiveSection(section);
        closeMenu();

        const element = document.getElementById(section);

        if (element) {
            element.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    };

    return (
        <header className="landing-navbar">
            <div className="nav-container">

                {/* LOGO */}
                <Link
                    to="/"
                    className="nav-logo"
                    onClick={() => {
                        setActiveSection("home");
                        closeMenu();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                >
                    <span className="nav-logo-icon">
                        <Search size={23} />
                    </span>

                    <span>
                        Findora<span className="logo-dot">.</span>
                    </span>
                </Link>

                {/* NAVIGATION */}
                <nav className={`nav-links ${menuOpen ? "active" : ""}`}>

                    {sections.map((section) => (
                        <a
                            key={section}
                            href={`#${section}`}
                            className={activeSection === section ? "active" : ""}
                            onClick={(e) => {
                                e.preventDefault();
                                handleSectionClick(section);
                            }}
                        >
                            {section === "home"
                                ? "Home"
                                : section === "how-it-works"
                                ? "How It Works"
                                : section === "categories"
                                ? "Categories"
                                : "Features"}
                        </a>
                    ))}

                    {/* MOBILE ACTIONS */}
                    <div className="mobile-nav-actions">

                        <Link
                            to="/login"
                            className="nav-login"
                            onClick={closeMenu}
                        >
                            <LogIn size={17} /> Login
                        </Link>

                        <Link
                            to="/register"
                            className="nav-register"
                            onClick={closeMenu}
                        >
                            <UserPlus size={17} /> Get Started
                        </Link>

                    </div>
                </nav>

                {/* DESKTOP ACTIONS */}
                <div className="nav-actions">

                    <Link to="/login" className="nav-login">
                        Login
                    </Link>

                    <Link to="/register" className="nav-register">
                        <Sparkles size={16} /> Get Started
                    </Link>

                </div>

                {/* MOBILE MENU BUTTON */}
                <button
                    className="nav-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>

            </div>
        </header>
    );
};

export default Navbar;
