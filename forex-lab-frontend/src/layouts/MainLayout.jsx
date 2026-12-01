import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import "../styles/main-layout.css";

function MainLayout({ theme, onToggleTheme }) {
    return (
        <div className="app-layout">
            <Sidebar />

            <div className="main-section">
                <Topbar 
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                />

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;