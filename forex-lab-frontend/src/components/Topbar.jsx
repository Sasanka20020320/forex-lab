import { Sun, Moon, UserRound } from "lucide-react";

import "../styles/topbar.css";

function Topbar({ theme, onToggleTheme }) {
    return (
        <header className="topbar">
            {/* Page title */}
            <div className="topbar-title">
                <h1>Dashboard</h1>
                <p>Welcome back! Here's your trading overview.</p>
            </div>

            {/* Actions */}
            <div className="topbar-actions">
                <button 
                    className="theme-toggle" 
                    aria-label="Toggle theme"
                    onClick={onToggleTheme}
                >
                    {theme === "dark" ? (
                        <Sun size={18} />
                    ) : (
                        <Moon size={18} />
                    )} 
                </button>

                <div className="topbar-divider"></div>

                <div className="user-profile">
                    <div className="user-avatar">
                        <UserRound size={19} />
                    </div>

                    <div className="user-info">
                        <span className="user-name">Trader</span>
                        <span className="user-role">Personal Account</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Topbar;