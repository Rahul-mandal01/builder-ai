import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const AppContext = createContext(undefined);

export function AppContextProvider({ children }) {
    const navigate = useNavigate();

    // Auth States
    const [user, setUser] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);

    // Project States
    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [activeProject, setActiveProject] = useState(null);
    const [loadingActiveProject, setLoadingActiveProject] = useState(true);
    const [chatLoading, setChatLoading] = useState(false);
    const [generatingProject, setGeneratingProject] = useState(false);
    const [activeFile, setActiveFile] = useState("/App.js");
    const [showCode, setShowCode] = useState(false);

    // Auth Actions
    const checkSession = async () => {
        try {
            const { data } = await api.get("/api/auth/me");
            // setUser(data.user);
        } catch (error) {
            setUser(null);
        } finally {
            setLoadingUser(false);
        }
    };

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    const login = async (email, password) => {
        try {
            const { data } = await api.post("/api/auth/login", { email, password });
            setUser(data.user);
            toast.success("Welcome back! You have successfully logged in.");
            navigate("/");
        } catch (error) {
            console.error("Login Failed:", error);
            const errMsg =
                error?.response?.data?.error || "Invalid email or password";
            toast.error(errMsg);
            throw new Error(errMsg);
        }
    };

    const register = async (name, email, password) => {
        try {
            const { data } = await api.post("/api/auth/register", {
                name,
                email,
                password,
            });
            setUser(data.user);
            toast.success("Account created successfully!");
            navigate("/");
        } catch (error) {
            console.error("Registration Failed:", error);
            const errMsg = error?.response?.data?.error || "Registration Failed";
            toast.error(errMsg);
            throw new Error(errMsg);
        }
    };

    const logout = async () => {
        try {
            await api.post("/api/auth/logout");
            setUser(null);
            setProjects([]);
            setActiveProject(null);
            toast.success("You have successfully logged out.");
            navigate("/login");
        } catch (err) {
            console.error("Logout Failed:", err);
            toast.error("Logout Failed. Please try again.");
        }
    };

    // Project Actions
    const loadProjects = async () => {
        if (!user) return;
        try {
            const { data } = await api.get("/api/projects");
            setProjects(data);
        } catch (err) {
            console.error("Failed to load projects:", err);
            toast.error("Failed to load projects list.");
        } finally {
            setLoadingProjects(false);
        }
    };

    const loadProject = async (id, silent = false) => {
        if (!user) return;
        if (!silent) setLoadingActiveProject(true);
        try {
            const { data } = await api.get(`/api/projects/${id}`);
            setActiveProject(data);

            // Default File Selection
            const files = Object.keys(data.files); // Get all file names from the project
            if (files.length > 0) {
                setActiveFile((prev) => {
                    // If the previous active file is still available, keep it
                    if (prev && files.includes(prev)) return prev;
                    // If the previous active file is not available, select the first file in the list
                    if (files.includes("/App.js")) return "/App.js"; // Prefer "/App.js" if it exists
                    return files[0];
                });
            }
        } catch (err) {
            console.error("Failed to Load Project:", err);
            if (!silent) {
                toast.error("Failed to load project. Please try again.");
                navigate("/");
            }
        } finally {
            if (!silent) setLoadingActiveProject(false);
        }
    };

    // Auto-refresh ongoing projects
    useEffect(() => {
        if (!activeProject?.id || !user) return;

        const isOngoing =
            activeProject.status === "generating" ||
            activeProject.status === "pending" ||
            activeProject.status === "revising";
        if (isOngoing) {
            setChatLoading(true);
            const interval = setInterval(() => {
                loadProject(activeProject._id, true);
            }, 2000);
            return () => clearInterval(interval);
        } else {
            setChatLoading(false);
        }
    }, [activeProject?.id, activeProject?.status, loadProject, user]);

    // Generate Project
    const handleGenerate = useCallback(
        async (prompt) => {
            if (!user) return;

            setGeneratingProject(true);
            try {
                const { data } = await api.post("/api/projects", { prompt });
                toast.success("AI Agent is planning structure...");
                navigate(`/builder/${data._id}`);
            } catch (err) {
                console.error("Failed to generate project:", err);
                toast.error(err?.response?.data?.error || "Failed to generate project");
            } finally {
                setGeneratingProject(false);
            }
        }, [navigate, user],
    );

    // Delete Project
    const handleDelete = useCallback(async (id) => {
        if (!user) return;

        try {
            await api.delete(`/api/projects/${id}`);
            setProjects((prev) => prev.filter((p) => p._id !== id));
            toast.success("Project deleted successfully");
        } catch (err) {
            console.error("Failed to delete project:", err);
            toast.error("Failed to delete project");
        }
    }, [user])

    return (
        <AppContext.Provider value={{
            user,
            loadingUser,
            login,
            register,
            projects,
            loadingProjects,
            loadProjects,
            activeProject,
            loadingActiveProject,
            loadProject,
            chatLoading,
            generatingProject,
            handleGenerate,
            activeFile,
            setActiveFile,
            showCode,
            setShowCode,
            handleDelete,
            logout
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error("useAppContext must be used within a AppContextProvider");
    }
    return context;
}
