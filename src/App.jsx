import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import InnovatorOS from "./pages/InnovatorOS";
import ProblemIntelligenceAgent from "./pages/ProblemIntelligenceAgent";
import ValidationAgent from "./pages/ValidationAgent";
import SolutionLandscapeAgent from "./pages/SolutionLandscapeAgent";
import InnovationAgent from "./pages/InnovationAgent";
import NotFound from "./pages/NotFound";

const navItems = [
  { label: "Home", path: "/" },
  { label: "InnovatorOS", path: "/innovatoros" },
  { label: "Dashboard", path: "/dashboard" },
  { label: "Login", path: "/login" },
  { label: "Signup", path: "/signup" },
];

function RouterContent() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="material-symbols-outlined">terminal</span>
          <span>InnovatorOS</span>
        </div>

        <nav className="topbar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "topbar-link active" : "topbar-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/innovatoros/*" element={<InnovatorOS />} />
          <Route path="/problem-intelligence-agent" element={<ProblemIntelligenceAgent />} />
          <Route path="/validation-agent" element={<ValidationAgent />} />
          <Route path="/solution-landscape-agent" element={<SolutionLandscapeAgent />} />
          <Route path="/innovation-agent" element={<InnovationAgent />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <RouterContent />
    </BrowserRouter>
  );
}

export default App;
