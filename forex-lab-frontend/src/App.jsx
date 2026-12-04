import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Trades from "./pages/Trades";
import Accounts from "./pages/Accounts";
import Strategies from "./pages/Strategies";
import Instruments from "./pages/Instruments";
import Sessions from "./pages/Sessions";
import Journal from "./pages/Journal";
import Tags from "./pages/Tags";

function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("forexlab-theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("forexlab-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    );
  };

  return (
    <Routes>
      <Route 
        element={
          <MainLayout 
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/trades" element={<Trades />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/strategies" element={<Strategies />} />
        <Route path="/instruments" element={<Instruments />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/tags" element={<Tags />} />
      </Route>
    </Routes>
  );
}

export default App;