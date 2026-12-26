
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    // ==========================================
    // AUTH STATE
    // ==========================================

    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (error) {
            console.error("User data parsing failed:", error);
            localStorage.removeItem("user");
            return null;
        }
    });

    const [loading, setLoading] = useState(true);

    // ==========================================
    // CLEAR AUTH SESSION
    // ==========================================

    const clearSession = useCallback(() => {
        setUser(null);

        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
    }, []);

    // ==========================================
    // VERIFY SESSION ON APPLICATION START
    // ==========================================

    useEffect(() => {
        let isMounted = true;

        const verifySession = async () => {
            const accessToken = localStorage.getItem("access_token");

            if (!accessToken) {
                if (isMounted) {
                    setLoading(false);
                }
                return;
            }

            try {
                const profile = await authService.getProfile();

                if (isMounted) {
                    setUser(profile);
                    localStorage.setItem(
                        "user",
                        JSON.stringify(profile)
                    );
                }

            } catch (error) {
                console.error(
                    "Session verification failed:",
                    error.response?.data || error.message
                );

                if (isMounted) {
                    clearSession();
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        verifySession();

        return () => {
            isMounted = false;
        };
    }, [clearSession]);

    // ==========================================
    // LOGIN
    // ==========================================

    const login = async (credentials) => {
        try {
            const result = await authService.login(credentials);

            if (!result?.user) {
                throw new Error("Invalid login response from server.");
            }

            setUser(result.user);

            localStorage.setItem(
                "user",
                JSON.stringify(result.user)
            );

            return result;

        } catch (error) {
            console.error(
                "AuthContext Login Error:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    // ==========================================
    // REGISTER
    // ==========================================

    const register = async (userData) => {
        try {
            const result = await authService.register(userData);
            return result;

        } catch (error) {
            console.error(
                "AuthContext Register Error:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = async () => {
        try {
            await authService.logout();

        } catch (error) {
            console.error(
                "Logout Error:",
                error.response?.data || error.message
            );

        } finally {
            clearSession();
        }
    };

    // ==========================================
    // UPDATE USER PROFILE
    // ==========================================

    const updateUser = (updatedUser) => {
        setUser((previousUser) => {
            const updatedData = {
                ...previousUser,
                ...updatedUser,
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedData)
            );

            return updatedData;
        });
    };

    // ==========================================
    // AUTH CONTEXT VALUE
    // ==========================================

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),

        login,
        register,
        logout,
        updateUser,
        clearSession,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// ==========================================
// CUSTOM AUTH HOOK
// ==========================================

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};

export default AuthContext;
