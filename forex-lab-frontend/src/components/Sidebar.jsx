import {
    LayoutDashboard,
    ArrowLeftRight,
    Wallet,
    Target,
    CandlestickChart,
    Clock,
    BookOpen,
    Tags,
    TrendingUp,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import "../styles/sidebar.css"

const navigationItems = [
    {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        name: "Trades",
        path: "/trades",
        icon: ArrowLeftRight,
    },
    {
        name: "Accounts",
        path: "/accounts",
        icon: Wallet,
    },
    {
        name: "Strategies",
        path: "/strategies",
        icon: Target,
    },
    {
        name: "Instruments",
        path: "/instruments",
        icon: CandlestickChart,
    },
    {
        name: "Trading Sessions",
        path: "/sessions",
        icon: Clock,
    },
    {
        name: "Journal",
        path: "/journal",
        icon: BookOpen,
    },
    {
        name: "Tags",
        path: "/tags",
        icon: Tags,
    },
];

function Sidebar() {
    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="logo-icon">
                    <TrendingUp size={22} />
                </div>

                <div className="logo-text">
                    <h2>ForexLab</h2>
                    <span>Trading Journal</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-navigation">
                <p className="sidebar-section-title"></p>

                {navigationItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                `nav-item ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={19} strokeWidth={1.8} />

                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                <p>ForexLab v1.0</p>
                <span>Trading smarter, ever day.</span>
            </div>
        </aside>
    );
}

export default Sidebar;