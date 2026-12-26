
import React from "react";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";

function App() {
    return (
        <BrowserRouter>
            <AppRoutes />

            <Toaster
                position="top-right"
                reverseOrder={false}
                toastOptions={{
                    duration: 3500,
                    style: {
                        background: "#111c35",
                        color: "#f5f8ff",
                        border: "1px solid rgba(153,178,255,0.15)",
                        borderRadius: "12px",
                        fontSize: "13px"
                    },
                    success: {
                        iconTheme: {
                            primary: "#20d69a",
                            secondary: "#080d1b"
                        }
                    },
                    error: {
                        iconTheme: {
                            primary: "#ff5c78",
                            secondary: "#080d1b"
                        }
                    }
                }}
            />
        </BrowserRouter>
    );
}

export default App;
